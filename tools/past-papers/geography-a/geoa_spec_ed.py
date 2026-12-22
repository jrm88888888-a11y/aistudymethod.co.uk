#!/usr/bin/env python3
"""geoa_spec_ed.py — units and speclist for Pearson Edexcel A-level Geography (9GE0, Issue 6, December 2024).
Units = Pearson's topics and options (1, 2A, 2B, 3, 4A, 4B, 5, 6, 7, 8A, 8B), subs = its numbered key ideas (1.1 ... 8B.12); the key idea's
wording is read down the left column of the specification table (left of the "a." column) until the next key idea.
Usage (site root): geoa_spec_ed.py"""
import re, json
L = open("_tmp/geoa-ed/spec.txt").read().replace("\f", "\n").split("\n")
s0 = next(i for i, l in enumerate(L) if i > 500 and l.startswith("Area of study 1: Dynamic Landscapes"))
KEY = re.compile(r"^(\d[AB]?\.\d{1,2})\s+(\S.*)$")
STOP = re.compile(r"^\s*(Enquiry question|Topic \d|Option \d|Area of study|Issue 6|Pearson Edexcel Level|Section \d|Specification|Key idea|Synoptic|Fieldwork|The table below|Glossary|A coherent|© Pearson)")
heads = [i for i in range(s0, len(L)) if KEY.match(L[i]) and re.search(r"\s{2,}a\.\s", L[i])]
NAMES = {"1": "Tectonic processes and hazards", "2A": "Glaciated landscapes and change", "2B": "Coastal landscapes and change", "3": "Globalisation",
         "4A": "Regenerating places", "4B": "Diverse places", "5": "The water cycle and water insecurity", "6": "The carbon cycle and energy security",
         "7": "Superpowers", "8A": "Health, human rights and intervention", "8B": "Migration, identity and sovereignty"}
PART = {"1": 1, "2A": 1, "2B": 1, "5": 1, "6": 1}
units, sl = {}, []
for n, i in enumerate(heads):
    code, rest = KEY.match(L[i]).groups(); col = L[i].index(" a. " if " a. " in L[i] else "a.")
    end = heads[n + 1] if n + 1 < len(heads) else i + 16
    title, body = [], []
    done = False
    for k in range(i, end):
        l = L[k]
        if k > i and STOP.match(l): break
        left, right = (l[:col], l[col:]) if k > i else (rest[: max(0, col - (len(l) - len(rest)))], l[col:])
        if left.strip() and not done: title.append(left.strip())
        if right.strip(): body.append(right.strip())
    t = re.sub(r"\s+", " ", " ".join(title)).strip(" .")
    t = re.sub(r"\.? \d{2}$", "", t)      # page number of the specification under the last row of a page
    t = t.replace("the predication, impact", "the prediction, impact").replace("human and physical of characteristics", "human and physical characteristics")   # misprints in Pearson's text
    u = code.split(".")[0]
    units.setdefault(u, dict(part="Paper 1: Physical geography" if u in PART else "Paper 2: Human geography", num=u, n=NAMES[u], subs=[]))["subs"].append(dict(num=code, n=t))
    sl.append(f"TAG {code} | {t}\n" + "\n".join(body)[:1800])
order = ["1", "2A", "2B", "5", "6", "3", "7", "4A", "4B", "8A", "8B"]
units = [units[u] for u in order]
json.dump(units, open("tools/past-papers/geography-a/units-geography-a-level-edexcel.json", "w"), ensure_ascii=False, indent=1)
open("tools/past-papers/geography-a/speclist-geography-a-level-edexcel.txt", "w").write("\n\n".join(sl) + "\n")
for u in units: print(u["num"], u["n"], len(u["subs"])); [print("   ", x["num"], x["n"]) for x in u["subs"]]
