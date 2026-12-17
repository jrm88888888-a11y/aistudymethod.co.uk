#!/usr/bin/env python3
"""rs_unitcheck.py — every tag in the RS course file must lie in the section fixed by the paper and question.
Usage: rs_unitcheck.py <course.json> <m-json (pipeline out with topic)>"""
import json, sys, re
c = json.load(open(sys.argv[1])); m = {(x["paper"], x["id"]): x for x in json.load(open(sys.argv[2]))["parts"]}
REL = {"11": "3.1.1", "12": "3.1.3", "13": "3.1.2", "14": "3.1.4", "15": "3.1.5", "16": "3.1.6", "17": "3.1.7"}
TH = {"A": "3.2.1.1", "B": "3.2.1.2", "C": "3.2.1.3", "D": "3.2.1.4", "E": "3.2.1.5", "F": "3.2.1.6", "G": "3.2.2.1", "H": "3.2.2.2"}
bad = []
for p in c["parts"]:
    comp = p["paper"].split("_")[1]; q = int(p["id"][:2])
    want = f"{REL[comp]}.{q}" if comp in REL else TH[re.match(r"Theme ([A-H])", m[(p["paper"], p["id"])]["topic"]).group(1)]
    if not all(re.fullmatch(re.escape(want) + r"[a-z]{1,2}", s) for s in p["spec"]): bad.append((p["paper"], p["id"], p["spec"], want))
print(len(c["parts"]), "parts;", len(bad), "outside their section"); [print(" ", b) for b in bad]
