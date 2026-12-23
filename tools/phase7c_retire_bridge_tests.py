#!/usr/bin/env python3
"""Phase 7c tests - retire the legacy school-code bridge.

Boots a scratch database with Phase 1-3 + 7a + 7b, proves the old bridge works
before applying 7c, then applies 2026-12-23-phase7c-retire-school-bridge.sql and
checks:
  - school_code_info() and redeem_school_code() are gone;
  - a legacy profile with profiles.school_code set no longer gets school access
    or premium corrections;
  - an active verified school member still gets full access + corrections;
  - paid and free users are unchanged;
  - suspended school membership loses access and corrections;
  - school_overview() no longer returns legacy attributed/active7 counts.

Run:
    $env:INZIRA_PG = "postgresql://.../postgres"
    python -X utf8 tools/phase7c_retire_bridge_tests.py
"""
from __future__ import annotations

import base64
import json
import os
import sys

from psycopg2.extras import RealDictCursor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from school_test_harness import (  # noqa: E402
    MIG, PHASE7A, PHASE7B, PHASE7C, ScratchDB, claim, seed_user,
)

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, "PASS" if cond else "FAIL", str(detail)[:180]))


def as_user(cur, uid):
    cur.execute("RESET ROLE")
    claim(cur, uid)


def payload(cur, uid):
    as_user(cur, uid)
    cur.execute("SELECT public.get_entitlement('dev-p7c') AS e")
    ent = cur.fetchone()["e"]
    return json.loads(base64.b64decode(ent["lease"]["payload"]).decode("utf-8")), ent


def corrections(cur, uid):
    as_user(cur, uid)
    cur.execute("SELECT public.get_corrections() AS c")
    return cur.fetchone()["c"]


def main():
    with ScratchDB(apply_files=(PHASE7A, PHASE7B)) as db:
        conn = db.connect()
        conn.autocommit = False
        cur = conn.cursor(cursor_factory=RealDictCursor)

        admin = seed_user(cur, "P7C Admin", role="admin")
        owner = seed_user(cur, "P7C Owner")
        legacy = seed_user(cur, "P7C Legacy", school_code="KIGALI01")
        member = seed_user(cur, "P7C Member")
        paid = seed_user(cur, "P7C Paid", plan="full", plan_expires="2030-01-01T00:00:00+00:00")
        free = seed_user(cur, "P7C Free")
        conn.commit()
        cur.execute("SET TIME ZONE 'UTC'")

        # Small fixture for corrections/materials/hidden tier filtering.
        cur.execute(
            """INSERT INTO public.app_settings (key, value) VALUES
                 ('free_question_ids', '["Q1"]'::jsonb),
                 ('learning_materials_enabled', 'false'::jsonb)
               ON CONFLICT (key) DO UPDATE SET value = excluded.value"""
        )
        cur.execute(
            """INSERT INTO public.question_corrections (question_id, fields, status) VALUES
                 ('Q1', '{"answer": 1}'::jsonb, 'approved'),
                 ('Q2', '{"answer": 2}'::jsonb, 'approved')"""
        )
        cur.execute(
            """INSERT INTO public.question_reviews
                 (question_id, question_status, material_status, material_lesson, material_block, material_article, hidden)
               VALUES
                 ('Q1', 'approved', 'approved', 'L1', 'b1', 'Art 1', false),
                 ('Q2', 'approved', 'approved', 'L2', 'b2', 'Art 2', false),
                 ('Q3', 'pending', 'unverified', null, null, null, true)"""
        )
        conn.commit()

        as_user(cur, admin)
        cur.execute(
            """SELECT public.admin_create_school(
                 'P7C', 'Bridge Test School', %s, 'Owner', '0788000031',
                 'active', 5, now(), now() + interval '30 days', null) AS s""",
            (owner,),
        )
        school_id = cur.fetchone()["s"]["id"]
        conn.commit()

        as_user(cur, member)
        cur.execute("SELECT public.request_school_seat('P7C') AS r")
        conn.commit()
        as_user(cur, owner)
        cur.execute("SELECT public.school_requests() AS r")
        member_row = cur.fetchone()["r"][0]["memberId"]
        cur.execute("SELECT public.school_approve_learner(%s) m", (member_row,))
        conn.commit()

        # --- baseline: legacy bridge works before 7c ----------------------
        as_user(cur, legacy)
        cur.execute("SELECT public.redeem_school_code('KIGALI01') AS r")
        check("baseline: legacy redeem works", cur.fetchone()["r"]["ok"] is True, "")
        conn.commit()
        p, ent = payload(cur, legacy)
        check("baseline: legacy profile gets school access with no seat/consent",
              p["full"] is True and p["source"] == "school" and p["seatNo"] is None
              and p["schoolId"] is None and ent["content"] is not None,
              {"source": p["source"], "seat": p["seatNo"], "schoolId": p["schoolId"]})
        conn.commit()
        c = corrections(cur, legacy)
        check("baseline: legacy profile gets premium corrections",
              [x["id"] for x in c["corrections"]] == ["Q1", "Q2"] and c["hidden"] == ["Q3"],
              c)
        conn.commit()
        cur.execute("SELECT to_regprocedure('public.school_code_info(text)') AS f")
        check("baseline: bridge functions exist",
              cur.fetchone()["f"] is not None, "")

        # Put a legacy school_code on the test school's code as well, to prove
        # school_overview no longer counts it.
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.profiles SET school_code='P7C' WHERE id=%s", (legacy,))
        conn.commit()

        # --- apply Phase 7c inside this scratch DB ------------------------
        with open(os.path.join(MIG, PHASE7C), encoding="utf-8") as fh:
            cur.execute(fh.read())
        conn.commit()

        cur.execute("SELECT to_regprocedure('public.school_code_info(text)') AS a, to_regprocedure('public.redeem_school_code(text)') AS b")
        r = cur.fetchone()
        check("school_code_info() and redeem_school_code() dropped",
              r["a"] is None and r["b"] is None, dict(r))

        # Legacy profile: still has school_code in profiles, but no access.
        p, ent = payload(cur, legacy)
        check("legacy profile no longer gets school access",
              p["full"] is False and p["source"] == "free" and ent["content"] is None,
              {"source": p["source"], "full": p["full"]})
        conn.commit()
        c = corrections(cur, legacy)
        check("legacy profile no longer gets premium corrections",
              [x["id"] for x in c["corrections"]] == ["Q1"] and c["hidden"] == [],
              c)
        conn.commit()

        # Verified member still works, with bridge-independent membership.
        p, ent = payload(cur, member)
        check("verified member retains school access",
              p["full"] is True and p["source"] == "school" and p["schoolId"] == str(school_id)
              and p["seatNo"] == 1 and ent["content"] is not None,
              {"source": p["source"], "schoolId": p.get("schoolId"), "seat": p.get("seatNo")})
        conn.commit()
        c = corrections(cur, member)
        check("verified member gets premium corrections and hidden ids",
              [x["id"] for x in c["corrections"]] == ["Q1", "Q2"] and c["hidden"] == ["Q3"],
              c)
        conn.commit()

        # Paid and free unchanged.
        p, ent = payload(cur, paid)
        check("paid user unchanged", p["full"] is True and p["source"] == "paid" and ent["content"] is not None,
              p["source"])
        p, ent = payload(cur, free)
        check("free user unchanged", p["full"] is False and p["source"] == "free" and ent["content"] is None,
              p["source"])
        c = corrections(cur, free)
        check("free user sees only free corrections", [x["id"] for x in c["corrections"]] == ["Q1"] and c["hidden"] == [],
              c)
        conn.commit()

        # Suspended school -> member loses access and corrections.
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.schools SET status='suspended' WHERE id=%s", (school_id,))
        conn.commit()
        p, _ = payload(cur, member)
        check("suspended school removes member access", p["full"] is False and p["source"] == "free", p["source"])
        conn.commit()
        c = corrections(cur, member)
        check("suspended school removes premium corrections", [x["id"] for x in c["corrections"]] == ["Q1"], c)
        cur.execute("RESET ROLE")
        cur.execute("UPDATE public.schools SET status='active' WHERE id=%s", (school_id,))
        conn.commit()

        # Overview no longer returns the legacy attributed / active7 fields.
        as_user(cur, owner)
        cur.execute("SELECT public.school_overview() AS o")
        ov = cur.fetchone()["o"]
        check("overview drops attributed/active7 legacy counts",
              "attributed" not in ov and "active7" not in ov, sorted(ov.keys()))
        check("overview still reports verified learners (small-count suppressed)",
              ov["verifiedLearners"].get("suppressed") is True, ov["verifiedLearners"])
        conn.commit()

        cur.close()
        conn.close()

    failures = sum(1 for _, s, _ in RESULTS if s != "PASS")
    print("\n== Phase 7c retire-bridge tests ==")
    for name, status, detail in RESULTS:
        print("%-58s %-4s %s" % (name, status, detail))
    print("\n%d passed, %d failed" % (len(RESULTS) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
