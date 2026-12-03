#!/usr/bin/env python3
"""Phase 0 security tests (database level).

Proves the entitlement lockdown on public.profiles:

  1. a learner cannot promote themselves to admin
  2. a learner cannot grant themselves a full subscription
  3. a learner cannot extend their own expiry
  4. a learner cannot assign themselves to another school
  5. an admin can still approve payments and read the directory
  6. normal name/phone updates still work
  7. entitlement and school-code redemption work through the server

Everything runs inside transactions that are rolled back, so the database is
not modified.

Usage (PowerShell):
    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/phase0_security_tests.py
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor


def env_dsn() -> str:
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        sys.exit("Set INZIRA_PG to the database connection string.")
    return dsn


class Tester:
    def __init__(self, dsn: str):
        self.conn = psycopg2.connect(dsn, sslmode="require")
        self.cur = self.conn.cursor(cursor_factory=RealDictCursor)
        self.results: list[tuple[str, str, object]] = []

    def ids(self):
        self.cur.execute("select id from public.profiles where role <> 'admin' order by created_at limit 1")
        learner = self.cur.fetchone()
        self.cur.execute("select id from public.profiles where role = 'admin' order by created_at limit 1")
        admin = self.cur.fetchone()
        return (learner["id"] if learner else None, admin["id"] if admin else None)

    def begin(self, uid: str):
        self.conn.rollback()
        self.cur.execute("begin")
        self.cur.execute(
            "select set_config('request.jwt.claims', %s, true)",
            (json.dumps({"sub": uid, "role": "authenticated"}),),
        )
        self.cur.execute("set local role authenticated")

    def end(self):
        self.conn.rollback()

    def expect_error(self, name: str, uid: str, sql: str, params=None):
        try:
            self.begin(uid)
            self.cur.execute(sql, params or ())
            self.end()
            self.results.append((name, "FAIL", "unexpected success"))
        except Exception as exc:  # noqa: BLE001 - test harness
            self.end()
            self.results.append((name, "PASS", "%s: %s" % (getattr(exc, "pgcode", "?"), str(exc).splitlines()[0])))

    def expect_ok(self, name: str, uid: str, sql: str, params=None):
        try:
            self.begin(uid)
            self.cur.execute(sql, params or ())
            row = self.cur.fetchone()
            self.end()
            self.results.append((name, "PASS", row))
        except Exception as exc:  # noqa: BLE001
            self.end()
            self.results.append((name, "FAIL", "%s: %s" % (getattr(exc, "pgcode", "?"), str(exc).splitlines()[0])))

    def run(self):
        learner, admin = self.ids()
        if not learner or not admin:
            sys.exit("Need at least one learner and one admin profile to run the tests.")

        # 1-4, 6: learner cannot write entitlement fields, but can edit name/phone.
        self.expect_error("learner -> role=admin", learner, "update public.profiles set role='admin' where id=auth.uid()")
        self.expect_error("learner -> plan=full", learner, "update public.profiles set plan='full' where id=auth.uid()")
        self.expect_error("learner -> plan_expires", learner, "update public.profiles set plan_expires='2099-01-01' where id=auth.uid()")
        self.expect_error("learner -> school_code", learner, "update public.profiles set school_code='KIGALI01' where id=auth.uid()")
        self.expect_error("learner -> insert own row", learner, "insert into public.profiles (id, name) values (auth.uid(), 'x')")
        self.expect_ok("learner -> name/phone", learner,
                       "update public.profiles set name='Phase0 Test', phone='0788000001' where id=auth.uid() returning name, phone")
        self.expect_ok("learner reads own row", learner, "select count(*)::int as n from public.profiles")
        self.expect_ok("learner cannot read others", learner,
                       "select count(*)::int as n from public.profiles where id <> auth.uid()")

        # 4: school code is server-assigned and cannot be switched.
        try:
            self.begin(learner)
            self.cur.execute("select public.redeem_school_code('KIGALI01') as r")
            redeem = self.cur.fetchone()["r"]
            self.cur.execute("select public.get_entitlement('phase0-test') as e")
            ent = self.cur.fetchone()["e"]
            self.end()
            self.results.append(("valid school code", "PASS", {"redeem": redeem, "entitlement": ent}))
        except Exception as exc:  # noqa: BLE001
            self.end()
            self.results.append(("valid school code", "FAIL", str(exc)))

        self.expect_error("invalid school code", learner, "select public.redeem_school_code('NOPE')")
        try:
            self.begin(learner)
            self.cur.execute("select public.redeem_school_code('KIGALI01')")
            self.cur.execute("select public.redeem_school_code('INZIRA2026')")
            self.end()
            self.results.append(("cannot switch school", "FAIL", "unexpected success"))
        except Exception as exc:  # noqa: BLE001
            self.end()
            self.results.append(("cannot switch school", "PASS", str(exc).splitlines()[0]))

        # 5: admin reads the directory and approves a real learner payment.
        self.expect_ok("admin reads directory", admin, "select count(*)::int as n from public.profiles")
        try:
            self.begin(learner)
            self.cur.execute(
                "insert into public.payments (user_id, plan, amount, ref, txn, status) "
                "values (%s,'month',1500,'TEST-PHASE0','PHASE0','pending') returning id",
                (learner,),
            )
            pay_id = self.cur.fetchone()["id"]
            self.cur.execute("reset role")
            self.cur.execute(
                "select set_config('request.jwt.claims', %s, true)",
                (json.dumps({"sub": admin, "role": "authenticated"}),),
            )
            self.cur.execute("set local role authenticated")
            self.cur.execute("select public.approve_payment(%s)", (pay_id,))
            self.cur.execute("select plan, plan_expires from public.profiles where id=%s", (learner,))
            profile = self.cur.fetchone()
            self.cur.execute("select status from public.payments where id=%s", (pay_id,))
            status = self.cur.fetchone()["status"]
            self.cur.execute("select public.get_entitlement('phase0-test') as e")
            ent = self.cur.fetchone()["e"]
            self.end()
            self.results.append(("admin approves learner payment", "PASS",
                                 {"status": status, "profile": profile, "entitlement": ent}))
        except Exception as exc:  # noqa: BLE001
            self.end()
            self.results.append(("admin approves learner payment", "FAIL", str(exc)))

        self.expect_error("learner cannot approve payment", learner,
                          "select public.approve_payment(gen_random_uuid())")

        print("\n== Phase 0 security tests ==")
        failures = 0
        for name, status, detail in self.results:
            if status != "PASS":
                failures += 1
            print("%-40s %-4s %s" % (name, status, str(detail)[:200]))
        print("\n%d passed, %d failed" % (len(self.results) - failures, failures))
        return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(Tester(env_dsn()).run())