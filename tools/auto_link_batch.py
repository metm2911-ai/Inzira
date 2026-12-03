#!/usr/bin/env python3
"""Link the step-1 batches: sign pictures, speed, documents, priority.

Conservative by design: a question is linked only when the sign name or the
question itself points at a specific block. Everything else is left for the
instructor and listed in tools/auto-report.json / .md.

    python tools/auto_link_batch.py

Writes data/links.js (merging existing entries) and the report. Never touches
safety or lights questions.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK = ROOT / "data" / "bank.js"
LESSONS = ROOT / "data" / "lessons.js"
SIGNS = ROOT / "data" / "signs.bank.js"
LINKS = ROOT / "data" / "links.js"
REPORT_JSON = ROOT / "tools" / "auto-report.json"
REPORT_MD = ROOT / "tools" / "auto-report.md"

# Sign name/key -> block. First match wins. Article labels are from the lesson.
SIGN_RULES = [
    (r"hagarara \(stop\)|stop", "ibyapa-iyobora", "stop", "111"),
    (r"ntihanyurwa", "kunyura", "never", "22"),
    (r"abanyamaguru bambukira|inzira y'abanyamaguru", "abanyamaguru", "crossing", "27"),
    (r"tanga inzira ku ibumoso", "inkomane", "special", "15–16"),
    (r"tanga inzira|gutambuka mbere|umuhanda w'uburenganzira", "inkomane", "right", "16"),
    (r"kizenguruka", "inkomane", "special", "15–16"),
    (r"ntihabikwa|ntihagararwaho", "ibyapa-bibuza", "parking", "97–101"),
    (r"iherezo ry'|ibitaro|inzira idakomeza", "ibyapa-iyobora", "info", "103"),
    (r"ifungana|unyerera|ufunganye|uguhinguka|gari ya moshi|akazamuko|akamanuko|"
     r"ibinyabiziga mu byerekezo byombi|icyago gisanzwe|utubuye|umuhanda utaringaniye|"
     r"abana|amatungo", "ibyapa-iburira", "shape", "93"),
    (r"komeza imbere gusa|kata ibumoso gusa|kata iburyo gusa|kizenguruka gitegetswe|"
     r"umuvuduko muto", "ibyapa-bibuza", "shape", "97"),
    (r"ntukate|ntuhindukire|ntuhite|umuvuduko ntarengwa", "ibyapa-bibuza", "shape", "97"),
]

SIGN_FAMILY = {
    "warning": ("ibyapa-iburira", "shape", "93"),
    "prohibition": ("ibyapa-bibuza", "shape", "97"),
    "mandatory": ("ibyapa-bibuza", "shape", "97"),
    "priority": ("inkomane", "right", "16"),
    "information": ("ibyapa-iyobora", "info", "103"),
    "lights": ("amatara", "colors", "104"),
}

# id -> (lesson, block, article, confidence)
EXPLICIT = {
    # speed
    "RW-0011": ("umuvuduko", "outside", "28", "exact"),
    "RW-0014": ("umuvuduko", "outside", "28", "exact"),
    "RW-0041": ("umuvuduko", "outside", "28", "exact"),
    "RW-0070": ("abanyamaguru", "meter", "14", "exact"),
    "RW-0150": ("umuvuduko", "outside", "28", "exact"),
    "RW-0151": ("umuvuduko", "outside", "28", "exact"),
    "RW-0171": ("umuvuduko", "outside", "28", "exact"),
    "RW-0172": ("umuvuduko", "outside", "28", "exact"),
    "RW-0198": ("umuvuduko", "conditions", "26", "exact"),

    # documents
    "RW-0081": ("umuvuduko", "gap", "31", "exact"),
    "RW-0273": ("inyandiko", "inspection", "141–142", "exact"),

    # priority: road markings and clear rules
    "RW-0002": ("inzira", "parts", "2", "exact"),
    "RW-0009": ("kunyura", "left", "21", "exact"),
    "RW-0025": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0029": ("inkomane", "right", "16", "exact"),
    "RW-0053": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0091": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0130": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0162": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0184": ("kunyura", "never", "22", "exact"),
    "RW-0202": ("kunyura", "left", "21", "exact"),
    "RW-0203": ("kunyura", "left", "21", "exact"),
    "RW-0227": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0246": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0268": ("ibyapa-iyobora", "lines", "109–110", "medium"),
    "RW-0271": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0274": ("umuyobozi", "care", "26", "medium"),
    "RW-0286": ("abanyamaguru", "crossing", "27", "exact"),
    "RW-0295": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0317": ("kunyura", "left", "21", "exact"),
    "RW-0323": ("kunyura", "left", "21", "exact"),
    "RW-0324": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0327": ("kunyura", "never", "22", "exact"),
    "RW-0333": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0334": ("ibyapa-iyobora", "lines", "109–110", "exact"),
    "RW-0359": ("kunyura", "never", "22", "exact"),
    "RW-0370": ("kunyura", "left", "21", "exact"),
    "RW-0395": ("inkomane", "right", "16", "exact"),

    # priority: turning and position (auto-reviewed, instructor spot-check)
    "RW-0187": ("icyerekezo", "yield", "19", "medium"),
    "RW-0255": ("icyerekezo", "signal", "25", "medium"),
    "RW-0279": ("icyerekezo", "yield", "19", "medium"),
    "RW-0289": ("icyerekezo", "position", "17", "medium"),
    "RW-0306": ("icyerekezo", "position", "17", "medium"),
    "RW-0311": ("icyerekezo", "position", "17", "medium"),
    "RW-0372": ("guhagarara", "parking", "34", "medium"),
}

# Explicit reasons for questions we deliberately do not force.
UNCERTAIN_NOTE = {
    "RW-0023": "horn range; no horn block in the speed lesson",
    "RW-0055": "speedometer requirement; no matching block",
    "RW-0078": "horn range; no matching block",
    "RW-0369": "speed at a junction; depends on the sign in the picture",
    "RW-0038": "weight limit; no weight block",
    "RW-0042": "taxi limit keyed 75 vs gazette 70; needs instructor",
    "RW-0047": "trailer weight; no matching block",
    "RW-0063": "weight limit; no weight block",
    "RW-0098": "special permit for armoured vehicles; no block",
    "RW-0133": "overload; no matching block",
    "RW-0169": "weight limit; no weight block",
    "RW-0170": "weight limit; no weight block",
    "RW-0032": "edge reflectors; no matching block",
    "RW-0080": "edge reflectors; no matching block",
    "RW-0100": "convoy columns; no matching block",
    "RW-0117": "convoy columns; no matching block",
    "RW-0147": "narrow road / courtesy; no matching block",
    "RW-0165": "edge reflectors; no matching block",
    "RW-0193": "why keep space before turning; unclear block",
    "RW-0362": "right turn allowed? depends on the sign",
    "RW-0368": "right of way at a junction; depends on the sign",
}


def run_node(path: Path, expr: str):
    code = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(%s));" % expr
    out = subprocess.check_output(["node", "-e", code, str(path)], shell=False)
    return json.loads(out.decode("utf-8"))


def main():
    bank = json.loads(BANK.read_text(encoding="utf-8")[BANK.read_text(encoding="utf-8").index("{"):BANK.read_text(encoding="utf-8").rindex("}") + 1])["questions"]
    lessons = run_node(LESSONS, "window.INZIRA_LESSONS")
    signs = run_node(SIGNS, "window.SIGNS||{}")
    existing = run_node(LINKS, "window.INZIRA_LINKS||{}")

    lesson_ids = {l["id"] for l in lessons}
    block_ids = {l["id"] + "/" + b["id"] for l in lessons for b in l["blocks"]}
    by_id = {q["id"]: q for q in bank}
    sign_by_ref = {v["ref"]: v for v in signs.values() if v.get("bank") and v.get("ref")}

    # Scope: sign pictures + speed/docs/priority, never safety/lights.
    scope = [q for q in bank
             if q["id"] not in existing
             and q["t"] in ("signs", "speed", "docs", "priority")
             and (q["t"] != "signs" or q.get("img"))]
    scope.sort(key=lambda q: q["id"])

    auto = {}
    uncertain = []
    counts = {"exact": 0, "medium": 0}

    for q in scope:
        qid, topic = q["id"], q["t"]

        if topic == "signs" and q.get("img"):
            s = sign_by_ref.get(qid)
            if not s:
                uncertain.append((qid, topic, "image not in the sign catalogue", q["q"]))
                continue
            name = ((s.get("name") or {}).get("rw") or "") + " " + (s.get("key") or "")
            chosen = None
            for pat, l, b, a in SIGN_RULES:
                if re.search(pat, name, re.I):
                    chosen = (l, b, a, "exact")
                    break
            if not chosen:
                fam = SIGN_FAMILY.get(s.get("family"))
                if fam:
                    chosen = fam + ("exact",)
            if not chosen:
                uncertain.append((qid, topic, "sign has no family match", q["q"]))
                continue
            auto[qid] = chosen
            counts[chosen[3]] += 1
            continue

        chosen = EXPLICIT.get(qid)
        if chosen:
            auto[qid] = chosen
            counts[chosen[3]] += 1
        else:
            uncertain.append((qid, topic, UNCERTAIN_NOTE.get(qid, "no confident block match"), q["q"]))

    # Merge: existing rows win over an auto guess.
    merged = {}
    for qid, v in existing.items():
        merged[qid] = {"l": v.get("l"), "b": v.get("b"), "a": v.get("a")}
    for qid, (l, b, a, conf) in auto.items():
        if qid not in merged:
            merged[qid] = {"l": l, "b": b, "a": a}

    # Validate before writing.
    problems = []
    for qid, v in merged.items():
        if qid not in by_id:
            problems.append("unknown question " + qid)
        if v["l"] not in lesson_ids:
            problems.append("unknown lesson %s for %s" % (v["l"], qid))
        if v.get("b") and v["l"] + "/" + v["b"] not in block_ids:
            problems.append("unknown block %s/%s for %s" % (v["l"], v.get("b"), qid))
    if problems:
        raise SystemExit("validation failed:\n  " + "\n  ".join(problems))

    # Write links.js, grouped.
    lines = [
        "/* Inzira — per-question link to the lesson block that explains it.",
        " *",
        " * Precedence: links.js > data/rules.js > data/rulemap.js.",
        " * Generated in part by tools/auto_link_batch.py; existing rows are kept.",
        " * l = lesson id, b = block id, a = article label.",
        " */",
        "window.INZIRA_LINKS = {",
    ]
    groups = [
        ("lights (batch 1, hand-checked)", [q for q in merged if by_id[q]["t"] == "lights"]),
        ("sign pictures (auto, sign catalogue)", [q for q in merged if by_id[q]["t"] == "signs" and q not in existing]),
        ("speed (auto)", [q for q in merged if by_id[q]["t"] == "speed" and q not in existing]),
        ("documents (auto)", [q for q in merged if by_id[q]["t"] == "docs" and q not in existing]),
        ("priority (auto)", [q for q in merged if by_id[q]["t"] == "priority" and q not in existing]),
    ]
    seen = set()
    for label, ids in groups:
        ids = [q for q in ids if q not in seen]
        if not ids:
            continue
        lines.append("  /* ---- %s ---- */" % label)
        for qid in sorted(ids):
            seen.add(qid)
            v = merged[qid]
            parts = ['l: "%s"' % v["l"]]
            if v.get("b"):
                parts.append('b: "%s"' % v["b"])
            if v.get("a"):
                parts.append('a: "%s"' % v["a"])
            lines.append('  "%s": { %s },' % (qid, ", ".join(parts)))
    # Anything left (should not happen) still gets written.
    for qid in sorted(set(merged) - seen):
        v = merged[qid]
        lines.append('  "%s": { l: "%s"%s%s },' % (
            qid, v["l"],
            (', b: "%s"' % v["b"]) if v.get("b") else "",
            (', a: "%s"' % v["a"]) if v.get("a") else "",
        ))
    lines.append("};")
    lines.append("")
    LINKS.write_text("\n".join(lines), encoding="utf-8")

    # Report.
    by_topic = {}
    for qid in auto:
        t = by_id[qid]["t"]
        by_topic[t] = by_topic.get(t, 0) + 1

    def need(reason):
        if reason == "image not in the sign catalogue":
            return "catalogue"
        low = reason.lower()
        if ("no matching block" in low or "no block" in low or "no " in low and "block" in low
                or "weight limit" in low or "horn" in low or "convoy" in low
                or "overload" in low or "permit" in low or "reflector" in low
                or "trailer" in low or "speedometer" in low):
            return "new_block"
        return "instructor"

    needs = {"catalogue": 0, "new_block": 0, "instructor": 0}
    for _, _, reason, _ in uncertain:
        needs[need(reason)] += 1

    report = {
        "scope": len(scope),
        "processed": len(scope),
        "linked": len(auto),
        "exact": counts["exact"],
        "medium": counts["medium"],
        "uncertain": len(uncertain),
        "needs": needs,
        "total_linked_after": len(merged),
        "coverage": round(len(merged) / len(bank) * 100, 1),
        "by_topic": by_topic,
        "uncertain_rows": [
            {"id": qid, "topic": t, "reason": reason, "need": need(reason), "question": text}
            for qid, t, reason, text in uncertain
        ],
    }
    REPORT_JSON.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        "# Step 1 auto-link report",
        "",
        "| Metric | Value |",
        "|---|---|",
        "| Questions in scope | %d |" % report["scope"],
        "| Processed | %d |" % report["processed"],
        "| Links created | %d |" % report["linked"],
        "| - exact | %d |" % report["exact"],
        "| - auto-reviewed (spot-check) | %d |" % report["medium"],
        "| Uncertain, flagged | %d |" % report["uncertain"],
        "| Total linked after merge | %d / %d |" % (report["total_linked_after"], len(bank)),
        "| Coverage | %.1f%% |" % report["coverage"],
        "",
        "## By topic",
        "",
    ]
    for t, n in sorted(by_topic.items()):
        md.append("- %s: %d" % (t, n))
    md += ["", "## Uncertain — instructor review", ""]
    for row in report["uncertain_rows"]:
        md.append("- **%s** (%s): %s — %s" % (row["id"], row["topic"], row["reason"], row["question"][:90]))
    REPORT_MD.write_text("\n".join(md) + "\n", encoding="utf-8")

    print("scope", report["scope"], "| linked", report["linked"],
          "(exact %d, medium %d)" % (report["exact"], report["medium"]),
          "| uncertain", report["uncertain"])
    print("total links", report["total_linked_after"], "coverage %.1f%%" % report["coverage"])
    print("wrote", LINKS, REPORT_JSON, REPORT_MD)


if __name__ == "__main__":
    main()