#!/usr/bin/env python3
"""aqa_simple_cat.py — catalogue + download list for an AQA course with numbered papers, from AQA's assessment-resources page
(resources.html in <workdir>). Standard files only (no modified papers). Series: Nov 2020 (W-MS), Nov 2021, June 2022-2025,
Sample set 1 (SQP/SMS; any suffix like -2024 or -CR), Sample set 2 (SQP-ADD/SMS-ADD). Inserts (INS / SIN) and examiner reports (WRE)
are linked when present. Usage: aqa_simple_cat.py <workdir> <spec e.g. 8182> [paper digits e.g. 12]"""
import json, re, sys
w, spec = sys.argv[1], sys.argv[2]; pdig = sys.argv[3] if len(sys.argv) > 3 else "123W"
s = open(f"{w}/resources.html").read().replace('\\"', '"')
items = {}
for m in re.finditer(r'"originalFilename":"([^"]+)".{0,400}?"url":"(https://cdn\.sanity\.io/files/[^"]+)".{0,200}?"publicationDate":"([^"]*)".{0,120}?"title":"([^"]+)"', s):
    items.setdefault(m.group(1), dict(file=m.group(1), url=m.group(2), date=m.group(3), title=m.group(4)))
json.dump(items, open(f"{w}/items.json", "w"), indent=1)
SER = {"NOV20": "November 2020", "NOV21": "November 2021", "JUN22": "June 2022", "JUN23": "June 2023", "JUN24": "June 2024", "JUN25": "June 2025"}
cat = {}
for k, v in items.items():
    if "odified" in v["title"]: continue
    K = k.upper()
    m = re.match(rf"AQA-{spec}([{pdig}])-(?:W-)?(QP|MS|INS|WRE)-(NOV2\d|JUN2\d)(-CR)?\.PDF$", K)
    if m:
        if m.group(2) == "WRE" and "NEA" in v["title"]: continue
        p = "1" if m.group(1) == "W" else m.group(1)
        cat.setdefault((SER[m.group(3)], p), {}).setdefault(m.group(2), v["url"]); continue
    m = re.match(rf"AQA-{spec}([{pdig}])-(SQP|SMS|SIN)(-ADD)?(-[A-Z0-9-]+)?\.PDF$", K)
    if m:
        p = "1" if m.group(1) == "W" else m.group(1)
        se = "Sample set 2" if m.group(3) else "Sample set 1"
        cat.setdefault((se, p), {}).setdefault({"SQP": "QP", "SMS": "MS", "SIN": "INS"}[m.group(2)], v["url"])
papers = []
dl = []
for (se, p), v in sorted(cat.items()):
    pid = re.sub(r"[^A-Za-z0-9]", "", se) + "_" + p
    papers.append(dict(id=pid, series=se, paper=p, comp="", label=p, tier="", **v))
    for t in ("QP", "MS"):
        if t in v: dl.append(f"{v[t]} pdf/{pid}_{t}.pdf")
json.dump(dict(papers=papers), open(f"{w}/catalogue.json", "w"), indent=1)
open(f"{w}/dl.txt", "w").write("\n".join(dl) + "\n")
for p in papers: print(p["id"], [k for k in ("QP", "MS", "INS", "WRE") if k in p])
