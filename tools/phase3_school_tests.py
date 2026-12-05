#!/usr/bin/env python3
"""Phase 3 learner-membership tests.

Runs Phase 1 + Phase 2 + Phase 3 migrations inside a transaction that is rolled
back, so production is not changed. Use `--applied` against a database where
Phase 3 is already applied.

    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/phase3_school_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations")
P1 = os.path.join(MIG, "2026-12-03-phase1-school-foundation.sql")
P2 = os.path.join(MIG, "2026-12-04-phase2-school-experience.sql")
P3 = os.path.join(MIG, "2026-12-04-phase3-learner-membership.sql")
NON_STAFF = "11111111-1111-1111-1111-111111111111"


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

    def check(name, cond, detail=""):
        (ok if cond else fail)(name, detail)

    def savepoint(n="p3"):
        cur.execute("savepoint " + n)

    def revert(n="p3"):
        cur.execute("rollback to savepoint " + n)

    def claim(uid):
        cur.execute("select set_config('request.jwt.claims', %s, true)",
                    (json.dumps({"sub": uid, "role": "authenticated"}),))
        cur.execute("set local role authenticated")

    def denies(fn, label):
        try:
            fn()
            fail(label, "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok(label, getattr(e, "pgcode", "?"))

    try:
        if not applied:
            cur.execute("select to_regclass('public.schools') is null as missing")
            if cur.fetchone()["missing"]:
                cur.execute(read(P1))
            cur.execute("select to_regprocedure('public.school_overview()') is null as missing")
            if cur.fetchone()["missing"]:
                cur.execute(read(P2))
            cur.execute(read(P3))

        cur.execute("select id from public.profiles where role='admin' order by created_at limit 1")
        admin = cur.fetchone()
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()
        if not admin or not learner:
            sys.exit("Need an admin profile and a learner profile to run the tests.")
        admin, learner = admin["id"], learner["id"]

        # ------------------------------------------------------------ helpers
        cur.execute("reset role")
        cur.execute("""
          select public.readiness_band(0,0,false) a, public.readiness_band(1,50,false) b,
                 public.readiness_band(2,70,false) c, public.readiness_band(3,65,false) d,
                 public.readiness_band(3,75,true) e, public.readiness_band(3,75,false) f,
                 public.readiness_band(5,80,false) g
        """)
        b = cur.fetchone()
        check("readiness bands exhaustive/ordered",
              (b["a"], b["b"], b["c"], b["d"], b["e"], b["f"], b["g"]) ==
              ("no_data", "at_risk", "insufficient", "borderline", "borderline", "ready", "ready"),
              dict(b))

        # ------------------------------------------------------- setup schools
        savepoint("setup")
        claim(admin)
        cur.execute("select public.admin_create_school('P3A','Phase 3 A',%s,'Owner','0788000001','active',2,now(),now()+interval '90 days',null) s", (admin,))
        school_a = cur.fetchone()["s"]["id"]
        cur.execute("select public.admin_create_school('P3ZERO','Phase 3 Zero',%s,null,null,'active',0,now(),now()+interval '90 days',null) s", (admin,))
        school_zero = cur.fetchone()["s"]["id"]
        ok("setup schools", school_a[:8])

        # ---------------------------------------------------- learner requests
        claim(learner)
        cur.execute("select public.request_school_seat('p3a') r")
        req = cur.fetchone()["r"]
        check("learner requests seat (pending)", req["status"] == "pending" and req["verified"] is False, req)

        cur.execute("select public.my_school_data() d")
        md = cur.fetchone()["d"]
        check("pending learner sees no school data", md["status"] == "pending" and md["schoolSees"] is None, md.get("status"))

        savepoint("e"); denies(lambda: cur.execute("select public.school_roster()"), "learner cannot read roster"); revert("e")
        savepoint("e"); denies(lambda: cur.execute("select public.request_school_seat('NOPE')"), "invalid code rejected"); revert("e")

        # ------------------------------------------------------- owner view
        claim(admin)
        cur.execute("select public.school_requests() r")
        reqs = cur.fetchone()["r"]
        check("owner sees pending request", len(reqs) == 1 and reqs[0]["userId"] == str(learner), len(reqs))
        member_id = reqs[0]["memberId"]

        cur.execute("select public.school_roster() r")
        check("roster empty before consent", cur.fetchone()["r"] == [], "")

        cur.execute("select public.school_approve_learner(%s) m", (member_id,))
        appr = cur.fetchone()["m"]
        check("owner verifies learner + seat", appr["status"] == "active" and appr["verified_at"] and appr["seat_no"] == 1,
              {"status": appr["status"], "seat": appr["seat_no"]})

        # ------------------------------------------------------- results + consent
        claim(learner)
        cur.execute("select public.set_consent(true,'v1') c")
        check("learner grants consent", cur.fetchone()["c"]["consent"] is True, "")
        cur.execute("select public.record_mock_result('m1',20,15,%s) r",
                    (json.dumps({"safety": {"a": 8, "c": 5}, "signs": {"a": 4, "c": 1}}),))
        check("record mock result", cur.fetchone()["r"]["score"] == 15, "")
        cur.execute("select public.record_mock_result('m2',20,17,%s) r", (json.dumps({"safety": {"a": 5, "c": 4}}),))
        cur.fetchone()
        savepoint("e"); denies(lambda: cur.execute("select public.record_mock_result('bad',20,25)"), "invalid score rejected"); revert("e")

        cur.execute("select public.my_school_data() d")
        md = cur.fetchone()["d"]
        ss = md["schoolSees"]
        check("learner sees exactly what school sees",
              ss and ss["mocks"] == 2 and float(ss["avg"]) == 80.0 and ss["band"] == "insufficient",
              ss)

        # ------------------------------------------------------- staff reporting
        claim(admin)
        cur.execute("select public.school_roster() r")
        roster = cur.fetchone()["r"]
        check("consented learner appears in roster",
              len(roster) == 1 and roster[0]["stats"]["band"] == "insufficient" and roster[0]["stats"]["mocks"] == 2,
              roster[0]["stats"] if roster else None)

        cur.execute("select public.school_overview() o")
        ov = cur.fetchone()["o"]
        check("verified count suppressed under 5",
              ov["verifiedLearners"]["suppressed"] is True and ov["verifiedLearners"]["text"] == "fewer_than_5",
              ov["verifiedLearners"])

        # ------------------------------------------------------- entitlement
        cur.execute("reset role")
        cur.execute("select exists(select 1 from private.content_keys where active) has_key")
        has_key = cur.fetchone()["has_key"]
        if has_key:
            claim(learner)
            cur.execute("select public.get_entitlement('dev-1') e")
            ent = cur.fetchone()["e"]
            lease = ent["lease"]["payload"]
            import base64
            payload = json.loads(base64.b64decode(lease).decode("utf-8"))
            check("entitlement: school source + schoolId + seat",
                  payload["source"] == "school" and payload["schoolId"] == str(school_a) and payload["seatNo"] == 1 and payload["full"],
                  {"source": payload["source"], "seat": payload["seatNo"]})
        else:
            ok("entitlement: school source + schoolId + seat", "skipped (no content key)")

        # ------------------------------------------------------- consent revoke
        claim(learner)
        cur.execute("select public.set_consent(false) c")
        check("learner revokes consent", cur.fetchone()["c"]["consent"] is False, "")
        cur.execute("select public.my_school_data() d")
        check("revoked consent hides school view from learner", cur.fetchone()["d"]["schoolSees"] is None, "")

        claim(admin)
        cur.execute("select public.school_roster() r")
        check("revoked consent removes learner from roster immediately", cur.fetchone()["r"] == [], "")

        if has_key:
            claim(learner)
            cur.execute("select public.get_entitlement('dev-1') e")
            payload = json.loads(base64.b64decode(cur.fetchone()["e"]["lease"]["payload"]).decode("utf-8"))
            check("access retained after consent withdrawal", payload["source"] == "school" and payload["full"], payload["source"])

        # ------------------------------------------------------- seat guard
        claim(admin)
        savepoint("e")
        try:
            cur.execute("select public.request_school_seat('P3ZERO')")
            fail("zero-seat school refuses new request", "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok("zero-seat school refuses new request", getattr(e, "pgcode", "?"))
        revert("e")

        # ------------------------------------------------------- RLS isolation
        claim(NON_STAFF)
        cur.execute("select count(*) n from public.mock_results")
        check("outsider sees no results (RLS)", cur.fetchone()["n"] == 0, "")
        claim(learner)
        cur.execute("select count(*) n from public.mock_results where user_id = %s", (admin,))
        check("learner sees only own results (RLS)", cur.fetchone()["n"] == 0, "")
        claim(admin)
        cur.execute("select count(*) n from public.mock_results where user_id = %s", (learner,))
        check("admin sees learner results (RLS)", cur.fetchone()["n"] == 2, "")

        revert("setup")
    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 3 learner-membership tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-52s %-4s %s" % (name, status, str(detail)[:160]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
