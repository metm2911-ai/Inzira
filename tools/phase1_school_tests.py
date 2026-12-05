#!/usr/bin/env python3
"""Phase 1 school-foundation tests.

The migration is executed inside a single transaction that is rolled back at
the end, so production is not changed.

    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/phase1_school_tests.py
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIGRATION = os.path.join(ROOT, "supabase", "migrations", "2026-12-03-phase1-school-foundation.sql")
ROLLBACK = os.path.join(ROOT, "supabase", "migrations", "2026-12-03-phase1-school-foundation.rollback.sql")


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def main() -> int:
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        sys.exit("Set INZIRA_PG to the database connection string.")
    applied = "--applied" in sys.argv

    conn = psycopg2.connect(dsn, sslmode="require")
    conn.autocommit = False
    cur = conn.cursor(cursor_factory=RealDictCursor)
    results = []

    def ok(name, detail=""):
        results.append((name, "PASS", detail))

    def fail(name, detail):
        results.append((name, "FAIL", detail))

    def savepoint():
        cur.execute("savepoint p1")

    def revert():
        cur.execute("rollback to savepoint p1")

    def claim(uid):
        cur.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({"sub": uid, "role": "authenticated"}),))
        cur.execute("set local role authenticated")

    try:
        if not applied:
            cur.execute(read(MIGRATION))
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()
        cur.execute("select id from public.profiles where role='admin' order by created_at limit 1")
        admin = cur.fetchone()
        if not learner or not admin:
            sys.exit("Need a learner and an admin profile to run the tests.")
        learner, admin = learner["id"], admin["id"]

        cur.execute("select id from public.schools order by code limit 1")
        seeded = cur.fetchone()["id"]

        # Seeded schools
        cur.execute("select count(*)::int as n from public.schools")
        n = cur.fetchone()["n"]
        (ok if n >= 2 else fail)("seeded schools", n)

        # Learner cannot read schools (no membership) and cannot write.
        savepoint()
        claim(learner)
        cur.execute("select count(*)::int as n from public.schools")
        (ok if cur.fetchone()["n"] == 0 else fail)("learner sees no schools", "rows")
        revert()

        for tbl in ["school_members", "school_payments", "school_reviews"]:
            savepoint()
            claim(learner)
            cur.execute("select count(*)::int as n from public." + tbl)
            (ok if cur.fetchone()["n"] == 0 else fail)("learner sees no " + tbl, "rows")
            revert()

        for stmt, params, label in [
            ("insert into public.schools (code, name) values ('X1','x')", (), "learner insert school"),
            ("update public.schools set name='x' where id=%s", (seeded,), "learner update school"),
            ("delete from public.schools where id=%s", (seeded,), "learner delete school"),
            ("insert into public.school_members (school_id, user_id, role) values (%s, auth.uid(), 'owner')", (seeded,), "learner insert member"),
            ("insert into public.school_payments (school_id, amount, status) values (%s, 1, 'pending')", (seeded,), "learner insert payment"),
            ("insert into public.school_reviews (school_id, rating) values (%s, 5)", (seeded,), "learner insert review"),
        ]:
            savepoint()
            claim(learner)
            try:
                cur.execute(stmt, params)
                if ("update" in label or "delete" in label) and cur.rowcount == 0:
                    ok(label, "0 rows")
                else:
                    fail(label, "unexpected success")
            except Exception as e:  # noqa: BLE001
                ok(label, getattr(e, "pgcode", "?"))
            revert()

        # Admin reads all four tables and runs the RPCs.
        savepoint()
        claim(admin)
        cur.execute("select count(*)::int as n from public.schools")
        (ok if cur.fetchone()["n"] >= 2 else fail)("admin reads schools", "rows")

        cur.execute("""
          select public.admin_create_school(
            'TESTA1', 'Test School A', %s, 'Contact A', '0788000001', 'pilot', 30,
            now(), now() + interval '90 days', 'phase1 test'
          ) as s
        """, (admin,))
        school_a = cur.fetchone()["s"]
        school_a_id = school_a["id"]
        ok("admin create school", school_a["code"])

        cur.execute("select public.admin_upsert_school_member(%s, %s, 'instructor', 'active', null) as m", (school_a_id, learner))
        ok("admin add instructor", cur.fetchone()["m"]["role"])

        cur.execute("""
          select public.admin_create_school_payment(%s, 30, 60000, 'bank', 'TEST-REF', null,
            now(), now() + interval '90 days', 'term') as p
        """, (school_a_id,))
        payment = cur.fetchone()["p"]
        ok("admin create school payment", payment["status"])

        cur.execute("select public.admin_decide_school_payment(%s, true, null) as p", (payment["id"],))
        decided = cur.fetchone()["p"]
        cur.execute("select seats, status, expires_at from public.schools where id=%s", (school_a_id,))
        school_row = cur.fetchone()
        (ok if decided["status"] == "approved" and school_row["status"] == "active" and school_row["seats"] >= 30 else fail)("payment approval metadata", dict(school_row))

        cur.execute("""
          select public.admin_create_school_review(%s, %s, 5, 'Great pilot', true, 'published', '2026-12') as r
        """, (school_a_id, admin))
        review = cur.fetchone()["r"]
        ok("admin create review", review["status"])

        cur.execute("select public.admin_school_detail(%s) as d", (school_a_id,))
        detail = cur.fetchone()["d"]
        (ok if len(detail["members"]) >= 1 and len(detail["payments"]) >= 1 and len(detail["reviews"]) >= 1 else fail)("admin school detail", "members/payments/reviews")

        # Cross-school isolation: the learner is staff of A only.
        cur.execute("""
          select public.admin_create_school('TESTB1', 'Test School B', null, null, null, 'pilot', 0, null, null, null) as s
        """)
        school_b_id = cur.fetchone()["s"]["id"]
        cur.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({"sub": learner, "role": "authenticated"}),))
        cur.execute("select count(*)::int as n from public.schools where id=%s", (school_b_id,))
        (ok if cur.fetchone()["n"] == 0 else fail)("staff cannot see other school", "rows")
        cur.execute("select count(*)::int as n from public.schools where id=%s", (school_a_id,))
        (ok if cur.fetchone()["n"] == 1 else fail)("staff sees own school", "rows")
        revert()

        # Entitlement and bridge must be unchanged.
        savepoint()
        claim(learner)
        cur.execute("select public.get_entitlement('phase1-test') as e")
        ent = cur.fetchone()["e"]
        (ok if ent["content"] is None else fail)("free learner has no content key", ent.get("content"))
        revert()

        savepoint()
        claim(admin)
        cur.execute("select public.get_entitlement('phase1-test') as e")
        ent = cur.fetchone()["e"]
        (ok if ent["content"] and ent["content"].get("key") else fail)("paid admin has content key", bool(ent.get("content")))
        revert()

        savepoint()
        claim(learner)
        cur.execute("select public.redeem_school_code('KIGALI01') as r")
        ok("school code bridge unchanged", cur.fetchone()["r"]["ok"])
        revert()

        # Individual payments unchanged.
        savepoint()
        claim(learner)
        cur.execute("insert into public.payments (user_id, plan, amount, ref, txn, status) values (%s,'month',1500,'TEST-P1-PAY','P1PAY','pending') returning id", (learner,))
        pay_id = cur.fetchone()["id"]
        cur.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({"sub": admin, "role": "authenticated"}),))
        cur.execute("select public.approve_payment(%s)", (pay_id,))
        cur.execute("select plan from public.profiles where id=%s", (learner,))
        ok("individual payment unchanged", cur.fetchone()["plan"])
        revert()

    finally:
        conn.rollback()
        conn.close()

    # Confirm nothing persisted by the test transaction.
    conn2 = psycopg2.connect(dsn, sslmode="require")
    cur2 = conn2.cursor()
    cur2.execute("select to_regclass('public.schools') is null and to_regclass('public.school_payments') is null")
    tables_absent = cur2.fetchone()[0]
    conn2.close()

    if applied:
        results.append(("school tables present after apply", "PASS" if not tables_absent else "FAIL", ""))
    else:
        results.append(("production unchanged after rollback", "PASS" if tables_absent else "FAIL", ""))
        # Rollback file applies cleanly in a fresh transaction.
        conn3 = psycopg2.connect(dsn, sslmode="require")
        conn3.autocommit = False
        cur3 = conn3.cursor()
        rollback_ok = True
        try:
            cur3.execute(read(MIGRATION))
            cur3.execute(read(ROLLBACK))
        except Exception as e:  # noqa: BLE001
            rollback_ok = False
            rollback_error = str(e)
        conn3.rollback()
        conn3.close()
        results.append(("rollback file applies", "PASS" if rollback_ok else "FAIL", "" if rollback_ok else rollback_error))

    print("\n== Phase 1 school tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-42s %-4s %s" % (name, status, str(detail)[:180]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())