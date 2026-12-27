-- Phase 13 - server-authoritative referral trials.
--
-- When a referred friend qualifies (completes their first mock exam), BOTH the
-- referrer and the friend bank a 40-minute full-access pass. Passes are banked
-- (never auto-started), capped at 5 passes / 200 minutes, and only one trial
-- can run at a time. The learner starts a trial explicitly; a trial cannot be
-- started while a paid plan or an active school seat is in force, and it never
-- downgrades paid/school access (precedence: paid > school > referral > free).
--
-- A referral trial lease has offlineUntil = trial_ends_at (no 14-day window).
-- get_entitlement() / get_corrections() stop granting referral access as soon
-- as the countdown ends or the global switches are turned off.
--
-- Global switches in app_settings (admin console, audited):
--   referrals_enabled        master switch for new referrals, rewards, trial
--                            starts AND active trials (off = everything off)
--   referral_trials_enabled  active/start switch for the 40-minute trials
--                            (off = running trials are revoked immediately,
--                            new trials cannot start, invites still bank)
--
-- Additive only: new tables/functions and a replaced get_entitlement /
-- get_corrections. No existing row is rewritten. Rollback:
--   2026-12-27-phase13-referrals-rollback.sql

-- ---------------------------------------------------------------- settings
insert into public.app_settings (key, value) values
  ('referrals_enabled', 'true'::jsonb),
  ('referral_trials_enabled', 'true'::jsonb),
  ('referral_reward_minutes', '40'::jsonb),
  ('referral_max_banked_minutes', '200'::jsonb),
  ('referral_redeem_max_age_days', '30'::jsonb),
  ('referral_program_started_at', to_jsonb(now()))
on conflict (key) do nothing;

create or replace function private.setting_bool(p_key text, p_default boolean)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select (value #>> '{}')::boolean from public.app_settings where key = p_key), p_default);
$$;
revoke all on function private.setting_bool(text, boolean) from public;

create or replace function private.setting_int(p_key text, p_default integer, p_min integer, p_max integer)
returns integer language sql stable security definer set search_path = public as $$
  select greatest(p_min, least(p_max, coalesce(
    (select nullif(value #>> '{}', '')::integer from public.app_settings where key = p_key),
    p_default)));
$$;
revoke all on function private.setting_int(text, integer, integer, integer) from public;

create or replace function private.setting_ts(p_key text, p_default timestamptz)
returns timestamptz language sql stable security definer set search_path = public as $$
  select coalesce((select nullif(value #>> '{}', '')::timestamptz from public.app_settings where key = p_key), p_default);
$$;
revoke all on function private.setting_ts(text, timestamptz) from public;

-- ------------------------------------------------------------------ tables
create table if not exists public.referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z0-9]{6,12}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null unique references auth.users(id) on delete cascade,
  code text not null,
  status text not null default 'pending' check (status in ('pending', 'qualified', 'void')),
  created_at timestamptz not null default now(),
  qualified_at timestamptz,
  constraint referrals_no_self check (referrer_id <> referred_id)
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id, created_at desc);

create table if not exists public.referral_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  banked_minutes integer not null default 0 check (banked_minutes >= 0 and banked_minutes <= 600),
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists referral_wallets_trial_idx on public.referral_wallets (trial_ends_at)
  where trial_ends_at is not null;

-- Append-only ledger: one row per referral side, forever (unique constraint),
-- so a qualification can never credit twice.
create table if not exists public.referral_rewards (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  referral_id uuid not null references public.referrals(id) on delete cascade,
  role text not null check (role in ('referrer', 'referred')),
  minutes integer not null check (minutes >= 0 and minutes <= 600),
  created_at timestamptz not null default now(),
  unique (referral_id, role)
);
create index if not exists referral_rewards_user_idx on public.referral_rewards (user_id, created_at desc);

create table if not exists public.referral_trials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  minutes integer not null check (minutes > 0),
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  ended_reason text check (ended_reason in ('expired', 'revoked', 'upgraded')),
  created_at timestamptz not null default now()
);
create index if not exists referral_trials_user_idx on public.referral_trials (user_id, started_at desc);

-- Append-only audit (admin switches, redemptions, qualifications, errors).
create table if not exists public.referral_events (
  id bigserial primary key,
  actor uuid,
  action text not null,
  subject uuid,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists referral_events_created_idx on public.referral_events (created_at desc);

-- Server-only tables: RLS on, no client policies and no client grants. All
-- learner/admin access goes through the security-definer RPCs below.
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_wallets enable row level security;
alter table public.referral_rewards enable row level security;
alter table public.referral_trials enable row level security;
alter table public.referral_events enable row level security;

revoke all on table public.referral_codes, public.referrals, public.referral_wallets,
  public.referral_rewards, public.referral_trials, public.referral_events
  from public, anon, authenticated;
revoke all on sequence public.referral_rewards_id_seq, public.referral_events_id_seq
  from public, anon, authenticated;

-- ---------------------------------------------------------------- helpers
-- The ledger is append-only for every role: rows can be added (or removed by
-- an auth.users erasure cascade), never edited.
create or replace function private.referral_forbid_change()
returns trigger language plpgsql set search_path = public as $$
begin
  raise exception 'referral ledger is append-only' using errcode = '42501';
end $$;
revoke all on function private.referral_forbid_change() from public;

drop trigger if exists referral_rewards_no_update on public.referral_rewards;
create trigger referral_rewards_no_update
  before update on public.referral_rewards
  for each row execute function private.referral_forbid_change();

create or replace function private.referral_new_code()
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  out text := '';
  i integer;
begin
  for i in 1..8 loop
    out := out || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
  end loop;
  return out;
end $$;
revoke all on function private.referral_new_code() from public;

create or replace function private.referral_ensure_code(p_uid uuid)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  v_code text;
  v_try integer := 0;
begin
  select code into v_code from public.referral_codes where user_id = p_uid;
  if found then return v_code; end if;
  loop
    v_try := v_try + 1;
    v_code := private.referral_new_code();
    begin
      insert into public.referral_codes (user_id, code) values (p_uid, v_code)
      on conflict (user_id) do nothing;
      select code into v_code from public.referral_codes where user_id = p_uid;
      return v_code;
    exception when unique_violation then
      if v_try >= 12 then raise; end if;
    end;
  end loop;
end $$;
revoke all on function private.referral_ensure_code(uuid) from public;

create or replace function private.referral_is_school_active(p_uid uuid, p_now timestamptz)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    join public.schools s on s.id = m.school_id
    where m.user_id = p_uid and m.role = 'learner' and m.status = 'active'
      and m.verified_at is not null
      and s.status in ('active', 'pilot')
      and (s.expires_at is null or s.expires_at > p_now)
  );
$$;
revoke all on function private.referral_is_school_active(uuid, timestamptz) from public;

create or replace function private.referral_is_paid_active(p_uid uuid, p_now timestamptz)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = p_uid and p.plan = 'full'
      and (p.plan_expires is null or p.plan_expires > p_now)
  );
$$;
revoke all on function private.referral_is_paid_active(uuid, timestamptz) from public;

-- Credit one side of a referral once. The ledger row is written first (unique
-- per referral+role); the wallet only receives whatever still fits under the
-- bank cap, and the ledger records the minutes actually credited.
create or replace function private.referral_credit(p_user uuid, p_referral uuid, p_role text, p_minutes integer)
returns integer language plpgsql volatile security definer set search_path = public as $$
declare
  v_cap integer := private.setting_int('referral_max_banked_minutes', 200, 40, 600);
  v_bal integer;
  v_add integer;
  v_rows integer;
begin
  insert into public.referral_wallets (user_id) values (p_user)
  on conflict (user_id) do nothing;
  select banked_minutes into v_bal from public.referral_wallets where user_id = p_user for update;
  v_add := greatest(0, least(p_minutes, v_cap - v_bal));
  insert into public.referral_rewards (user_id, referral_id, role, minutes)
  values (p_user, p_referral, p_role, v_add)
  on conflict (referral_id, role) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows > 0 and v_add > 0 then
    update public.referral_wallets
       set banked_minutes = banked_minutes + v_add, updated_at = now()
     where user_id = p_user;
  end if;
  return case when v_rows > 0 then v_add else 0 end;
end $$;
revoke all on function private.referral_credit(uuid, uuid, text, integer) from public;

create or replace function private.referral_qualify(p_referral uuid, p_mock text default null)
returns boolean language plpgsql volatile security definer set search_path = public as $$
declare
  r public.referrals;
  v_minutes integer;
  v_a integer;
  v_b integer;
begin
  select * into r from public.referrals where id = p_referral for update;
  if not found or r.status <> 'pending' then return false; end if;
  if not private.setting_bool('referrals_enabled', true) then return false; end if;
  v_minutes := private.setting_int('referral_reward_minutes', 40, 1, 120);
  update public.referrals set status = 'qualified', qualified_at = now() where id = r.id;
  v_a := private.referral_credit(r.referrer_id, r.id, 'referrer', v_minutes);
  v_b := private.referral_credit(r.referred_id, r.id, 'referred', v_minutes);
  insert into public.referral_events (actor, action, subject, detail)
  values (null, 'qualified', r.referred_id, jsonb_build_object(
    'referral', r.id, 'referrer', r.referrer_id, 'referred', r.referred_id,
    'mock', p_mock, 'minutes', v_minutes, 'referrerCredit', v_a, 'referredCredit', v_b));
  return true;
end $$;
revoke all on function private.referral_qualify(uuid, text) from public;

create or replace function private.referral_on_mock_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  -- Practice drills do not qualify a referral; a real mock (01-19) does.
  if coalesce(new.mock_id, '') = '' or lower(new.mock_id) = 'drill' then
    return new;
  end if;
  select id into v_id from public.referrals
   where referred_id = new.user_id and status = 'pending' limit 1;
  if v_id is not null then
    perform private.referral_qualify(v_id, new.mock_id);
  end if;
  return new;
exception when others then
  -- Referral bookkeeping must never block saving a learner's exam result.
  begin
    insert into public.referral_events (actor, action, subject, detail)
    values (null, 'qualify_error', new.user_id, jsonb_build_object('error', sqlerrm, 'mock', new.mock_id));
  exception when others then null;
  end;
  return new;
end $$;
revoke all on function private.referral_on_mock_insert() from public;

drop trigger if exists referrals_on_mock_insert on public.mock_results;
create trigger referrals_on_mock_insert
  after insert on public.mock_results
  for each row execute function private.referral_on_mock_insert();

-- ------------------------------------------------------------------- RPCs
create or replace function public.referral_status()
returns jsonb language plpgsql volatile security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  w public.referral_wallets;
  v_code text;
  v_enabled boolean;
  v_trials boolean;
  v_reward integer;
  v_cap integer;
  v_age integer;
  v_now timestamptz := now();
  v_paid boolean;
  v_school boolean;
  v_ref public.referrals;
  v_joined integer := 0;
  v_qualified integer := 0;
  v_pending integer := 0;
  v_active jsonb := null;
  v_block text := null;
  v_can_redeem boolean := false;
  v_redeem_block text := null;
  v_created timestamptz;
  v_started timestamptz;
  v_mock integer := 0;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then raise exception 'profile not found' using errcode = 'P0002'; end if;

  v_enabled := private.setting_bool('referrals_enabled', true);
  v_trials := private.setting_bool('referral_trials_enabled', true);
  v_reward := private.setting_int('referral_reward_minutes', 40, 1, 120);
  v_cap := private.setting_int('referral_max_banked_minutes', 200, v_reward, 600);
  v_age := private.setting_int('referral_redeem_max_age_days', 30, 1, 365);

  insert into public.referral_wallets (user_id) values (uid) on conflict (user_id) do nothing;
  select * into w from public.referral_wallets where user_id = uid;
  v_code := private.referral_ensure_code(uid);

  v_paid := private.referral_is_paid_active(uid, v_now);
  v_school := private.referral_is_school_active(uid, v_now);

  if w.trial_ends_at is not null and w.trial_ends_at > v_now then
    v_active := jsonb_build_object(
      'startedAt', w.trial_started_at,
      'endsAt', w.trial_ends_at,
      'remainingSeconds', greatest(0, floor(extract(epoch from (w.trial_ends_at - v_now))))::integer,
      'running', (v_enabled and v_trials)
    );
  end if;

  if not v_enabled then v_block := 'paused';
  elsif not v_trials then v_block := 'trials_paused';
  elsif v_paid then v_block := 'paid';
  elsif v_school then v_block := 'school';
  elsif v_active is not null then v_block := 'active';
  elsif w.banked_minutes < v_reward then v_block := 'no_pass';
  end if;

  select count(*),
         count(*) filter (where status = 'qualified'),
         count(*) filter (where status = 'pending')
    into v_joined, v_qualified, v_pending
    from public.referrals where referrer_id = uid;

  select * into v_ref from public.referrals where referred_id = uid;

  select created_at into v_created from auth.users where id = uid;
  v_started := private.setting_ts('referral_program_started_at', null);
  select count(*) into v_mock from public.mock_results where user_id = uid;
  if v_ref.id is not null then v_redeem_block := 'already';
  elsif not v_enabled then v_redeem_block := 'paused';
  elsif v_mock > 0 then v_redeem_block := 'mock_done';
  elsif v_created is null or (v_started is not null and v_created < v_started)
        or v_created < v_now - make_interval(days => v_age) then v_redeem_block := 'age';
  else v_can_redeem := true;
  end if;

  return jsonb_build_object(
    'enabled', v_enabled,
    'trialsEnabled', v_trials,
    'rewardMinutes', v_reward,
    'maxBankedMinutes', v_cap,
    'maxBankedPasses', floor(v_cap / v_reward),
    'code', v_code,
    'bankedMinutes', w.banked_minutes,
    'bankedPasses', floor(w.banked_minutes / v_reward),
    'active', v_active,
    'isPaid', v_paid,
    'isSchool', v_school,
    'eligibleToStart', (v_block is null),
    'blockReason', v_block,
    'referral', case when v_ref.id is null then null::jsonb else jsonb_build_object(
      'status', v_ref.status, 'joinedAt', v_ref.created_at, 'qualifiedAt', v_ref.qualified_at) end,
    'canRedeem', v_can_redeem,
    'redeemBlockReason', v_redeem_block,
    'stats', jsonb_build_object('joined', v_joined, 'qualified', v_qualified, 'pending', v_pending),
    'serverNow', v_now
  );
end $$;
revoke all on function public.referral_status() from public;
grant execute on function public.referral_status() to authenticated;

create or replace function public.referral_redeem(p_code text)
returns jsonb language plpgsql volatile security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  v_code text;
  v_owner public.referral_codes;
  v_created timestamptz;
  v_started timestamptz;
  v_age integer;
  v_id uuid;
  v_name text;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if not private.setting_bool('referrals_enabled', true) then
    raise exception 'referral_disabled' using errcode = 'P0001';
  end if;
  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if length(v_code) < 4 then
    raise exception 'referral_code_invalid' using errcode = 'P0001';
  end if;
  select * into v_owner from public.referral_codes where code = v_code;
  if not found then raise exception 'referral_code_invalid' using errcode = 'P0001'; end if;
  if v_owner.user_id = uid then raise exception 'referral_self' using errcode = 'P0001'; end if;
  if exists (select 1 from public.referrals where referred_id = uid) then
    raise exception 'referral_already_referred' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.mock_results where user_id = uid) then
    raise exception 'referral_not_new' using errcode = 'P0001';
  end if;
  select created_at into v_created from auth.users where id = uid;
  v_started := private.setting_ts('referral_program_started_at', null);
  v_age := private.setting_int('referral_redeem_max_age_days', 30, 1, 365);
  if v_created is null
     or (v_started is not null and v_created < v_started)
     or v_created < now() - make_interval(days => v_age) then
    raise exception 'referral_account_age' using errcode = 'P0001';
  end if;
  begin
    insert into public.referrals (referrer_id, referred_id, code, status)
    values (v_owner.user_id, uid, v_code, 'pending')
    returning id into v_id;
  exception when unique_violation then
    raise exception 'referral_already_referred' using errcode = 'P0001';
  end;
  insert into public.referral_events (actor, action, subject, detail)
  values (uid, 'redeem', v_owner.user_id, jsonb_build_object('referral', v_id, 'code', v_code));
  select nullif(split_part(trim(coalesce(name, '')), ' ', 1), '') into v_name
    from public.profiles where id = v_owner.user_id;
  return jsonb_build_object('ok', true, 'status', 'pending', 'referrerName', v_name);
end $$;
revoke all on function public.referral_redeem(text) from public;
grant execute on function public.referral_redeem(text) to authenticated;

create or replace function public.start_referral_trial()
returns jsonb language plpgsql volatile security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  v_now timestamptz := now();
  w public.referral_wallets;
  v_reward integer;
  v_ends timestamptz;
  v_trial uuid;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if not private.setting_bool('referrals_enabled', true) then
    raise exception 'referral_disabled' using errcode = 'P0001';
  end if;
  if not private.setting_bool('referral_trials_enabled', true) then
    raise exception 'referral_trials_disabled' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = uid) then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;
  if private.referral_is_paid_active(uid, v_now) then
    raise exception 'referral_active_paid' using errcode = 'P0001';
  end if;
  if private.referral_is_school_active(uid, v_now) then
    raise exception 'referral_active_school' using errcode = 'P0001';
  end if;

  insert into public.referral_wallets (user_id) values (uid) on conflict (user_id) do nothing;
  select * into w from public.referral_wallets where user_id = uid for update;
  if w.trial_ends_at is not null and w.trial_ends_at > v_now then
    raise exception 'referral_trial_active' using errcode = 'P0001';
  end if;
  v_reward := private.setting_int('referral_reward_minutes', 40, 1, 120);
  if w.banked_minutes < v_reward then
    raise exception 'referral_no_pass' using errcode = 'P0001';
  end if;

  v_ends := v_now + make_interval(mins => v_reward);
  update public.referral_wallets
     set banked_minutes = banked_minutes - v_reward,
         trial_started_at = v_now,
         trial_ends_at = v_ends,
         updated_at = v_now
   where user_id = uid;
  update public.referral_trials set ended_reason = 'expired'
   where user_id = uid and ends_at <= v_now and ended_reason is null;
  insert into public.referral_trials (user_id, minutes, started_at, ends_at)
  values (uid, v_reward, v_now, v_ends)
  returning id into v_trial;
  insert into public.referral_events (actor, action, subject, detail)
  values (uid, 'trial_start', uid, jsonb_build_object('trial', v_trial, 'minutes', v_reward, 'endsAt', v_ends));

  return jsonb_build_object(
    'ok', true, 'trialId', v_trial, 'startedAt', v_now, 'endsAt', v_ends,
    'minutes', v_reward, 'bankedMinutes', w.banked_minutes - v_reward);
end $$;
revoke all on function public.start_referral_trial() from public;
grant execute on function public.start_referral_trial() to authenticated;

-- Admin console state (counts + switches). Admin only.
create or replace function public.referral_admin_state()
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare
  v_enabled boolean := private.setting_bool('referrals_enabled', true);
  v_trials boolean := private.setting_bool('referral_trials_enabled', true);
  v_reward integer := private.setting_int('referral_reward_minutes', 40, 1, 120);
  v_cap integer := private.setting_int('referral_max_banked_minutes', 200, v_reward, 600);
  v_age integer := private.setting_int('referral_redeem_max_age_days', 30, 1, 365);
  v_pending integer;
  v_qualified integer;
  v_trials_active integer;
  v_banked bigint;
  v_credited bigint;
  v_trial_minutes bigint;
  v_recent jsonb;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  select count(*) filter (where status = 'pending'),
         count(*) filter (where status = 'qualified')
    into v_pending, v_qualified from public.referrals;
  select count(*) into v_trials_active from public.referral_wallets where trial_ends_at > now();
  select coalesce(sum(banked_minutes), 0) into v_banked from public.referral_wallets;
  select coalesce(sum(minutes), 0) into v_credited from public.referral_rewards;
  select coalesce(sum(minutes), 0) into v_trial_minutes from public.referral_trials;
  select coalesce(jsonb_agg(x order by created_at desc), '[]'::jsonb) into v_recent from (
    select r.created_at, jsonb_build_object(
      'id', r.id,
      'referrer', coalesce(pr.name, pr.phone, '—'),
      'referred', coalesce(pd.name, pd.phone, '—'),
      'status', r.status, 'createdAt', r.created_at, 'qualifiedAt', r.qualified_at) as x
    from public.referrals r
    left join public.profiles pr on pr.id = r.referrer_id
    left join public.profiles pd on pd.id = r.referred_id
    order by r.created_at desc limit 12
  ) s;
  return jsonb_build_object(
    'enabled', v_enabled, 'trialsEnabled', v_trials,
    'rewardMinutes', v_reward, 'maxBankedMinutes', v_cap,
    'maxBankedPasses', floor(v_cap / v_reward), 'redeemMaxAgeDays', v_age,
    'stats', jsonb_build_object(
      'pending', v_pending, 'qualified', v_qualified, 'trialsActive', v_trials_active,
      'bankedMinutes', v_banked, 'creditedMinutes', v_credited, 'trialMinutes', v_trial_minutes),
    'recent', coalesce(v_recent, '[]'::jsonb),
    'serverNow', now()
  );
end $$;
revoke all on function public.referral_admin_state() from public;
grant execute on function public.referral_admin_state() to authenticated;

create or replace function public.admin_referrals_set(p_enabled boolean default null, p_trials_enabled boolean default null)
returns jsonb language plpgsql volatile security definer set search_path = public, private as $$
declare
  v_rec record;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_enabled is null and p_trials_enabled is null then
    raise exception 'nothing to update' using errcode = '22023';
  end if;
  if p_enabled is not null then
    insert into public.app_settings (key, value, updated_by, updated_at)
    values ('referrals_enabled', to_jsonb(p_enabled), auth.uid(), now())
    on conflict (key) do update set value = excluded.value, updated_by = auth.uid(), updated_at = now();
    insert into public.referral_events (actor, action, detail)
    values (auth.uid(), 'settings', jsonb_build_object('key', 'referrals_enabled', 'value', p_enabled));
  end if;
  if p_trials_enabled is not null then
    insert into public.app_settings (key, value, updated_by, updated_at)
    values ('referral_trials_enabled', to_jsonb(p_trials_enabled), auth.uid(), now())
    on conflict (key) do update set value = excluded.value, updated_by = auth.uid(), updated_at = now();
    insert into public.referral_events (actor, action, detail)
    values (auth.uid(), 'settings', jsonb_build_object('key', 'referral_trials_enabled', 'value', p_trials_enabled));
  end if;

  -- Switching either gate off is a kill switch for running trials: they end
  -- now (remaining minutes are forfeited) and cannot resume on re-enable.
  if (p_enabled is not null and p_enabled = false)
     or (p_trials_enabled is not null and p_trials_enabled = false) then
    update public.referral_wallets
       set trial_ends_at = now(), updated_at = now()
     where trial_ends_at > now();
    update public.referral_trials
       set ended_reason = 'revoked'
     where ended_reason is null and ends_at > now();
    insert into public.referral_events (actor, action, detail)
    values (auth.uid(), 'trials_revoked', jsonb_build_object(
      'enabled', p_enabled, 'trialsEnabled', p_trials_enabled));
  end if;

  -- Turning the program back on qualifies pending referrals whose friend has
  -- already finished a mock while the program was paused.
  if p_enabled is true then
    for v_rec in
      select r.id from public.referrals r
       where r.status = 'pending'
         and exists (select 1 from public.mock_results m
                      where m.user_id = r.referred_id
                        and coalesce(m.mock_id, '') <> '' and lower(m.mock_id) <> 'drill')
    loop
      begin
        perform private.referral_qualify(v_rec.id, 'recheck');
      exception when others then
        insert into public.referral_events (actor, action, subject, detail)
        values (auth.uid(), 'qualify_error', v_rec.id, jsonb_build_object('error', sqlerrm));
      end;
    end loop;
  end if;

  return public.referral_admin_state();
end $$;
revoke all on function public.admin_referrals_set(boolean, boolean) from public;
grant execute on function public.admin_referrals_set(boolean, boolean) to authenticated;

-- ----------------------------------------------- entitlement integration
create or replace function public.get_entitlement(p_device_id text default null)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  m public.school_members;
  s public.schools;
  ck private.content_keys;
  paid boolean;
  school_ok boolean;
  ref_ok boolean := false;
  ref_trial_on boolean := false;
  w public.referral_wallets;
  trial_started timestamptz;
  trial_ends timestamptz;
  is_full boolean;
  school_id uuid;
  seat_no int;
  school_name text;
  school_expires date;
  offline_until timestamptz;
  server_now timestamptz := now();
  claims jsonb;
  lease jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then raise exception 'profile not found' using errcode = 'P0002'; end if;
  select * into ck from private.content_keys where active order by created_at desc limit 1;
  if not found then raise exception 'no active content key' using errcode = 'P0001'; end if;

  paid := p.plan = 'full' and (p.plan_expires is null or p.plan_expires > server_now);
  school_ok := false; school_id := null; seat_no := null; school_name := null; school_expires := null;

  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status = 'active' and verified_at is not null
   order by joined_at limit 1;
  if found then
    select * into s from public.schools where id = m.school_id;
    if found and s.status in ('active','pilot') and (s.expires_at is null or s.expires_at > server_now) then
      school_ok := true; school_id := s.id; seat_no := m.seat_no;
      school_name := s.name; school_expires := s.expires_at::date;
    end if;
  end if;

  -- Referral trial: only while the admin switches allow it and the 40-minute
  -- countdown is still running. Precedence stays paid > school > referral.
  ref_trial_on := private.setting_bool('referrals_enabled', true)
              and private.setting_bool('referral_trials_enabled', true);
  if ref_trial_on then
    select * into w from public.referral_wallets where user_id = uid;
    if found and w.trial_ends_at is not null and w.trial_ends_at > server_now then
      ref_ok := true;
      trial_started := w.trial_started_at;
      trial_ends := w.trial_ends_at;
    end if;
  end if;

  is_full := paid or school_ok or ref_ok;

  if paid then
    offline_until := server_now + interval '14 days';
    if p.plan_expires is not null then offline_until := least(offline_until, p.plan_expires); end if;
  elsif school_ok then
    offline_until := server_now + interval '7 days';
    if school_expires is not null then
      offline_until := least(offline_until, (school_expires + interval '1 day')::timestamptz);
    end if;
  elsif ref_ok then
    -- No 14-day offline window for a referral trial: the lease dies with the
    -- countdown, so the app and service worker purge premium content then.
    offline_until := trial_ends;
  else
    offline_until := null;
  end if;

  claims := jsonb_build_object(
    'v', 1, 'uid', uid, 'full', is_full,
    'source', case when paid then 'paid' when school_ok then 'school' when ref_ok then 'referral' else 'free' end,
    'plan', p.plan, 'planExpires', p.plan_expires,
    'school', case when school_ok then p.school_code else null end,
    'schoolId', school_id, 'seatNo', seat_no,
    'schoolName', school_name, 'schoolExpires', school_expires,
    'referralTrial', ref_ok,
    'trialStartedAt', case when ref_ok then trial_started else null end,
    'trialEndsAt', case when ref_ok then trial_ends else null end,
    'bundle', ck.bundle, 'contentKeyId', ck.key_id,
    'iat', server_now, 'serverTime', server_now, 'offlineUntil', offline_until, 'deviceId', p_device_id
  );
  lease := private.sign_lease(claims);

  return jsonb_build_object(
    'lease', lease,
    'content', case when is_full
      then jsonb_build_object('keyId', ck.key_id, 'key', encode(ck.key, 'base64')) else null end
  );
end $$;
revoke all on function public.get_entitlement(text) from public;
grant execute on function public.get_entitlement(text) to authenticated;

create or replace function public.get_corrections()
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  v_full boolean := false;
  v_enabled boolean := false;
  v_free jsonb := '[]'::jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then raise exception 'profile not found' using errcode = 'P0002'; end if;

  v_full := (p.plan = 'full' and (p.plan_expires is null or p.plan_expires > now()));
  if not v_full then
    if exists (
      select 1 from public.school_members m
      join public.schools s on s.id = m.school_id
      where m.user_id = uid and m.role = 'learner' and m.status = 'active'
        and m.verified_at is not null
        and s.status in ('active','pilot')
        and (s.expires_at is null or s.expires_at > now())
    ) then
      v_full := true;
    elsif private.setting_bool('referrals_enabled', true)
          and private.setting_bool('referral_trials_enabled', true)
          and exists (select 1 from public.referral_wallets w
                       where w.user_id = uid and w.trial_ends_at is not null and w.trial_ends_at > now()) then
      v_full := true;
    end if;
  end if;

  select coalesce((value #>> '{}')::boolean, false) into v_enabled
    from public.app_settings where key = 'learning_materials_enabled';
  select coalesce(value, '[]'::jsonb) into v_free
    from public.app_settings where key = 'free_question_ids';

  return jsonb_build_object(
    'materialsEnabled', coalesce(v_enabled, false),
    'corrections', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.question_id, 'fields', c.fields)
                       order by c.question_id)
      from public.question_corrections c
      where c.status = 'approved'
        and (v_full or (v_free ? c.question_id))
    ), '[]'::jsonb),
    'materials', coalesce((
      select jsonb_object_agg(r.question_id,
               jsonb_build_object('l', r.material_lesson, 'b', r.material_block, 'a', r.material_article))
      from public.question_reviews r
      where r.material_status = 'approved' and r.material_lesson is not null
        and (v_full or (v_free ? r.question_id))
    ), '{}'::jsonb),
    'hidden', coalesce((
      select jsonb_agg(r.question_id order by r.question_id)
      from public.question_reviews r
      where r.hidden and r.question_status <> 'approved'
        and (v_full or (v_free ? r.question_id))
    ), '[]'::jsonb)
  );
end $$;
revoke all on function public.get_corrections() from public;
grant execute on function public.get_corrections() to authenticated;
