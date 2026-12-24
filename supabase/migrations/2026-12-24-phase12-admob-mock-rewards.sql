-- Phase 12: AdMob rewarded SSV -> one locked mock attempt.
--
-- Additive only. One rewarded ad unlocks one locked mock exam (2..19) once:
--   1. App calls POST /api/mock-reward {action:"start", mock, device} which
--      calls ad_mock_reward_start() and returns a random nonce.
--   2. RewardedAd is loaded with SSV userId=device / customData=nonce.
--   3. AdMob calls GET /api/admob-ssv with a Google-signed query. The API
--      verifies the ECDSA signature and calls ad_mock_reward_ssv_store().
--   4. App polls POST /api/mock-reward {action:"claim", nonce, device, mock}.
--      The API re-verifies the stored SSV query, then calls
--      ad_mock_reward_consume() atomically and returns that one mock.
--
-- Security notes:
--   * The table is private to security-definer functions: no direct anon or
--     authenticated access. The functions are granted to anon because the API
--     uses the public anon key; the mock content itself is NOT in this table
--     and is only released by the Vercel function after SSV signature
--     verification. A forged SSV query written through the RPC is rejected at
--     claim time because Google's ECDSA signature is verified there.
--   * One nonce = one mock = one claim; consume is atomic (status granted ->
--     claimed) and the reward expires after 10 minutes once granted.
--   * Records older than 30 days are removed opportunistically on start.

begin;

create table if not exists public.ad_mock_rewards (
  nonce          text primary key check (nonce ~ '^[A-Za-z0-9_-]{20,64}$'),
  device_id      text not null check (device_id ~ '^[A-Za-z0-9_-]{8,80}$'),
  mock_id        integer not null check (mock_id between 2 and 19),
  status         text not null default 'pending'
                 check (status in ('pending', 'granted', 'claimed', 'expired')),
  transaction_id text unique,
  ad_unit        text,
  reward_amount  integer,
  reward_item    text,
  ssv_query      text,
  created_at     timestamptz not null default now(),
  expires_at     timestamptz not null default (now() + interval '15 minutes'),
  granted_at     timestamptz,
  claimed_at     timestamptz
);

create index if not exists ad_mock_rewards_device_idx
  on public.ad_mock_rewards (device_id, status, created_at desc);
create index if not exists ad_mock_rewards_created_idx
  on public.ad_mock_rewards (created_at);

alter table public.ad_mock_rewards enable row level security;
revoke all on table public.ad_mock_rewards from public;
revoke all on table public.ad_mock_rewards from anon;
revoke all on table public.ad_mock_rewards from authenticated;
grant select, insert, update, delete on table public.ad_mock_rewards to service_role;

-- The SSV endpoint calls this after Google's signature is verified. It can
-- only move a fresh pending row to granted; one transaction_id can be stored
-- once. If a caller writes a forged ssv_query through the public RPC, the
-- claim endpoint still rejects it (signature/binding checks happen there).
create or replace function public.ad_mock_reward_start(
  p_device text,
  p_mock integer,
  p_nonce text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expires timestamptz := now() + interval '15 minutes';
begin
  if p_device is null or p_device !~ '^[A-Za-z0-9_-]{8,80}$' then
    raise exception 'invalid device' using errcode = '22023';
  end if;
  if p_mock is null or p_mock < 2 or p_mock > 19 then
    raise exception 'invalid mock' using errcode = '22023';
  end if;
  if p_nonce is null or p_nonce !~ '^[A-Za-z0-9_-]{20,64}$' then
    raise exception 'invalid nonce' using errcode = '22023';
  end if;

  -- Opportunistic retention cleanup (30 days) and one pending row per device.
  delete from public.ad_mock_rewards where created_at < now() - interval '30 days';
  update public.ad_mock_rewards
     set status = 'expired'
   where device_id = p_device and status = 'pending' and expires_at <= now();
  delete from public.ad_mock_rewards
   where device_id = p_device and status = 'pending';

  insert into public.ad_mock_rewards (nonce, device_id, mock_id, status, expires_at)
  values (p_nonce, p_device, p_mock, 'pending', v_expires);

  return jsonb_build_object('nonce', p_nonce, 'expiresAt', v_expires);
end;
$$;

revoke all on function public.ad_mock_reward_start(text, integer, text) from public;
grant execute on function public.ad_mock_reward_start(text, integer, text) to anon;

create or replace function public.ad_mock_reward_ssv_store(
  p_nonce text,
  p_device text,
  p_transaction_id text,
  p_ad_unit text,
  p_reward_amount integer,
  p_reward_item text,
  p_ssv_query text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer := 0;
begin
  if p_nonce is null or p_device is null
     or p_transaction_id is null or btrim(p_transaction_id) = ''
     or p_ssv_query is null or length(p_ssv_query) > 4096 then
    return jsonb_build_object('ok', false);
  end if;

  begin
    update public.ad_mock_rewards
       set status = 'granted',
           transaction_id = p_transaction_id,
           ad_unit = left(coalesce(p_ad_unit, ''), 200),
           reward_amount = p_reward_amount,
           reward_item = left(coalesce(p_reward_item, ''), 200),
           ssv_query = p_ssv_query,
           granted_at = now(),
           expires_at = now() + interval '10 minutes'
     where nonce = p_nonce
       and device_id = p_device
       and status = 'pending'
       and expires_at > now();
    get diagnostics v_updated = row_count;
  exception when unique_violation then
    return jsonb_build_object('ok', false);
  end;

  return jsonb_build_object('ok', v_updated > 0);
end;
$$;

revoke all on function public.ad_mock_reward_ssv_store(text, text, text, text, integer, text, text) from public;
grant execute on function public.ad_mock_reward_ssv_store(text, text, text, text, integer, text, text) to anon;

create or replace function public.ad_mock_reward_claim_info(
  p_nonce text,
  p_device text,
  p_mock integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.ad_mock_rewards;
begin
  select * into r
    from public.ad_mock_rewards
   where nonce = p_nonce and device_id = p_device and mock_id = p_mock;

  if not found then
    return jsonb_build_object('status', 'missing');
  end if;

  if r.status in ('pending', 'granted') and r.expires_at <= now() then
    update public.ad_mock_rewards
       set status = 'expired'
     where nonce = r.nonce and status = r.status;
    return jsonb_build_object('status', 'expired');
  end if;

  if r.status = 'granted' then
    return jsonb_build_object(
      'status', 'granted',
      'expiresAt', r.expires_at,
      'ssvQuery', r.ssv_query,
      'transactionId', r.transaction_id,
      'adUnit', r.ad_unit,
      'rewardAmount', r.reward_amount
    );
  end if;

  return jsonb_build_object('status', r.status);
end;
$$;

revoke all on function public.ad_mock_reward_claim_info(text, text, integer) from public;
grant execute on function public.ad_mock_reward_claim_info(text, text, integer) to anon;

create or replace function public.ad_mock_reward_consume(
  p_nonce text,
  p_device text,
  p_mock integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer := 0;
begin
  update public.ad_mock_rewards
     set status = 'claimed',
         claimed_at = now()
   where nonce = p_nonce
     and device_id = p_device
     and mock_id = p_mock
     and status = 'granted'
     and expires_at > now();
  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

revoke all on function public.ad_mock_reward_consume(text, text, integer) from public;
grant execute on function public.ad_mock_reward_consume(text, text, integer) to anon;

commit;
