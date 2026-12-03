-- Phase 0.5 — signed offline leases and encrypted premium content keys.
--
-- Apply after 2026-12-03-phase0-security.sql.
-- Then run tools/setup_content_keys.py to create the signing/content keys.
--
-- This file contains no secret keys. The private signing key and the content
-- key live only in the private schema, reachable only by security-definer
-- functions. The public verification key is written to data/lease.pub.js by
-- the setup script.

create extension if not exists pgsodium;

create schema if not exists private;
revoke all on schema private from public;

-- One active Ed25519 key pair. secret_key is 64 bytes (seed || public), the
-- libsodium format expected by pgsodium.crypto_sign_detached().
create table if not exists private.lease_keys (
  key_id      text primary key,
  secret_key  bytea not null,
  public_key  bytea not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
revoke all on private.lease_keys from public;

-- One active AES-256-GCM content key per bundle. The key is returned only by
-- get_entitlement() when the caller has a valid entitlement.
create table if not exists private.content_keys (
  key_id      text primary key,
  bundle      text not null,
  key         bytea not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
revoke all on private.content_keys from public;

create or replace function private.sign_lease(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  k private.lease_keys;
  msg bytea;
  sig bytea;
begin
  select * into k from private.lease_keys where active order by created_at desc limit 1;
  if not found then
    raise exception 'no active lease signing key' using errcode = 'P0001';
  end if;
  msg := convert_to(p_payload::text, 'utf8');
  sig := pgsodium.crypto_sign_detached(msg, k.secret_key);
  return jsonb_build_object(
    'payload', encode(msg, 'base64'),
    'signature', encode(sig, 'base64'),
    'keyId', k.key_id
  );
end;
$$;

revoke all on function private.sign_lease(jsonb) from public;

-- Replace get_entitlement() with a signed lease + content key response.
create or replace function public.get_entitlement(p_device_id text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, private
as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  s record;
  ck private.content_keys;
  paid boolean;
  school_ok boolean;
  is_full boolean;
  school_name text;
  school_expires date;
  offline_until timestamptz;
  server_now timestamptz := now();
  claims jsonb;
  lease jsonb;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into p from public.profiles where id = uid;
  if not found then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;

  select * into ck from private.content_keys where active order by created_at desc limit 1;
  if not found then
    raise exception 'no active content key' using errcode = 'P0001';
  end if;

  paid := p.plan = 'full' and (p.plan_expires is null or p.plan_expires > server_now);
  school_ok := false;
  school_name := null;
  school_expires := null;

  if p.school_code is not null then
    select * into s from public.school_code_info(p.school_code);
    if found and s.active and (s.expires is null or s.expires >= current_date) then
      school_ok := true;
      school_name := s.name;
      school_expires := s.expires;
    end if;
  end if;

  is_full := paid or school_ok;

  if not is_full then
    offline_until := null;
  elsif paid then
    offline_until := server_now + interval '14 days';
    if p.plan_expires is not null then
      offline_until := least(offline_until, p.plan_expires);
    end if;
  else
    -- School seats can be revoked, so the offline window is shorter.
    offline_until := server_now + interval '7 days';
    if school_expires is not null then
      offline_until := least(offline_until, (school_expires + interval '1 day')::timestamptz);
    end if;
  end if;

  claims := jsonb_build_object(
    'v', 1,
    'uid', uid,
    'full', is_full,
    'source', case when paid then 'paid' when school_ok then 'school' else 'free' end,
    'plan', p.plan,
    'planExpires', p.plan_expires,
    'school', p.school_code,
    'schoolName', school_name,
    'schoolExpires', school_expires,
    'bundle', ck.bundle,
    'contentKeyId', ck.key_id,
    'iat', server_now,
    'serverTime', server_now,
    'offlineUntil', offline_until,
    'deviceId', p_device_id
  );

  lease := private.sign_lease(claims);

  return jsonb_build_object(
    'lease', lease,
    'content', case
      when is_full then jsonb_build_object('keyId', ck.key_id, 'key', encode(ck.key, 'base64'))
      else null
    end
  );
end;
$$;

revoke all on function public.get_entitlement(text) from public;
grant execute on function public.get_entitlement(text) to authenticated;

-- Revert:
--   drop function if exists public.get_entitlement(text);
--   drop function if exists private.sign_lease(jsonb);
--   drop table if exists private.content_keys;
--   drop table if exists private.lease_keys;
--   drop schema if exists private;