#!/usr/bin/env python3
"""Phase 7f tests - pause school visibility when licence is suspended/expired.

Scratch DB with Phase 1-3 + 7a-7f applied. Covers:
  - active school: learner entitlement/full, roster/my_school_data visible,
    school staff RLS sees post-approval mock_results;
  - suspended school: entitlement free/no content, licenceActive=false,
    schoolSees=null, roster=[], requests=[], overview hides verified count,
    RLS mock_results returns 0, touch_last_seen no-op;
  - expiry in the past behaves the same;
  - reactivating/extending restores visibility/entitlement/RLS automatically;
  - seat/membership records are preserved while paused.

Run:
    $env:INZIRA_PG = "postgresql://.../postgres"
    python -X utf8 tools/phase7f_school_licence_visibility_tests.py
"""
from __future__ import annotations

import base64
import json
import os
import sys

from psycopg2.extras import RealDictCursor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from school_test_harness import (  # noqa: E402
    PHASE7A, PHASE7B, PHASE7C, PHASE7D, PHASE7E, PHASE7F,
    ScratchDB, claim, seed_user,
)

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, "PASS" if cond else "FAIL", str(detail)[:220]))


def as_user(cur, uid):
    cur.execute("RESET ROLE")
    claim(cur, uid)


def roster_for(cur, uid):
    as_user(cur, uid)
    cur.execute("SELECT public.school_roster() AS r")
    return cur.fetchone()["r"]


def sees_for(cur, uid):
    as_user(cur, uid)
    cur.execute("SELECT public.my_school_data() AS d")
    return cur.fetchone()["d"]


def entitlement_for(cur, uid):
    as_user(cur, uid)
    cur.execute("SELECT public.get_entitlement('dev-p7f') AS e")
    ent = cur.fetchone()["e"]
    return json.loads(base64.b64decode(ent["lease"]["payload"]).decode("utf-8")), ent


def main():
    with ScratchDB(apply_files=(PHASE7A, PHASE7B, PHASE7C, PHASE7D, PHASE7E, PHASE7F)) as db:
        conn = db.connect()
        conn.autocommit = False
        cur = conn.cursor(cursor_factory=RealDictCursor)

        admin = seed_user(cur, "P7F Admin", role="admin")
        owner = seed_user(cur, "P7F Owner")
        instructor = seed_user(cur, "P7F Instructor")
        learner = seed_user(cur, "P7F Learner")
        pending = seed_user(cur, "P7F Pending")
        conn.commit()

        as_user(cur, admin)
        cur.execute(
            """SELECT public.admin_create_school(
                 'P7F', 'Licence School', %s, 'Owner', '0788000061',
                 'active', 2, now(), now() + interval '30 days', null) AS s""",
            (owner,),
        )
        school_id = cur.fetchone()["s"]["id"]
        cur.execute("SELECT public.admin_upsert_school_member(%s, %s, 'instructor', 'active', null) m",
                    (school_id, instructor))
        conn.commit()

        # learner requests -> approved -> post-approval mock.
        as_user(cur, learner)
        cur.execute("SELECT public.request_school_seat('P7F') AS r")
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        mid = cur.fetchone()["r"][0]["memberId"]
        cur.execute("SELECT public.school_approve_learner(%s) m", (mid,))
        conn.commit()
        as_user(cur, learner)
        cur.execute("SELECT public.record_mock_result('m1', 20, 16, %s) r", ('{"signs":{"a":5,"c":4}}',))
        conn.commit()
        as_user(cur, pending)
        cur.execute("SELECT public.request_school_seat('P7F') AS r")
        conn.commit()

        # --- active baseline --------------------------------------------
        p, ent = entitlement_for(cur, learner)
        check("active: learner gets school entitlement", p["full"] and p["source"] == "school" and ent["content"] is not None, p["source"])
        check("active: roster has learner", len(roster_for(cur, owner)) == 1, "")
        d = sees_for(cur, learner)
        check("active: my_school_data licenceActive=true + schoolSees",
              d["licenceActive"] is True and d["schoolSees"] is not None and d["schoolSees"]["mocks"] == 1, d)
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        check("active: owner sees pending request", len(cur.fetchone()["r"]) == 1, "")
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("active: staff RLS sees learner mock", cur.fetchone()["n"] == 1, "")
        cur.execute("SELECT public.school_overview() AS o")
        ov = cur.fetchone()["o"]
        check("active: overview licenceActive true + verified suppressed",
              ov["licenceActive"] is True and ov["verifiedLearners"]["suppressed"] is True, ov)
        conn.commit()

        # --- suspend school ---------------------------------------------
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.schools SET status='suspended' WHERE id=%s", (school_id,))
        conn.commit()

        p, ent = entitlement_for(cur, learner)
        check("suspended: learner entitlement drops to free", (not p["full"]) and p["source"] == "free" and ent["content"] is None, p.get("source"))
        d = sees_for(cur, learner)
        check("suspended: my_school_data licenceActive=false + schoolSees null",
              d["licenceActive"] is False and d["schoolSees"] is None and d["status"] == "active" and d["seatNo"] == 1, d)
        as_user(cur, learner)
        cur.execute("SELECT public.touch_last_seen() AS t")
        check("suspended: touch_last_seen no-op", cur.fetchone()["t"]["updated"] == 0, "")
        conn.commit()
        check("suspended: owner roster empty", roster_for(cur, owner) == [], "")
        check("suspended: instructor roster empty", roster_for(cur, instructor) == [], "")
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        check("suspended: owner requests empty", cur.fetchone()["r"] == [], "")
        cur.execute("SELECT public.school_overview() AS o")
        ov = cur.fetchone()["o"]
        check("suspended: overview licenceActive=false + verifiedLearners null",
              ov["licenceActive"] is False and ov["verifiedLearners"] is None and ov["school"]["status"] == "suspended", ov)
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("suspended: staff RLS sees 0 mocks", cur.fetchone()["n"] == 0, "")
        conn.commit()
        # records preserved for audit/renewal
        cur.execute("RESET ROLE")
        cur.execute("SELECT status, seat_no FROM public.school_members WHERE id=%s", (mid,))
        row = cur.fetchone()
        check("suspended: membership/seat preserved for renewal", row["status"] == "active" and row["seat_no"] == 1, row)
        conn.commit()

        # --- reactivate restores ----------------------------------------
        cur.execute("UPDATE public.schools SET status='active' WHERE id=%s", (school_id,))
        conn.commit()
        p, ent = entitlement_for(cur, learner)
        check("reactivated: entitlement restored", p["full"] and p["source"] == "school" and ent["content"] is not None, p["source"])
        d = sees_for(cur, learner)
        check("reactivated: my_school_data visibility restored",
              d["licenceActive"] is True and d["schoolSees"] is not None and d["schoolSees"]["mocks"] == 1, d)
        check("reactivated: roster restored", len(roster_for(cur, owner)) == 1, "")
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        check("reactivated: pending request visible again", len(cur.fetchone()["r"]) == 1, "")
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("reactivated: staff RLS restored", cur.fetchone()["n"] == 1, "")
        conn.commit()

        # --- expire school ----------------------------------------------
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.schools SET expires_at = now() - interval '1 day' WHERE id=%s", (school_id,))
        conn.commit()
        p, ent = entitlement_for(cur, learner)
        check("expired: learner entitlement free", (not p["full"]) and p["source"] == "free" and ent["content"] is None, p.get("source"))
        d = sees_for(cur, learner)
        check("expired: my_school_data licenceActive=false + schoolSees null",
              d["licenceActive"] is False and d["schoolSees"] is None, d)
        check("expired: roster empty", roster_for(cur, owner) == [], "")
        as_user(cur, owner)
        cur.execute("SELECT public.school_overview() AS o")
        ov = cur.fetchone()["o"]
        check("expired: overview licenceActive=false + verified null",
              ov["licenceActive"] is False and ov["verifiedLearners"] is None, ov)
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("expired: staff RLS sees 0 mocks", cur.fetchone()["n"] == 0, "")
        conn.commit()

        # --- extend expiry restores -------------------------------------
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.schools SET expires_at = now() + interval '30 days' WHERE id=%s", (school_id,))
        conn.commit()
        check("extended: roster restored", len(roster_for(cur, owner)) == 1, "")
        p, _ = entitlement_for(cur, learner)
        check("extended: entitlement restored", p["full"] and p["source"] == "school", p["source"])

        cur.close()
        conn.close()

    failures = sum(1 for _, s, _ in RESULTS if s != "PASS")
    print("\n== Phase 7f licence-visibility tests ==")
    for name, status, detail in RESULTS:
        print("%-64s %-4s %s" % (name, status, detail))
    print("\n%d passed, %d failed" % (len(RESULTS) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
