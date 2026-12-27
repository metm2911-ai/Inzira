#!/usr/bin/env python3
"""Phase 13 referral system tests against a live Postgres database.

Runs entirely inside one transaction and rolls it back at the end, so it
leaves no test users or referral rows behind. It does exercise the live
triggers/RPCs/grants while the transaction is open.

Usage:
    $env:INZIRA_PG = "postgresql://..."
    python tools/referral_db_tests.py
"""
from __future__ import annotations

import base64
import json
import os
import sys
import uuid

import psycopg2

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, bool(cond), str(detail)))
    print(("PASS " if cond else "FAIL ") + name + ((" :: " + str(detail)) if detail and not cond else ""))


class Db:
    def __init__(self, dsn):
        self.conn = psycopg2.connect(dsn)
        self.conn.autocommit = False
        self.cur = self.conn.cursor()

    def sql(self, sql, params=None):
        self.cur.execute(sql, params or ())
        return self.cur.fetchone() if self.cur.description else None

    def rpc_as(self, uid, sql, params=None):
        """Run one statement as an authenticated user. Returns ('ok', value) or ('err', message)."""
        self.cur.execute("SAVEPOINT sp_user")
        try:
            self.cur.execute("SET LOCAL ROLE authenticated")
            self.cur.execute(
                "SELECT set_config('request.jwt.claims', %s, true)",
                (json.dumps({"sub": str(uid), "role": "authenticated", "aud": "authenticated"}),),
            )
            self.cur.execute(sql, params or ())
            row = self.cur.fetchone() if self.cur.description else None
            self.cur.execute("RELEASE SAVEPOINT sp_user")
            self.cur.execute("RESET ROLE")
            self.cur.execute("SELECT set_config('request.jwt.claims', '', true)")
            return "ok", (row[0] if row else None)
        except Exception as e:  # noqa: BLE001
            msg = str(e).splitlines()[0]
            self.cur.execute("ROLLBACK TO SAVEPOINT sp_user")
            self.cur.execute("RELEASE SAVEPOINT sp_user")
            self.cur.execute("RESET ROLE")
            self.cur.execute("SELECT set_config('request.jwt.claims', '', true)")
            return "err", msg

    def anon_rpc(self, sql, params=None):
        self.cur.execute("SAVEPOINT sp_anon")
        try:
            self.cur.execute("SET LOCAL ROLE anon")
            self.cur.execute(sql, params or ())
            row = self.cur.fetchone() if self.cur.description else None
            self.cur.execute("RELEASE SAVEPOINT sp_anon")
            self.cur.execute("RESET ROLE")
            return "ok", (row[0] if row else None)
        except Exception as e:  # noqa: BLE001
            msg = str(e).splitlines()[0]
            self.cur.execute("ROLLBACK TO SAVEPOINT sp_anon")
            self.cur.execute("RELEASE SAVEPOINT sp_anon")
            self.cur.execute("RESET ROLE")
            return "err", msg

    def expect_err(self, out, needle):
        return out[0] == "err" and needle in out[1]

    def make_user(self, name, created_at_sql="now()"):
        uid = str(uuid.uuid4())
        self.cur.execute(
            """insert into auth.users (id, email, aud, role, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
               values (%s, %s, 'authenticated', 'authenticated', '{}'::jsonb, jsonb_build_object('name', %s),
                       """ + created_at_sql + """, now())""",
            (uid, name.lower().replace(" ", ".") + "." + uid[:8] + "@example.test", name),
        )
        return uid


def main():
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        sys.exit("Set INZIRA_PG to the database connection string.")
    db = Db(dsn)
    try:
        run(db)
    finally:
        db.conn.rollback()
        db.conn.close()
    failed = [r for r in RESULTS if not r[1]]
    print("REFERRAL DB: %d passed, %d failed" % (len(RESULTS) - len(failed), len(failed)))
    if failed:
        for name, _, detail in failed:
            print("  FAILED:", name, detail)
        sys.exit(1)


def run(db):
    sql = db.sql
    # ------------------------------------------------------------- fixtures
    admin = db.make_user("Admin Tester")
    sql("update public.profiles set role='admin' where id=%s", (admin,))
    r1 = db.make_user("Referrer One")
    f1 = db.make_user("Friend One")
    friends = [db.make_user("Friend Cap %d" % i) for i in range(2, 8)]
    selfu = db.make_user("Self User")
    oldu = db.make_user("Old User", "now() - interval '40 days'")
    preu = db.make_user("Pre Launch User",
                        "(select (value #>> '{}')::timestamptz - interval '1 day' from public.app_settings where key='referral_program_started_at')")
    mocku = db.make_user("Already Mocked")
    sql("insert into public.mock_results (user_id, mock_id, total, score) values (%s, '2', 20, 12)", (mocku,))

    def status(uid):
        out = db.rpc_as(uid, "select public.referral_status()")
        assert out[0] == "ok", out
        return out[1]

    def redeem(uid, code):
        return db.rpc_as(uid, "select public.referral_redeem(%s)", (code,))

    def start(uid):
        return db.rpc_as(uid, "select public.start_referral_trial()")

    def ent(uid):
        out = db.rpc_as(uid, "select public.get_entitlement('test-device')")
        assert out[0] == "ok", out
        return out[1]

    def claims_of(entitlement):
        return json.loads(base64.b64decode(entitlement["lease"]["payload"]).decode("utf-8"))

    def mock(uid, mock_id):
        sql("insert into public.mock_results (user_id, mock_id, total, score) values (%s, %s, 20, 15)", (uid, mock_id))

    def admin_set(uid, enabled=None, trials=None):
        return db.rpc_as(uid, "select public.admin_referrals_set(%s, %s)", (enabled, trials))

    def wallet(uid):
        return sql("select banked_minutes, trial_ends_at from public.referral_wallets where user_id=%s", (uid,))

    # -------------------------------------------------------- initial state
    st_r1 = status(r1)
    check("status: fresh learner is enabled", st_r1["enabled"] is True and st_r1["trialsEnabled"] is True)
    check("status: fresh learner has a code", len(st_r1["code"]) == 8, st_r1["code"])
    check("status: fresh learner has no pass", st_r1["blockReason"] == "no_pass" and st_r1["eligibleToStart"] is False)
    check("status: fresh learner can redeem", st_r1["canRedeem"] is True and st_r1["redeemBlockReason"] is None)
    check("status: reward is 40 min / 5 passes cap", st_r1["rewardMinutes"] == 40 and st_r1["maxBankedMinutes"] == 200 and st_r1["maxBankedPasses"] == 5)
    r1_code = st_r1["code"]
    f1_code = status(f1)["code"]

    # ----------------------------------------------------- redeem blocking
    check("redeem: invalid code blocked", db.expect_err(redeem(f1, "ZZZZZZZZ"), "referral_code_invalid"))
    check("redeem: self-referral blocked", db.expect_err(redeem(r1, r1_code), "referral_self"))
    check("redeem: account older than 30 days blocked", db.expect_err(redeem(oldu, r1_code), "referral_account_age"))
    check("redeem: pre-launch account blocked", db.expect_err(redeem(preu, r1_code), "referral_account_age"))
    check("redeem: learner with existing mock blocked", db.expect_err(redeem(mocku, r1_code), "referral_not_new"))

    out = redeem(f1, "  " + r1_code.lower() + " ")
    check("redeem: valid code (case/space tolerant) accepted", out[0] == "ok" and out[1]["ok"] and out[1]["status"] == "pending", out)
    check("redeem: second code blocked", db.expect_err(redeem(f1, r1_code), "referral_already_referred"))
    st_f1 = status(f1)
    check("status: referred friend sees pending referral", st_f1["referral"] and st_f1["referral"]["status"] == "pending")
    check("status: referred friend cannot redeem again", st_f1["canRedeem"] is False and st_f1["redeemBlockReason"] == "already")

    # ------------------------------------------------------ qualification
    mock(f1, "drill")
    check("qualify: practice drill does not credit", wallet(r1) is None or wallet(r1)[0] == 0)
    check("qualify: drill leaves referral pending", sql("select status from public.referrals where referred_id=%s", (f1,))[0] == "pending")

    mock(f1, "3")
    w_r1, w_f1 = wallet(r1)[0], wallet(f1)[0]
    check("qualify: first mock credits referrer 40", w_r1 == 40, w_r1)
    check("qualify: first mock credits friend 40", w_f1 == 40, w_f1)
    check("qualify: referral marked qualified", sql("select status from public.referrals where referred_id=%s", (f1,))[0] == "qualified")
    rows = sql("select count(*), sum(minutes) from public.referral_rewards where referral_id=(select id from public.referrals where referred_id=%s)", (f1,))
    check("qualify: ledger has exactly 2 rows x 40", rows[0] == 2 and rows[1] == 80, rows)
    st_r1 = status(r1)
    check("status: referrer stats updated", st_r1["stats"]["joined"] == 1 and st_r1["stats"]["qualified"] == 1 and st_r1["bankedPasses"] == 1, st_r1["stats"])
    check("status: referrer can start trial now", st_r1["eligibleToStart"] is True and st_r1["blockReason"] is None)

    mock(f1, "4")
    check("qualify: second mock is idempotent", wallet(r1)[0] == 40 and wallet(f1)[0] == 40 and
          sql("select count(*) from public.referral_rewards where referral_id=(select id from public.referrals where referred_id=%s)", (f1,))[0] == 2)

    # --------------------------------------------------------- bank cap
    for fx in friends:
        check("cap: friend redeems referrer code", redeem(fx, r1_code)[0] == "ok")
        mock(fx, "5")
    check("cap: referrer banked minutes capped at 200", wallet(r1)[0] == 200, wallet(r1)[0])
    check("cap: referrer has 5 passes", status(r1)["bankedPasses"] == 5)
    cap_rows = sql("select count(*), sum(minutes), count(*) filter (where minutes=0) from public.referral_rewards where user_id=%s", (r1,))
    check("cap: overflow credits recorded as 0 minutes", cap_rows[0] == 7 and cap_rows[1] == 200 and cap_rows[2] == 2, cap_rows)
    check("cap: friends still each get 40", all(wallet(fx)[0] == 40 for fx in friends))

    # ----------------------------------------------------- start a trial
    before = sql("select now()")
    out_f1 = start(f1)
    check("trial: friend with a pass starts 40 min", out_f1[0] == "ok" and out_f1[1]["ok"] and out_f1[1]["minutes"] == 40, out_f1)
    check("trial: pass deducted on start", wallet(f1)[0] == 0)
    e_f1 = ent(f1)
    c_f1 = claims_of(e_f1)
    ends_ms = int(c_f1["trialEndsAt"].replace("Z", "+00:00").replace("+00:00", "+00:00")) if False else None
    from datetime import datetime
    def ts(v):
        return datetime.fromisoformat(v.replace("Z", "+00:00")).timestamp() * 1000.0
    off_len = (ts(c_f1["offlineUntil"]) - ts(c_f1["serverTime"])) / 1000.0
    check("trial: lease source is referral + full", c_f1["source"] == "referral" and c_f1["full"] is True and c_f1["referralTrial"] is True, c_f1["source"])
    check("trial: offlineUntil equals trial end (no 14-day window)", c_f1["offlineUntil"] == c_f1["trialEndsAt"] and 2390 <= off_len <= 2400, off_len)
    check("trial: content key delivered while active", bool(e_f1["content"] and e_f1["content"].get("key")))
    st_f1 = status(f1)
    check("status: active trial shown with countdown", st_f1["active"] and st_f1["active"]["running"] is True and st_f1["blockReason"] == "active")
    check("trial: second start blocked while active", db.expect_err(start(f1), "referral_trial_active"))

    # ------------------------------------------------- paid > school > referral
    sql("update public.profiles set plan='full', plan_expires=now() + interval '10 days' where id=%s", (f1,))
    c_paid = claims_of(ent(f1))
    off_paid = (ts(c_paid["offlineUntil"]) - ts(c_paid["serverTime"])) / 1000.0
    check("precedence: paid plan overrides running referral trial", c_paid["source"] == "paid" and c_paid["full"] is True and 860000 <= off_paid <= 865000, (c_paid["source"], off_paid))
    sql("update public.profiles set plan='free', plan_expires=null where id=%s", (f1,))

    p_user = db.make_user("Paid Blocker")
    check("paid-block: setup referral", redeem(p_user, r1_code)[0] == "ok")
    mock(p_user, "6")
    check("paid-block: pass banked", wallet(p_user)[0] == 40)
    sql("update public.profiles set plan='full', plan_expires=now() + interval '30 days' where id=%s", (p_user,))
    check("paid-block: cannot start while paid plan active", db.expect_err(start(p_user), "referral_active_paid"))
    sql("update public.profiles set plan_expires=now() - interval '1 day' where id=%s", (p_user,))
    out_p = start(p_user)
    check("paid-block: starts after paid plan ended", out_p[0] == "ok", out_p)
    c_p = claims_of(ent(p_user))
    check("paid-block: now on referral lease", c_p["source"] == "referral" and c_p["full"] is True)

    sc_user = db.make_user("School Blocker")
    check("school-block: setup referral", redeem(sc_user, r1_code)[0] == "ok")
    mock(sc_user, "7")
    school_id = sql(
        "insert into public.schools (code, name, status, seats) values ('P13' || upper(substr(md5(random()::text),1,6)), 'Test School', 'active', 5) returning id")[0]
    sql("insert into public.school_members (school_id, user_id, role, status, verified_at) values (%s,%s,'learner','active',now())", (school_id, sc_user))
    check("school-block: cannot start while school seat active", db.expect_err(start(sc_user), "referral_active_school"))
    c_school = claims_of(ent(sc_user))
    check("precedence: school seat overrides referral pass", c_school["source"] == "school" and c_school["full"] is True)
    sql("update public.school_members set status='revoked' where user_id=%s", (sc_user,))
    out_sc = start(sc_user)
    check("school-block: starts after seat revoked", out_sc[0] == "ok", out_sc)
    check("school-block: now referral lease", claims_of(ent(sc_user))["source"] == "referral")

    # --------------------------------------------- admin auth + switches off
    check("admin: non-admin cannot read state", db.expect_err(db.rpc_as(r1, "select public.referral_admin_state()"), "not authorized"))
    check("admin: non-admin cannot toggle", db.expect_err(admin_set(r1, False, None), "not authorized"))
    admin_state = db.rpc_as(admin, "select public.referral_admin_state()")
    check("admin: admin reads state", admin_state[0] == "ok" and admin_state[1]["enabled"] is True and admin_state[1]["stats"]["qualified"] >= 1, admin_state[0])

    out = admin_set(admin, None, False)
    check("switch: trials off succeeds", out[0] == "ok" and out[1]["trialsEnabled"] is False, out)
    c_p_off = claims_of(ent(p_user))
    check("switch: trials off revokes active trial lease", c_p_off["source"] == "free" and c_p_off["full"] is False and ent(p_user)["content"] is None)
    check("switch: trials off kills running trial", wallet(p_user)[1] is not None and sql("select trial_ends_at <= now() from public.referral_wallets where user_id=%s", (p_user,))[0])
    check("switch: revoked trial recorded", sql("select count(*) from public.referral_trials where user_id=%s and ended_reason='revoked'", (p_user,))[0] >= 1)
    check("switch: cannot start while trials off", db.expect_err(start(p_user), "referral_trials_disabled"))
    n_user = db.make_user("N1 Invitee")
    check("switch: invites still bank while trials off", redeem(n_user, status(friends[0])["code"])[0] == "ok")
    mock(n_user, "8")
    check("switch: qualification still credits while trials off", wallet(n_user)[0] == 40 and wallet(friends[0])[0] == 80)
    check("switch: banked pass cannot start while trials off", db.expect_err(start(n_user), "referral_trials_disabled"))
    admin_set(admin, None, True)
    check("switch: trials back on does not resurrect revoked trial", claims_of(ent(p_user))["source"] == "free")
    out_n = start(n_user)
    check("switch: banked pass starts after trials re-enabled", out_n[0] == "ok", out_n)
    check("switch: active again", claims_of(ent(n_user))["source"] == "referral")

    # master off kills active trial + blocks redeems
    out = admin_set(admin, False, None)
    check("switch: master off succeeds", out[0] == "ok" and out[1]["enabled"] is False, out)
    c_n_off = claims_of(ent(n_user))
    check("switch: master off revokes active trial", c_n_off["source"] == "free" and c_n_off["full"] is False and ent(n_user)["content"] is None)
    n2 = db.make_user("N2 Invitee")
    check("switch: master off blocks redeem", db.expect_err(redeem(n2, status(friends[0])["code"]), "referral_disabled"))
    check("switch: master off blocks start", start(n_user)[0] == "err")

    # pending referral during pause is caught up when the program comes back
    admin_set(admin, True, None)
    n3 = db.make_user("N3 Invitee")
    f2_code = status(friends[0])["code"]
    check("catch-up: setup pending referral", redeem(n3, f2_code)[0] == "ok")
    admin_set(admin, False, None)
    mock(n3, "9")
    check("catch-up: no credit while paused", wallet(n3) is None or wallet(n3)[0] == 0)
    check("catch-up: still pending while paused", sql("select status from public.referrals where referred_id=%s", (n3,))[0] == "pending")
    admin_set(admin, True, None)
    check("catch-up: re-enabling qualifies pending referral", sql("select status from public.referrals where referred_id=%s", (n3,))[0] == "qualified" and wallet(n3)[0] == 40)
    ev = sql("select count(*) from public.referral_events where action='settings'")
    check("audit: switches are logged", ev[0] >= 6, ev[0])

    # ------------------------------------------------- grants + append-only
    check("security: authenticated cannot select wallets directly", db.expect_err(db.rpc_as(r1, "select count(*) from public.referral_wallets"), "permission denied"))
    check("security: authenticated cannot select app_settings", db.expect_err(db.rpc_as(r1, "select count(*) from public.app_settings"), "permission denied"))
    check("security: anonymous cannot call referral_status", db.anon_rpc("select public.referral_status()")[0] == "err")
    db.cur.execute("SAVEPOINT sp_led")
    try:
        db.cur.execute("update public.referral_rewards set minutes = 99")
        db.cur.execute("RELEASE SAVEPOINT sp_led")
        check("security: ledger UPDATE is rejected", False, "update succeeded")
    except Exception as e:  # noqa: BLE001
        db.cur.execute("ROLLBACK TO SAVEPOINT sp_led")
        check("security: ledger UPDATE is rejected", "append-only" in str(e), str(e)[:80])
    out_corr = db.rpc_as(n3, "select public.get_corrections()")
    check("corrections: RPC works for referred user", out_corr[0] == "ok" and isinstance(out_corr[1], dict), out_corr)

    # paid user keeps paid lease even with wallet balance / trial fields
    sql("update public.profiles set plan='full', plan_expires=now() + interval '5 days' where id=%s", (n3,))
    c_n_paid = claims_of(ent(n3))
    check("precedence: paid beats referral even with stored wallet", c_n_paid["source"] == "paid" and c_n_paid["full"] is True)


if __name__ == "__main__":
    main()
