#!/usr/bin/env python3
"""Phase 5B support-inbox tests.

Runs the migration in a rolled-back transaction (or `--applied`).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase5b_support_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-05-phase5b-support.sql")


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
        cur.execute("savepoint s5e")
        try:
            fn(); fail(label, "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok(label, getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint s5e")

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]
        cur.execute("select id from public.profiles where role='learner' and id <> %s limit 1", (learner,))
        other = cur.fetchone()
        other = other["id"] if other else None

        claim(learner)
        cur.execute("select public.support_create('payments','Cannot pay','I sent 700 RWF but no access') r")
        conv = cur.fetchone()["r"]["conversationId"]
        check("learner creates conversation", bool(conv), conv)

        cur.execute("select public.support_list_mine() l")
        mine = cur.fetchone()["l"]
        check("conversation in my list", any(str(x["id"]) == str(conv) for x in mine), len(mine))

        cur.execute("select public.support_thread(%s) t", (conv,))
        th = cur.fetchone()["t"]
        check("thread has first message", len(th["messages"]) == 1 and th["messages"][0]["role"] == "learner", len(th["messages"]))

        cur.execute("select public.support_reply(%s,'Still waiting') r", (conv,))
        check("learner reply", cur.fetchone()["r"]["ok"] is True, "")
        cur.execute("select public.support_thread(%s) t", (conv,))
        check("thread now has 2 messages", len(cur.fetchone()["t"]["messages"]) == 2, "")

        cur.execute("select count(*) c from public.support_conversations")
        check("RLS: learner sees only own", cur.fetchone()["c"] == 1, "")

        denies(lambda: cur.execute("select public.admin_support_list(10)"), "learner cannot list all")
        denies(lambda: cur.execute("select public.admin_support_reply(%s,'x',null)", (conv,)), "learner cannot staff-reply")

        if other:
            claim(other)
            denies(lambda: cur.execute("select public.support_thread(%s)", (conv,)), "other learner cannot read thread")
            cur.execute("select count(*) c from public.support_conversations")
            check("other learner sees no conversations (RLS)", cur.fetchone()["c"] == 0, "")

        claim(admin)
        cur.execute("select public.admin_support_list(10) l")
        allc = cur.fetchone()["l"]
        check("admin sees conversation", any(str(x["id"]) == str(conv) for x in allc), len(allc))
        cur.execute("select public.admin_support_reply(%s,'We are checking this','open') r", (conv,))
        check("admin replies", cur.fetchone()["r"]["ok"] is True, "")
        cur.execute("select public.admin_support_resolve(%s,'resolved') r", (conv,))
        check("admin resolves", cur.fetchone()["r"]["ok"] is True, "")
        cur.execute("select public.support_thread(%s) t", (conv,))
        th2 = cur.fetchone()["t"]
        check("admin thread shows staff reply", any(m["role"] == "staff" for m in th2["messages"]), len(th2["messages"]))
        check("conversation resolved", th2["conversation"]["status"] == "resolved", th2["conversation"]["status"])

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 5B support tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-48s %-4s %s" % (name, status, str(detail)[:140]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())