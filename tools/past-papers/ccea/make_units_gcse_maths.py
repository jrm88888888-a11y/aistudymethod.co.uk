#!/usr/bin/env python3
"""Units file + per-unit speclists for CCEA GCSE Mathematics (2017). The specification does not number its content,
so the keys are our own (letters only, shown on the page as names only); unit and area names are CCEA's.
Each unit's content sits under three areas: Number and algebra, Geometry and measures, Handling data.
The units are cumulative (the specification says which earlier units students should know before each one), so a
paper's speclist holds its own unit and the units it builds on; a part is tagged to the unit whose content it assesses.
usage (from the site root): make_units_gcse_maths.py <spec.txt> <units out> <speclist prefix>"""
import json, re, sys, os
spec, out, slp = sys.argv[1:4]
COURSE = "maths-gcse-ccea"
ORDER = ["M1", "M5", "M2", "M6", "M3", "M7", "M4", "M8"]          # specification order (sections 3.1 to 3.8)
TITLE = {"M1": "Foundation Tier", "M5": "Foundation Tier Completion Test", "M2": "Foundation Tier",
         "M6": "Foundation Tier Completion Test", "M3": "Higher Tier", "M7": "Higher Tier Completion Test",
         "M4": "Higher Tier", "M8": "Higher Tier Completion Test"}
# "Students should know the content of Units … before taking this unit" (specification sections 3.2 to 3.8)
KNOW = {"M1": [], "M5": ["M1"], "M2": ["M1"], "M6": ["M1", "M2", "M5"], "M3": ["M1", "M2"],
        "M7": ["M1", "M2", "M3", "M5", "M6"], "M4": ["M1", "M2", "M3"], "M8": ["M1", "M2", "M3", "M4", "M5", "M6", "M7"]}
WORD = {"M1": "one", "M2": "two", "M3": "three", "M4": "four", "M5": "five", "M6": "six", "M7": "seven", "M8": "eight"}
AREAS = [("number", "Number and algebra", "Number and", "number-algebra"),
         ("geometry", "Geometry and measures", "Geometry and", "geometry-measures"),
         ("data", "Handling data", "Handling data", "handling-data")]
t = open(spec, encoding="utf-8").read()
body = t[t.index("3        Subject Content"):]
body = body[:re.search(r"(?m)^4\.1\s+Assessment opportunities", body).start()]
starts = [(m.start(), m.group(1)) for m in re.finditer(r"(?m)^3\.\d\s+Unit (M\d):", body)]
assert [u for _, u in starts] == ORDER, starts
content = {}
for i, (a, u) in enumerate(starts):
    b = starts[i + 1][0] if i + 1 < len(starts) else len(body)
    area = None; bullets = {k: [] for k, *_ in AREAS}; cur = []
    def flush():
        if cur and area: bullets[area].append(" ".join(cur))
        cur.clear()
    for l in body[a:b].split("\n"):
        if re.search(r"Version 2: 8 June 2017|CCEA GCSE Mathematics from September|Content\s+Learning Outcomes", l) or re.fullmatch(r"\s*\d+\s*", l):
            continue
        left, right = l[:25].strip(), l[25:].strip() if len(l) > 25 else ""
        for k, _, head, _ in AREAS:
            if left.startswith(head): flush(); area = k
        if "Students should be able to" in right or not area: continue
        if not right: flush(); continue
        cur.append(right)
    flush()
    content[u] = bullets
    for k, *_ in AREAS:
        if not bullets[k]: raise SystemExit(f"{u} {k}: no content found")
key = lambda u, k: "m" + WORD[u] + k
units, PT = [], {}
for u in ORDER:
    for k, name, _, lesson in AREAS:
        e = dict(num=key(u, k), n=name, part=f"Unit {u}", subs=[])
        f = f"classcraft/adventures/{COURSE}-{lesson}-mini-lesson.html"
        if os.path.exists(f): e["lesson"] = "/" + f
        units.append(e)
    allowed = [x for x in ORDER if x in KNOW[u] + [u]]
    sl = [f"CCEA GCSE Mathematics (2017) specification. This paper is Unit {u} ({TITLE[u]}). "
          + (f"The specification says students should know the content of Unit{'s' if len(KNOW[u]) > 1 else ''} {', '.join(KNOW[u])} before taking it, "
             "so that content is listed too. " if KNOW[u] else "")
          + "TAG codes are our own keys for each unit's three content areas (the specification does not number its content); "
          "the bullets under each are CCEA's learning outcomes for that area.", ""]
    for x in allowed:
        for k, name, *_ in AREAS:
            sl += ["", f"TAG {key(x, k)}: Unit {x} ({TITLE[x]}), {name}"] + ["    - " + s for s in content[x][k]]
    open(f"{slp}{u}.txt", "w", encoding="utf-8").write("\n".join(sl) + "\n")
    codes = [key(x, k) for x in allowed for k, *_ in AREAS]
    for tier in ("F", "H"):
        for pp in ("", "1", "2"): PT[u + pp + tier] = codes
json.dump(dict(subject="Maths", source="CCEA GCSE Mathematics (2017) specification, unit and content-area names",
               units=units, paper_topics=PT), open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(units), "topics;", sum(1 for u in units if "lesson" in u), "with a mini-lesson;",
      {u: {k: len(v) for k, v in content[u].items()} for u in ORDER})
