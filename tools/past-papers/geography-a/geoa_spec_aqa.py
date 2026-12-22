#!/usr/bin/env python3
"""geoa_spec_aqa.py — units and speclist for AQA A-level Geography (7037, Version 1.2, 2 September 2019).
Units = AQA's 3.1.1-3.1.6 (Paper 1 physical) and 3.2.1-3.2.6 (Paper 2 human), subs = AQA's 3.x.y.z (a fifth level, e.g. 3.2.1.5.1
Antarctica, is kept inside its 3.x.y.z). Also writes optmap: option title as printed on the papers -> unit.
Usage (site root): geoa_spec_aqa.py"""
import re, json
t = open("_tmp/geoa-aqa/spec.txt").read().replace("\f", "\n")
t = re.sub(r"(?m)^.*(Visit for the most up-to-date|Visit aqa\.org\.uk|AQA A-level Geography 7037\.).*$", "", t)
s = [m.start() for m in re.finditer(r"\n3\.1\.1 Water and carbon cycles\s*\n", t)][-1]
e = t.index("\n3.3 ", s) if "\n3.3 " in t[s:] else len(t)
body = t[s:e]
hs = [(m.start(), m.group(1), m.group(2).strip()) for m in re.finditer(r"(?m)^(3\.[12]\.\d(?:\.\d+){0,2}) (\S.*)$", body)]
units, sl = [], []
for i, (p, c, n) in enumerate(hs):
    txt = body[p: hs[i + 1][0] if i + 1 < len(hs) else len(body)]
    lv = c.count(".")
    if lv == 2: units.append(dict(part="Paper 1: Physical geography" if c.startswith("3.1") else "Paper 2: Human geography", num=c, n=n, subs=[]))
    elif lv == 3: units[-1]["subs"].append(dict(num=c, n=n)); sl.append(f"{c} | {n}\n" + re.sub(r"\n\s*\n+", "\n", txt.split("\n", 1)[1]).strip()[:1500])
    else: sl[-1] += f"\n  {c} {n}\n" + re.sub(r"\n\s*\n+", "\n", txt.split("\n", 1)[1]).strip()[:800]
json.dump(units, open("tools/past-papers/geography-a/units-geography-a-level-aqa.json", "w"), ensure_ascii=False, indent=1)
open("tools/past-papers/geography-a/speclist-geography-a-level-aqa.txt", "w").write("\n\n".join(sl) + "\n")
for u in units: print(u["num"], u["n"], [x["num"] for x in u["subs"]])
