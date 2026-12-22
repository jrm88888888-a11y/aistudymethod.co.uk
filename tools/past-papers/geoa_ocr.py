#!/usr/bin/env python3
"""geoa_ocr.py — OCR A-level Geography (H481): splitter and mark-scheme matcher of geo_ocr.py/psy_ocr.py, plus this specification's options.
Paper 1 (66): one of Q1-3 (Options A-C) + Q4. Paper 2 (66): Q1 + (Q2 or Q3) + (Q4 or Q5). Paper 3 (108): Section A two of Q1-5, Section B
two of Q6-10, Section C two of Q11-20 (from two topics). Alternatives must carry equal marks.
Usage (site root): geoa_ocr.py"""
import json, re, collections
code = open("tools/past-papers/psy_ocr.py").read(); code = code[code.index("ROM = "):code.index("report, allp")]
code = code.replace('rx2 = re.compile(r"^\\s{0,16}(?:\\(\\s*"', 'rx2 = re.compile(r"^\\s{0,26}(?:\\(\\s*"').replace('rx2 = re.compile(r"^\\s{0,10}\\(\\s*" + p["a"]', 'rx2 = re.compile(r"^\\s{0,16}\\(\\s*" + p["a"]')
g = {"re": re, "collections": collections}; exec(code, g); w = "_tmp/geoa-ocr"
RULE = {"1": ([({1, 2, 3}, 1)], {4}, 66), "2": ([({2, 3}, 1), ({4, 5}, 1)], {1}, 66), "3": ([({1, 2, 3, 4, 5}, 2), ({6, 7, 8, 9, 10}, 2), (set(range(11, 21)), 2)], set(), 108)}
d = json.load(open(f"{w}/catalogue.json")); allp = []
for P in d["papers"]:
    pid = P["id"]; t = open(f"{w}/txt/{pid}_QP.txt", errors="replace").read()
    t = re.sub(r"(?m)\](\s*)\*?\s*$", "]", t); open(f"{w}/txt/{pid}_QPN.txt", "w").write(t)
    ps, pg = g["split_qp"](f"{w}/txt/{pid}_QPN.txt"); g["ms_align"](f"{w}/txt/{pid}_MS.txt", ps)
    qt = collections.Counter()
    for p in ps: qt[p["q"]] += p["marks"] or 0
    opts, comp, want = RULE[P["code"]]; probs = [f"{p['id']} no {'marks' if p['marks'] is None else 'MS row'}" for p in ps if p["marks"] is None or not p.get("ms_page")]
    if set(qt) != comp | {q for s, n in opts for q in s}: probs.append(f"questions {sorted(qt)}")
    elif any(len({qt[q] for q in s}) != 1 for s, n in opts) or sum(qt[q] for q in comp) + sum(n * qt[min(s)] for s, n in opts) != want: probs.append(f"totals {dict(qt)}")
    cov = re.search(r"total mark for this paper is (\d+)", "\n".join(pg[:2]))
    if not cov or int(cov.group(1)) != want: probs.append("cover")
    print(pid, len(ps), "parts", "ok" if not probs else probs[:6])
    flat = [(pi, l) for pi, x in enumerate(pg, 1) for l in x.split("\n")]
    P["left_out"] = bool(probs)
    if not probs: allp += [dict(paper=pid, id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], q=p["q"]) for p in ps]
    else: P["_probs"] = probs
d["parts"] = allp; json.dump(d, open(f"{w}/m-raw.json", "w"), ensure_ascii=False); print(len(allp))
