#!/usr/bin/env python3
"""rs_aqa_cat.py — catalogue of AQA GCSE Religious Studies A (8062) standard-format papers from AQA's assessment-resources page.
Components: 11 Buddhism, 12 Catholic Christianity, 13 Christianity, 14 Hinduism, 15 Islam, 16 Judaism, 17 Sikhism (Paper 1, one
booklet per religion; a student answers two), 2A Non-textual studies (themes), 2B Textual studies (St Mark's Gospel + themes).
Past series files are AQA-8062NN-QP-JUN22.PDF; the 2026 sample set is AQA-8062-NN-SQP-2026.PDF ("Sample set 1 from 2026").
Usage: rs_aqa_cat.py <workdir with resources.html>"""
import json, re, sys, collections
w = sys.argv[1]
s = open(f"{w}/resources.html").read().replace('\\"', '"')
items = {}
for m in re.finditer(r'"originalFilename":"([^"]+)".{0,400}?"url":"(https://cdn\.sanity\.io/files/[^"]+)".{0,200}?"publicationDate":"([^"]*)".{0,120}?"title":"([^"]+)"', s):
    items.setdefault(m.group(1), dict(file=m.group(1), url=m.group(2), title=m.group(4)))
REL = {"11": "Buddhism", "12": "Catholic Christianity", "13": "Christianity", "14": "Hinduism", "15": "Islam", "16": "Judaism", "17": "Sikhism",
       "2A": "Themes (2A)", "2B": "Textual studies (2B)"}
cat = collections.defaultdict(dict)
for i in items.values():
    if "odified" in i["title"]: continue
    f = i["file"].upper()
    m = re.match(r"AQA-8062(1[1-7]|2[AB])-(W-)?(QP|MS|WRE|INS)-(JUN|NOV)(\d\d)\.PDF$", f)
    if m: cat[(f"{'June' if m.group(4) == 'JUN' else 'November'} 20{m.group(5)}", m.group(1))][m.group(3)] = (i["url"], i["title"]); continue
    m = re.match(r"AQA-8062-(1[1-7]|2[AB])-(SQP|SMS)-2026\.PDF$", f)
    if m: cat[("Sample set 1 (from 2026)", m.group(1))]["QP" if m.group(2) == "SQP" else "MS"] = (i["url"], i["title"])
papers, dl = [], []
for (series, c), v in sorted(cat.items()):
    if "QP" not in v: continue
    assert c.startswith("2") or f"({REL[c].lower()})" in v["QP"][1].lower() or f"Option {int(c) - 10} " in v["QP"][1], (series, c, v["QP"][1])   # AQA's title names the religion (2026 Sikhism title misspelt "Sikhhism": checked by option number)
    pid = f"{re.sub(r'[^A-Za-z0-9]', '', series.replace('(from 2026)', ''))}_{c}"
    papers.append(dict(id=pid, series=series, paper=c, comp=REL[c], label=f"{c[0]} {REL[c]}" if c[0] == "1" else REL[c], tier="",
                       **{k: u for k, (u, t) in v.items()}))
    for t in ("QP", "MS"):
        if t in v: dl.append(f"{v[t][0]} pdf/{pid}_{t}.pdf")
json.dump(dict(papers=papers), open(f"{w}/catalogue.json", "w"), indent=1)
open(f"{w}/dl.txt", "w").write("\n".join(dl) + "\n")
print(len(papers), "papers"); print(collections.Counter(p["series"] for p in papers))
