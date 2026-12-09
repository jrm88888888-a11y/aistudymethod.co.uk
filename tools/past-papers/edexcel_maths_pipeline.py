#!/usr/bin/env python3
"""edexcel_maths_pipeline.py — Pearson Edexcel GCSE Mathematics (1MA1): split every question paper into
question parts, find each part's mark-scheme page, and check the split.

Pearson's file list is built in the browser, so the catalogue (one entry per paper: id, series, paper, tier,
label, QP, MS, WRE) is collected from the past-papers page and saved as catalogue.json in the work folder.

  python3 edexcel_maths_pipeline.py --work /tmp/ed-1MA1 --out out-maths-gcse-edexcel.json

Work folder: catalogue.json, pdf/<id>_QP.pdf, pdf/<id>_MS.pdf, txt/<id>_QP.txt (pdftotext, raw order),
txt/<id>_MS.txt (pdftotext -layout).

Question papers: questions are "7", "7 (a)", parts "(b)", "(b) (i)", "(ii)"; part marks are printed as "(3)" on a
line of their own; every question ends "(Total for Question 7 is 5 marks)" and the paper "TOTAL FOR PAPER IS 80
MARKS". A question with no parts takes its total. Page numbers print as a lone number before the "*P…*" barcode.

Checks per paper (a paper failing any check goes to "By year" only):
  - parts of each question add to the printed question total; questions add to the printed paper total;
  - questions run 1, 2, 3 … with none missing;
  - every part has a mark-scheme page, and its question number is on that page.
"""
import argparse, json, re, os, subprocess, collections

ap = argparse.ArgumentParser()
ap.add_argument("--work", required=True); ap.add_argument("--out", required=True)
A = ap.parse_args()

TOTQ = re.compile(r"\(Total for Question (\d+) is (\d+) marks?\)")
TOTP = re.compile(r"TOTAL FOR PAPER IS (\d+) MARKS")
QH = re.compile(r"^\s*(\d{1,2})(?:\s+\(([a-z])\))?(?:\s*\((i{1,3}|iv|v|vi)\))?(?:\s|$)")
PT = re.compile(r"^\s*\(([a-z])\)(?:\s*\((i{1,3}|iv|v|vi)\))?(?:\s|$)")
RM = re.compile(r"^\s*\((i{1,3}|iv|v|vi)\)(?:\s|$)")
MK = re.compile(r"(?:^|\s{3,}|\.)\((\d{1,2})\)\s*$")
BAR = re.compile(r"^\s*\*P\d")

def pid(q, a=None, r=None): return f"{q:02d}" + (f"({a})" if a else "") + (f"({r})" if r else "")

SKIP = re.compile(r"^\s*(\*P\d.*\*|Turn over|DO NOT WRITE.*|BLANK PAGE|[.\s]+|\d{1,2})\s*$")

def split_qp(path):
    """Questions are the blocks between "(Total for Question N …)" lines. Inside a block, parts start at "(a)",
    "(b)" … or "(i)", "(ii)" … at the start of a line (in order), and part marks are "(n)" lines."""
    pages = open(path).read().split("\f")
    parts, totals, ptotal = [], {}, None
    q, a, cur, qpage, numseen = 1, None, None, None, False
    def is_pageno(pg, line):          # a lone number followed by the page's "*P…*" barcode is the page number
        ls = [x for x in pg.split("\n") if x.strip()]; i = ls.index(line)
        return any(BAR.match(x) for x in ls[i + 1:i + 3]) or any(BAR.match(x) for x in ls[max(0, i - 2):i])
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        for line in pg.split("\n"):
            t = TOTQ.search(line)
            if t:
                n = int(t.group(1)); totals[n] = int(t.group(2))
                if not any(p["q"] == n for p in parts): parts.append(dict(id=pid(n), q=n, page=qpage or pi, marks=None))
                q, a, cur, qpage, numseen = n + 1, None, None, None, False; continue
            t = TOTP.search(line)
            if t: ptotal = int(t.group(1)); continue
            if not line.strip(): continue
            m = re.match(r"^\s*" + str(q) + r"(?:\s+\(([a-z])\))?(?:\s+\((i{1,3}|iv|v|vi)\))?(?:\s|$)", line)
            if m and not numseen and not (not m.group(1) and line.strip() == str(q) and is_pageno(pg, line)):
                qpage = pi; numseen = True
                if m.group(1) == "a":
                    a = "a"; cur = dict(id=pid(q, "a", m.group(2)), q=q, page=pi, marks=None); parts.append(cur)
                continue
            if qpage is None and not numseen and not SKIP.match(line) and not re.match(r"^\s*(Answer ALL|Write your answers|You must write down|You must show)", line):
                qpage = pi      # the question's stem starts before its number is printed in this text order
            m = PT.match(line)
            if m and (a is None and m.group(1) == "a" or a and len(a) == 1 and ord(m.group(1)) == ord(a) + 1):
                a = m.group(1); cur = dict(id=pid(q, a, m.group(2)), q=q, page=pi, marks=None); parts.append(cur); continue
            m = RM.match(line)
            if m and a and not any(p["id"] == pid(q, a, m.group(1)) for p in parts):
                if parts and parts[-1]["id"] == pid(q, a) and parts[-1]["marks"] is None: parts.pop()
                cur = dict(id=pid(q, a, m.group(1)), q=q, page=pi, marks=None); parts.append(cur); continue
            m = MK.match(line)
            if m and cur is not None and cur["q"] == q and cur["marks"] is None: cur["marks"] = int(m.group(1))
    # sub-parts printed with one shared mark, e.g. "(a)(i) … (ii) … (3)": one row for the letter
    groups = collections.OrderedDict()
    for p in parts:
        mm = re.match(r"(\d\d\([a-z]\))\([ivx]+\)$", p["id"])
        if mm: groups.setdefault((p["q"], mm.group(1)), []).append(p)
    for (qq, base), ps in groups.items():
        if any(p["marks"] is None for p in ps):
            m = dict(id=base, q=qq, page=ps[0]["page"], marks=sum(p["marks"] or 0 for p in ps) or None)
            i = parts.index(ps[0]); parts[:] = [p for p in parts if p not in ps]; parts.insert(i, m)
    for qq, tot in totals.items():
        ps = [p for p in parts if p["q"] == qq]
        if len(ps) > 1: parts[:] = [p for p in parts if not (p["q"] == qq and p["id"] == pid(qq))]
        ps = [p for p in parts if p["q"] == qq]
        if len(ps) == 1 and ps[0]["marks"] is None: ps[0]["marks"] = tot
    parts.sort(key=lambda p: (p["q"], p["id"]))
    return parts, totals, ptotal

MSQ = re.compile(r"^\s{0,4}(\d{1,2})(?:\s*\(([a-z])\)|\s+([a-z])(?=\s))?(?:\s*\((i{1,3}|iv|v|vi)\)|\s+(i{1,3}|iv|v|vi)(?=\s))?(?=\s|$)")
MSP = re.compile(r"^\s{0,10}(?:\(([a-z])\)|([a-z])(?=\s{2,}))(?:\s*\((i{1,3}|iv|v|vi)\)|\s+(i{1,3}|iv|v|vi)(?=\s{2,}))?(?=\s|$)")
MSR = re.compile(r"^\s{0,14}\(?(i{1,3}|iv|v|vi)\)?(?=\s{2,})")

def ms_pages(path, nq):
    """first MS page for each question and part, reading the Question column in order"""
    pages = open(path).read().split("\f"); seen = {}; q = 0; a = None
    for pi, pg in enumerate(pages, 1):
        if not re.search(r"Question\s+(?:\S+\s+){0,2}Answer|Question\s+Working\s+Answer", pg): continue   # only the mark-scheme tables
        for line in pg.split("\n"):
            m = MSQ.match(line)
            if m:
                n, la, ro = int(m.group(1)), m.group(2) or m.group(3), m.group(4) or m.group(5)
                if (n == q + 1 or (n == q and la)) and n <= nq:
                    q = n; a = la; seen.setdefault(pid(q), pi)
                    if a: seen.setdefault(pid(q, a), pi)
                    if a and ro: seen.setdefault(pid(q, a, ro), pi)
                    continue
            if not q: continue
            m = MSP.match(line)
            if m:
                la, ro = m.group(1) or m.group(2), m.group(3) or m.group(4)
                if la not in ("i", "v", "x") and (a is None and la == "a" or a and ord(la) == ord(a) + 1):
                    a = la; seen.setdefault(pid(q, a), pi)
                    if ro: seen.setdefault(pid(q, a, ro), pi)
                    continue
            m = MSR.match(line)
            if m and a: seen.setdefault(pid(q, a, m.group(1)), pi)
    return seen, pages

cat = json.load(open(os.path.join(A.work, "catalogue.json")))
out_parts, failed, report = [], [], []
for p in cat:
    parts, totals, ptotal = split_qp(f"{A.work}/txt/{p['id']}_QPL.txt")
    probs = []
    nq = max(totals) if totals else 0
    if sorted(totals) != list(range(1, nq + 1)): probs.append(f"question totals not 1..{nq}: {sorted(totals)}")
    if sorted({x['q'] for x in parts}) != list(range(1, nq + 1)): probs.append("questions in split not 1..N")
    if ptotal is None or sum(totals.values()) != ptotal: probs.append(f"question totals add to {sum(totals.values())}, paper says {ptotal}")
    for qq, tot in totals.items():
        s = sum(x["marks"] or 0 for x in parts if x["q"] == qq)
        if s != tot or any(x["marks"] is None for x in parts if x["q"] == qq): probs.append(f"Q{qq} parts add to {s}, printed total {tot}")
    seen, mpages = ms_pages(f"{A.work}/txt/{p['id']}_MS.txt", nq)
    for x in parts:
        x["ms_page"] = seen.get(x["id"])
        if not x["ms_page"]:
            # the mark scheme lists the part under its parent row: (a)(i) under (a); the first part under the question row
            mm = re.match(r"(\d\d)(?:\(([a-z])\))?(?:\(([ivx]+)\))?", x["id"]); qn, la, ro = mm.groups()
            if ro and seen.get(f"{qn}({la})"): x["ms_page"], x["ms_how"] = seen[f"{qn}({la})"], "parent row"
            elif (la in (None, "a")) and (ro in (None, "i")) and seen.get(qn): x["ms_page"], x["ms_how"] = seen[qn], "question row"
        if not x["ms_page"]: probs.append(f"{x['id']} has no MS page")
        elif not re.search(r"(?m)^\s{0,4}" + str(x["q"]) + r"(\s|$)", "\n".join(mpages[x["ms_page"] - 1 - k] for k in range(0, min(4, x["ms_page"])))):
            probs.append(f"{x['id']} question number not on MS p{x['ms_page']} or the 3 pages before")
    if probs:
        failed.append((p["id"], probs[:6])); continue
    for x in parts:
        out_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=x["ms_page"], spec=[]))
    report.append((p["id"], len(parts), ptotal))
json.dump(dict(papers=cat, parts=out_parts), open(A.out, "w"), indent=0)
print(f"{len(out_parts)} parts from {len(report)} of {len(cat)} papers")
for f in failed: print("LEFT OUT:", f)
