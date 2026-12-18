#!/usr/bin/env python3
"""hist_finalize.py — data files for the two GCSE History option pages (index "option").
Inputs: _tmp/hist-pack/allparts.json (parsed parts, structural keys, 2018 repeats), first-pass tags <tagdir>/hK_*.json,
blind re-check of low-confidence parts <tagdir>/hR_*.json (optional) and settled.json (optional: {"paper|part": [keys]}).
Merge rule: first pass, unless the part was low confidence and re-checked: same -> keep; re-check differs -> settled.json decides
(the script stops if a differing part has no settled entry).
Usage (site root): hist_finalize.py <tagdir> <outdir>"""
import json, sys, os, glob, re
tagdir, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
H = "tools/past-papers/history"
allp = json.load(open("_tmp/hist-pack/allparts.json"))
first = {}
for f in sorted(glob.glob(f"{tagdir}/hK_*.json")):
    for t in json.load(open(f)): first[(t["paper"], t["part"])] = t
recheck = {}
for f in sorted(glob.glob(f"{tagdir}/hR_*.json")):
    for t in json.load(open(f)): recheck[(t["paper"], t["part"])] = t
settled = {tuple(k.split("|")): v for k, v in json.load(open(f"{tagdir}/settled.json")).items()} if os.path.exists(f"{tagdir}/settled.json") else {}
META = {
 "aqa": dict(course="history-gcse-aqa", board="AQA", spec="8145", w="_tmp/hist-aqa",
   source="https://www.aqa.org.uk/subjects/history/gcse/history-8145/assessment-resources",
   tag_basis="AQA’s options and their Parts one to four (Specification Version 1.3, 24 September 2019)"),
 "edexcel": dict(course="history-gcse-edexcel", board="Edexcel", spec="1HI0", w="_tmp/hist-ed",
   source="https://qualifications.pearson.com/en/qualifications/edexcel-gcses/history-2016.coursematerials.html",
   tag_basis="Pearson’s options and their key topics (Specification Issue 6, June 2024)")}
LABEL2018 = {"20": "P1 with B1/B2", "21": "P1 with B3/B4", "22": "P2 with B1/B2", "23": "P2 with B3/B4", "24": "P3 with B1/B2", "25": "P3 with B3/B4",
             "26": "P4 with B1/B2", "27": "P4 with B3/B4", "28": "P5 with B1/B2", "29": "P5 with B3/B4"}
report = []
for b, m in META.items():
    units = json.load(open(f"{H}/units-history-gcse-{b}.json"))
    okkeys = {}
    for u in units:
        code = u["num"].replace("/", "")
        okkeys[code] = {u["num"]} | {s["num"] for s in u["subs"]}
    def fix(k, code):
        k = k.strip()
        if k.replace("/", "") == code: return next(u["num"] for u in units if u["num"].replace("/", "") == code)
        return k.lower()
    parts, nlow, ndiff = [], 0, 0
    for p in allp:
        if p["board"] != b or p.get("dup"): continue
        code = p["opt"].replace("/", "")
        if p["structural"]: keys, by = [p["structural"]], "structural"
        else:
            t = first.get((p["paper"], p["id"]))
            if not t: sys.exit(f"no tag for {b} {p['paper']} {p['id']}")
            keys, by = [fix(k, code) for k in t["topics"]], "model"
            if t["confidence"] == "low":
                nlow += 1
                r = recheck.get((p["paper"], p["id"]))
                if r is None: sys.exit(f"low-confidence part not re-checked: {p['paper']} {p['id']}")
                rk = [fix(k, code) for k in r["topics"]]
                if rk[0] != keys[0] and not set(rk) & set(keys):
                    ndiff += 1
                    s = settled.get((p["paper"], p["id"]))
                    if s is None: sys.exit(f"re-check differs, not settled: {p['paper']} {p['id']} first {keys} recheck {rk}")
                    keys = [fix(k, code) for k in s]
                elif rk[0] != keys[0]:
                    report.append(f"{p['paper']} {p['id']}: first {keys}, re-check {rk} (one lists the other: first pass kept)")
        keys = list(dict.fromkeys(keys))
        bad = [k for k in keys if k not in okkeys[code]]
        if bad: sys.exit(f"{p['paper']} {p['id']}: keys {bad} not in option {code}")
        parts.append(dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=keys, tagged_by=by,
                          **({"spag": p["spag"]} if p["spag"] else {})))
    d = json.load(open(m["w"] + "/out.json"))
    papers = []
    for q in d["papers"]:
        code = q["code"]
        lab = q["code"] if b == "aqa" else (f"{code} ({LABEL2018[code]})" if code in LABEL2018 else code)
        if b == "aqa": lab = f"{code[:2]}/{code[2]}"
        e = dict(id=q["id"], series=q["series"], paper=lab, comp="", label=lab, tier="", QP=q["QP"])
        for k in ("MS", "WRE", "INS"):
            if q.get(k): e[k] = q[k]
        papers.append(e)
    data = dict(course=m["course"], level="GCSE", subject="History", board=m["board"], spec=m["spec"], unit_prefix="", source=m["source"],
                index="option", tag_basis=m["tag_basis"],
                tag_note=("Each question’s option is printed on " + m["board"] + "’s paper, so the option sort comes straight from the paper. "
                          "The key topic inside each option was assigned by Velvet Study from the question’s wording against " + m["tag_basis"] +
                          "; questions on the historic environment are filed by the section they sit in, and questions that span the whole option are listed under the option itself "
                          "(one tagging pass; a second independent check is still pending)."),
                tagging="Option from the paper; key topics tagged by Velvet Study, single pass with a re-check of low-confidence parts. Second independent check pending.",
                pending_check=True, built="17 December 2026", units=units, papers=papers, parts=parts)
    json.dump(data, open(f"{out}/{m['course']}.json", "w"), ensure_ascii=False, indent=1)
    print(m["course"], len(papers), "papers", len(parts), "parts;", nlow, "low;", ndiff, "settled by reading")
print("\n".join(report))
