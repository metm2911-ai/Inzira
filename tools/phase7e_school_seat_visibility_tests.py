#!/usr/bin/env python3
"""Phase 7e tests - mandatory school-seat visibility model.

Runs on a scratch database with Phase 1-3 + 7a + 7b + 7c + 7d + 7e applied.
Covers:
  - consent columns, set_consent() and consent return fields are gone;
  - owner approval immediately makes the learner visible to owner AND
    instructors; no consent step exists;
  - pre-approval mocks/activity are excluded from stats, weak topics and
    lastActive; only activity after verified_at counts;
  - my_school_data().schoolSees matches the roster row exactly;
  - real activity is tracked via touch_last_seen; last-mock is a labelled
    fallback only when no activity timestamp exists;
  - a learner without a school seat is not in any roster;
  - leave_school_seat() ends access, frees the seat, hides the learner from RLS
    and roster; owner revoke does the same; rejoin needs a new request/approval
    and starts a new visibility window;
  - touch_last_seen is a no-op for pending/left learners.

Run:
    $env:INZIRA_PG = "postgresql://.../postgres"
    python -X utf8 tools/phase7e_school_seat_visibility_tests.py
"""
from __future__ import annotations

import base64
import json
import os
import sys

from psycopg2.extras import RealDictCursor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from school_test_harness import (  # noqa: E402
    PHASE7A, PHASE7B, PHASE7C, PHASE7D, PHASE7E, ScratchDB, claim, seed_user,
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
    cur.execute("SELECT public.get_entitlement('dev-p7e') AS e")
    ent = cur.fetchone()["e"]
    return json.loads(base64.b64decode(ent["lease"]["payload"]).decode("utf-8")), ent


def expect_error(cur, sql, params, name, code=None, text=None):
    cur.execute("SAVEPOINT e")
    try:
        cur.execute(sql, params)
        check(name, False, "unexpected success")
    except Exception as e:  # noqa: BLE001
        pgcode = getattr(e, "pgcode", "?")
        ok = (code is None or pgcode == code) and (text is None or text in str(e))
        check(name, ok, "%s %s" % (pgcode, str(e).splitlines()[0]))
    cur.execute("ROLLBACK TO SAVEPOINT e")


def same_fields(row, see):
    if not row or not see:
        return False
    st = row.get("stats") or {}
    pairs = [
        ("name", row.get("name"), see.get("name")),
        ("mocks", st.get("mocks"), see.get("mocks")),
        ("best", st.get("best"), see.get("best")),
        ("avg", st.get("avg"), see.get("avg")),
        ("band", st.get("band"), see.get("band")),
        ("weakTopics", st.get("weakTopics"), see.get("weakTopics")),
        ("lastActive", row.get("lastActive"), see.get("lastActive")),
        ("lastActiveKind", row.get("lastActiveKind"), see.get("lastActiveKind")),
    ]
    return [p for p in pairs if p[1] != p[2]]


def row_contract(r):
    st = r.get("stats") or {}
    return {
        "name": r.get("name"), "seatNo": r.get("seatNo"), "mocks": st.get("mocks"),
        "best": st.get("best"), "avg": st.get("avg"), "band": st.get("band"),
        "weakTopics": st.get("weakTopics"), "lastActive": r.get("lastActive"),
        "lastActiveKind": r.get("lastActiveKind"),
    }


def main():
    with ScratchDB(apply_files=(PHASE7A, PHASE7B, PHASE7C, PHASE7D, PHASE7E)) as db:
        conn = db.connect()
        conn.autocommit = False
        cur = conn.cursor(cursor_factory=RealDictCursor)

        # --- schema/function retirement checks ---------------------------
        cur.execute(
            """SELECT column_name FROM information_schema.columns
               WHERE table_schema='public' AND table_name='school_members'
                 AND column_name IN ('consent_at','consent_version','consent_revoked_at')"""
        )
        check("consent columns removed", cur.fetchall() == [], "")
        cur.execute(
            """SELECT to_regprocedure('public.set_consent(boolean,text)') AS s,
                      to_regprocedure('public.leave_school_seat()') AS l"""
        )
        f = cur.fetchone()
        check("set_consent dropped; leave_school_seat exists", f["s"] is None and f["l"] is not None, dict(f))

        admin = seed_user(cur, "P7E Admin", role="admin")
        owner = seed_user(cur, "P7E Owner")
        instructor = seed_user(cur, "P7E Instructor")
        learner = seed_user(cur, "P7E Learner")
        other = seed_user(cur, "P7E Other Learner")
        no_seat = seed_user(cur, "P7E No Seat")
        conn.commit()

        as_user(cur, admin)
        cur.execute(
            """SELECT public.admin_create_school(
                 'P7E', 'Seat Visibility School', %s, 'Owner', '0788000051',
                 'active', 1, now(), now() + interval '30 days', null) AS s""",
            (owner,),
        )
        school_id = cur.fetchone()["s"]["id"]
        cur.execute("SELECT public.admin_upsert_school_member(%s, %s, 'instructor', 'active', null) m",
                    (school_id, instructor))
        conn.commit()

        # Learner already used Inzira personally BEFORE joining: old mock + weak topic.
        as_user(cur, learner)
        cur.execute("SELECT public.record_mock_result('old-personal', 20, 4, %s) r",
                    ('{"safety":{"a":9,"c":1}}',))
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.mock_results SET taken_at = now() - interval '3 days' WHERE user_id=%s AND mock_id='old-personal'", (learner,))
        conn.commit()

        # No school seat yet: invisible to school, touch_last_seen no-op.
        check("unseated learner not in roster", roster_for(cur, owner) == [], "")
        as_user(cur, learner)
        cur.execute("SELECT public.touch_last_seen() AS t")
        check("touch_last_seen no-op without a seat", cur.fetchone()["t"]["updated"] == 0, "")
        as_user(cur, no_seat)
        cur.execute("SELECT public.my_school_data() AS d")
        check("unseated learner has no school data", cur.fetchone()["d"] is None, "")
        conn.commit()

        # Request seat: no consent argument/submit step, pending until owner approves.
        as_user(cur, learner)
        cur.execute("SELECT public.request_school_seat('P7E') AS r")
        req = cur.fetchone()["r"]
        check("request is pending and has no consent field",
              req["status"] == "pending" and req["verified"] is False and "consent" not in req, req)
        conn.commit()
        d = sees_for(cur, learner)
        check("pending learner still hidden from school", d["schoolSees"] is None and d["status"] == "pending", d)
        check("pending learner not in roster", roster_for(cur, owner) == [], "")
        as_user(cur, learner)
        cur.execute("SELECT public.touch_last_seen() AS t")
        check("touch_last_seen no-op while pending", cur.fetchone()["t"]["updated"] == 0, "")
        conn.commit()

        # Owner sees pending request (name only) and approves.
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        reqs = cur.fetchone()["r"]
        check("owner sees pending request (name only)", len(reqs) == 1 and reqs[0]["name"] == "P7E Learner", reqs)
        member_id = reqs[0]["memberId"]
        cur.execute("SELECT public.school_approve_learner(%s) m", (member_id,))
        appr = cur.fetchone()["m"]
        first_verified = appr["verified_at"]
        check("approval activates seat with seat_no 1",
              appr["status"] == "active" and appr["seat_no"] == 1 and appr["verified_at"] is not None, appr)
        conn.commit()

        # Immediately visible to owner AND instructor — no consent action taken.
        row_owner = [x for x in roster_for(cur, owner) if str(x["userId"]) == str(learner)]
        row_instr = [x for x in roster_for(cur, instructor) if str(x["userId"]) == str(learner)]
        check("owner sees approved learner immediately", len(row_owner) == 1, row_owner)
        check("instructor sees approved learner immediately",
              len(row_instr) == 1 and row_contract(row_instr[0]) == row_contract(row_owner[0]),
              row_instr)
        row = row_owner[0]
        check("pre-approval personal mock is excluded after approval",
              row["stats"]["mocks"] == 0 and row["stats"]["avg"] == 0 and row["stats"]["weakTopics"] == []
              and row["lastActive"] is None and row["lastActiveKind"] is None, row)
        d = sees_for(cur, learner)
        check("learner transparency matches roster (empty window) and has no consent fields",
              same_fields(row, d["schoolSees"]) == [] and "consent" not in d and "consentVersion" not in d, d)
        as_user(cur, owner)
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("RLS hides pre-approval personal mock from school staff", cur.fetchone()["n"] == 0, "")
        conn.commit()

        # Post-approval mock + weak topic + real activity.
        as_user(cur, learner)
        cur.execute("SELECT public.record_mock_result('new-1', 20, 12, %s) r",
                    ('{"safety":{"a":6,"c":2},"signs":{"a":5,"c":5}}',))
        conn.commit()
        as_user(cur, learner)
        cur.execute("SELECT public.touch_last_seen() AS t")
        t = cur.fetchone()["t"]
        check("touch_last_seen updates approved seat", t["updated"] == 1 and t["at"] is not None, t)
        conn.commit()
        row = [x for x in roster_for(cur, owner) if str(x["userId"]) == str(learner)][0]
        st = row["stats"]
        check("post-approval mock included; weak topic derived",
              st["mocks"] == 1 and float(st["avg"]) == 60.0 and st["best"] == 60
              and st["band"] == "insufficient" and st["weakTopics"] == ["safety"], st)
        check("real activity takes precedence (lastActiveKind=activity)", row["lastActiveKind"] == "activity", row["lastActiveKind"])
        d = sees_for(cur, learner)
        check("transparency matches roster (activity)", same_fields(row, d["schoolSees"]) == [], same_fields(row, d["schoolSees"]))
        conn.commit()

        # Other learner with no seat is never in roster.
        as_user(cur, other)
        cur.execute("SELECT public.record_mock_result('other', 20, 20, '{}'::jsonb) r")
        conn.commit()
        check("only seated learners appear in roster",
              [str(x["userId"]) for x in roster_for(cur, owner)] == [str(learner)], "")
        conn.commit()

        # RLS: school staff sees only post-approval rows (not the pre-approval personal mock).
        as_user(cur, owner)
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("RLS shows seated learner only post-approval mocks (1 row)", cur.fetchone()["n"] == 1, "")
        conn.commit()

        # --- learner leaves seat ------------------------------------------
        as_user(cur, learner)
        cur.execute("SELECT public.leave_school_seat() AS l")
        left = cur.fetchone()["l"]
        check("learner can leave active seat", left["ok"] is True and left["status"] == "revoked", left)
        conn.commit()
        as_user(cur, learner)
        expect_error(cur, "SELECT public.leave_school_seat()", (), "second leave has no active seat", code="22023", text="no active school seat")
        conn.commit()
        cur.execute("RESET ROLE")
        cur.execute("SELECT status, seat_no, last_seen_at, revoked_at FROM public.school_members WHERE id=%s", (member_id,))
        r = cur.fetchone()
        check("leave frees seat and clears last_seen_at", r["status"] == "revoked" and r["seat_no"] is None and r["last_seen_at"] is None and r["revoked_at"] is not None, r)
        conn.commit()
        check("left learner disappears from roster", roster_for(cur, owner) == [], "")
        d = sees_for(cur, learner)
        check("left learner my_school_data is null", d is None, d)
        p, ent = entitlement_for(cur, learner)
        check("left learner loses school access (falls back to free)",
              p["full"] is False and p["source"] == "free" and ent["content"] is None, p["source"])
        as_user(cur, owner)
        cur.execute("SELECT count(*) AS n FROM public.mock_results WHERE user_id=%s", (learner,))
        check("school staff RLS loses access after leave", cur.fetchone()["n"] == 0, "")
        conn.commit()
        as_user(cur, learner)
        cur.execute("SELECT public.touch_last_seen() AS t")
        check("touch_last_seen no-op after leave", cur.fetchone()["t"]["updated"] == 0, "")
        conn.commit()

        # Seat freed: another learner can take seat 1, then owner removes them.
        as_user(cur, other)
        cur.execute("SELECT public.request_school_seat('P7E') AS r")
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        other_mid = [x["memberId"] for x in cur.fetchone()["r"] if str(x["userId"]) == str(other)][0]
        cur.execute("SELECT public.school_approve_learner(%s) m", (other_mid,))
        chk = cur.fetchone()["m"]
        check("freed seat reused (seat_no 1)", chk["status"] == "active" and chk["seat_no"] == 1, chk)
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_revoke_learner(%s) m", (other_mid,))
        rev = cur.fetchone()["m"]
        check("owner removal revokes and clears seat", rev["status"] == "revoked" and rev["seat_no"] is None and rev["last_seen_at"] is None, rev)
        conn.commit()
        check("roster empty after owner removal", roster_for(cur, owner) == [], "")

        # --- rejoin: new request + approval + fresh visibility window ------
        as_user(cur, learner)
        cur.execute("SELECT public.request_school_seat('P7E') AS r")
        rr = cur.fetchone()["r"]
        check("left learner can request the same school again", rr["status"] == "pending" and rr["verified"] is False, rr)
        cur.execute("SELECT public.my_school_data() AS d")
        d = cur.fetchone()["d"]
        check("re-request starts pending, no seat, no old data",
              d["status"] == "pending" and d["verified"] is False and d["seatNo"] is None and d["schoolSees"] is None, d)
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        reqs = cur.fetchone()["r"]
        check("re-request appears as fresh pending request",
              len(reqs) == 1 and reqs[0]["memberId"] == member_id, reqs)
        cur.execute("SELECT public.school_approve_learner(%s) m", (member_id,))
        appr2 = cur.fetchone()["m"]
        check("re-approval starts a new visibility period (verified_at changed)",
              appr2["status"] == "active" and appr2["seat_no"] == 1 and appr2["verified_at"] != first_verified, appr2)
        conn.commit()
        row = [x for x in roster_for(cur, owner) if str(x["userId"]) == str(learner)][0]
        check("old mocks from previous seat/period excluded after rejoin",
              row["stats"]["mocks"] == 0 and row["stats"]["weakTopics"] == []
              and row["lastActive"] is None and row["lastActiveKind"] is None, row)
        conn.commit()

        # New mock after rejoin, no touch_last_seen -> lastActiveKind=mock fallback.
        as_user(cur, learner)
        cur.execute("SELECT public.record_mock_result('rejoin-1', 20, 16, %s) r",
                    ('{"signs":{"a":5,"c":5}}',))
        conn.commit()
        row = [x for x in roster_for(cur, owner) if str(x["userId"]) == str(learner)][0]
        check("new-period mock counted and last-mock fallback labelled",
              row["stats"]["mocks"] == 1 and row["lastActiveKind"] == "mock"
              and row["lastActive"] is not None, row)
        d = sees_for(cur, learner)
        check("transparency matches roster after rejoin", same_fields(row, d["schoolSees"]) == [], same_fields(row, d["schoolSees"]))
        conn.commit()

        # Final sanity: the re-joined learner is the active row and other is revoked.
        as_user(cur, owner)
        cur.execute(
            """SELECT count(*) FILTER (WHERE status='active' AND verified_at IS NOT NULL) AS active
               FROM public.school_members WHERE school_id=%s AND role='learner'""",
            (school_id,),
        )
        check("final state: one active seated learner", cur.fetchone()["active"] == 1, "")
        conn.commit()

        cur.close()
        conn.close()

    failures = sum(1 for _, s, _ in RESULTS if s != "PASS")
    print("\n== Phase 7e seat-visibility tests ==")
    for name, status, detail in RESULTS:
        print("%-64s %-4s %s" % (name, status, detail))
    print("\n%d passed, %d failed" % (len(RESULTS) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
