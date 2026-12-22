#!/usr/bin/env python3
"""dt_aqa_cat.py — catalogue of AQA GCSE Design and Technology (8552) Paper 1 (the only written paper) from AQA's
assessment-resources page (resources.html -> items.json). Files: AQA-8552W-* (Nov 2020 - June 2023) and AQA-85521-* (June 2024 on),
Sample set 1 (AQA-85521-SQP-2024 / -SMS). NEA (component 2) examiner reports are not paper reports: not linked.
Usage: dt_aqa_cat.py <workdir>"""
import json, re, sys
w = sys.argv[1]
s = open(f"{w}/resources.html").read().replace('\\"', '"')
items = {}
for m in re.finditer(r'"originalFilename":"([^"]+)".{0,400}?"url":"(https://cdn\.sanity\.io/files/[^"]+)".{0,200}?"publicationDate":"([^"]*)".{0,120}?"title":"([^"]+)"', s):
    items.setdefault(m.group(1), dict(file=m.group(1), url=m.group(2), date=m.group(3), title=m.group(4)))
json.dump(items, open(f"{w}/items.json", "w"), indent=1)
SER = {"NOV20": "November 2020", "NOV21": "November 2021", "JUN22": "June 2022", "JUN23": "June 2023", "JUN24": "June 2024", "JUN25": "June 2025"}
cat = {}
for k, v in items.items():
    if "odified" in v["title"]: continue
    m = re.match(r"AQA-8552(?:1|W)-(?:W-)?(QP|MS|WRE)-(NOV2\d|JUN2\d)\.PDF$", k)
    if m:
        if m.group(1) == "WRE" and "NEA" in v["title"]: continue
        cat.setdefault(SER[m.group(2)], {})[m.group(1)] = v["url"]
    if k == "AQA-85521-SQP-2024.PDF": cat.setdefault("Sample set 1", {})["QP"] = v["url"]
    if k == "AQA-85521-SMS.PDF": cat.setdefault("Sample set 1", {})["MS"] = v["url"]
papers = [dict(id=re.sub(r"[^A-Za-z0-9]", "", s_) + "_1", series=s_, paper="1", comp="", label="1", tier="", **v) for s_, v in sorted(cat.items())]
json.dump(dict(papers=papers), open(f"{w}/catalogue.json", "w"), indent=1)
for p in papers: print(p["id"], [k for k in ("QP", "MS", "WRE") if k in p])
