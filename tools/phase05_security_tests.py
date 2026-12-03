#!/usr/bin/env python3
"""Phase 0.5 content/lease tests.

Checks, without creating accounts:
  1. Anonymous get_entitlement is denied.
  2. The public manifest contains no content key.
  3. The wrong key cannot decrypt premium.enc.
  4. The real content key decrypts the full library.
  5. The free bundle has 20 questions, 2 lessons, 10 signs.
  6. get_entitlement returns a lease that verifies with data/lease.pub.js.

Usage:
    $env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
    python tools/phase05_security_tests.py
"""
from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

import psycopg2
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from psycopg2.extras import RealDictCursor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def b64(value):
    return base64.b64decode(re.sub(r"\s+", "", value))


def node(expr, *paths):
    req = "".join("require(%s);" % json.dumps(p) for p in paths)
    code = "global.window={};" + req + "process.stdout.write(JSON.stringify(%s));" % expr
    return json.loads(subprocess.check_output(["node", "-e", code]).decode("utf-8"))


def main() -> int:
    dsn = os.environ.get("INZIRA_PG")
    if not dsn:
        sys.exit("Set INZIRA_PG to the database connection string.")

    cloud = read(os.path.join(DATA, "cloud.config.js"))
    url = re.search(r'url:\s*"([^"]+)"', cloud).group(1).rstrip("/")
    anon = re.search(r'anonKey:\s*"([^"]+)"', cloud).group(1)

    results = []

    # 1. Anonymous RPC
    req = urllib.request.Request(
        url + "/rest/v1/rpc/get_entitlement",
        data=b'{"p_device_id":"phase05-test"}',
        method="POST",
        headers={"apikey": anon, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            results.append(("anonymous get_entitlement denied", "FAIL", res.status))
    except urllib.error.HTTPError as e:
        results.append(("anonymous get_entitlement denied", "PASS", e.code))

    # 2. Manifest has no key
    manifest = read(os.path.join(DATA, "premium.manifest.js"))
    results.append(("manifest has no content key", "PASS" if not re.search(r"\bkey\s*:", manifest) else "FAIL", ""))

    # 3. Wrong key fails
    ciphertext = open(os.path.join(DATA, "premium.enc"), "rb").read()
    try:
        AESGCM(b"\0" * 32).decrypt(b"\0" * 12, ciphertext, None)
        results.append(("wrong key rejected", "FAIL", "decrypted"))
    except Exception as e:  # noqa: BLE001
        results.append(("wrong key rejected", "PASS", type(e).__name__))

    # 4. Real key decrypts
    conn = psycopg2.connect(dsn, sslmode="require")
    cur = conn.cursor(cursor_factory=RealDictCursor)
    bundle = re.search(r'bundle:\s*"([^"]+)"', manifest).group(1)
    key_id = re.search(r'keyId:\s*"([^"]+)"', manifest).group(1)
    iv = b64(re.search(r'iv:\s*"([^"]+)"', manifest).group(1))
    cur.execute("select key from private.content_keys where key_id=%s and bundle=%s", (key_id, bundle))
    row = cur.fetchone()
    if not row:
        results.append(("content key exists", "FAIL", key_id))
    else:
        data = json.loads(AESGCM(bytes(row["key"])).decrypt(iv, ciphertext, None))
        counts = (len(data["bank"]["questions"]), len(data["lessons"]), len(data["signs"]), len(data["images"]))
        results.append(("premium decrypts to full library", "PASS" if counts[0] == 394 and counts[1] == 16 and counts[2] == 69 else "FAIL", counts))

    # 5. Free bundle counts
    free = node("{questions: window.INZIRA_BANK.questions.length, lessons: window.INZIRA_LESSONS.length, signs: Object.keys(window.SIGNS).length}", os.path.join(DATA, "free.js"))
    results.append(("free bundle is small", "PASS" if free == {"questions": 20, "lessons": 2, "signs": 10} else "FAIL", free))

    # 6. Lease signature verifies
    cur.execute("select id from public.profiles where role='admin' order by created_at limit 1")
    admin = cur.fetchone()
    if admin:
        cur.execute("begin")
        cur.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({"sub": admin["id"], "role": "authenticated"}),))
        cur.execute("set local role authenticated")
        cur.execute("select public.get_entitlement('phase05-test') as e")
        ent = cur.fetchone()["e"]
        conn.rollback()
        lease = ent["lease"]
        pub = read(os.path.join(DATA, "lease.pub.js"))
        pub_key = b64(re.search(r'publicKey:\s*"([^"]+)"', pub).group(1))
        key_id_file = re.search(r'keyId:\s*"([^"]+)"', pub).group(1)
        payload = b64(lease["payload"])
        sig = b64(lease["signature"])
        try:
            Ed25519PublicKey.from_public_bytes(pub_key).verify(sig, payload)
            ok = lease["keyId"] == key_id_file
            results.append(("lease signature verifies", "PASS" if ok else "FAIL", lease["keyId"]))
        except Exception as e:  # noqa: BLE001
            results.append(("lease signature verifies", "FAIL", str(e)))
    conn.close()

    print("\n== Phase 0.5 tests ==")
    failures = 0
    for name, status, detail in results:
        if status != "PASS":
            failures += 1
        print("%-40s %-4s %s" % (name, status, str(detail)[:160]))
    print("\n%d passed, %d failed" % (len(results) - failures, failures))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())