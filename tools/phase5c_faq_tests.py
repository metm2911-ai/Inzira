#!/usr/bin/env python3
"""Phase 5C FAQ tests.

Runs the migration in a rolled-back transaction (or `--applied`).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase5c_faq_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-05-phase5c-faq.sql")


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
        cur.execute("savepoint f5e")
        try:
            fn(); fail(label, "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok(label, getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint f5e")

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        cur.execute("select count(*) n from public.faq_articles where status='published'")
        seeded = cur.fetchone()["n"]
        check("seeded published articles", seeded >= 5, seeded)

        claim(learner)
        cur.execute("select public.faq_list() f")
        pub = cur.fetchone()["f"]
        check("learner sees published list", isinstance(pub, list) and len(pub) >= 5, len(pub) if isinstance(pub, list) else pub)
        check("faq_list shapes languages", bool(pub) and "rw" in pub[0]["title"] and "en" in pub[0]["body"], "")

        cur.execute("select count(*) n from public.faq_articles")
        check("learner RLS hides drafts", cur.fetchone()["n"] == seeded, "")
        denies(lambda: cur.execute("select public.admin_faq_list()"), "learner cannot list drafts")
        denies(lambda: cur.execute("select public.admin_faq_save(null,'general','x','y','z','b','b','b','published',0)"),
               "learner cannot save articles")

        claim(admin)
        cur.execute("select public.admin_faq_list() f")
        allrows = cur.fetchone()["f"]
        check("admin sees all articles", len(allrows) >= 5, len(allrows))

        cur.execute("""select public.admin_faq_save(null,'general','Test RW','Test EN','Test FR',
                       'Body RW','Body EN','Body FR','draft',999) f""")
        made = cur.fetchone()["f"]
        check("admin creates draft", made["status"] == "draft", made["status"])

        claim(learner)
        cur.execute("select public.faq_list() f")
        check("draft not in learner list", all(x["id"] != str(made["id"]) for x in cur.fetchone()["f"]), "")

        claim(admin)
        cur.execute("select public.admin_faq_save(%s,'general','Test RW 2','Test EN','Test FR','Body RW','Body EN','Body FR','published',999) f",
                    (made["id"],))
        upd = cur.fetchone()["f"]
        check("admin publishes article", upd["status"] == "published", upd["status"])

        claim(learner)
        cur.execute("select public.faq_list() f")
        check("published appears for learner", any(x["id"] == str(made["id"]) for x in cur.fetchone()["f"]), "")

        claim(admin)
        cur.execute("select public.admin_faq_delete(%s) d", (made["id"],))
        check("admin deletes article", cur.fetchone()["d"]["ok"] is True, "")

        cur.execute("select count(*) n from public.faq_articles")
        check("delete removed it", cur.fetchone()["n"] == seeded, "")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 5C FAQ tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-46s %-4s %s" % (name, status, str(detail)[:140]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())