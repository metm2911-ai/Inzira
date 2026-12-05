#!/usr/bin/env python3
"""Phase 5F receipt tests.

Runs the migration in a rolled-back transaction (or `--applied`).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase5f_receipts_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations", "2026-12-05-phase5f-receipts.sql")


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

    try:
        if not applied:
            cur.execute(read(MIG))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        cur.execute("reset role")
        cur.execute("""insert into public.payments (user_id, plan, amount, ref, txn, phone, status)
                       values (%s,'month',700,'TEST-LEARNER','FT123456','0780000000','approved') returning id""", (learner,))
        lp = cur.fetchone()["id"]
        cur.execute("""insert into public.payments (user_id, plan, amount, ref, txn, phone, status)
                       values (%s,'month',700,'TEST-ADMIN','FT999999','0780000001','approved') returning id""", (admin,))
        ap = cur.fetchone()["id"]

        claim(learner)
        cur.execute("select public.my_receipts() r")
        rows = cur.fetchone()["r"]
        mine = [x for x in rows if str(x["id"]) == str(lp)]
        check("learner gets own receipt", len(mine) == 1, len(rows))
        r = mine[0]
        check("receipt has stable number", r["receiptNo"].startswith("INZ-") and len(r["receiptNo"]) >= 12, r["receiptNo"])
        check("receipt amount/currency", r["amount"] == 700 and r["currency"] == "RWF", (r["amount"], r["currency"]))
        check("receipt status carried", r["status"] == "approved", r["status"])
        check("receipt does not include admin payment", all(str(x["id"]) != str(ap) for x in rows), "")

        # Unauthenticated is rejected.
        cur.execute("reset role")
        cur.execute("select set_config('request.jwt.claims', '', true)")
        cur.execute("set local role authenticated")
        cur.execute("savepoint r5e")
        try:
            cur.execute("select public.my_receipts()")
            fail("unauthenticated rejected", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("unauthenticated rejected", getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint r5e")

        # pending is returned but marked pending (never paid).
        cur.execute("reset role")
        cur.execute("""insert into public.payments (user_id, plan, amount, ref, txn, phone, status)
                       values (%s,'day',200,'TEST-PENDING','FT000001','0780000000','pending') returning id""", (learner,))
        pp = cur.fetchone()["id"]
        claim(learner)
        cur.execute("select public.my_receipts() r")
        pend = [x for x in cur.fetchone()["r"] if str(x["id"]) == str(pp)]
        check("pending receipt marked pending", len(pend) == 1 and pend[0]["status"] == "pending", pend[0]["status"] if pend else None)

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 5F receipt tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-46s %-4s %s" % (name, status, str(detail)[:140]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())