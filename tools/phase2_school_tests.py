#!/usr/bin/env python3
"""Phase 2 school-experience tests.

Runs Phase 1 + Phase 2 migrations in a transaction that is rolled back, so
production is not changed. Assumes the Phase 1 tables exist or creates them in
the same transaction.

    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/phase2_school_tests.py
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P1 = os.path.join(ROOT, "supabase", "migrations", "2026-12-03-phase1-school-foundation.sql")
P2 = os.path.join(ROOT, "supabase", "migrations", "2026-12-04-phase2-school-experience.sql")
NON_STAFF = "00000000-0000-0000-0000-000000000001"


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

    def savepoint(name="p2"):
        cur.execute("savepoint " + name)

    def revert(name="p2"):
        cur.execute("rollback to savepoint " + name)

    def claim(uid):
        cur.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({"sub": uid, "role": "authenticated"}),))
        cur.execute("set local role authenticated")

    try:
        if not applied:
            cur.execute("select to_regclass('public.schools') is null as missing")
            if cur.fetchone()["missing"]:
                cur.execute(read(P1))
            cur.execute(read(P2))

        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()
        cur.execute("select id from public.profiles where role='admin' order by created_at limit 1")
        admin = cur.fetchone()
        if not learner or not admin:
            sys.exit("Need a learner and an admin profile to run the tests.")
        learner, admin = learner["id"], admin["id"]

        # Create a school with admin as owner and learner as instructor.
        savepoint("p2")
        claim(admin)
        cur.execute("""
          select public.admin_create_school('P2TEST1', 'Phase 2 Test School', %s, 'Owner', '0788000001', 'pilot', 30, now(), now() + interval '90 days', null) as s
        """, (admin,))
        school = cur.fetchone()["s"]
        school_id = school["id"]
        cur.execute("select public.admin_upsert_school_member(%s, %s, 'instructor', 'active', null) as m", (school_id, learner))
        ok("setup school + instructor", school["code"])

        # Attribute a learner via the legacy code and add activity.
        cur.execute("reset role")
        cur.execute("update public.profiles set school_code=%s where id=%s", (school["code"], learner))
        cur.execute("""
          insert into public.progress (user_id, data, updated_at)
          values (%s, '{"answered":10,"correct":7,"exams":[]}'::jsonb, now())
          on conflict (user_id) do update set data=excluded.data, updated_at=now()
        """, (learner,))
        claim(admin)

        # small_count rule
        cur.execute("reset role")
        cur.execute("select public.small_count(0) as a, public.small_count(1) as b, public.small_count(4) as c, public.small_count(5) as d")
        sc = cur.fetchone()
        claim(admin)
        (ok if sc["a"]["value"] == 0 and sc["b"]["suppressed"] and sc["c"]["suppressed"] and sc["d"]["value"] == 5 else fail)("small_count boundary", dict(sc))

        # Owner overview: counts only, no learner rows/names.
        cur.execute("select public.school_me() as m")
        me = cur.fetchone()["m"]
        (ok if me and me["role"] == "owner" else fail)("school_me owner", me)

        cur.execute("select public.school_overview() as o")
        owner_view = cur.fetchone()["o"]
        keys = set(owner_view.keys())
        forbidden = {"members", "students", "roster", "learners", "profiles"}
        (ok if not (keys & forbidden) else fail)("overview has no learner rows", sorted(keys))
        (ok if owner_view["attributed"]["suppressed"] and owner_view["active7"]["suppressed"] else fail)("overview small-count suppression", {"attributed": owner_view["attributed"], "active7": owner_view["active7"]})
        (ok if owner_view["verified"] is False else fail)("overview unverified label", owner_view["verified"])

        # Owner payments and review.
        cur.execute("""
          select public.admin_create_school_payment(%s, 30, 60000, 'bank', 'P2-REF', null, now(), now() + interval '90 days', null) as p
        """, (school_id,))
        ok("owner creates school payment", cur.fetchone()["p"]["status"])
        cur.execute("select public.school_payments_mine() as p")
        payments = cur.fetchone()["p"]
        (ok if len(payments) == 1 else fail)("owner reads payments", len(payments))

        cur.execute("select public.school_submit_review(5, 'Test review', true, '2026-12') as r")
        review = cur.fetchone()["r"]
        (ok if review["status"] == "pending" and review["review_period"] == "2026-12" else fail)("owner submits monthly review", review["review_period"])

        savepoint("e")
        try:
            cur.execute("select public.school_submit_review(4, 'Again', false, '2026-12')")
            fail("duplicate monthly review", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("duplicate monthly review rejected", getattr(e, "pgcode", "?"))
        revert("e")

        # Instructor path: same school, no payments/review.
        claim(learner)
        cur.execute("select public.school_me() as m")
        me_i = cur.fetchone()["m"]
        (ok if me_i and me_i["role"] == "instructor" else fail)("school_me instructor", me_i)
        cur.execute("select public.school_overview() as o")
        inst_view = cur.fetchone()["o"]
        (ok if inst_view["role"] == "instructor" and inst_view["pendingPayments"] is None else fail)("instructor overview hides payments", {"role": inst_view["role"], "pending": inst_view["pendingPayments"]})
        for stmt, label in [
            ("select public.school_payments_mine()", "instructor cannot read payments"),
            ("select public.school_submit_review(5, 'x', false, '2026-12')", "instructor cannot submit review"),
        ]:
            savepoint("e")
            try:
                cur.execute(stmt)
                fail(label, "unexpected success")
            except Exception as e:  # noqa: BLE001
                ok(label, getattr(e, "pgcode", "?"))
            revert("e")

        # Non-staff denied, school_me null.
        claim(NON_STAFF)
        cur.execute("select public.school_me() as m")
        (ok if cur.fetchone()["m"] is None else fail)("non-staff school_me null", "")
        savepoint("e")
        try:
            cur.execute("select public.school_overview()")
            fail("non-staff overview denied", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("non-staff overview denied", getattr(e, "pgcode", "?"))
        revert("e")
        # Invalid review period format.
        claim(admin)
        savepoint("e")
        try:
            cur.execute("select public.school_submit_review(5, 'x', false, '2026-Q4')")
            fail("invalid review period rejected", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("invalid review period rejected", getattr(e, "pgcode", "?"))
        revert("e")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 2 school tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-44s %-4s %s" % (name, status, str(detail)[:180]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())