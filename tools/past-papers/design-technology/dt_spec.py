#!/usr/bin/env python3
"""dt_spec.py — units and tagging speclist for AQA GCSE Design and Technology (8552, Specification Version 1.2, 6 June 2022).
Units 3.1 Core technical principles, 3.2 Specialist technical principles, 3.3 Designing and making principles; subsections
AQA's own numbers 3.1.1 ... 3.3.11 (3.1.6 keeps its two parts 3.1.6.1 / 3.1.6.2 together).
Usage (site root): dt_spec.py <spec.txt> <outdir>"""
import re, sys, json
t = open(sys.argv[1]).read().replace("\f", "\n"); out = sys.argv[2]
t = re.sub(r"(?m)^.*(AQA GCSE Design and Technology 8552\. GCSE exams|Visit aqa\.org\.uk|Visit for the most up-to-date).*$", "", t)
start = t.index("3.1 Core technical principles", t.index("3.1 Core technical principles") + 40)
end = t.index("4 Scheme of assessment", start) if "4 Scheme of assessment" in t[start:] else len(t)
body = t[start:end]
heads = list(re.finditer(r"(?m)^(3\.[123]\.\d+) (\S.*)$", body))
UN = {"3.1": "Core technical principles", "3.2": "Specialist technical principles", "3.3": "Designing and making principles"}
units = {u: dict(num=u, n=n, subs=[]) for u, n in UN.items()}
sl = []
for i, h in enumerate(heads):
    num, name = h.group(1), h.group(2).strip()
    units[num[:3]]["subs"].append(dict(num=num, n=name))
    txt = body[h.end(): heads[i + 1].start() if i + 1 < len(heads) else len(body)]
    txt = re.sub(r"\n\s*\n+", "\n", txt).strip()
    sl.append(f"{num} | {name}\n{txt[:1800]}")
json.dump(list(units.values()), open(f"{out}/units-design-technology-gcse-aqa.json", "w"), ensure_ascii=False, indent=1)
open(f"{out}/speclist-design-technology-gcse-aqa.txt", "w").write("\n\n".join(sl) + "\n")
for u in units.values(): print(u["num"], u["n"], [s["num"] for s in u["subs"]])
