#!/usr/bin/env python3
"""Phase 7a tests - school seat approval concurrency fix.

Creates a throwaway scratch database (see school_test_harness.py), applies the
real Phase 1-3 migrations plus 2026-12-23-phase7a-school-seat-lock.sql, and
tests:
  - two concurrent approvals for the last seat serialize on the school row;
  - the loser gets 'no free seat' and the seat count never exceeds allocation;
  - only pending requests can be approved;
  - the school must still be active / unexpired at approval time;
  - the unique active-seat index exists and rejects duplicate seat numbers.

Run:
    $env:INZIRA_PG = "postgresql://.../postgres"
    python -X utf8 tools/phase7a_seat_lock_tests.py
"""
from __future__ import annotations

import os
import sys
import threading

import psycopg2
from psycopg2.extras import RealDictCursor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from school_test_harness import (  # noqa: E402
    PHASE7A, ScratchDB, claim, seed_user, unclaim,
)

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, "PASS" if cond else "FAIL", str(detail)[:180]))


def approve(conn, uid, member_id):
    """Call school_approve_learner as the authenticated admin; returns (ok, payload)."""
    cur = conn.cursor(cursor_factory=RealDictCursor)
    claim(cur, uid)
    try:
        cur.execute("SELECT public.school_approve_learner(%s) AS m", (member_id,))
        row = cur.fetchone()["m"]
        conn.commit()
        return True, row
    except Exception as e:  # noqa: BLE001
        conn.rollback()
        return False, (getattr(e, "pgcode", "?"), str(e))


def main():
    with ScratchDB(apply_files=(PHASE7A,)) as db:
        setup = db.connect()
        setup.autocommit = False
        cur = setup.cursor(cursor_factory=RealDictCursor)
        admin = seed_user(cur, "P7A Admin", role="admin")
        l1 = seed_user(cur, "P7A Learner One")
        l2 = seed_user(cur, "P7A Learner Two")
        l3 = seed_user(cur, "P7A Learner Three")
        setup.commit()

        # Create a 1-seat active school (admin is also its owner).
        claim(cur, admin)
        cur.execute(
            """SELECT public.admin_create_school(
                 'P7A', 'Seat Lock School', %s, 'Owner', '0788000011',
                 'active', 1, now(), now() + interval '30 days', null) AS s""",
            (admin,),
        )
        school = cur.fetchone()["s"]
        school_id = school["id"]
        setup.commit()

        # Two learners request the single seat; both requests are pending.
        for learner in (l1, l2, l3):
            cur.execute("RESET ROLE")
            claim(cur, learner)
            cur.execute("SELECT public.request_school_seat('P7A') AS r")
            assert cur.fetchone()["r"]["status"] == "pending"
            setup.commit()
        cur.execute("RESET ROLE")
        claim(cur, admin)
        cur.execute("SELECT public.school_requests() AS r")
        reqs = {r["userId"]: r["memberId"] for r in cur.fetchone()["r"]}
        setup.commit()
        check("three pending requests queued", len(reqs) == 3 and str(l3) in reqs, len(reqs))

        # --- deterministic concurrency: A approves one and holds the tx open;
        # B tries to approve another while A is uncommitted. With the row lock,
        # B must block (lock timeout) instead of also claiming the seat.
        b_attempting = threading.Event()
        out = {}

        # Use an explicit transaction so A can be held open after approval.
        conn_a = db.connect()
        conn_a.autocommit = False
        cur_a = conn_a.cursor(cursor_factory=RealDictCursor)
        claim(cur_a, admin)
        cur_a.execute("SELECT public.school_approve_learner(%s) AS m", (reqs[str(l1)],))
        row_a = cur_a.fetchone()["m"]
        out["a"] = ("ok", row_a)

        def worker_b():
            c = db.connect()
            c.autocommit = False
            try:
                k = c.cursor(cursor_factory=RealDictCursor)
                claim(k, admin)
                k.execute("SET LOCAL lock_timeout = '900ms'")
                b_attempting.set()
                try:
                    k.execute("SELECT public.school_approve_learner(%s) AS m", (reqs[str(l2)],))
                    out["b"] = ("ok", k.fetchone()["m"])
                    c.commit()
                except Exception as e:  # noqa: BLE001
                    c.rollback()
                    out["b"] = ("err", getattr(e, "pgcode", "?"), str(e))
            finally:
                c.close()

        tb = threading.Thread(target=worker_b)
        tb.start()
        b_attempting.wait(5)
        tb.join(10)
        # Now release A.
        conn_a.commit()
        cur_a.close()
        conn_a.close()

        b = out.get("b")
        check("approval A succeeded while holding the school lock",
              out.get("a", (None,))[0] == "ok" and out["a"][1]["seat_no"] == 1,
              out.get("a"))
        check("concurrent approval B blocked on the school lock",
              bool(b) and b[0] == "err" and b[1] == "55P03",
              b)

        # Retry B after A committed: now it must lose cleanly with 'no free seat'.
        conn_b = db.connect()
        ok_b, res_b = approve(conn_b, admin, reqs[str(l2)])
        conn_b.close()
        check("retry after commit is rejected with no free seat",
              not ok_b and res_b[0] == "22023" and "no free seat" in res_b[1],
              res_b)

        # Verify final state: exactly one active/verified learner, seat_no 1.
        cur.execute("RESET ROLE")
        cur.execute(
            """SELECT count(*) FILTER (WHERE status='active' AND verified_at IS NOT NULL) AS active,
                      count(*) FILTER (WHERE status='pending') AS pending,
                      max(seat_no) FILTER (WHERE status='active' AND verified_at IS NOT NULL) AS seat
               FROM public.school_members WHERE school_id=%s AND role='learner'""",
            (school_id,),
        )
        st = cur.fetchone()
        check("one active seat only, other request still pending",
              st["active"] == 1 and st["pending"] == 2 and st["seat"] == 1, dict(st))
        setup.commit()

        # Re-approving an already active member must fail (pending guard).
        claim(cur, admin)
        cur.execute("SAVEPOINT e")
        try:
            cur.execute("SELECT public.school_approve_learner(%s)", (reqs[str(l1)],))
            check("re-approving active member rejected", False, "unexpected success")
        except Exception as e:  # noqa: BLE001
            check("re-approving active member rejected",
                  getattr(e, "pgcode", "?") == "22023" and "not pending" in str(e), str(e))
            cur.execute("ROLLBACK TO SAVEPOINT e")
        setup.commit()

        # Unique active-seat index exists and blocks a duplicate seat number.
        cur.execute("RESET ROLE")
        cur.execute("SELECT to_regclass('public.school_members_active_seat_uniq') AS idx")
        check("active seat unique index exists", cur.fetchone()["idx"] is not None, "")
        # Give L3 a pending row a bogus duplicate seat_no equal to the active seat
        # by promoting it outside the function, to prove the index itself bites.
        cur.execute("SAVEPOINT e")
        try:
            cur.execute(
                """UPDATE public.school_members
                      SET status='active', verified_at=now(), seat_no=1
                    WHERE id=%s""",
                (reqs[str(l3)],),
            )
            check("duplicate active seat number rejected by index", False, "unexpected success")
        except Exception as e:  # noqa: BLE001
            check("duplicate active seat number rejected by index",
                  getattr(e, "pgcode", "?") == "23505", str(e))
            cur.execute("ROLLBACK TO SAVEPOINT e")
        setup.commit()

        # Approval checks school active/expiry at the moment of approval.
        cur.execute("RESET ROLE")
        claim(cur, admin)
        cur.execute("SELECT public.admin_create_school('P7B','Suspended School',%s,'Owner','0788000012','active',5,now(),now()+interval '30 days',null) AS s", (admin,))
        sid_b = cur.fetchone()["s"]["id"]
        setup.commit()
        cur.execute("RESET ROLE")
        l4 = seed_user(cur, "P7A Learner Four")
        setup.commit()
        claim(cur, l4)
        cur.execute("SELECT public.request_school_seat('P7B') AS r")
        setup.commit()
        cur.execute("RESET ROLE")
        cur.execute(
            """SELECT id FROM public.school_members
               WHERE school_id=%s AND user_id=%s AND role='learner'""",
            (sid_b, l4),
        )
        m4 = cur.fetchone()["id"]
        cur.execute("UPDATE public.schools SET status='suspended' WHERE id=%s", (sid_b,))
        setup.commit()
        conn4 = db.connect()
        ok4, res4 = approve(conn4, admin, m4)
        conn4.close()
        check("suspended school cannot approve a request",
              not ok4 and res4[0] == "22023" and "school not active" in res4[1], res4)

        setup.close()

    failures = sum(1 for _, s, _ in RESULTS if s != "PASS")
    print("\n== Phase 7a seat-lock tests ==")
    for name, status, detail in RESULTS:
        print("%-58s %-4s %s" % (name, status, detail))
    print("\n%d passed, %d failed" % (len(RESULTS) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
