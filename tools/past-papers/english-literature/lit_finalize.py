#!/usr/bin/env python3
"""lit_finalize.py — data files for the two GCSE English Literature set-text pages.
Usage (site root): lit_finalize.py <outdir>   (reads _tmp/lit-aqa/out.json, _tmp/lit-ed/out.json, _tmp/lit-pack/focus-all.json)"""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from lit_texts import UNITS
A = "/classcraft/adventures/english-literature-gcse-"
LES = {
 "aqa": {"units": {"unseen": "aqa-unseen-poetry"},
         "subs": {"christmascarol": "aqa-a-christmas-carol", "inspectorcalls": "aqa-an-inspector-calls", "frankenstein": "aqa-frankenstein",
                  "greatexpectations": "aqa-great-expectations", "janeeyre": "aqa-jane-eyre", "juliuscaesar": "aqa-julius-caesar", "macbeth": "aqa-macbeth-key-quotes",
                  "muchado": "aqa-much-ado-about-nothing", "prideprejudice": "aqa-pride-and-prejudice", "romeojuliet": "aqa-romeo-and-juliet",
                  "merchant": "aqa-the-merchant-of-venice", "signoffour": "aqa-the-sign-of-four", "jekyll": "aqa-the-strange-case-of-dr-jekyll-and-mr-hyde",
                  "tempest": "aqa-the-tempest", "powerconflict": "aqa-power--conflict-anthology", "loverel": "aqa-poetry-anthology-power-and-conflict-love-and-relationships",
                  "worldslives": "aqa-worlds-and-lives-poetry"}},
 "edexcel": {"units": {"poetry": "edexcel-poetry-anthology-collection", "unseen": "edexcel-unseen-poetry"},
             "subs": {"christmascarol": "edexcel-a-christmas-carol", "inspectorcalls": "edexcel-an-inspector-calls", "belonging": "edexcel-belonging-poetry",
                      "frankenstein": "edexcel-frankenstein", "greatexpectations": "edexcel-great-expectations", "janeeyre": "edexcel-jane-eyre", "macbeth": "edexcel-macbeth",
                      "muchado": "edexcel-much-ado-about-nothing", "prideprejudice": "edexcel-pride-and-prejudice", "relationships": "edexcel-relationships-poetry",
                      "romeojuliet": "edexcel-romeo-and-juliet", "silasmarner": "edexcel-silas-marner", "merchant": "edexcel-the-merchant-of-venice",
                      "jekyll": "edexcel-the-strange-case-of-dr-jekyll-and-mr-hyde", "tempest": "edexcel-the-tempest", "timeplace": "edexcel-time-and-place-poetry",
                      "twelfthnight": "edexcel-twelfth-night"}}}
META = {
 "aqa": dict(course="english-literature-gcse-aqa", board="AQA", spec="8702", w="_tmp/lit-aqa",
   source="https://www.aqa.org.uk/subjects/english/gcse/english-literature-8702/assessment-resources",
   tag_basis="AQA’s set-text lists (Specification Version 1.3, 28 September 2022)"),
 "edexcel": dict(course="english-literature-gcse-edexcel", board="Edexcel", spec="1ET0", w="_tmp/lit-ed",
   source="https://qualifications.pearson.com/en/qualifications/edexcel-gcses/english-literature-2015.coursematerials.html",
   tag_basis="Pearson’s set-text lists (Specification Issue 2)")}
focus = {(f["course"], f["paper"], f["part"]): f["focus"] for f in json.load(open("_tmp/lit-pack/focus-all.json"))}
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for b, m in META.items():
    d = json.load(open(m["w"] + "/out.json"))
    root = "/var/empty"
    units = []
    for k, n, subs in UNITS[b]:
        u = dict(num=k, n=n, subs=[dict(num=s, n=sn, **({"lesson": A + LES[b]["subs"][s] + "-mini-lesson.html"} if s in LES[b]["subs"] else {})) for s, sn in subs])
        if k in LES[b]["units"]: u["lesson"] = A + LES[b]["units"][k] + "-mini-lesson.html"
        units.append(u)
    parts = []
    for p in d["parts"]:
        q = dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=p["spec"], tagged_by="structural")
        f = focus.get((b, p["paper"], p["part"] if "part" in p else p["id"]))
        if f: q["focus"] = f
        parts.append(q)
    papers = [{k: v for k, v in p.items() if k not in ("ok", "cover", "nq", "offset")} for p in d["papers"]]
    data = dict(course=m["course"], level="GCSE", subject="English Literature", board=m["board"], spec=m["spec"], unit_prefix="",
                source=m["source"], index="set text", tag_basis=m["tag_basis"],
                tag_note=("Each question’s set text is printed on " + m["board"] + "’s paper, so the set-text sort is taken straight from the paper’s own contents list. "
                          "The short focus beside each question was written by Velvet Study from the question’s wording (one tagging pass; a second independent check is still pending)."),
                tagging="Set text from the paper; focus labels by Velvet Study, single pass. Second independent check pending.",
                pending_check=True, built="17 December 2026", units=units, papers=papers, parts=parts)
    json.dump(data, open(f"{out}/{m['course']}.json", "w"), ensure_ascii=False, indent=1)
    print(m["course"], len(papers), "papers", len(parts), "parts", sum(1 for x in parts if "focus" in x), "with focus")
