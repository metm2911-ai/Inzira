#!/usr/bin/env python3
"""Logical backup of the public schema data.

    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/backup_public.py --out C:\\backups\\inzira

Writes one JSON file per public table. It does not touch the private schema
(lease/content keys) and does not modify the database.
"""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime
from pathlib import Path

import psycopg2
from psycopg2.extras import RealDictCursor


def main() -> int:
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        sys.exit("Set INZIRA_PG to the database connection string.")
    out = None
    for i, arg in enumerate(sys.argv):
        if arg == "--out" and i + 1 < len(sys.argv):
            out = sys.argv[i + 1]
    if not out:
        out = str(Path(os.environ.get("TEMP", ".")) / ("inzira-backup-" + datetime.now().strftime("%Y%m%d-%H%M%S")))
    Path(out).mkdir(parents=True, exist_ok=True)

    conn = psycopg2.connect(dsn, sslmode="require")
    cur = conn.cursor(cursor_factory=RealDictCursor)
    cur.execute("""
      select tablename from pg_tables
      where schemaname = 'public'
      order by tablename
    """)
    tables = [r["tablename"] for r in cur.fetchall()]
    for table in tables:
        cur.execute('select * from public."%s"' % table.replace('"', '""'))
        rows = cur.fetchall()
        path = Path(out) / ("%s.json" % table)
        with open(path, "w", encoding="utf-8", newline="\n") as fh:
            json.dump({"table": table, "rows": rows, "count": len(rows)}, fh, ensure_ascii=False, indent=2, default=str)
        print("wrote %s (%d rows)" % (path, len(rows)))
    conn.close()
    print("backup directory:", out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())