#!/usr/bin/env python3
"""Create the Phase 0.5 lease signing key and content key.

Run once after applying 2026-12-03-phase05-content-lease.sql:

    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/setup_content_keys.py

Writes only the PUBLIC lease key to data/lease.pub.js. The private signing key
and the AES content key stay in the private schema in the database.
"""
from __future__ import annotations

import base64
import os
import sys

import psycopg2
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "data", "lease.pub.js")
BUNDLE = os.environ.get("INZIRA_BUNDLE", "bundle-0.27.0-pilot")


def main() -> int:
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        sys.exit("Set INZIRA_PG to the database connection string.")

    conn = psycopg2.connect(dsn, sslmode="require")
    conn.autocommit = False
    cur = conn.cursor(cursor_factory=RealDictCursor)

    cur.execute("select key_id, public_key from private.lease_keys where active order by created_at desc limit 1")
    lease = cur.fetchone()
    if not lease:
        priv = Ed25519PrivateKey.generate()
        seed = priv.private_bytes(
            serialization.Encoding.Raw,
            serialization.PrivateFormat.Raw,
            serialization.NoEncryption(),
        )
        pub = priv.public_key().public_bytes(
            serialization.Encoding.Raw,
            serialization.PublicFormat.Raw,
        )
        secret = seed + pub  # libsodium 64-byte secret key
        key_id = "lease-" + BUNDLE
        cur.execute(
            "insert into private.lease_keys (key_id, secret_key, public_key) values (%s, %s, %s)",
            (key_id, psycopg2.Binary(secret), psycopg2.Binary(pub)),
        )
        lease = {"key_id": key_id, "public_key": pub}
        print("created lease key", key_id)

    cur.execute("select key_id, bundle from private.content_keys where active order by created_at desc limit 1")
    content = cur.fetchone()
    if not content:
        key = os.urandom(32)
        key_id = "content-" + BUNDLE
        cur.execute(
            "insert into private.content_keys (key_id, bundle, key) values (%s, %s, %s)",
            (key_id, BUNDLE, psycopg2.Binary(key)),
        )
        content = {"key_id": key_id, "bundle": BUNDLE}
        print("created content key", key_id, "bundle", BUNDLE)
    else:
        print("active content key", content["key_id"], "bundle", content["bundle"])

    conn.commit()
    conn.close()

    pub_b64 = base64.b64encode(bytes(lease["public_key"])).decode()
    with open(PUB, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("/* Public verification key for signed offline leases. Safe to ship. */\n")
        fh.write("window.INZIRA_LEASE = {\n")
        fh.write('  keyId: "%s",\n' % lease["key_id"])
        fh.write('  publicKey: "%s"\n' % pub_b64)
        fh.write("};\n")
    print("wrote", PUB)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())