#!/usr/bin/env python3
"""hista_finalize.py — data files for A-level History (AQA 7042, Pearson 9HI0; index "option") and A-level Geography Pearson 9GE0,
built 22 Dec 2026. Tag files are plain text "<n>|<keys joined by +>|<confidence>|<note>": first pass H??.txt / GP?.txt, blind re-check of
low-confidence questions (their codes, and Pearson's own references printed in the June 2023 Paper 2 mark scheme, are in settled.json); settled.json {"H<n>" / "G<n>": [keys]} where the re-check shares no key with the first pass.
Without the re-check files it only checks the first pass and writes the re-check packets. Usage (site root): hista_finalize.py <tagdir> <outdir>"""
import json, sys, os, glob, re, collections
tag, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); H = "tools/past-papers/history"; A = "/classcraft/adventures/"
def rd(fs):
    r = {}
    for f in fs:
        for l in open(f):
            if not l.strip(): continue
            n, k, c, note = (l.rstrip("\n").split("|") + ["", ""])[:4]
            n = int(n.strip().lstrip("#")); assert n not in r, (f, n); r[n] = (k.strip().split("+"), c.strip(), note.strip())
    return r
settled = json.load(open(f"{tag}/settled.json")) if os.path.exists(f"{tag}/settled.json") else {}
def merge(pre, first, rc):
    res, st = {}, collections.Counter(); diff = []
    for n, (k, c, note) in first.items():
        st[c] += 1; res[n] = k
        if f"{pre}{n}" in settled: res[n] = settled[f"{pre}{n}"]; st["settled" if c == "low" else "Pearson's printed reference"] += 1; continue
        if c != "low": continue
        if n not in rc: diff.append((n, k, None, note)); continue
        if set(rc[n][0]) & set(k): st["same"] += 1
        else: diff.append((n, k, rc[n][0], note))
    return res, st, diff
hx = {x["n"]: x for x in json.load(open("_tmp/hista-pack/index.json"))}; gx = {x["n"]: x for x in json.load(open("_tmp/geoa-ed/pack/index.json"))}
h1, g1 = rd(sorted(glob.glob(f"{tag}/H[0-9][0-9].txt"))), rd(sorted(glob.glob(f"{tag}/GP?.txt")))
rh, rg = rd(glob.glob(f"{tag}/R_H.txt")), rd(glob.glob(f"{tag}/R_G.txt"))
assert set(h1) == set(hx) and set(g1) == set(gx), (set(hx) ^ set(h1), set(gx) ^ set(g1))
UA, UE = (json.load(open(f"{H}/units-history-a-level-{b}.json")) for b in ("aqa", "edexcel")); UG = json.load(open("tools/past-papers/geography-a/units-geography-a-level-edexcel.json"))
okk = {(b, u["num"]): {u["num"]} | {s["num"] for s in u["subs"]} for b, U in (("aqa", UA), ("edexcel", UE)) for u in U}
bad = [(n, h1[n]) for n, x in hx.items() if not set(h1[n][0]) <= okk[(x["board"], x["opt"])]]
gok = {u["num"] for u in UG} | {s["num"] for u in UG for s in u["subs"]} | {"SYN"}
def gtop(k): return k.split(".")[0]
badg = [(n, g1[n], x["topic"]) for n, x in gx.items() if not set(g1[n][0]) <= gok or (not x["topic"].startswith("any") and not {gtop(k) for k in g1[n][0]} <= set(x["topic"].split(" or ")))]
print("bad keys", bad, badg)
hr, hs, hd = merge("H", h1, rh); gr, gs, gd = merge("G", g1, rg)
print("history", dict(hs), "two keys", sum(len(v) == 2 for v in hr.values()), "whole option", sum(v[0] == hx[n]["opt"] for n, v in hr.items()))
print("geography", dict(gs), "SYN", [f"{gx[n]['paper']} {gx[n]['id']}" for n, v in gr.items() if v == ["SYN"]])
for pre, dd, ix in (("H", hd, hx), ("G", gd, gx)):
    for n, k, r, note in dd: print("OPEN", f"{pre}{n}", ix[n]["paper"], ix[n]["id"], ix[n].get("opt", ix[n].get("topic")), "first", k, "recheck", r, "|", note)
if hd or gd or bad or badg: sys.exit("not finalised")
LA = {"1A": "aqa-the-age-of-the-crusades-c1071-1204", "1C": "aqa-tudors-england-1485-1603", "1D": "aqa-stuart-britain-the-crisis-of-monarchy-1603-1702", "1F": "aqa-industrialisation-the-people-britain-c1783-1885",
      "2H": "aqa-france-in-revolution-1774-1815", "2O": "aqa-democracy-nazism-germany-1918-1945", "2Q": "aqa-the-american-dream-reality-illusion-1945-1980", "2S": "aqa-the-making-of-modern-britain-1951-2007"}
LE = {"1C": "edexcel-britain-1625-1701-conflict-revolution-settlement", "1G": "edexcel-germany-west-germany-1918-89", "1H": "edexcel-britain-transformed-1918-97", "2C.2": "edexcel-russia-in-revolution-1894-1924",
      "2E.1": "edexcel-maos-china-1949-76", "2H.1": "edexcel-the-usa-c1920-55-boom-bust-recovery", "35.2": "edexcel-the-british-experience-of-warfare-c1790-1918", "39.1": "edexcel-civil-rights-race-relations-in-the-usa-1850-2009"}
LG = {"1": "tectonic-processes-and-hazards", "2A": "glaciated-landscapes-and-change", "2B": "coastal-landscapes-and-change", "3": "globalisation", "4A": "regenerating-places", "4B": "diverse-places", "5": "the-water-cycle-and-water-insecurity",
      "6": "the-carbon-cycle-and-energy-security", "7": "superpowers", "8A": "health-human-rights-and-intervention", "8B": "migration-identity-and-sovereignty"}
for U, M, pre in ((UA, LA, "history-a-level-"), (UE, LE, "history-a-level-"), (UG, LG, "geography-a-level-edexcel-")):
    for u in U:
        if u["num"] in M:
            u["lesson"] = f"{A}{pre}{M[u['num']]}-mini-lesson.html"; assert os.path.exists(u["lesson"][1:]), u["lesson"]
def write(d): json.dump(d, open(f"{out}/{d['course']}.json", "w"), ensure_ascii=False, indent=1); print(d["course"], len(d["papers"]), "papers", len(d["parts"]), "parts")
PF = ("id", "series", "paper", "comp", "label", "tier", "QP", "MS", "WRE")
for b, w, board, spec, src, basis, U in (
  ("aqa", "_tmp/hista-aqa", "AQA", "7042", "https://www.aqa.org.uk/subjects/history/a-level/history-7042/assessment-resources", "AQA’s options and the dated sections inside them (Specification Version 1.6, 14 October 2021)", UA),
  ("edexcel", "_tmp/hista-ed", "Edexcel", "9HI0", "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/history-2015.coursematerials.html", "Pearson’s options and their themes and key topics (Specification Issue 4, June 2026)", UE)):
    d = json.load(open(f"{w}/out.json")); key = {(x["paper"], x["id"]): hr[n] for n, x in hx.items() if x["board"] == b}; parts = []
    for p in d["parts"]:
        k = key.get((p["paper"], p["id"])); by = "model"
        if k is None: assert b == "edexcel" and p["opt"][0] == "1" and p["id"] == "5", p; k, by = [f"opt{p['opt'].lower()}-hi"], "structural"
        parts.append(dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=k, tagged_by=by))
    papers = [{x: v for x, v in dict(q, paper=q["code"], comp="", label=q["code"], tier="").items() if x in PF} for q in d["papers"]]
    note = (f"Each question’s option is printed on {board}’s paper, so the option sort comes straight from the paper. The key topic inside each option was assigned by Velvet Study from the question’s wording against {basis}"
            + ("; the interpretations question on Paper 1 is filed by its section" if b == "edexcel" else "") + "; questions that span the whole option are listed under the option itself (one tagging pass; a second independent check is still pending).")
    write(dict(course=f"history-a-level-{b}", level="A-level", subject="History", board=board, spec=spec, unit_prefix="", source=src, index="option", tag_basis=basis, tag_note=note,
               tagging="Option from the paper; key topics tagged by Velvet Study, single pass with a re-check of low-confidence parts. Second independent check pending.", pending_check=True, built="22 December 2026", units=U, papers=papers, parts=parts))
d = json.load(open("_tmp/geoa-ed/m-raw.json")); key = {(x["paper"], x["id"]): gr[n] for n, x in gx.items()}; parts = []
if any(v == ["SYN"] for v in gr.values()): UG.append(dict(part="Paper 3: Synoptic", num="synoptic", n="Synoptic questions with no single topic", subs=[]))
for p in d["parts"]:
    k = ["synoptic" if x == "SYN" else x for x in key[(p["paper"], p["id"])]]
    parts.append(dict(paper=p["paper"], id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=k, tagged_by="model"))
write(dict(course="geography-a-level-edexcel", level="A-level", subject="Geography", board="Edexcel", spec="9GE0", unit_prefix="", source="https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/geography-2016.coursematerials.html",
           tag_basis="Pearson’s topics and numbered key ideas (Specification Issue 6, December 2024; 1.1 … 8B.12). The topic or option of Papers 1 and 2 comes from the paper; Paper 3 is synoptic, so its questions are listed under the topics they draw on (one tagging pass; a second independent check is still pending)",
           tagging="Tagged by Velvet Study from the question text against Pearson’s specification. Second independent check pending.", pending_check=True, built="22 December 2026", units=UG,
           papers=[{x: v for x, v in P.items() if x in PF} for P in d["papers"] if not P.get("left_out")], parts=parts))
