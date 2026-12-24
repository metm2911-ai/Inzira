#!/usr/bin/env python3
"""Build the server-only mock pack used by the AdMob reward endpoint.

Reads the full build sources (data/bank.js, data/mocks.js, assets/q/...) and
writes api/_data/mocks_pack.json containing mocks 2..19 with their exact
20 questions and embedded image data URLs. Mock 1 stays in the free bundle.

The pack is server-side only: api/mock-reward.js releases one mock after an
AdMob server-side verification (SSV) callback has been verified.

    python tools/build_mock_pack.py
"""
from __future__ import annotations

import base64
import json
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "data" / "bank.js"
MOCKS = ROOT / "data" / "mocks.js"
OUT = ROOT / "api" / "_data" / "mocks_pack.json"

EXAM_SIZE = 20
FREE_MOCKS = 1
ANSWER_FIELDS = ("id", "q", "o", "a", "t", "e")


def read_window_json(path: Path, name: str) -> dict:
    text = path.read_text(encoding="utf-8")
    m = re.search(r"window\.%s\s*=\s*(\{.*?\})\s*;?\s*$" % re.escape(name), text, re.S)
    if not m:
        raise SystemExit(f"could not parse {path.name}")
    return json.loads(m.group(1))


def image_data_url(rel_path: str) -> str:
    rel = rel_path.replace("\\", "/")
    if not rel.startswith("assets/q/"):
        raise SystemExit(f"unexpected mock image path: {rel}")
    src = ROOT / rel
    if not src.is_file():
        raise SystemExit(f"missing mock image: {rel}")
    mime = mimetypes.guess_type(src.name)[0] or "application/octet-stream"
    if src.suffix.lower() == ".webp":
        mime = "image/webp"
    elif src.suffix.lower() == ".svg":
        mime = "image/svg+xml"
    b64 = base64.b64encode(src.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def main() -> int:
    bank = read_window_json(BANK, "INZIRA_BANK")
    mocks = read_window_json(MOCKS, "INZIRA_MOCKS")
    by_id = {q["id"]: q for q in bank["questions"]}

    out_mocks = {}
    total_images = 0
    for item in mocks["items"]:
        n = int(item["n"])
        if n <= FREE_MOCKS:
            continue
        questions = []
        for qid in item["ids"]:
            q = by_id.get(qid)
            if not q:
                raise SystemExit(f"mock {n}: unknown question {qid}")
            row = {k: q[k] for k in ANSWER_FIELDS if k in q}
            row["o"] = list(q["o"])
            if q.get("img"):
                row["img"] = image_data_url(q["img"])
                total_images += 1
            questions.append(row)
        if len(questions) != EXAM_SIZE:
            raise SystemExit(f"mock {n}: expected {EXAM_SIZE} questions, got {len(questions)}")
        out_mocks[str(n)] = {"n": n, "questions": questions}

    if len(out_mocks) != 18:
        raise SystemExit(f"expected 18 locked mocks, got {len(out_mocks)}")

    pack = {
        "version": bank.get("version", ""),
        "size": EXAM_SIZE,
        "mocks": out_mocks,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(
        "wrote %s: %d locked mocks, %d questions, %d images, %.1f MB"
        % (OUT.relative_to(ROOT), len(out_mocks), len(out_mocks) * EXAM_SIZE, total_images, OUT.stat().st_size / 1024 / 1024)
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
