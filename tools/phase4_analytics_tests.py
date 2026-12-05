#!/usr/bin/env python3
"""Phase 4 analytics tests.

Runs the migration in a rolled-back transaction (or `--applied` against a
database where it is already present) and checks the allow-list, prop
sanitisation, RLS and the admin funnel.

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase4_analytics_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-04-phase4-analytics.sql")
NON_STAFF = "22222222-2222-2222-2222-222222222222"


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

    def denies(fn, label):
        cur.execute("savepoint p4e")
        try:
            fn(); fail(label, "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok(label, getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint p4e")

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        # A learner with no school membership, so assertions stay clean even when
        # the database already holds real users.
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        cur.execute("select count(*) n from public.events")
        baseline = cur.fetchone()["n"]
        marker = "t4-" + os.urandom(6).hex()

        claim(learner)
        batch = [
            {"n": "signup", "p": {"method": "email"}},
            {"n": "mock_finish", "p": {"pass": True, "score": 16}},
            {"n": "not_allowed", "p": {}},
            {"n": "app_open", "p": {"obj": {"x": 1}, "long": "x" * 200, "platform": "web", "marker": marker}},
        ]
        cur.execute("select public.record_events(%s) r", (json.dumps(batch),))
        stored = cur.fetchone()["r"]["stored"]
        check("allow-list drops unknown events", stored == 3, stored)

        cur.execute("select count(*) n from public.events")
        check("non-admin sees no events (RLS)", cur.fetchone()["n"] == 0, "")

        claim(admin)
        cur.execute("select count(*) n from public.events")
        check("admin sees events", cur.fetchone()["n"] == baseline + 3, {"baseline": baseline})

        cur.execute("select props from public.events where name='app_open' and props->>'marker' = %s", (marker,))
        props = cur.fetchone()["props"]
        check("props sanitised (objects dropped, strings capped)",
              set(props.keys()) == {"long", "platform", "marker"} and len(props["long"]) == 80,
              {k: (len(v) if isinstance(v, str) else v) for k, v in props.items()})

        cur.execute("select public.admin_insights(14) i")
        ins = cur.fetchone()["i"]
        check("funnel counts users", ins["users"] >= 1 and ins["funnel"]["signup"] >= 1 and ins["funnel"]["pass"] >= 1,
              {"users": ins["users"], "funnel": ins["funnel"]})
        check("insights includes daily + by_event", isinstance(ins["daily"], list) and len(ins["by_event"]) >= 2, "")

        claim(learner)
        denies(lambda: cur.execute("select public.admin_insights(14)"), "non-admin cannot read insights")

        many = [{"n": "app_open", "p": {}} for _ in range(51)]
        denies(lambda: cur.execute("select public.record_events(%s)", (json.dumps(many),)),
               "oversized batch rejected")

        # Unauthenticated: clear the JWT claim so auth.uid() is null.
        cur.execute("reset role")
        cur.execute("select set_config('request.jwt.claims', '', true)")
        cur.execute("set local role authenticated")
        cur.execute("savepoint p4n")
        try:
            cur.execute("select public.record_events(%s)", (json.dumps([{"n": "app_open"}]),))
            fail("unauthenticated rejected", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("unauthenticated rejected", getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint p4n")
        cur.execute("reset role")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 4 analytics tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-52s %-4s %s" % (name, status, str(detail)[:150]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())