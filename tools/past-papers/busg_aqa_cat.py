#!/usr/bin/env python3
"""soc_aqa_cat.py — catalogue of AQA GCSE Business (8132) standard-format papers from AQA's assessment-resources page
(step 1 of aqa_pipeline.py, unchanged regexes; modified-format papers skipped). Writes catalogue.json and dl.txt (url path).
Usage: soc_aqa_cat.py <workdir containing resources.html>"""
import json, re, sys, collections
w = sys.argv[1]; code = "8132"
s = open(f"{w}/resources.html").read().replace('\\"', '"')
items = {}
for m in re.finditer(r'"originalFilename":"([^"]+)".{0,400}?"url":"(https://cdn\.sanity\.io/files/[^"]+)".{0,200}?"publicationDate":"([^"]*)".{0,120}?"title":"([^"]+)"', s):
    items.setdefault(m.group(1), dict(file=m.group(1), url=m.group(2), title=m.group(4)))
cat = collections.defaultdict(dict)
for i in items.values():
    if "odified" in i["title"]: continue
    f = i["file"].upper()
    m = re.match(r"AQA-" + code + r"(\d)-(W-)?(QP|MS|WRE|INS)-(JUN|NOV)(\d\d)\.PDF", f)
    if m: cat[(f"{'June' if m.group(4) == 'JUN' else 'November'} 20{m.group(5)}", m.group(1))][m.group(3)] = i["url"]; continue
    m = re.match(r"AQA-" + code + r"(\d)-(SQP|SMS)(?:-CR)?\.PDF", f)
    if m: cat[("Sample set 1", m.group(1))]["QP" if m.group(2) == "SQP" else "MS"] = i["url"]
papers, dl = [], []
for (series, num), v in sorted(cat.items()):
    if "QP" not in v: continue
    pid = f"{series.replace(' ', '')}_{num}"
    papers.append(dict(id=pid, series=series, paper=num, comp="", label=num, tier="", **v))
    for t in ("QP", "MS", "INS"):
        if t in v: dl.append(f"{v[t]} pdf/{pid}_{t}.pdf")
json.dump(dict(papers=papers), open(f"{w}/catalogue.json", "w"), indent=1)
open(f"{w}/dl.txt", "w").write("\n".join(dl) + "\n")
for p in papers: print(p["id"], sorted(k for k in p if k.isupper()))
