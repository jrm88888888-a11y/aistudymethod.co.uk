#!/usr/bin/env python3
"""gcse_ss_spec.py — units and tagging speclists for AQA GCSE Food Preparation and Nutrition (8585 v1.1), GCSE Psychology
(8182 v1.1) and GCSE Sociology (8192 v1.1), from the spec texts (pdftotext -layout).
Food: units = AQA's 3.x.y sections (part heading = 3.x), subs = AQA's 3.x.y.z; 3.1, 3.5.2, 3.5.3 and 3.7 have no lower level.
Psychology: units 3.1.1-3.1.4 and 3.2.1-3.2.4 (= the paper sections); AQA numbers nothing below, so subs are the rows of AQA's
content tables with our letter codes (3.1.1a ...; 3.1.4 continues into 3.1.4.1 Data handling).
Sociology: units 3.3-3.6 with AQA's 3.x.y subsections; 3.7 research methods with our letter codes for its content rows;
3.1 and 3.2 (the sociological approach; social structures) as units without subsections.
Usage (site root): gcse_ss_spec.py"""
import re, json, sys, os
sys.path.insert(0, "tools/past-papers"); from aqa_content_rows import rows
def load(p): return re.sub(r"(?m)^.*(Visit for the most up-to-date|Visit aqa\.org\.uk|GCSE exams June 20\d\d onwards).*$", "", open(p).read().replace("\f", "\n"))
def heads(t, pat): return [(m.start(), m.group(1), m.group(2).strip()) for m in re.finditer(pat, t)]
def block(t, hs, i): return t[hs[i][0]: hs[i + 1][0] if i + 1 < len(hs) else len(t)]
def clean(s): return re.sub(r"\n\s*\n+", "\n", s).strip()[:1600]
LET = "abcdefghijklmnopqrstuvwxyz"
out = {}
# ---- Food ----
t = load("_tmp/food-aqa/spec.txt"); t = t[t.index("\n3.1 Food preparation skills", t.index("3.1 Food preparation skills") + 30):]
end = t.find("\n4 Scheme of assessment"); t = t[:end if end > 0 else len(t)]
hs = heads(t, r"(?m)^(3\.\d(?:\.\d){0,3}) (\S.*)$")
names = {c: n for _, c, n in hs}
units, sl, partname = [], [], ""
for i, (_, c, n) in enumerate(hs):
    lvl = c.count(".")
    if lvl == 1:
        partname = f"{c} {n}"
        if not any(x.startswith(c + ".") for _, x, _ in hs): units.append(dict(part=partname, num=c, n=n, subs=[])); sl.append(f"{c} | {n}\n{clean(block(t, hs, i))}")
    elif lvl == 2:
        units.append(dict(part=partname, num=c, n=n, subs=[]))
        if not any(x.startswith(c + ".") for _, x, _ in hs): sl.append(f"{c} | {n}\n{clean(block(t, hs, i))}")
    elif lvl == 3:
        units[-1]["subs"].append(dict(num=c, n=n)); sl.append(f"{c} | {n}\n{clean(block(t, hs, i))}")
out["food"] = (units, sl)
# ---- Psychology ----
t = load("_tmp/psyg-aqa/spec.txt"); t = t[t.index("\n3.1 Cognition and behaviour", t.index("3.1 Cognition and behaviour") + 30):]
end = t.find("\n4 Scheme of assessment"); t = t[:end if end > 0 else len(t)]
hs = heads(t, r"(?m)^(3\.[12](?:\.\d(?:\.\d)?)?) (\S.*)$")
units, sl = [], []
PN = {"3.1": "Paper 1: Cognition and behaviour", "3.2": "Paper 2: Social context and behaviour"}
for i, (_, c, n) in enumerate(hs):
    if c.count(".") == 1: continue      # paper-level introduction
    rs = rows(block(t, hs, i))
    if c.count(".") == 3:   # 3.1.4.1 Data handling continues 3.1.4's letters
        u = units[-1]; k = len(u["subs"])
        for j, (h, a) in enumerate(rs): u["subs"].append(dict(num=f"{u['num']}{LET[k + j]}", n=f"{h} (data handling)")); sl.append(f"{u['num']}{LET[k + j]} | {h} (data handling)\n{a}")
        continue
    u = dict(part=PN[c[:3]], num=c, n=n, subs=[]); units.append(u)
    for j, (h, a) in enumerate(rs): u["subs"].append(dict(num=f"{c}{LET[j]}", n=h)); sl.append(f"{c}{LET[j]} | {h}\n{a}")
out["psy"] = (units, sl)
# ---- Sociology ----
t = load("_tmp/socg-aqa/spec.txt"); t = t[t.index("\n3.1 The sociological approach", t.index("3.1 The sociological approach") + 30):]
end = t.find("\n4 Scheme of assessment"); t = t[:end if end > 0 else len(t)]
hs = heads(t, r"(?m)^(3\.\d(?:\.\d)?) (\S.*)$")
units, sl = [], []
for i, (_, c, n) in enumerate(hs):
    b = block(t, hs, i)
    if c.count(".") == 1:
        u = dict(num=c, n=n, subs=[]); units.append(u)
        if c == "3.7":
            for j, (h, a) in enumerate(rows(b)): u["subs"].append(dict(num=f"3.7{LET[j]}", n=h)); sl.append(f"3.7{LET[j]} | {h}\n{a}")
        elif not any(x.startswith(c + ".") for _, x, _ in hs): sl.append(f"{c} | {n}\n{clean(b)}")
    else:
        units[-1]["subs"].append(dict(num=c, n=n)); sl.append(f"{c} | {n}\n{clean(b)}")
out["soc"] = (units, sl)
DST = {"food": ("tools/past-papers/food", "food-preparation-nutrition-gcse-aqa"), "psy": ("tools/past-papers/gcse-social", "psychology-gcse-aqa"),
       "soc": ("tools/past-papers/gcse-social", "sociology-gcse-aqa")}
for k, (units, sl) in out.items():
    d, name = DST[k]
    json.dump(units, open(f"{d}/units-{name}.json", "w"), ensure_ascii=False, indent=1)
    open(f"{d}/speclist-{name}.txt", "w").write("\n\n".join(sl) + "\n")
    print(k, len(units), "units", sum(len(u["subs"]) for u in units), "subs")
    for u in units: print("  ", u.get("part", "")[:20], u["num"], u["n"][:40], "|", "; ".join(f"{s['num']} {s['n'][:28]}" for s in u["subs"]))
