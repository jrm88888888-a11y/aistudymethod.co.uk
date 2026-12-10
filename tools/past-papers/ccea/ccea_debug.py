#!/usr/bin/env python3
"""Debug helper: show the question-paper split for one CCEA paper, every "[n]" line, and the MS labels seen.
usage: python3 tools/past-papers/ccea/ccea_debug.py _tmp/ccea-physics-gcse 2021_U1F [Q]"""
import sys, re, importlib.util, types
work, stem = sys.argv[1], sys.argv[2]; onlyq = sys.argv[3] if len(sys.argv) > 3 else None
src = open(__file__.replace("ccea_debug.py", "ccea_pipeline.py")).read()
src = src[src.index("def cid"):src.index("tag_units =")]
src = src.replace("A.max_part", "6")
ns = {"re": re}; exec(src, ns)
qp = f"{work}/txt/{stem}_QP.txt"; ms = f"{work}/txt/{stem}_MS.txt"
ns["read_visibility"](f"{work}/pdf/{stem}_QP.pdf", qp)
parts = ns["split_qp"](qp)
page, seen = ns["ms_pages"](ms, [p["id"] for p in parts])
print("total", sum(p["marks"] or 0 for p in parts))
for p in parts:
    if onlyq and not p["id"].startswith(onlyq): continue
    print(p["id"], p["marks"], "qp p", p["page"], "ms p", page.get(p["id"]))
print("MS seen:", " ".join(dict.fromkeys(seen)))
