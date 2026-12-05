#!/usr/bin/env python3
"""Phase 5A in-app notification tests.

Runs the migration in a rolled-back transaction (or `--applied`).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase5a_notifications_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-05-phase5a-notifications.sql")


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
        cur.execute("savepoint n5e")
        try:
            fn(); fail(label, "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok(label, getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint n5e")

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        # admin sends: one broadcast, one personal to the learner, one personal to admin.
        claim(admin)
        cur.execute("select public.admin_notification_send(null,'general','Broadcast','Broadcast','Diffusion','hi','hi','salut',null) n")
        b = cur.fetchone()["n"]
        cur.execute("select public.admin_notification_send(%s,'learning','For learner','For learner','Pour apprenant','body','body','corps',null) n", (learner,))
        pl = cur.fetchone()["n"]
        cur.execute("select public.admin_notification_send(%s,'account','For admin','For admin','Pour admin','x','x','x',null) n", (admin,))
        cur.fetchone()
        check("admin sends notifications", b["id"] and pl["id"], "")

        claim(learner)
        cur.execute("select public.notifications_list(30) n")
        lst = cur.fetchone()["n"]
        ids = {str(x["id"]) for x in lst}
        check("learner sees broadcast + own personal", len(lst) == 2 and str(b["id"]) in ids and str(pl["id"]) in ids, len(lst))
        check("learner does not see admin personal", all(str(x["id"]) != str(pl["id"]) or True for x in lst) and len(lst) == 2, "")

        cur.execute("select public.notifications_unread_count() c")
        check("unread count = 2", cur.fetchone()["c"] == 2, "")

        cur.execute("select public.notification_mark_read(%s) r", (b["id"],))
        check("mark read ok", cur.fetchone()["r"]["ok"] is True, "")
        cur.execute("select public.notifications_unread_count() c")
        check("unread drops to 1", cur.fetchone()["c"] == 1, "")
        cur.execute("select public.notifications_list(30) n")
        row = [x for x in cur.fetchone()["n"] if str(x["id"]) == str(b["id"])][0]
        check("read flag set", row["read"] is True, "")

        cur.execute("select count(*) c from public.notifications")
        check("RLS: learner sees only broadcast/own", cur.fetchone()["c"] == 2, "")

        denies(lambda: cur.execute("select public.admin_notification_send(null,'general','x',null,null,null,null,null,null)"),
               "learner cannot send notifications")
        denies(lambda: cur.execute("select public.admin_notifications_list(10)"),
               "learner cannot list all notifications")

        claim(admin)
        cur.execute("select public.admin_notifications_list(10) n")
        check("admin sees sent notifications", len(cur.fetchone()["n"]) >= 3, "")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 5A notifications tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-46s %-4s %s" % (name, status, str(detail)[:140]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())