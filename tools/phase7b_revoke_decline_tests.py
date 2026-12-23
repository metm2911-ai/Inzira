#!/usr/bin/env python3
"""Phase 7b tests - revoke cleanup, decline request, clean re-join.

Runs against a scratch database with Phase 1-3 + Phase 7a + Phase 7b applied.
Covers:
  - owner can decline a pending request; instructor/learner cannot;
  - declining keeps the row for audit but removes it from pending requests;
  - revoking clears consent and seat number, frees the seat, removes the learner
    from the roster and ends school access (falls back to free/paid);
  - a revoked/declined learner can request the same school again, gets a clean
    pending row (no old consent, no old seat), and approval/consent work again;
  - active members cannot be declined; already-revoked members cannot be revoked.

Run:
    $env:INZIRA_PG = "postgresql://.../postgres"
    python -X utf8 tools/phase7b_revoke_decline_tests.py
"""
from __future__ import annotations

import base64
import json
import os
import sys

from psycopg2.extras import RealDictCursor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from school_test_harness import (  # noqa: E402
    PHASE7A, PHASE7B, ScratchDB, claim, seed_user, unclaim,
)

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, "PASS" if cond else "FAIL", str(detail)[:180]))


def as_user(cur, uid):
    cur.execute("RESET ROLE")
    claim(cur, uid)


def as_admin(cur):
    cur.execute("RESET ROLE")


def expect_error(cur, conn, sql, params, name, code=None, text=None):
    cur.execute("SAVEPOINT e")
    try:
        cur.execute(sql, params)
        check(name, False, "unexpected success")
    except Exception as e:  # noqa: BLE001
        pgcode = getattr(e, "pgcode", "?")
        ok = (code is None or pgcode == code) and (text is None or text in str(e))
        check(name, ok, "%s %s" % (pgcode, str(e).splitlines()[0]))
    cur.execute("ROLLBACK TO SAVEPOINT e")


def payload_for(cur, uid):
    as_user(cur, uid)
    cur.execute("SELECT public.get_entitlement('dev-p7b') AS e")
    ent = cur.fetchone()["e"]
    return json.loads(base64.b64decode(ent["lease"]["payload"]).decode("utf-8")), ent


def main():
    with ScratchDB(apply_files=(PHASE7A, PHASE7B)) as db:
        conn = db.connect()
        conn.autocommit = False
        cur = conn.cursor(cursor_factory=RealDictCursor)

        admin = seed_user(cur, "P7B Admin", role="admin")
        owner = seed_user(cur, "P7B Owner")
        instructor = seed_user(cur, "P7B Instructor")
        l1 = seed_user(cur, "P7B Learner One")
        l2 = seed_user(cur, "P7B Learner Two")
        conn.commit()

        as_user(cur, admin)
        cur.execute(
            """SELECT public.admin_create_school(
                 'P7B', 'Revoke School', %s, 'Owner', '0788000021',
                 'active', 1, now(), now() + interval '30 days', null) AS s""",
            (owner,),
        )
        school_id = cur.fetchone()["s"]["id"]
        cur.execute("SELECT public.admin_upsert_school_member(%s, %s, 'instructor', 'active', null) m",
                    (school_id, instructor))
        conn.commit()

        # --- decline pending request -------------------------------------
        as_user(cur, l1)
        cur.execute("SELECT public.request_school_seat('P7B') AS r")
        check("l1 request pending", cur.fetchone()["r"]["status"] == "pending", "")
        conn.commit()

        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        reqs = cur.fetchone()["r"]
        check("owner sees l1 pending request", len(reqs) == 1 and reqs[0]["userId"] == str(l1), reqs)
        l1_member = reqs[0]["memberId"]

        # instructor and learner cannot decline or approve
        as_user(cur, instructor)
        expect_error(cur, conn, "SELECT public.school_decline_request(%s)", (l1_member,),
                     "instructor cannot decline", code="42501")
        as_user(cur, l1)
        expect_error(cur, conn, "SELECT public.school_decline_request(%s)", (l1_member,),
                     "learner cannot decline", code="42501")

        as_user(cur, owner)
        cur.execute("SELECT public.school_decline_request(%s) m", (l1_member,))
        dec = cur.fetchone()["m"]
        check("decline marks row revoked and clears fields",
              dec["status"] == "revoked" and dec["revoked_at"] is not None
              and dec["consent_at"] is None and dec["seat_no"] is None
              and dec["verified_at"] is None, dec)
        cur.execute("SELECT public.school_requests() AS r")
        check("declined request leaves pending list", cur.fetchone()["r"] == [], "")
        conn.commit()

        # declined learner can request again (same row revived, clean)
        as_user(cur, l1)
        cur.execute("SELECT public.request_school_seat('P7B') AS r")
        check("declined learner can request again", cur.fetchone()["r"]["status"] == "pending", "")
        cur.execute(
            """SELECT id, status, verified_at, consent_at, seat_no
               FROM public.school_members WHERE user_id=%s AND role='learner'""",
            (l1,),
        )
        row = cur.fetchone()
        # Direct table read as l1 is allowed by RLS (own rows only).
        check("re-request revives same pending row, no stale fields",
              str(row["id"]) == l1_member and row["status"] == "pending"
              and row["verified_at"] is None and row["consent_at"] is None
              and row["seat_no"] is None, row)
        conn.commit()
        # decline once more to free the queue for the seat test below
        as_user(cur, owner)
        cur.execute("SELECT public.school_decline_request(%s) m", (l1_member,))
        conn.commit()

        # --- approve, consent, then revoke ---------------------------------
        as_user(cur, l2)
        cur.execute("SELECT public.request_school_seat('P7B') AS r")
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        l2_member = cur.fetchone()["r"][0]["memberId"]
        cur.execute("SELECT public.school_approve_learner(%s) m", (l2_member,))
        appr = cur.fetchone()["m"]
        check("l2 approved with seat 1", appr["status"] == "active" and appr["seat_no"] == 1, appr)
        conn.commit()

        # active member cannot be declined
        as_user(cur, owner)
        expect_error(cur, conn, "SELECT public.school_decline_request(%s)", (l2_member,),
                     "cannot decline an active member", code="22023", text="not pending")

        as_user(cur, l2)
        cur.execute("SELECT public.set_consent(true,'v1') c")
        conn.commit()
        as_user(cur, l2)
        cur.execute("SELECT public.record_mock_result('m1', 20, 15, '{}'::jsonb) r")
        conn.commit()
        p, _ = payload_for(cur, l2)
        check("l2 has school access while active/verified",
              p["full"] is True and p["source"] == "school" and p["seatNo"] == 1, p.get("source"))
        conn.commit()

        as_user(cur, owner)
        cur.execute("SELECT public.school_roster() r")
        roster = cur.fetchone()["r"]
        check("l2 appears in roster before removal", len(roster) == 1, len(roster))

        cur.execute("SELECT public.school_revoke_learner(%s) m", (l2_member,))
        rev = cur.fetchone()["m"]
        check("revoke clears consent and seat_no",
              rev["status"] == "revoked" and rev["revoked_at"] is not None
              and rev["consent_at"] is None and rev["consent_version"] is None
              and rev["seat_no"] is None, rev)
        # duplicate revoke rejected
        expect_error(cur, conn, "SELECT public.school_revoke_learner(%s)", (l2_member,),
                     "revoking an already-revoked learner rejected", code="22023", text="already revoked")
        cur.execute("SELECT public.school_roster() r")
        check("revoked learner disappears from roster", cur.fetchone()["r"] == [], "")
        cur.execute(
            """SELECT count(*) FILTER (WHERE role='learner' AND status='active' AND verified_at IS NOT NULL) AS used
               FROM public.school_members WHERE school_id=%s""",
            (school_id,),
        )
        check("revoke frees the seat", cur.fetchone()["used"] == 0, "")
        conn.commit()

        as_user(cur, owner)
        cur.execute("SELECT public.school_overview() o")
        ov = cur.fetchone()["o"]
        check("verified learners count drops back to 0", ov["verifiedLearners"]["value"] == 0, ov["verifiedLearners"])

        p, ent = payload_for(cur, l2)
        check("revoked learner loses school access (falls back to free)",
              p["full"] is False and p["source"] == "free" and ent["content"] is None,
              {"source": p["source"], "full": p["full"]})
        as_admin(cur)
        conn.commit()

        # --- rejoin: fresh request/approval, no old consent/seat ----------
        as_user(cur, l2)
        cur.execute("SELECT public.request_school_seat('P7B') AS r")
        check("revoked learner can re-request same school", cur.fetchone()["r"]["status"] == "pending", "")
        cur.execute("SELECT public.my_school_data() d")
        md = cur.fetchone()["d"]
        check("re-request starts unverified, unconsented, no seat",
              md["status"] == "pending" and md["verified"] is False and md["consent"] is False
              and md["seatNo"] is None and md["schoolSees"] is None, md)
        conn.commit()

        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        reqs = cur.fetchone()["r"]
        check("re-request appears as a fresh pending request",
              len(reqs) == 1 and reqs[0]["memberId"] == l2_member, reqs)
        cur.execute("SELECT public.school_approve_learner(%s) m", (l2_member,))
        appr2 = cur.fetchone()["m"]
        check("re-approved with seat 1, still no old consent",
              appr2["status"] == "active" and appr2["seat_no"] == 1 and appr2["consent_at"] is None, appr2)
        cur.execute("SELECT public.school_roster() r")
        check("re-approved learner hidden until fresh consent", cur.fetchone()["r"] == [], "")
        conn.commit()

        p, _ = payload_for(cur, l2)
        check("membership access returns after re-approval", p["full"] is True and p["source"] == "school", p.get("source"))
        as_admin(cur)
        conn.commit()

        as_user(cur, l2)
        cur.execute("SELECT public.set_consent(true,'v1') c")
        check("fresh consent accepted", cur.fetchone()["c"]["consent"] is True, "")
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_roster() r")
        roster = cur.fetchone()["r"]
        check("re-consented learner appears in roster again",
              len(roster) == 1 and roster[0]["seatNo"] == 1 and roster[0]["name"] == "P7B Learner Two",
              roster)
        conn.commit()

        cur.close()
        conn.close()

    failures = sum(1 for _, s, _ in RESULTS if s != "PASS")
    print("\n== Phase 7b revoke/decline/rejoin tests ==")
    for name, status, detail in RESULTS:
        print("%-58s %-4s %s" % (name, status, detail))
    print("\n%d passed, %d failed" % (len(RESULTS) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
