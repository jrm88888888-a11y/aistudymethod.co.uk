#!/usr/bin/env python3
"""Merge one blind tagging pass (statement-level codes, e.g. 1.2.17) into a CCEA course file.
Each part gets spec=[its section, e.g. "1.2"] for the topic index and stmt=[the statement] for the record.
The course is marked pending_check until a second, independent pass has been compared (kit/finalize.py style).
usage: python3 ccea_finalize_single.py <course.json in> <out.json> <tag outputs dir> <prefix e.g. o_cceaphys_> <board subject phrase>"""
import json, glob, sys, collections
src, out, tagdir, prefix, phrase = sys.argv[1:6]
d = json.load(open(src, encoding="utf-8"))
O = {}
for f in sorted(glob.glob(f"{tagdir}/{prefix}*.json")):
    for x in json.load(open(f)): O[(x["paper"], x["part"])] = x
sections = {u["num"] for u in d["units"]}
stats = collections.Counter(); missing = []
for x in d["parts"]:
    o = O.get((x["paper"], x["id"]))
    if not o: missing.append(f'{x["paper"]}|{x["id"]}'); x["spec"] = []; continue
    sec = ".".join(o["primary"].split(".")[:2])
    if sec not in sections or o["primary"].count(".") != 2: missing.append(f'{x["paper"]}|{x["id"]} bad code {o["primary"]}'); x["spec"] = []; continue
    unit = x["paper"].split("_")[1][0]
    if not sec.startswith(unit + "."): missing.append(f'{x["paper"]}|{x["id"]} code {o["primary"]} outside Unit {unit}'); x["spec"] = []; continue
    x["spec"] = [sec]; x["stmt"] = [o["primary"]]; x["tagged_by"] = "model-single"
    if o.get("also_ok"): x["also_ok"] = o["also_ok"]
    x["confidence"] = o.get("confidence", "")
    stats[o.get("confidence", "?")] += 1
d["tagging"] = ("Tagged by Velvet Study from the question text against CCEA's specification statements "
                f"({phrase} mark schemes carry no specification references). Second independent check pending.")
d["pending_check"] = True
json.dump(d, open(out, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
print("tagged", sum(stats.values()), dict(stats), "| untagged:", len(missing))
for m in missing: print("  UNTAGGED", m)
