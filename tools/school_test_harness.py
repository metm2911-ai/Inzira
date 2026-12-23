"""Throwaway Postgres database for the Phase 7 school tests.

Creates a scratch database on the same server as INZIRA_PG, builds the minimal
Supabase-like schema the school migrations need, applies the real Phase 1-3
migrations from this repo plus any Phase 7 migrations requested, and drops the
database again when the test finishes.

Production is never written to. The only privilege used on the base server is
CREATE DATABASE (for the scratch database, dropped in a finally block).
"""
from __future__ import annotations

import os
import uuid
from urllib.parse import urlsplit, urlunsplit

import psycopg2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIG = os.path.join(ROOT, "supabase", "migrations")

P1 = "2026-12-03-phase1-school-foundation.sql"
P2 = "2026-12-04-phase2-school-experience.sql"
P3 = "2026-12-04-phase3-learner-membership.sql"
PHASE7A = "2026-12-23-phase7a-school-seat-lock.sql"
PHASE7B = "2026-12-23-phase7b-school-revoke-decline.sql"
PHASE7C = "2026-12-23-phase7c-retire-school-bridge.sql"
PHASE7D = "2026-12-23-phase7d-school-activity-transparency.sql"
PHASE7E = "2026-12-23-phase7e-school-seat-visibility.sql"
PHASE7F = "2026-12-23-phase7f-school-licence-visibility.sql"


BASE_SQL = r"""
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
END $$;

CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE IF NOT EXISTS auth.users (
  id uuid PRIMARY KEY,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT ((nullif(current_setting('request.jwt.claims', true), '')::jsonb) ->> 'sub')::uuid
$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  phone text,
  plan text NOT NULL DEFAULT 'free',
  created_at timestamptz NOT NULL DEFAULT now(),
  school_code text,
  plan_expires timestamptz,
  role text NOT NULL DEFAULT 'learner'
);

CREATE TABLE IF NOT EXISTS public.progress (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT 'null'::jsonb,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id text NOT NULL,
  fields jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS public.question_reviews (
  question_id text PRIMARY KEY,
  question_status text NOT NULL DEFAULT 'pending',
  material_status text NOT NULL DEFAULT 'unverified',
  material_lesson text,
  material_block text,
  material_article text,
  hidden boolean NOT NULL DEFAULT false
);

CREATE SCHEMA IF NOT EXISTS private;
CREATE TABLE IF NOT EXISTS private.content_keys (
  key_id text PRIMARY KEY,
  bundle text,
  key bytea NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO private.content_keys (key_id, bundle, key, active)
VALUES ('test-key', 'premium.enc', decode('00112233445566778899aabbccddeeff', 'hex'), true)
ON CONFLICT (key_id) DO NOTHING;

CREATE OR REPLACE FUNCTION private.sign_lease(claims jsonb) RETURNS jsonb
LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_build_object(
    'payload',
    translate(encode(convert_to(claims::text, 'UTF8'), 'base64'), E'\n', '')
  )
$$;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
$$;

CREATE OR REPLACE FUNCTION public.small_count(p_n int) RETURNS jsonb
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN p_n IS NULL THEN NULL
    WHEN p_n = 0 THEN jsonb_build_object('suppressed', false, 'value', 0)
    WHEN p_n < 5 THEN jsonb_build_object('suppressed', true, 'text', 'fewer_than_5')
    ELSE jsonb_build_object('suppressed', false, 'value', p_n)
  END
$$;

-- Legacy Phase 0 bridge (the thing Phase 7c retires; needed as the baseline).
CREATE OR REPLACE FUNCTION public.school_code_info(p_code text)
RETURNS TABLE(code text, name text, active boolean, expires date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT v.code, v.name, v.active, v.expires
  FROM (VALUES
    ('INZIRA2026', 'Inzira pilot', true, date '2027-06-30'),
    ('KIGALI01',   'Kigali (pilot school)', true, date '2027-06-30')
  ) AS v(code, name, active, expires)
  WHERE v.code = upper(trim(coalesce(p_code, '')));
$$;

CREATE OR REPLACE FUNCTION public.redeem_school_code(p_code text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  p public.profiles;
  s record;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated' USING errcode = '42501'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'profile not found' USING errcode = 'P0002'; END IF;
  SELECT * INTO s FROM public.school_code_info(p_code);
  IF NOT FOUND OR NOT s.active OR (s.expires IS NOT NULL AND s.expires < current_date) THEN
    RAISE EXCEPTION 'invalid school code' USING errcode = '22023';
  END IF;
  IF p.school_code IS NOT NULL AND p.school_code <> s.code THEN
    RAISE EXCEPTION 'already assigned to another school' USING errcode = '22023';
  END IF;
  IF p.school_code IS DISTINCT FROM s.code THEN
    UPDATE public.profiles SET school_code = s.code WHERE id = uid;
  END IF;
  RETURN jsonb_build_object('ok', true, 'code', s.code, 'name', s.name, 'expires', s.expires);
END $$;
GRANT EXECUTE ON FUNCTION public.redeem_school_code(text) TO authenticated;

-- Baseline Phase 6c learner overlay (also carries the Phase 0 bridge).
CREATE OR REPLACE FUNCTION public.get_corrections()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  p public.profiles;
  s record;
  v_full boolean := false;
  v_enabled boolean := false;
  v_free jsonb := '[]'::jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated' USING errcode = '42501'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id = uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'profile not found' USING errcode = 'P0002'; END IF;

  v_full := (p.plan = 'full' AND (p.plan_expires IS NULL OR p.plan_expires > now()));
  IF NOT v_full AND p.school_code IS NOT NULL THEN
    SELECT * INTO s FROM public.school_code_info(p.school_code);
    IF FOUND AND s.active AND (s.expires IS NULL OR s.expires >= current_date) THEN
      v_full := true;
    END IF;
  END IF;

  SELECT coalesce((value #>> '{}')::boolean, false) INTO v_enabled
    FROM public.app_settings WHERE key = 'learning_materials_enabled';
  SELECT coalesce(value, '[]'::jsonb) INTO v_free
    FROM public.app_settings WHERE key = 'free_question_ids';

  RETURN jsonb_build_object(
    'materialsEnabled', coalesce(v_enabled, false),
    'corrections', coalesce((
      SELECT jsonb_agg(jsonb_build_object('id', c.question_id, 'fields', c.fields)
                       ORDER BY c.question_id)
      FROM public.question_corrections c
      WHERE c.status = 'approved'
        AND (v_full OR (v_free ? c.question_id))
    ), '[]'::jsonb),
    'materials', coalesce((
      SELECT jsonb_object_agg(r.question_id,
               jsonb_build_object('l', r.material_lesson, 'b', r.material_block, 'a', r.material_article))
      FROM public.question_reviews r
      WHERE r.material_status = 'approved' AND r.material_lesson IS NOT NULL
        AND (v_full OR (v_free ? r.question_id))
    ), '{}'::jsonb),
    'hidden', coalesce((
      SELECT jsonb_agg(r.question_id ORDER BY r.question_id)
      FROM public.question_reviews r
      WHERE r.hidden AND r.question_status <> 'approved'
        AND (v_full OR (v_free ? r.question_id))
    ), '[]'::jsonb)
  );
END $$;
GRANT EXECUTE ON FUNCTION public.get_corrections() TO authenticated;
"""


def _read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


class ScratchDB:
    """Create/drop an isolated scratch database."""

    def __init__(self, apply_files=()):
        base = os.environ.get("INZIRA_TEST_PG") or os.environ.get("INZIRA_PG")
        if not base:
            raise RuntimeError("Set INZIRA_PG (or INZIRA_TEST_PG) to the Postgres URI.")
        self.base_dsn = base
        self.name = "inzira_test_" + uuid.uuid4().hex[:10]
        admin = psycopg2.connect(base, sslmode="require", connect_timeout=15)
        admin.autocommit = True
        try:
            admin.cursor().execute(f'CREATE DATABASE "{self.name}"')
        finally:
            admin.close()
        parts = urlsplit(base)
        self.dsn = urlunsplit((parts.scheme, parts.netloc, "/" + self.name, parts.query, parts.fragment))
        try:
            conn = psycopg2.connect(self.dsn, sslmode="require", connect_timeout=15)
            conn.autocommit = True
            try:
                cur = conn.cursor()
                cur.execute(BASE_SQL)
                for rel in (P1, P2, P3) + tuple(apply_files):
                    cur.execute(_read(os.path.join(MIG, rel)))
                cur.close()
            finally:
                conn.close()
        except Exception:
            self.close()
            raise

    def connect(self):
        return psycopg2.connect(self.dsn, sslmode="require", connect_timeout=15)

    def close(self):
        try:
            admin = psycopg2.connect(self.base_dsn, sslmode="require", connect_timeout=15)
            admin.autocommit = True
            try:
                admin.cursor().execute(f'DROP DATABASE IF EXISTS "{self.name}" WITH (FORCE)')
            finally:
                admin.close()
        except Exception:
            pass

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()
        return False


def seed_user(cur, name, role="learner", plan="free", school_code=None, plan_expires=None):
    uid = str(uuid.uuid4())
    email = "u_" + uid.replace("-", "")[:12] + "@test.local"
    cur.execute("INSERT INTO auth.users (id, email) VALUES (%s, %s)", (uid, email))
    cur.execute(
        """INSERT INTO public.profiles (id, name, phone, role, plan, school_code, plan_expires)
           VALUES (%s, %s, %s, %s, %s, %s, %s)""",
        (uid, name, "+25078" + uid.replace("-", "")[:7], role, plan, school_code, plan_expires),
    )
    return uid


def claim(cur, uid):
    import json
    cur.execute("SELECT set_config('request.jwt.claims', %s, true)",
                (json.dumps({"sub": uid, "role": "authenticated"}),))
    cur.execute("SET LOCAL ROLE authenticated")


def unclaim(cur):
    cur.execute("RESET ROLE")
