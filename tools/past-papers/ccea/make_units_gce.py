#!/usr/bin/env python3
"""Units file + per-unit speclists for a CCEA GCE science course, from the specification PDF's text
(pdftotext -layout) and the section titles (checked by hand against the PDF; the two-column layout wraps them).
Tagging is at section level (e.g. 4.3): each TAG carries the specification text printed for that section.
usage: make_units_gce.py <spec.txt> <titles.json> <subject> <course> <units out> <speclist prefix>"""
import json, re, sys, os
spec, titles_f, subject, course, out, slp = sys.argv[1:7]
T = json.load(open(titles_f))            # {"units": {"AS 1": {"prefix": "1", "name": "..."}, ...}, "sections": {"1.1": "title", ...}}
t = open(spec, encoding="utf-8").read()
start = re.search(r"(?m)^3\.1\s+Unit AS 1", t[3000:]).start() + 3000
end = re.search(r"(?m)^4\.1\s+Assessment opportunities", t[start:]).start() + start
body = t[start:end].split("\n")
text = {k: [] for k in T["sections"]}; cur = None
for line in body:
    m = re.match(r"^\s{0,4}(\d{1,2}\.\d{1,2})\s", line)
    if m and m.group(1) in T["sections"]: cur = m.group(1)
    elif re.match(r"^3\.\d\s+Unit ", line): cur = None
    if cur and line.strip() and not re.search(r"Version \d|CCEA GCE .* from September", line):
        text[cur].append(re.sub(r"\s{3,}", "   ", line.strip()))
# lessons: a mini-lesson whose title carries a section number ("CCEA A-level Biology 4.3 …", "Unit AS 1 / 1.1 …")
lessons = {}
lf = f"classcraft/quizzes/lesson-next/{course}.json"
if os.path.exists(lf):
    for row in json.load(open(lf))["t"]:
        m = re.search(r"(?:^|\s|/ )(\d+\.\d+)\s", row[1] + " ")
        f = f"classcraft/adventures/{course}-{row[0]}-mini-lesson.html"
        if m and m.group(1) in T["sections"] and os.path.exists(f): lessons.setdefault(m.group(1), "/" + f)
units = []
for un, u in T["units"].items():
    for k, v in T["sections"].items():
        if k.split(".")[0] != u["prefix"]: continue
        e = dict(num=k, n=v, part=f"Unit {un}", subs=[])
        if k in lessons: e["lesson"] = lessons[k]
        units.append(e)
        if not text[k]: raise SystemExit("no specification text found for " + k)
    lines = [f"CCEA GCE {subject} specification, Unit {un}: {u['name']}. TAG codes are the specification's section numbers; "
             "the text under each is the content printed for that section (two-column layout, flattened).", ""]
    for k, v in T["sections"].items():
        if k.split(".")[0] != u["prefix"]: continue
        lines += ["", f"TAG {k}: {v}"] + ["    " + x for x in text[k]]
    open(f"{slp}{un.replace(' ', '')}.txt", "w").write("\n".join(lines) + "\n")
json.dump(dict(subject=subject, source=f"CCEA GCE {subject} specification, section titles", units=units,
               paper_sections={un.replace(" ", ""): u["prefix"] for un, u in T["units"].items()}),
          open(out, "w"), indent=1, ensure_ascii=False)
print(len(units), "sections;", len(lessons), "with a mini-lesson:", sorted(lessons))
