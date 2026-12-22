#!/usr/bin/env python3
"""hista_cat.py — catalogues of A-level History written papers: AQA 7042 (items.json read from AQA's assessment-resources page) and
Pearson Edexcel 9HI0 (names.txt: file names read from the course-materials page in the browser). Modified (large print) papers left out.
Usage (site root): hista_cat.py  -> _tmp/hista-aqa/{catalogue.json,dl.txt}, _tmp/hista-ed/{catalogue-raw.json,dl.txt}"""
import json, re, collections
SER = {"NOV20": "November 2020", "NOV21": "November 2021", "JUN22": "June 2022", "JUN23": "June 2023", "JUN24": "June 2024", "JUN25": "June 2025"}
cat = {}
for f, i in json.load(open("_tmp/hista-aqa/items.json")).items():
    t = i["title"]
    if "odified" in t or not f.upper().endswith(".PDF"): continue
    m = re.match(r"(Question paper|Mark scheme|Examiners? report)\s*(?:\(A-level\))?\s*: Component (\d[A-Z]) (.*?) - ((?:November|June) 20\d\d|Sample set [12])$", re.sub(r"\s+", " ", t))
    if not m: continue
    k = {"Q": "QP", "M": "MS", "E": "WRE"}[m.group(1)[0]]; code, s = m.group(2), m.group(4)
    F = re.match(r"AQA-7042(\d[A-Z])", f.upper()); assert F and F.group(1) == code, (f, t)
    pid = f"{s.replace(' ', '')}_{code}"
    e = cat.setdefault(pid, dict(id=pid, series=s, code=code, name=m.group(3)))
    if k in e: print("second copy", pid, k, f, "| kept", e[k].split("/")[-1])
    else: e[k] = i["url"]
cat = [cat[k] for k in sorted(cat)]
json.dump(dict(papers=cat), open("_tmp/hista-aqa/catalogue.json", "w"), indent=1)
open("_tmp/hista-aqa/dl.txt", "w").write("".join(f"{e[t]} pdf/{e['id']}_{t}.pdf\n" for e in cat for t in ("QP", "MS") if t in e))
by = collections.Counter(e["series"] for e in cat); print("AQA", len(cat), dict(by))
codes = sorted({e["code"] for e in cat}); print(len(codes), codes)
for s in by:
    have = {e["code"]: e for e in cat if e["series"] == s}
    print(s, "no paper:", [c for c in codes if "QP" not in have.get(c, {})], "no MS:", [c for c in codes if "QP" in have.get(c, {}) and "MS" not in have[c]])
B = "https://qualifications.pearson.com/content/dam/pdf/A-Level/History/2015/Exam-materials/"
files = collections.defaultdict(list)
names = [n for n in open("_tmp/hista-ed/names.txt").read().split()]; odd = []
for n in names:
    m = re.match(r"9hi0[-_]([0-9a-z]{2})[-_](que|rms|msc|pef)[-_](20\d{6})$", n, re.I)
    if not m: odd.append(n); continue
    files[(m.group(1).upper(), m.group(2).lower())].append((m.group(3), n))
print("unmatched names", odd)
def ser(d): y, mo = int(d[:4]), int(d[4:6]); return ("June" if mo <= 7 else "October" if y == 2020 else "November") + f" {y}"
ed = {}
for (c, k), l in files.items():
    if k != "que": continue
    for d, n in sorted(l):
        e = ed.setdefault(f"{ser(d).replace(' ', '')}_{c}", dict(id=f"{ser(d).replace(' ', '')}_{c}", series=ser(d), code=c, qdate=d, QP=[], MS=[], WRE=[])); e["QP"].append(B + n + ".pdf")
for e in ed.values():
    for k, key in (("rms", "MS"), ("msc", "MS"), ("pef", "WRE")):
        nx = min([x["qdate"] for x in ed.values() if x["code"] == e["code"] and x["qdate"] > e["qdate"] and x["series"] != e["series"]], default="99999999")
        e[key] += [B + n + ".pdf" for d, n in sorted(files.get((e["code"], k), [])) if e["qdate"] < d < nx]
json.dump(dict(papers=[ed[k] for k in sorted(ed)]), open("_tmp/hista-ed/catalogue-raw.json", "w"), indent=1)
open("_tmp/hista-ed/dl.txt", "w").write("".join(f"{u} pdf/{e['id']}_{t}{i or ''}.pdf\n" for e in ed.values() for t in ("QP", "MS") for i, u in enumerate(e[t])))
allc = sorted({e["code"] for e in ed.values()}); print("Pearson", len(ed), dict(collections.Counter(e["series"] for e in ed.values())))
for s in sorted({e["series"] for e in ed.values()}): print(s, "no paper:", [c for c in allc if f"{s.replace(' ', '')}_{c}" not in ed])
for e in ed.values():
    if len(e["QP"]) != 1 or len(e["MS"]) != 1: print(" ", e["id"], "QP", [u.split("/")[-1] for u in e["QP"]], "MS", [u.split("/")[-1] for u in e["MS"]])
