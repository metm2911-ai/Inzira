"""Seed the server-side free-question id list from data/free.js.

The corrections overlay must not leak premium question text to free callers, so
get_corrections() filters by the free id set held in public.app_settings. This
script keeps that list in sync with the shipped free bundle.

Usage:
    $env:INZIRA_PG = "postgresql://..."
    python tools/seed_app_settings.py
"""
import json
import os
import re
import sys
from pathlib import Path

import psycopg2

ROOT = Path(__file__).resolve().parents[1]
FREE = ROOT / "data" / "free.js"


def main():
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        print("error: set INZIRA_PG to your Postgres connection string first")
        return 2

    raw = FREE.read_text(encoding="utf-8")
    line = next((ln for ln in raw.splitlines() if ln.startswith("window.INZIRA_BANK")), None)
    if not line:
        print("error: could not find window.INZIRA_BANK in data/free.js")
        return 1
    payload = json.loads(line.split("=", 1)[1].strip().rstrip(";"))
    ids = [q["id"] for q in payload.get("questions", [])]
    print(f"free questions: {len(ids)}")

    conn = psycopg2.connect(dsn, sslmode="require")
    conn.autocommit = True
    try:
        with conn.cursor() as cur:
            cur.execute(
                "update public.app_settings set value = %s::jsonb, updated_at = now() "
                "where key = 'free_question_ids'",
                (json.dumps(ids),),
            )
            cur.execute(
                "select key, value from public.app_settings order by key"
            )
            for key, value in cur.fetchall():
                shown = value if key != "free_question_ids" else f"{len(ids)} ids"
                print(f"  {key} = {shown}")
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
