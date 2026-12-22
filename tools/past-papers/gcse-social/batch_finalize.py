#!/usr/bin/env python3
"""batch_finalize.py — data files for AQA GCSE Food Preparation and Nutrition (8585), GCSE Psychology (8182), GCSE Sociology (8192)
and A-level Geography (7037), built 22 Dec 2026.
Inputs: parsed parts (_tmp/<work>/m*.json), first pass <tag>/sA_*.json and gA_*.json, blind re-check of low-confidence parts
sR_*.json / gR.json, settled-gcse.json (re-check differs: settled by reading the question and its item against the spec).
A-level Geography: the unit (topic/option) is structural (question number -> option title printed on the paper, qmap.json);
a low-confidence part whose wording points at a figure the text cannot show ("Analyse the data shown in Figure 3",
"Using Figure 10 ... this event") is listed under its unit as a whole, not guessed into a subsection.
Usage (site root): batch_finalize.py <tagdir> <outdir>"""
import json, sys, glob, os, re
tag, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
first = {(o["paper"], o["part"]): o for f in glob.glob(f"{tag}/sA_*.json") + glob.glob(f"{tag}/gA_*.json") for o in json.load(open(f))}
rc = {(o["paper"], o["part"]): o for f in glob.glob(f"{tag}/sR_*.json") + [f"{tag}/gR.json"] for o in json.load(open(f))}
st = {tuple(k.split("|")): v for k, v in json.load(open(f"{tag}/settled-gcse.json")).items()}
A = "/classcraft/adventures/"
C = {
 "food": dict(m="_tmp/food-aqa/m-food.json", units="tools/past-papers/food/units-food-preparation-nutrition-gcse-aqa.json", course="food-preparation-nutrition-gcse-aqa",
   level="GCSE", subject="Food Preparation and Nutrition", spec="8585", src="https://www.aqa.org.uk/subjects/food-preparation-and-nutrition/gcse/food-preparation-and-nutrition-8585/assessment-resources",
   basis="AQA’s specification numbering (Version 1.1, 21 January 2019; 3.1 … 3.7, down to 3.x.y.z)", lessons={}),
 "psy": dict(m="_tmp/psyg-aqa/m.json", units="tools/past-papers/gcse-social/units-psychology-gcse-aqa.json", course="psychology-gcse-aqa", level="GCSE", subject="Psychology", spec="8182",
   src="https://www.aqa.org.uk/subjects/psychology/gcse/psychology-8182/assessment-resources",
   basis="AQA’s topics 3.1.1 … 3.2.4 (Version 1.1, 14 October 2021); AQA numbers nothing below its topics, so the letter codes (3.1.1a …) are Velvet Study’s, one per row of AQA’s content tables. The paper section fixes the topic; a question on a research method also lists 3.1.4",
   lessons={"3.1.1": "memory", "3.1.2": "perception", "3.1.3": "development", "3.1.4": "research-methods", "3.2.1": "social-influence", "3.2.2": "language-thought-and-communication", "3.2.3": "brain-and-neuropsychology", "3.2.4": "psychological-problems"}),
 "soc": dict(m="_tmp/socg-aqa/m.json", units="tools/past-papers/gcse-social/units-sociology-gcse-aqa.json", course="sociology-gcse-aqa", level="GCSE", subject="Sociology", spec="8192",
   src="https://www.aqa.org.uk/subjects/sociology/gcse/sociology-8192/assessment-resources",
   basis="AQA’s specification numbering (Version 1.1, 14 October 2021; 3.3.1 … 3.6.6); 3.7 research methods has no AQA numbers below it, so its letter codes (3.7a …) are Velvet Study’s, one per row of AQA’s content table. Questions on the research in an Item list a 3.7 code and the topic",
   lessons={"3.1": "sociological-theories-approaches", "3.3": "the-sociology-of-families", "3.4": "the-sociology-of-education", "3.5": "the-sociology-of-crime-deviance", "3.6": "the-sociology-of-social-stratification", "3.7": "sociological-research-methods"}),
 "geoa": dict(m="_tmp/geoa-aqa/m-raw.json", units="tools/past-papers/geography-a/units-geography-a-level-aqa.json", course="geography-a-level-aqa", level="A-level", subject="Geography", spec="7037",
   src="https://www.aqa.org.uk/subjects/geography/a-level/geography-7037/assessment-resources",
   basis="AQA’s specification numbering (Version 1.2, 2 September 2019; 3.1.1.1 … 3.2.5.7). The topic or option comes from the paper; questions that only ask for analysis of a figure are listed under the topic as a whole",
   lessons={"3.1.1": "water-and-carbon-cycles", "3.1.2": "hot-desert-systems-and-landscapes", "3.1.3": "coastal-systems-and-landscapes", "3.1.4": "glacial-systems-and-landscapes", "3.1.5": "hazards", "3.1.6": "ecosystems-under-stress",
            "3.2.1": "global-systems-and-global-governance", "3.2.2": "changing-places", "3.2.3": "contemporary-urban-environments", "3.2.4": "population-and-the-environment", "3.2.5": "resource-security"})}
qmap = json.load(open("_tmp/geoa-aqa/qmap.json"))
for k, c in C.items():
    units = json.load(open(c["units"]))
    for u in units:
        if u["num"] in c["lessons"]: u["lesson"] = f"{A}{c['course']}-{c['lessons'][u['num']]}-mini-lesson.html"
    ok = {u["num"] for u in units} | {s["num"] for u in units for s in u["subs"]}
    d = json.load(open(c["m"])); parts = []; nlow = nset = nunit = 0
    for p in d["parts"]:
        key = (f"{k}:{p['paper']}", p["id"]); t = first[key]; keys = list(t["topics"])
        if t["confidence"] == "low":
            nlow += 1
            if key in st: keys = st[key]; nset += 1
            elif k != "geoa" or "Figure" not in p.get("text", ""):
                r = rc[key]
                if r["topics"][0] != keys[0] and not set(r["topics"]) & set(keys): sys.exit(f"unsettled {key}")
        if k == "geoa":
            keys = [".".join(x.split(".")[:4]) for x in keys]   # a fifth level (3.2.1.5.1 Antarctica) is shown under its 3.x.y.z
            unit = qmap[p["paper"]][str(int(p["id"][:2]))]
            if t["confidence"] == "low" and "Figure" in p.get("text", ""): keys = [unit]; nunit += 1
            assert all(x == unit or x.startswith(unit + ".") for x in keys), (key, keys, unit)
        assert all(x in ok for x in keys), (key, keys)
        parts.append(dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=list(dict.fromkeys(keys)), tagged_by="model", **({"spag": p["spag"]} if p.get("spag") else {})))
    papers = [{x: v for x, v in P.items() if x in ("id", "series", "paper", "comp", "label", "tier", "QP", "MS", "WRE", "INS")} for P in d["papers"] if not P.get("left_out")]
    data = dict(course=c["course"], level=c["level"], subject=c["subject"], board="AQA", spec=c["spec"], unit_prefix="", source=c["src"],
                tag_basis=c["basis"] + " (one tagging pass; a second independent check is still pending)",
                tagging=f"Tagged by Velvet Study from the question text against AQA’s specification (AQA’s mark schemes carry no specification references). Second independent check pending.",
                pending_check=True, built="22 December 2026", units=units, papers=papers, parts=parts)
    json.dump(data, open(f"{out}/{c['course']}.json", "w"), ensure_ascii=False, indent=1)
    print(c["course"], len(papers), "papers", len(parts), "parts;", nlow, "low;", nset, "settled;", nunit, "figure parts under the unit")
