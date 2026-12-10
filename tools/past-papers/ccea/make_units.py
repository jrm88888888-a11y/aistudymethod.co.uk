#!/usr/bin/env python3
"""Units file + per-unit speclists for a CCEA course from classcraft/_data/spec-v3/<spec>.json.
usage: make_units.py <spec-v3 json> <subject> <units out> <speclist prefix> '<json {section: lesson slug}>' <course> <unit prefixes e.g. 1,2>"""
import json, sys, os, collections
spec, subject, out, slprefix, lessons, course, ups = sys.argv[1:8]
d = json.load(open(spec)); L = json.loads(lessons); ups = ups.split(",")
units = []
for k, v in d["sections"].items():
    if k.split(".")[0] not in ups or k.count(".") != 1 or not k.split(".")[1].isdigit(): continue
    u = dict(num=k, n=v["title"], part=f"Unit {k.split('.')[0]}", subs=[])
    if k in L:
        f = f"classcraft/adventures/{course}-{L[k]}-mini-lesson.html"
        if not os.path.exists(f): raise SystemExit("missing lesson " + f)
        u["lesson"] = "/" + f
    units.append(u)
units.sort(key=lambda u: tuple(int(x) for x in u["num"].split(".")))
json.dump(dict(subject=subject, source=f"CCEA specification section titles ({spec})", units=units), open(out, "w"), indent=1, ensure_ascii=False)
for up in ups:
    lines = [f"CCEA {d.get('specSource', subject)} specification, Unit {up} content, as numbered statements. Higher-tier-only statements are marked [Higher only].", ""]
    cur = None; n = 0; pp = collections.Counter()
    for s in d["statements"]:
        sec = s["section"]
        if sec.split(".")[0] != up or sec.count(".") != 1: continue
        if sec != cur:
            cur = sec; lines += ["", f"=== SECTION {sec} {d['sections'][sec]['title']} ==="]
        code, txt = s["statement"].split(" ", 1)
        if not code.startswith(sec + "."):
            # practicals the specification lists without a statement number get our own code <section>.pp<n>
            pp[sec] += 1; code, txt = f"{sec}.pp{pp[sec]}", s["statement"] + " [statement not numbered in the specification]"
        lines.append(f"TAG {code}{' [Higher only]' if s.get('tier') not in ('both', None) else ''}: {txt}"); n += 1
    open(f"{slprefix}{up}.txt", "w").write("\n".join(lines) + "\n"); print("unit", up, n, "statements")
print([ (u["num"], u["n"], u.get("lesson","")[-50:]) for u in units])
