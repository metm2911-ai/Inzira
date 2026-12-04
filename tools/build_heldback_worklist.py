#!/usr/bin/env python3
"""Build the held-back worklist for the reviewer.

Reads data/questions.rw.json and lists every record that is not `verified`
(`duplicate`, `bad_options`, `needs_key`) with the decision each one needs.
Writes tools/heldback-worklist.csv and prints a short summary.

    python tools/build_heldback_worklist.py
"""
from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "questions.rw.json"
OUT = ROOT / "tools" / "heldback-worklist.csv"
LETTERS = ["a", "b", "c", "d", "e", "f"]

NEEDED = {
    "duplicate": "Duplicate of #{dup}. Drop it, or reword so it differs.",
    "bad_options": "Options are picture-merged. Rewrite the options and confirm the correct one (check the image).",
    "needs_key": "No answer marked in the source. Choose the correct option.",
    "needs_image": "Missing image. Attach or clear.",
}


def needed(rec) -> str:
    base = NEEDED.get(rec.get("status"), "Review.")
    return base.format(dup=rec.get("duplicate_of") or "?")


def main() -> int:
    records = json.loads(SRC.read_text(encoding="utf-8"))
    held = [r for r in records if r.get("status") != "verified"]
    held.sort(key=lambda r: (r.get("status", ""), r.get("source_number") or 0))

    header = ["id", "source_number", "page", "status", "duplicate_of",
              "answer", "image", "question", "needed"] + [f"option_{L}" for L in LETTERS]
    with OUT.open("w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(header)
        for r in held:
            opts = [o.get("text", "") if isinstance(o, dict) else str(o) for o in r.get("options", [])]
            opts += [""] * (len(LETTERS) - len(opts))
            w.writerow([
                r.get("id"), r.get("source_number"), r.get("page"), r.get("status"),
                r.get("duplicate_of") or "", r.get("answer") or "", r.get("image") or "",
                (r.get("question") or "").replace("\n", " "), needed(r),
                *opts[:len(LETTERS)],
            ])

    by_status: dict[str, int] = {}
    for r in held:
        by_status[r.get("status", "?")] = by_status.get(r.get("status", "?"), 0) + 1
    print(f"held-back records: {len(held)}  {by_status}")
    for r in held:
        print(f"  {r.get('id')}  #{r.get('source_number')}  p.{r.get('page')}  {r.get('status'):12}  {needed(r)}")
    print(f"wrote {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
