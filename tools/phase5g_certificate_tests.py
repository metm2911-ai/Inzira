#!/usr/bin/env python3
"""Phase 5G certificate tests.

Runs the migration in a rolled-back transaction (or `--applied`).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase5g_certificate_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-05-phase5g-certificates.sql")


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

    def ok(n, d=""): results.append((n, "PASS", d))
    def fail(n, d): results.append((n, "FAIL", d))
    def check(n, cond, d=""): (ok if cond else fail)(n, d)

    def claim(uid):
        cur.execute("select set_config('request.jwt.claims', %s, true)",
                    (json.dumps({"sub": uid, "role": "authenticated"}),))
        cur.execute("set local role authenticated")

    def add_mock(uid, score):
        cur.execute("insert into public.mock_results (user_id, mock_id, total, score) values (%s,'m',20,%s)", (uid, score))

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        # Not eligible yet.
        claim(learner)
        cur.execute("select public.certificate_status() s")
        st = cur.fetchone()["s"]
        check("not eligible with no mocks", st["eligible"] is False and st["mocks"] == 0, st)
        cur.execute("select public.issue_certificate() r")
        r = cur.fetchone()["r"]
        check("issue refused when not eligible", r["ok"] is False, r)

        # 3 mocks averaging >= 70%.
        cur.execute("reset role")
        for s in (15, 16, 17):
            add_mock(learner, s)
        claim(learner)
        cur.execute("select public.certificate_status() s")
        st = cur.fetchone()["s"]
        check("eligible after 3 mocks >=70%", st["eligible"] is True and st["mocks"] == 3 and st["avg"] >= 70, st)

        cur.execute("select public.issue_certificate() r")
        r = cur.fetchone()["r"]
        code = r["certificate"]["code"]
        check("certificate issued with code", r["ok"] is True and len(code) >= 12, code)

        cur.execute("select public.issue_certificate() r")
        r2 = cur.fetchone()["r"]
        check("re-issue returns the same certificate", r2.get("existing") is True and r2["certificate"]["code"] == code, "")

        # Public verification (anon path: security definer, no auth needed).
        cur.execute("reset role")
        cur.execute("select public.verify_certificate(%s) v", (code,))
        v = cur.fetchone()["v"]
        check("verify finds valid certificate", v["found"] is True and v["valid"] is True, v)
        cur.execute("select public.verify_certificate('NOPE') v")
        check("verify rejects unknown code", cur.fetchone()["v"]["found"] is False, "")

        # Admin revoke with reason.
        claim(admin)
        cur.execute("select public.admin_certificates_list(10) l")
        lst = cur.fetchone()["l"]
        check("admin lists certificate", any(x["code"] == code for x in lst), len(lst))
        cid = [x["id"] for x in lst if x["code"] == code][0]
        cur.execute("select public.admin_certificate_revoke(%s,'test') r", (cid,))
        check("admin revokes", cur.fetchone()["r"]["ok"] is True, "")
        cur.execute("reset role")
        cur.execute("select public.verify_certificate(%s) v", (code,))
        v2 = cur.fetchone()["v"]
        check("revoked certificate verifies as revoked", v2["found"] is True and v2["valid"] is False and v2["revoked"] is True, v2)

        # Non-admin cannot manage.
        claim(learner)
        cur.execute("savepoint c5e")
        try:
            cur.execute("select public.admin_certificates_list(10)")
            fail("non-admin cannot list certificates", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("non-admin cannot list certificates", getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint c5e")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 5G certificate tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-48s %-4s %s" % (name, status, str(detail)[:140]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())