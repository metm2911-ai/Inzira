#!/usr/bin/env python3
"""Validate data/links.js before it ships.

    python tools/validate_links.py            # report, fails on bad data
    python tools/validate_links.py --strict   # also fails on any unmapped question

Checks:
  - duplicate question ids in the file
  - link to a question that is not in the bank
  - link to a lesson or block that does not exist
  - a link with no lesson
  - coverage by topic (reported; only an error with --strict)
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK = ROOT / "data" / "bank.js"
LESSONS = ROOT / "data" / "lessons.js"
LINKS = ROOT / "data" / "links.js"


def node(path: Path, expr: str):
    code = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(%s));" % expr
    return json.loads(subprocess.check_output(["node", "-e", code, str(path)], shell=False).decode("utf-8"))


def main() -> int:
    strict = "--strict" in sys.argv
    bank = node(BANK, "window.INZIRA_BANK.questions")
    lessons = node(LESSONS, "window.INZIRA_LESSONS")
    raw = LINKS.read_text(encoding="utf-8")
    ids = re.findall(r'"([A-Z]{2}-\d{4})"\s*:', raw)
    dupes = sorted({i for i in ids if ids.count(i) > 1})
    links = node(LINKS, "window.INZIRA_LINKS||{}")

    lesson_ids = {l["id"] for l in lessons}
    block_ids = {l["id"] + "/" + b["id"] for l in lessons for b in l["blocks"]}
    qids = {q["id"] for q in bank}

    errors = []
    if dupes:
        errors.append("duplicate ids: " + ", ".join(dupes))
    for qid, v in links.items():
        if qid not in qids:
            errors.append("unknown question %s" % qid)
        if not v.get("l"):
            errors.append("no lesson for %s" % qid)
        elif v["l"] not in lesson_ids:
            errors.append("unknown lesson %s for %s" % (v["l"], qid))
        if v.get("b") and v["l"] + "/" + v["b"] not in block_ids:
            errors.append("unknown block %s/%s for %s" % (v["l"], v["b"], qid))

    by_topic = {}
    linked_by_topic = {}
    for q in bank:
        by_topic[q["t"]] = by_topic.get(q["t"], 0) + 1
        if q["id"] in links:
            linked_by_topic[q["t"]] = linked_by_topic.get(q["t"], 0) + 1

    print("questions: %d | linked: %d (%.1f%%)" % (len(bank), len(links), len(links) / len(bank) * 100))
    for t in sorted(by_topic):
        print("  %-9s %3d / %3d" % (t, linked_by_topic.get(t, 0), by_topic[t]))
    if errors:
        print("\nERRORS:")
        for e in errors:
            print("  -", e)
        return 1
    if strict and len(links) < len(bank):
        print("\nSTRICT: %d questions still unmapped" % (len(bank) - len(links)))
        return 1
    print("\nOK: links.js is valid.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())