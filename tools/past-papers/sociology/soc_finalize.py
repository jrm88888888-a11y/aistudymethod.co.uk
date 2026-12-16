#!/usr/bin/env python3
"""soc_finalize.py (copy of economics/eco_finalize.py) — merge the tagging into an A-level Sociology course file (TAGGING POLICY of 15 Dec 2026: one Opus pass, then a blind
re-check of only the parts the first pass marked confidence "low").
  first pass  : <tagdir>/<prefix>_*.json           [{paper, part, primary, also_ok, confidence}]
  re-check    : <tagdir>/<prefix>R_*.json          (low-confidence parts only, tagged blind)
  settled     : overrides JSON {"paper|part": ["CODE", ...]} for parts the two passes still disagree on, decided by
                reading the question against the specification
Rule for a re-checked part: same primary -> kept; one pass lists the other's primary as also acceptable -> the first
pass's primary if the re-check accepts it, else the re-check's; otherwise the settled code. pending_check stays true.
Sociology additions: AQA Paper 3 Theory and Methods parts tagged 4.1.3x are moved to AQA's identical subsection 4.3.2x (same
letter); every tag is checked against the part's own unit (AQA: Paper 1 -> 4.1, Paper 2 -> the printed topic's 4.2.n, Paper 3 -> 4.3;
OCR: component + section/option, e.g. Component 03 Option 2 -> 3B2) and any mismatch is listed as BAD.
usage: soc_finalize.py <pipeline out.json> <units.json> <tagdir> <prefix> <overrides.json|-> <meta.json> <out course.json>"""
import json, glob, sys, collections
src, unitsf, tagdir, prefix, ovf, metaf, out = sys.argv[1:8]
d = json.load(open(src)); units = json.load(open(unitsf)); meta = json.load(open(metaf))
codes = {s["num"] for u in units for s in u["subs"]}
def load(pat):
    O = {}
    for f in sorted(glob.glob(f"{tagdir}/{pat}")):
        for x in json.load(open(f)): O[(x["paper"], x["part"])] = x
    return O
O = load(f"{prefix}_*.json"); R = load(f"{prefix}R_*.json")
ov = json.load(open(ovf)) if ovf != "-" else {}
st = collections.Counter(); bad = []; unsettled = []
# hand fixes recorded in the meta file (each checked on the question paper): {"paper|old part id": "new part id"}
REN = meta.get("rename", {})
AQA2 = {"Culture": "4.2.1", "Families": "4.2.2", "Health": "4.2.3", "Work": "4.2.4", "Beliefs": "4.2.5", "Global": "4.2.6", "The Media": "4.2.7", "Stratification": "4.2.8"}
def want_unit(x):
    comp = x["paper"][-1]
    if meta["board"] == "AQA":
        if comp == "2": return next(v for k_, v in AQA2.items() if k_ in x["topic"])
        return {"1": "4.1.", "3": "4.3."}[comp]
    if comp == "2": return "2" + x["section"]
    if x["topic"]: return comp + "B" + x["topic"].split(":")[0].split()[-1] + "."
    return comp + "A."
parts = []
for x in d["parts"]:
    k = (x["paper"], x["id"]); o = O.get(k)
    newid = REN.get(f"{k[0]}|{k[1]}", x["id"])
    if not o or o["primary"] not in codes: bad.append(f"{k} {o and o['primary']}"); continue
    st["conf " + o.get("confidence", "?")] += 1
    spec = [o["primary"]]
    if o.get("confidence") == "low":
        r = R.get(k); key = f"{k[0]}|{k[1]}"
        if not r: unsettled.append(key + " (no re-check)")
        elif r["primary"] == o["primary"]: st["low: same"] += 1
        elif r["primary"] in o.get("also_ok", []) or o["primary"] in r.get("also_ok", []):
            spec = [o["primary"]] if o["primary"] in r.get("also_ok", []) else [r["primary"]]; st["low: one accepts the other"] += 1
        elif key in ov: spec = ov[key]; st["low: settled by reading"] += 1
        else: unsettled.append(f"{key} first {o['primary']} {o.get('also_ok')} recheck {r['primary']} {r.get('also_ok')}")
    if meta["board"] == "AQA" and x["paper"].endswith("_3"): spec = [c.replace("4.1.3", "4.3.2") for c in spec]
    unit = want_unit(x)
    if not all(c.startswith(unit) for c in spec): bad.append(f"{k} {spec} outside {unit}")
    assert all(c in codes for c in spec), (k, spec)
    parts.append(dict(paper=x["paper"], id=newid, marks=x["marks"], page=x["page"], ms_page=x["ms_page"], spec=spec, tagged_by="model-single"))
papers = [{k: v for k, v in p.items() if k in ("id", "series", "paper", "comp", "label", "tier", "QP", "MS", "WRE", "INS", "partial", "note")} for p in d["papers"]]
for p in papers:   # labels the split invented that are not parts of the paper (meta "not_parts": ["paper|id"])
    if p.get("partial"):
        p["partial"] = [i for i in p["partial"] if f"{p['id']}|{i}" not in meta.get("not_parts", [])]
        if not p["partial"]: del p["partial"]
course = dict(course=meta["course"], level="A-level", subject=meta.get("subject", "Sociology"), board=meta["board"], spec=meta["spec"], unit_prefix="",
              source=meta["source"], tag_basis=meta["tag_basis"], tagging=meta["tagging"], pending_check=True, built=meta["built"],
              units=units, papers=papers, parts=parts)
json.dump(course, open(out, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
print(len(parts), "parts;", dict(st), "| bad/missing:", len(bad), "| unsettled:", len(unsettled))
for b in bad: print("  BAD", b)
for u in unsettled: print("  UNSETTLED", u)
