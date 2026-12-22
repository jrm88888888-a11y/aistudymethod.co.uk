#!/usr/bin/env python3
"""hista_ocr_finalize.py — data files for OCR A-level History A (H505, index "option") and Geography (H481), built 22 Dec 2026.
Tags: <tagdir>/O??.txt, G.txt ("<n>|<keys joined by +>|<confidence>|<note>"); low-confidence questions are settled in settled.json by reading
the mark scheme. June 2025 Y314 is left out: OCR's question-paper link serves the Y303 mark scheme. Usage: hista_ocr_finalize.py <tagdir> <outdir>"""
import json, sys, os, glob, collections
tag, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); H = "tools/past-papers/history"; A = "/classcraft/adventures/"
idx = {x["n"]: x for x in json.load(open("_tmp/hista-ocr/pack/index.json"))}; settled = {int(k): v for k, v in json.load(open(f"{tag}/settled.json")).items()}
T, st = {}, collections.Counter()
for f in glob.glob(f"{tag}/O*.txt") + [f"{tag}/G.txt"]:
    for l in open(f):
        n, k, c = l.strip().split("|")[:3]; n = int(n); assert n not in T
        st[idx[n]["k"] + " " + c] += 1; T[n] = settled.get(n, k.split("+")); assert c != "low" or n in settled, n
assert set(T) == set(idx); print(dict(st))
UH, UG = json.load(open(f"{H}/units-history-a-level-ocr.json")), json.load(open("tools/past-papers/geography-a/units-geography-a-level-ocr.json"))
LH = {"Y106": "england-1485-1558-the-early-tudors", "Y107": "england-1547-1603-the-later-tudors", "Y108": "the-early-stuarts-the-origins-of-the-civil-war-1603-1660", "Y219": "russia-1894-1941", "Y220": "italy-1896-1943",
      "Y221": "democracy-dictatorships-in-germany-1919-63", "Y222": "the-cold-war-in-asia-1945-93", "Y319": "civil-rights-in-the-usa-1865-1992"}
LG = {"1.1.1": "coastal-landscapes", "1.1.2": "glaciated-landscapes", "1.1.3": "dryland-landscapes", "1.2": "earths-life-support-systems", "2.1": "changing-spaces-making-places", "2.2.1": "global-systems-trade-in-the-contemporary-world",
      "2.2.2": "global-systems-global-migration", "2.2.3": "global-governance-human-rights", "2.2.4": "global-governance-power-and-borders", "3.1": "climate-change", "3.2": "disease-dilemmas", "3.3": "exploring-oceans", "3.4": "future-of-food", "3.5": "hazardous-earth"}
for U, M, pre in ((UH, LH, "history"), (UG, LG, "geography")):
    for u in U:
        if u["num"] in M: u["lesson"] = f"{A}{pre}-a-level-ocr-{M[u['num']]}-mini-lesson.html"; assert os.path.exists(u["lesson"][1:]), u["lesson"]
PF = ("id", "series", "paper", "comp", "label", "tier", "QP", "MS", "WRE")
for kk, w, src, U, course, extra in (
 ("H", "_tmp/hista-ocr", "out.json", UH, "history-a-level-ocr", dict(subject="History", spec="H505", index="option", source="https://www.ocr.org.uk/qualifications/as-and-a-level/history-a-h105-h505-from-2015/assessment/",
   tag_basis="OCR’s units and their key topics (Specification Version 3.2, July 2026)",
   tag_note="Each question’s unit is printed on OCR’s paper, so the option sort comes straight from the paper, as does its section (enquiry, period study, theme or depth study). The key topic was assigned by Velvet Study from the question’s wording against OCR’s units and their key topics (Specification Version 3.2, July 2026); questions that span the whole unit are listed under the unit itself (one tagging pass; a second independent check is still pending).",
   tagging="Unit from the paper; key topics tagged by Velvet Study, single pass with a re-check of low-confidence parts. Second independent check pending.")),
 ("G", "_tmp/geoa-ocr", "m-raw.json", UG, "geography-a-level-ocr", dict(subject="Geography", spec="H481", source="https://www.ocr.org.uk/qualifications/as-and-a-level/geography-h081-h481-from-2016/assessment/",
   tag_basis="OCR’s topics and key ideas (Specification Version 2.1, June 2026; 1.1.1.2a = topic 1.1.1, key idea 2.a). The topic or option comes from the paper; synoptic questions are also listed under the topic they link to when the question names it (one tagging pass; a second independent check is still pending)",
   tagging="Tagged by Velvet Study from the question text against OCR’s specification. Second independent check pending."))):
    ok = {}; [ok.setdefault(u["num"], {u["num"]} | {s["num"] for s in u["subs"]}) for u in U]; allk = set().union(*ok.values())
    d = json.load(open(f"{w}/{src}")); key = {(x["paper"], x["id"]): (T[n], x) for n, x in idx.items() if x["k"] == kk}; parts = []
    for p in d["parts"]:
        if p.get("ok") is False: continue
        k, x = key[(p["paper"], p["id"])]
        assert set(k) <= (allk if x.get("syn") else ok[x["opt"]]), (p["paper"], p["id"], k)
        parts.append(dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=k, tagged_by="model"))
    papers = [{a: v for a, v in dict(q, paper=q["code"], comp="", label=q["code"], tier="").items() if a in PF} for q in d["papers"] if q.get("ok", True) and not q.get("left_out")]
    json.dump(dict(course=course, level="A-level", board="OCR", unit_prefix="", pending_check=True, built="22 December 2026", **extra, units=U, papers=papers, parts=parts), open(f"{out}/{course}.json", "w"), ensure_ascii=False, indent=1)
    used = {k for p in parts for k in p["spec"]}; print(course, len(papers), "papers", len(parts), "parts; ER", sum("WRE" in p for p in papers), "; keys without a question:", [s["num"] for u in U for s in u["subs"] if s["num"] not in used])
