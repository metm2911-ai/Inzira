#!/usr/bin/env python3
"""Phase 5E renewal-reminder tests.

Runs the migration in a rolled-back transaction (or `--applied`).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase5e_renewal_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-05-phase5e-renewal.sql")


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

    def set_plan(uid, expires_sql):
        cur.execute("reset role")
        cur.execute("select set_config('request.jwt.claims', '', true)")
        cur.execute("update public.profiles set plan='full', plan_expires=" + expires_sql + " where id=%s", (uid,))

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        # Ending soon: 2 days left -> 'ending' notice, created once.
        set_plan(learner, "now() + interval '2 days'")
        claim(learner)
        cur.execute("select public.renewal_notice() r")
        r1 = cur.fetchone()["r"]
        check("ending notice created", r1["notice"] == "ending" and r1.get("created") is True, r1)
        cur.execute("select public.renewal_notice() r")
        r2 = cur.fetchone()["r"]
        check("ending notice idempotent", r2["notice"] == "ending", r2)
        cur.execute("select count(*) n from public.notifications where user_id=%s and link like 'renewal:ending:%%'", (learner,))
        check("only one ending notification", cur.fetchone()["n"] == 1, "")

        # Notification is visible to the user.
        cur.execute("select public.notifications_list(20) n")
        check("reminder visible in list", len(cur.fetchone()["n"]) >= 1, "")

        # Ended: expiry in the past -> 'ended' notice.
        set_plan(learner, "now() - interval '1 day'")
        claim(learner)
        cur.execute("select public.renewal_notice() r")
        r3 = cur.fetchone()["r"]
        check("ended notice created", r3["notice"] == "ended" and r3.get("created") is True, r3)

        # Far-future plan -> no notice.
        set_plan(learner, "now() + interval '30 days'")
        claim(learner)
        cur.execute("select public.renewal_notice() r")
        r4 = cur.fetchone()["r"]
        check("no notice when far from expiry", r4["notice"] is None and r4.get("daysLeft", 0) >= 28, r4)

        # Free user -> no notice.
        cur.execute("reset role")
        cur.execute("select set_config('request.jwt.claims', '', true)")
        cur.execute("update public.profiles set plan='free', plan_expires=null where id=%s", (learner,))
        claim(learner)
        cur.execute("select public.renewal_notice() r")
        check("free user no notice", cur.fetchone()["r"]["notice"] is None, "")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 5E renewal tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-46s %-4s %s" % (name, status, str(detail)[:140]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())