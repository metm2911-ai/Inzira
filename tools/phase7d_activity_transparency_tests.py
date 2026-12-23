#!/usr/bin/env python3
"""Phase 7d tests - real activity timestamp + consent-scoped reporting.

Runs on a scratch database with Phase 1-3 + 7a + 7b + 7c + 7d applied.
Covers:
  - mocks taken before consent are excluded from roster stats and weak topics;
  - learner_stats_since scopes metrics to consent_at;
  - touch_last_seen() only updates active, verified, consented learners and
    lastActiveKind becomes 'activity';
  - a learner with no activity timestamp falls back to last-mock date with
    lastActiveKind='mock' (the client labels this "Last mock");
  - the learner's schoolSees matches the roster row field-for-field;
  - withdrawing consent clears last_seen_at / hides everything; re-consenting
    starts a fresh stats/activity window.

Run:
    $env:INZIRA_PG = "postgresql://.../postgres"
    python -X utf8 tools/phase7d_activity_transparency_tests.py
"""
from __future__ import annotations

import os
import sys

from psycopg2.extras import RealDictCursor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from school_test_harness import (  # noqa: E402
    PHASE7A, PHASE7B, PHASE7C, PHASE7D, ScratchDB, claim, seed_user,
)

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, "PASS" if cond else "FAIL", str(detail)[:200]))


def as_user(cur, uid):
    cur.execute("RESET ROLE")
    claim(cur, uid)


def roster_for(cur, owner):
    as_user(cur, owner)
    cur.execute("SELECT public.school_roster() AS r")
    return cur.fetchone()["r"]


def sees_for(cur, learner):
    as_user(cur, learner)
    cur.execute("SELECT public.my_school_data() AS d")
    return cur.fetchone()["d"]


def same_fields(roster_row, school_sees):
    if not roster_row or not school_sees:
        return False
    st = roster_row.get("stats") or {}
    pairs = [
        ("name", roster_row.get("name"), school_sees.get("name")),
        ("mocks", st.get("mocks"), school_sees.get("mocks")),
        ("best", st.get("best"), school_sees.get("best")),
        ("avg", st.get("avg"), school_sees.get("avg")),
        ("band", st.get("band"), school_sees.get("band")),
        ("weakTopics", st.get("weakTopics"), school_sees.get("weakTopics")),
        ("lastActive", roster_row.get("lastActive"), school_sees.get("lastActive")),
        ("lastActiveKind", roster_row.get("lastActiveKind"), school_sees.get("lastActiveKind")),
    ]
    return [p for p in pairs if p[1] != p[2]]


def main():
    with ScratchDB(apply_files=(PHASE7A, PHASE7B, PHASE7C, PHASE7D)) as db:
        conn = db.connect()
        conn.autocommit = False
        cur = conn.cursor(cursor_factory=RealDictCursor)

        admin = seed_user(cur, "P7D Admin", role="admin")
        owner = seed_user(cur, "P7D Owner")
        l1 = seed_user(cur, "P7D Learner One")
        l2 = seed_user(cur, "")  # blank name -> roster fallback "Umunyeshuri"
        conn.commit()

        as_user(cur, admin)
        cur.execute(
            """SELECT public.admin_create_school(
                 'P7D', 'Activity School', %s, 'Owner', '0788000041',
                 'active', 2, now(), now() + interval '30 days', null) AS s""",
            (owner,),
        )
        school_id = cur.fetchone()["s"]["id"]
        conn.commit()

        # Helper to enqueue and approve a learner, returning member id.
        def enroll(learner):
            as_user(cur, learner)
            cur.execute("SELECT public.request_school_seat('P7D') AS r")
            conn.commit()
            as_user(cur, owner)
            cur.execute("SELECT public.school_requests() AS r")
            mid = [x["memberId"] for x in cur.fetchone()["r"]
                   if str(x["userId"]) == str(learner)][0]
            cur.execute("SELECT public.school_approve_learner(%s) m", (mid,))
            conn.commit()
            return mid

        mid1 = enroll(l1)
        mid2 = enroll(l2)

        # l1 takes a mock BEFORE consent (backdate it so it is unambiguously
        # outside the consent window).
        as_user(cur, l1)
        cur.execute("SELECT public.record_mock_result('pre', 20, 5, %s) r",
                    ('{"safety":{"a":8,"c":1}}',))
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.mock_results SET taken_at = now() - interval '2 hours' WHERE user_id=%s", (l1,))
        conn.commit()

        # Before consent: hidden from roster, touch_last_seen does nothing.
        check("roster hides unconsented learner", roster_for(cur, owner) == [], "")
        d = sees_for(cur, l1)
        check("schoolSees null before consent", d["schoolSees"] is None and d["consent"] is False, d.get("schoolSees"))
        as_user(cur, l1)
        cur.execute("SELECT public.touch_last_seen() AS t")
        t = cur.fetchone()["t"]
        check("touch_last_seen is a no-op before consent", t["updated"] == 0 and t["at"] is None, t)
        conn.commit()

        # l1 grants consent; old mock must not appear.
        as_user(cur, l1)
        cur.execute("SELECT public.set_consent(true, 'v1') c")
        conn.commit()
        r = roster_for(cur, owner)
        row1 = r[0] if r else None
        check("pre-consent mock excluded after consent",
              row1 is not None and row1["stats"]["mocks"] == 0 and row1["stats"]["avg"] == 0
              and row1["stats"]["band"] == "no_data" and row1["stats"]["weakTopics"] == [],
              row1)
        check("no activity and no post-consent mock -> lastActive null",
              row1["lastActive"] is None and row1["lastActiveKind"] is None, row1)
        d1 = sees_for(cur, l1)
        check("transparency matches roster (empty window)", same_fields(row1, d1["schoolSees"]) == [], same_fields(row1, d1["schoolSees"]))
        conn.commit()

        # l1 records a post-consent mock with a weak topic.
        as_user(cur, l1)
        cur.execute("SELECT public.record_mock_result('post', 20, 12, %s) r",
                    ('{"safety":{"a":6,"c":2},"signs":{"a":5,"c":5}}',))
        conn.commit()
        r = roster_for(cur, owner)
        row1 = r[0] if r else None
        st = row1["stats"] if row1 else {}
        check("post-consent mock counted; weak topic derived",
              st.get("mocks") == 1 and float(st.get("avg")) == 60.0 and float(st.get("best")) == 60
              and st.get("band") == "insufficient" and st.get("weakTopics") == ["safety"], st)
        check("without touch_last_seen, lastActive falls back to last mock",
              row1["lastActiveKind"] == "mock" and row1["lastActive"] is not None, row1.get("lastActiveKind"))
        d1 = sees_for(cur, l1)
        check("transparency matches roster (mock fallback)", same_fields(row1, d1["schoolSees"]) == [], same_fields(row1, d1["schoolSees"]))
        conn.commit()

        # Now real activity: touch_last_seen moves l1 to 'activity'.
        as_user(cur, l1)
        cur.execute("SELECT public.touch_last_seen() AS t")
        t = cur.fetchone()["t"]
        check("touch_last_seen updates consented learner", t["updated"] == 1 and t["at"] is not None, t)
        conn.commit()
        r = roster_for(cur, owner)
        row1 = [x for x in r if str(x["userId"]) == str(l1)][0]
        check("real activity timestamp takes precedence (kind=activity)",
              row1["lastActiveKind"] == "activity" and row1["lastActive"] is not None, row1.get("lastActiveKind"))
        d1 = sees_for(cur, l1)
        check("transparency matches roster (activity)", same_fields(row1, d1["schoolSees"]) == [], same_fields(row1, d1["schoolSees"]))
        conn.commit()

        # l2: consent + post-consent mock, but never touch_last_seen -> mock fallback;
        # blank display name falls back identically in both views.
        as_user(cur, l2)
        cur.execute("SELECT public.set_consent(true, 'v1') c")
        conn.commit()
        as_user(cur, l2)
        cur.execute("SELECT public.record_mock_result('l2m', 20, 16, %s) r",
                    ('{"signs":{"a":5,"c":5}}',))
        conn.commit()
        r = roster_for(cur, owner)
        row2 = [x for x in r if str(x["userId"]) == str(l2)][0]
        check("l2 mock fallback labelled kind=mock and name fallback used",
              row2["lastActiveKind"] == "mock" and row2["name"] == "Umunyeshuri"
              and row2["stats"]["mocks"] == 1, row2)
        d2 = sees_for(cur, l2)
        check("transparency matches roster for l2 (name/fallback)",
              same_fields(row2, d2["schoolSees"]) == [], same_fields(row2, d2["schoolSees"]))
        conn.commit()

        # Withdraw consent clears last_seen_at, hides and stops presence updates.
        as_user(cur, l1)
        cur.execute("SELECT public.set_consent(false) c")
        conn.commit()
        cur.execute("RESET ROLE")
        cur.execute("SELECT last_seen_at FROM public.school_members WHERE id=%s", (mid1,))
        check("consent withdrawal clears last_seen_at", cur.fetchone()["last_seen_at"] is None, "")
        conn.commit()
        r = roster_for(cur, owner)
        check("withdrawn learner disappears; other learner remains",
              len(r) == 1 and str(r[0]["userId"]) == str(l2), [x["name"] for x in r])
        check("withdrawn learner schoolSees null", sees_for(cur, l1)["schoolSees"] is None, "")
        as_user(cur, l1)
        cur.execute("SELECT public.touch_last_seen() AS t")
        check("touch_last_seen is a no-op after withdrawal", cur.fetchone()["t"]["updated"] == 0, "")
        conn.commit()

        # Re-grant: fresh window; the earlier post-consent mock is excluded.
        as_user(cur, l1)
        cur.execute("SELECT public.set_consent(true, 'v1') c")
        conn.commit()
        r = roster_for(cur, owner)
        row1 = [x for x in r if str(x["userId"]) == str(l1)][0]
        check("re-consent starts fresh stats + activity window",
              row1["stats"]["mocks"] == 0 and row1["lastActive"] is None
              and row1["lastActiveKind"] is None, row1)
        conn.commit()

        # Old helper learner_stats (all-time) still works for admin/diagnostics.
        cur.execute("RESET ROLE")
        cur.execute("SELECT public.learner_stats(%s) s", (l1,))
        s = cur.fetchone()["s"]
        check("legacy learner_stats all-time remains intact", s["mocks"] == 2, s)
        conn.commit()

        cur.close()
        conn.close()

    failures = sum(1 for _, s, _ in RESULTS if s != "PASS")
    print("\n== Phase 7d activity/transparency tests ==")
    for name, status, detail in RESULTS:
        print("%-60s %-4s %s" % (name, status, detail))
    print("\n%d passed, %d failed" % (len(RESULTS) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
