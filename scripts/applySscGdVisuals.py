#!/usr/bin/env python3
"""SSC GD 2026 preview data post-process (idempotent).

- 11 recreated SVGs (public/images/ssc-gd-2026/) ko unke questions par
  `image` field se lagata hai (shift files + pooled chapter copies dono).
- 3 text-complete visual records ka needsVisualRecreate hatata hai
  (26MAY-S2 Q3 ka option D pattern se Z pakka hai).
- Baaki flagged visual records par `_visualPending: true` lagata hai:
  preview me saaf note dikhega aur question scored nahi hoga.
  Asal figure milne par ye flag hatakar image lagana hai.
- Student-facing JSON se sourceNote (audit defect notes) strip karta hai.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "sscgd"

# (shift file stem, shiftQuestionNo) -> svg file in public/images/ssc-gd-2026/
SVG_MAP = {
    ("sscGd2026-2026-04-28-shift3", 11): "sscgd-2026-28apr-s3-q11.svg",
    ("sscGd2026-2026-04-29-shift3", 12): "sscgd-2026-29apr-s3-q12.svg",
    ("sscGd2026-2026-04-29-shift3", 13): "sscgd-2026-29apr-s3-q13.svg",
    ("sscGd2026-2026-05-04-shift3", 12): "sscgd-2026-04may-s3-q12.svg",
    ("sscGd2026-2026-05-06-shift3", 9): "sscgd-2026-06may-s3-q9.svg",
    ("sscGd2026-2026-05-06-shift3", 10): "sscgd-2026-06may-s3-q10.svg",
    ("sscGd2026-2026-05-08-shift2", 12): "sscgd-2026-08may-s2-q12.svg",
    ("sscGd2026-2026-05-08-shift2", 19): "sscgd-2026-08may-s2-q19.svg",
    ("sscGd2026-2026-05-08-shift3", 9): "sscgd-2026-08may-s3-q9.svg",
    ("sscGd2026-2026-05-08-shift3", 10): "sscgd-2026-08may-s3-q10.svg",
    ("sscGd2026-2026-05-31-shift3", 51): "sscgd-2026-31may-s3-q51.svg",
}
# Figure ke bina poore questions (visual-audit (a-text) class)
TEXT_COMPLETE = {
    ("sscGd2026-2026-05-19-shift2", 38),
    ("sscGd2026-2026-05-22-shift2", 4),
    ("sscGd2026-2026-05-26-shift2", 3),
}


def fix_record(q, shift_stem):
    q.pop("sourceNote", None)
    key = (shift_stem, q.get("shiftQuestionNo"))
    if key in SVG_MAP:
        q["image"] = f"/images/ssc-gd-2026/{SVG_MAP[key]}"
        q.pop("needsVisualRecreate", None)
        q.pop("_visualPending", None)
        if isinstance(q.get("visual"), dict):
            q["visual"]["svg"] = q["image"]
    elif key in TEXT_COMPLETE:
        q.pop("needsVisualRecreate", None)
        q.pop("_visualPending", None)
        if key == ("sscGd2026-2026-05-26-shift2", 3):
            for lang in ("en", "hi"):
                opts = (q.get("options") or {}).get(lang)
                if opts and len(opts) == 4 and "figure" in str(opts[3]).lower():
                    opts[3] = "Z"
    elif q.get("needsVisualRecreate"):
        q["_visualPending"] = True
    # Placeholder option text bina visual record ke (09MAY-S3 Q1 option D):
    opts = (q.get("options") or {}).get("en") or []
    if any("figure option" in str(o).lower() for o in opts) and not q.get("image"):
        q["_visualPending"] = True
    return q


def main():
    stats = {"svg": 0, "pending": 0, "files": 0}
    # Shift files: stem se seedha map
    for path in sorted(DATA.glob("*.json")):
        records = json.loads(path.read_text(encoding="utf-8"))
        for q in records:
            fix_record(q, path.stem)
        path.write_text(json.dumps(records, ensure_ascii=False), encoding="utf-8")
        stats["files"] += 1
    # Chapter pooled copies: record me shift pehchan ke liye sourceShift ho
    # sakta hai; nahi ho to SVG wale questions ko image wale shift record se
    # stem+options match karke pehchano.
    # Chapter records me sourceShift label hai ("28 Apr 2026 Shift 3");
    # use shift file stem me badlo: sscGd2026-2026-04-28-shift3
    import re
    from datetime import datetime

    def stem_for_label(label):
        m = re.match(r"(\d{2}) (\w{3}) (\d{4}) Shift (\d)", label or "")
        if not m:
            return None
        dt = datetime.strptime(f"{m.group(1)} {m.group(2)} {m.group(3)}", "%d %b %Y")
        return f"sscGd2026-{dt:%Y-%m-%d}-shift{m.group(4)}"

    for path in sorted((DATA / "chapters").glob("*.json")):
        records = json.loads(path.read_text(encoding="utf-8"))
        for q in records:
            fix_record(q, stem_for_label(q.get("sourceShift")))
            opts = (q.get("options") or {}).get("en") or []
            if any("figure option" in str(o).lower() for o in opts) and not q.get("image"):
                q["_visualPending"] = True
        path.write_text(json.dumps(records, ensure_ascii=False), encoding="utf-8")
        stats["files"] += 1
    for path in sorted(DATA.glob("*.json")):
        for q in json.loads(path.read_text(encoding="utf-8")):
            if q.get("image"):
                stats["svg"] += 1
            if q.get("_visualPending"):
                stats["pending"] += 1
    print(stats)


if __name__ == "__main__":
    main()
