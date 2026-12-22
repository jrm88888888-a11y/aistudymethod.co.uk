#!/usr/bin/env python3
"""dt_finalize.py — data file for AQA GCSE Design and Technology (8552).
Inputs: _tmp/dt-aqa/m-dt.json (parts), <tagdir>/dA_*.json (first pass), dR.json (blind re-check of low-confidence parts),
settled.json (parts where the two differ, settled by reading the question against the spec).
Usage (site root): dt_finalize.py <tagdir> <outdir>"""
import json, sys, glob, os
tagdir, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
D = "tools/past-papers/design-technology"
m = json.load(open("_tmp/dt-aqa/m-dt.json"))
units = json.load(open(f"{D}/units-design-technology-gcse-aqa.json"))
ok = {s["num"] for u in units for s in u["subs"]}
first = {(t["paper"], t["part"]): t for f in glob.glob(f"{tagdir}/dA_*.json") for t in json.load(open(f))}
rc = {(t["paper"], t["part"]): t for t in json.load(open(f"{tagdir}/dR.json"))}
st = {tuple(k.split("|")): v for k, v in json.load(open(f"{tagdir}/settled.json")).items()}
parts, nlow, nset = [], 0, 0
for p in m["parts"]:
    k = (p["paper"], p["id"]); t = first[k]; keys = t["topics"]
    if t["confidence"] == "low":
        nlow += 1; r = rc[k]
        if r["topics"][0] != keys[0] and not set(r["topics"]) & set(keys):
            if k not in st: sys.exit(f"not settled: {k}")
            keys = st[k]; nset += 1
        elif k in st: keys = st[k]
    assert all(x in ok for x in keys), (k, keys)
    parts.append(dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=list(dict.fromkeys(keys)), tagged_by="model"))
papers = [{k: v for k, v in p.items() if k in ("id", "series", "paper", "comp", "label", "tier", "QP", "MS", "WRE")} for p in m["papers"]]
data = dict(course="design-technology-gcse-aqa", level="GCSE", subject="Design and Technology", board="AQA", spec="8552", unit_prefix="",
            source="https://www.aqa.org.uk/subjects/design-and-technology/gcse/design-and-technology-8552/assessment-resources",
            tag_basis="AQA’s specification numbering (Version 1.2, 6 June 2022; 3.1.1 … 3.3.11). A calculation is filed under the subsection whose context it uses (one tagging pass; a second independent check is still pending)",
            tagging="Tagged by Velvet Study from the question text against AQA’s specification (AQA’s mark schemes carry no specification references). Second independent check pending.",
            pending_check=True, built="18 December 2026", units=units, papers=papers, parts=parts)
json.dump(data, open(f"{out}/design-technology-gcse-aqa.json", "w"), ensure_ascii=False, indent=1)
print(len(papers), "papers", len(parts), "parts;", nlow, "low;", nset, "settled by reading")
