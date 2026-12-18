#!/usr/bin/env python3
"""hist_aqa_cat.py — catalogue of AQA GCSE History (8145) standard papers from AQA's assessment-resources page (items.json).
One QP per option: 1A A-D period studies, 1B A-E wider world depth studies, 2A A-C thematic studies, 2B A-D British depth studies.
Series: November 2020 (W-MS), November 2021, June 2022-2025, Sample set 1 (SQP/SMS/SIN), Sample set 2 (SQP-ADD/SMS-ADD/SIN-ADD).
Section-level files (AQA-81451B-QP-JUN25, AQA-81452A-QP-JUN25) are kept as 'odd' candidates: their option is read from the cover.
Examiner reports: per option (Nov 2020) or per section (June series): linked to every option of that section.
Usage: hist_aqa_cat.py <workdir with items.json>"""
import json, re, sys, collections
w = sys.argv[1]
items = json.load(open(f"{w}/items.json"))
SER = {"NOV20": "November 2020", "NOV21": "November 2021", "JUN22": "June 2022", "JUN23": "June 2023", "JUN24": "June 2024", "JUN25": "June 2025"}
cat = collections.defaultdict(dict); sect_wre = collections.defaultdict(dict); odd = []
for f, i in items.items():
    if "odified" in i["title"]: continue
    F = f.upper()
    m = re.match(r"AQA-8145([12][AB][A-E])-(W-)?(QP|MS|INS|WRE)-(NOV20|NOV21|JUN2[2-5])(-CR)?\.PDF$", F)
    if m: cat[(SER[m.group(4)], m.group(1))][m.group(3)] = i["url"]; continue
    m = re.match(r"AQA-8145([12][AB])-WRE-(JUN2[2-5])\.PDF$", F)
    if m: sect_wre[SER[m.group(2)]][m.group(1)] = i["url"]; continue
    m = re.match(r"AQA-8145([12][AB])-QP-(JUN2[2-5])\.PDF$", F)
    if m: odd.append(dict(file=f, sect=m.group(1), series=SER[m.group(2)], url=i["url"], title=i["title"])); continue
    m = re.match(r"AQA-8145([12][AB][A-E])-(SQP|SMS|SIN)(-ADD)?(-[A-Z0-9-]+)?\.PDF$", F)
    if m:
        s = "Sample set 2" if m.group(3) else "Sample set 1"
        k = {"SQP": "QP", "SMS": "MS", "SIN": "INS"}[m.group(2)]
        assert s.split()[-1] in i["title"][-1:] or ("Sample set 2" if m.group(3) else "Sample set 1") in i["title"], (f, i["title"])
        cat[(s, m.group(1))].setdefault(k, i["url"])
for s, d in sect_wre.items():
    for (s2, c), v in cat.items():
        if s2 == s and c[:2] in d: v.setdefault("WRE", d[c[:2]])
json.dump(dict(cat={f"{s}|{c}": v for (s, c), v in sorted(cat.items())}, odd=odd), open(f"{w}/catalogue-raw.json", "w"), indent=1)
dl = []
for (s, c), v in sorted(cat.items()):
    pid = f"{re.sub(r'[^A-Za-z0-9]', '', s)}_{c}"
    for t in ("QP", "MS", "INS"):
        if t in v: dl.append(f"{v[t]} pdf/{pid}_{t}.pdf")
for o in odd: dl.append(f"{o['url']} pdf/odd_{o['sect']}_{o['series'].replace(' ', '')}_QP.pdf")
open(f"{w}/dl.txt", "w").write("\n".join(dl) + "\n")
print(len(cat), "option papers;", len(odd), "odd;", len(dl), "files")
for (s, c), v in sorted(cat.items()):
    miss = [t for t in ("QP", "MS", "INS") if t not in v]
    if miss: print("missing", s, c, miss)
