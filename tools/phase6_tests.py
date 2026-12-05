#!/usr/bin/env python3
"""Phase 6 tests — question review overlay (6A) + answer-level records (6B).

Runs in a rolled-back transaction against an already-migrated database
(`--applied`) or applies the migrations first (default).

    $env:INZIRA_PG = "postgresql://..."
    python tools/phase6_tests.py [--applied]
"""
from __future__ import annotations

import json
import os
import sys

import psycopg2
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG_A = os.path.join(ROOT, "supabase", "migrations", "2026-12-06-phase6a-question-review.sql")
MIG_B = os.path.join(ROOT, "supabase", "migrations", "2026-12-06-phase6b-mock-answers.sql")
MIG_C = os.path.join(ROOT, "supabase", "migrations", "2026-12-06-phase6c-hide-until-verified.sql")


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

    def claim(uid, role="authenticated"):
        cur.execute("select set_config('request.jwt.claims', %s, true)",
                    (json.dumps({"sub": uid, "role": role}),))
        cur.execute("set local role authenticated")

    def as_super():
        cur.execute("reset role")
        cur.execute("select set_config('request.jwt.claims', '', true)")

    def denies(fn, label):
        cur.execute("savepoint f6")
        try:
            fn(); fail(label, "unexpected success")
        except Exception as e:  # noqa: BLE001
            ok(label, getattr(e, "pgcode", "?"))
        cur.execute("rollback to savepoint f6")

    try:
        if not applied:
            cur.execute(read(MIG_A))
            cur.execute(read(MIG_B))
            cur.execute(read(MIG_C))

        cur.execute("select id from public.profiles where role='admin' limit 1")
        admin = cur.fetchone()["id"]
        cur.execute("""select id from public.profiles p where p.role='learner'
                       and not exists (select 1 from public.school_members m where m.user_id=p.id)
                       order by p.created_at limit 1""")
        learner = cur.fetchone()["id"]

        cur.execute("select value from public.app_settings where key='free_question_ids'")
        free_ids = cur.fetchone()["value"]
        check("free id list seeded", isinstance(free_ids, list) and len(free_ids) >= 20, len(free_ids) if isinstance(free_ids, list) else free_ids)
        free_q = free_ids[0]
        # A premium-only id (in the bank but not in the free bundle).
        cur.execute("select value from public.app_settings where key='learning_materials_enabled'")
        enabled = cur.fetchone()["value"]
        check("materials default OFF", enabled is False, enabled)

        # ---------------------------------------------------------- 6A: authz
        claim(learner)
        denies(lambda: cur.execute("select public.admin_question_bank_state()"), "learner cannot read admin bank state")
        denies(lambda: cur.execute("select public.admin_question_submit(%s, %s::jsonb, null, null, 'pending', null)",
                                   (free_q, json.dumps({"answer": 1}))), "learner cannot submit corrections")
        denies(lambda: cur.execute("select public.admin_material_decide(%s, true, 'inzira', null, null, null)", (free_q,)),
               "learner cannot approve material")
        denies(lambda: cur.execute("select public.admin_learning_materials_set(true)"), "learner cannot toggle materials")

        # ------------------------------------------------- 6A: submit/approve
        claim(admin)
        cur.execute("select public.admin_question_bank_state() s")
        state = cur.fetchone()["s"]
        check("admin reads bank state", "corrections" in state and "reviews" in state, list(state.keys()))

        cur.execute("""select public.admin_question_submit(%s,
                       %s::jsonb, %s::jsonb, %s::jsonb, 'pending', 'fix key') s""",
                    (free_q, json.dumps({"answer": 1}),
                     json.dumps({"answer": 0}), json.dumps({"answer": 1})))
        sub = cur.fetchone()["s"]
        corr_id = sub["correctionId"]
        check("admin submits correction", sub["ok"] is True and corr_id, str(sub))

        claim(learner)
        cur.execute("select public.get_corrections() c")
        before = cur.fetchone()["c"]
        check("pending correction hidden from learner",
              all(x["id"] != free_q for x in before["corrections"]), before["corrections"])

        claim(admin)
        cur.execute("select public.admin_question_correction_decide(%s, true, 'ok') d", (corr_id,))
        check("admin approves correction", cur.fetchone()["d"]["status"] == "approved", "")

        claim(learner)
        cur.execute("select public.get_corrections() c")
        after = cur.fetchone()["c"]
        got = [x for x in after["corrections"] if x["id"] == free_q]
        check("approved correction reaches free learner", len(got) == 1 and got[0]["fields"]["answer"] == 1, got)

        # ------------------------------------------------------ 6A: materials
        claim(admin)
        cur.execute("select public.admin_material_decide(%s, true, 'inzira', 'driver', '10', 'verified') d", (free_q,))
        check("admin approves material", cur.fetchone()["d"]["ok"] is True, "")
        cur.execute("select public.admin_learning_materials_set(true) s")
        check("admin toggles materials ON", cur.fetchone()["s"]["enabled"] is True, "")

        claim(learner)
        cur.execute("select public.get_corrections() c")
        ov = cur.fetchone()["c"]
        check("materials flag visible to learner", ov["materialsEnabled"] is True, ov["materialsEnabled"])
        check("approved material reaches learner", free_q in ov["materials"] and ov["materials"][free_q]["l"] == "inzira", ov["materials"].get(free_q))

        # ------------------------------------------------------- 6A: audit
        claim(admin)
        cur.execute("select public.admin_question_events(%s, 50) e", (free_q,))
        events = cur.fetchone()["e"]
        actions = [e["action"] for e in events]
        check("audit trail recorded", "submitted" in actions and "approved" in actions, actions)

        # --------------------------------------------- 6A: premium tier filter
        claim(admin)
        premium_q = "RW-9999-TEST"
        cur.execute("""select public.admin_question_submit(%s, %s::jsonb, null, null, 'pending', null) s""",
                    (premium_q, json.dumps({"answer": 2})))
        pid = cur.fetchone()["s"]["correctionId"]
        cur.execute("select public.admin_question_correction_decide(%s, true, null) d", (pid,))

        claim(learner)
        cur.execute("select public.get_corrections() c")
        free_view = cur.fetchone()["c"]
        check("premium correction hidden from free learner",
              all(x["id"] != premium_q for x in free_view["corrections"]), "")

        as_super()
        cur.execute("update public.profiles set plan='full', plan_expires=now()+interval '30 days' where id=%s", (learner,))
        claim(learner)
        cur.execute("select public.get_corrections() c")
        full_view = cur.fetchone()["c"]
        check("premium correction reaches full learner",
              any(x["id"] == premium_q for x in full_view["corrections"]), "")
        as_super()
        cur.execute("update public.profiles set plan='free', plan_expires=null where id=%s", (learner,))

        # ------------------------------------------------------- 6B: answers
        claim(learner)
        cur.execute("""select public.record_mock_attempt('1', 2, 1, %s::jsonb, %s::jsonb) r""",
                    (json.dumps({"signs": {"a": 2, "c": 1}}),
                     json.dumps([
                         {"qid": free_q, "topic": "signs", "chosen": 1, "correct": 1, "ok": True, "hash": "h1"},
                         {"qid": "RW-X", "topic": "speed", "chosen": 0, "correct": 3, "ok": False, "hash": "h2"}
                     ])))
        res = cur.fetchone()["r"]
        check("record_mock_attempt inserts", res["ok"] is True and res["resultId"], str(res))
        result_id = res["resultId"]

        cur.execute("select count(*) n from public.mock_attempt_answers where result_id=%s", (result_id,))
        check("two answer rows stored", cur.fetchone()["n"] == 2, "")

        denies(lambda: cur.execute("select public.admin_exam_stats(1)"), "learner cannot read admin stats")

        claim(admin)
        cur.execute("select public.admin_exam_stats(1) e")
        stats = cur.fetchone()["e"]
        check("admin stats count exams", Number(stats.get("exams")) >= 1, stats.get("exams"))
        check("difficulty listed at min=1", any(d["questionId"] == "RW-X" for d in stats["difficulty"]), stats["difficulty"])
        check("most-missed listed at min=1", any(d["questionId"] == "RW-X" for d in stats["mostMissed"]), stats["mostMissed"])

        cur.execute("select public.admin_exam_stats(10) e")
        stats10 = cur.fetchone()["e"]
        check("difficulty hidden below threshold", stats10["difficulty"] == [], stats10["difficulty"])

        # --------------------------------------- 6B: corrections do not rewrite history
        claim(admin)
        cur.execute("""select public.admin_question_submit(%s, %s::jsonb, null, null, 'pending', null) s""",
                    (free_q, json.dumps({"answer": 3})))
        cid2 = cur.fetchone()["s"]["correctionId"]
        cur.execute("select public.admin_question_correction_decide(%s, true, null) d", (cid2,))

        cur.execute("select correct_index from public.mock_attempt_answers where result_id=%s and question_id=%s", (result_id, free_q))
        check("stored correct answer unchanged by correction", cur.fetchone()["correct_index"] == 1, "")

        # ------------------------------------------------ 6C: hide until verified
        hide_q = free_ids[1]
        claim(learner)
        denies(lambda: cur.execute("select public.admin_question_hide(%s, true)", (hide_q,)), "learner cannot hide questions")
        claim(admin)
        cur.execute("select public.admin_question_hide(%s, true) h", (hide_q,))
        check("admin hides a question", cur.fetchone()["h"]["hidden"] is True, "")

        claim(learner)
        cur.execute("select public.get_corrections() c")
        check("hidden question reaches learner overlay", hide_q in cur.fetchone()["c"]["hidden"], "")

        claim(admin)
        cur.execute("select public.admin_question_review_set(%s, 'approved', null) r", (hide_q,))
        check("admin verifies the question", cur.fetchone()["r"]["ok"] is True, "")

        claim(learner)
        cur.execute("select public.get_corrections() c")
        check("verified question is revealed", hide_q not in cur.fetchone()["c"]["hidden"], "")

    finally:
        conn.rollback()
        conn.close()

    print("\n== Phase 6 tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-52s %-4s %s" % (name, status, str(detail)[:120]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


def Number(v):
    try:
        return int(v)
    except Exception:  # noqa: BLE001
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
