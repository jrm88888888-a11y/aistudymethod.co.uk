#!/usr/bin/env python3
"""hist_ed_cat.py — catalogue of Pearson Edexcel GCSE History (1HI0) papers from the course-materials list read in the built-in browser
(_tmp/hist-ed/raw.txt: path <TAB> link text). One QP per option code: 10-13 (Paper 1), P1-P5 and B1-B4 (Paper 2, from 2019),
20-29 (June 2018 Paper 2 booklets: one period study + two British depth studies, B1/2 or B3/4), 30-33 (Paper 3).
November 2021 and June 2022 papers carry the code 1HIA. MS = first rms/msc dated after the QP for the same code (any 1HI0/1HIA prefix);
ER (pef) likewise. Where Pearson lists two copies of one file (1HIA_* and 1hia-*), both are kept as candidates: the first that
downloads as a PDF is used. June 2026 files are behind a teacher sign-in (#SECURE): not used.
Usage: hist_ed_cat.py <workdir>"""
import re, sys, json, collections
w = sys.argv[1]
BASE = "https://qualifications.pearson.com/content/dam/pdf/GCSE/"
files = collections.defaultdict(list)   # (code, kind) -> [(date, path)]
for line in open(f"{w}/raw.txt"):
    path = line.split("\t")[0].strip()
    m = re.search(r"/(1hi[0a])[-_]([0-9a-z]{2})[-_](que|rms|msc|pef)[-_](20\d{6})\.pdf$", path, re.I)
    if not m or "secure" in path.lower(): continue
    if m.group(4) >= "20260101": continue
    files[(m.group(2).upper(), m.group(3).lower())].append((m.group(4), path))
def series(d):
    y, mo = int(d[:4]), int(d[4:6])
    return ("June" if mo <= 7 else "November") + f" {y}"
cat = {}
for (code, kind), lst in files.items():
    if kind != "que": continue
    for d, path in sorted(lst):
        s = series(d)
        pid = f"{s.replace(' ', '')}_{code}"
        e = cat.setdefault(pid, dict(id=pid, series=s, code=code, qdate=d, QP=[], MS=[], WRE=[]))
        e["QP"].append(BASE + path)
for e in cat.values():
    for kind, key in (("rms", "MS"), ("msc", "MS"), ("pef", "WRE")):
        later = sorted(x for x in files.get((e["code"], kind), []) if x[0] > e["qdate"])
        if not later: continue
        first = later[0][0]
        nxt = [x for x in cat.values() if x["code"] == e["code"] and x["qdate"] > e["qdate"]]
        if nxt and min(x["qdate"] for x in nxt) < first: continue      # that file belongs to a later series
        e[key] += [BASE + p for dd, p in later if dd == first]
json.dump(dict(papers=sorted(cat.values(), key=lambda x: x["id"])), open(f"{w}/catalogue-raw.json", "w"), indent=1)
dl = []
for e in cat.values():
    for k in ("QP", "MS"):
        for i, u in enumerate(e[k]): dl.append(f"{u} pdf/{e['id']}_{k}{'' if i == 0 else i}.pdf")
open(f"{w}/dl.txt", "w").write("\n".join(dl) + "\n")
by = collections.defaultdict(list)
for e in cat.values(): by[e["series"]].append(e["code"])
for s in sorted(by): print(s, len(by[s]), sorted(by[s]))
for e in sorted(cat.values(), key=lambda x: x["id"]):
    if len(e["QP"]) != 1 or len(e["MS"]) != 1 or len(e["WRE"]) != 1: print(" ", e["id"], "QP", len(e["QP"]), "MS", len(e["MS"]), "ER", len(e["WRE"]))
