#!/usr/bin/env python3
"""geoa_edexcel.py — Pearson Edexcel A-level Geography (9GE0), copy of geo_edexcel.py (built 22 Dec 2026). Changes:
  - options are printed "Answer ONE question in this section – either Question 2 OR Question 3";
  - a part that prints two marks (Nov 2021 Paper 3 Q2(a): two calculations, "(2)" and "(2)") takes their sum when that, and
    only that, makes the question's printed total;
  - ms_align rewritten: a mark-scheme row counts only within 14 non-blank lines of a "Question" table header, or when only "AO…" or nothing follows the label, labels compared with brackets
    and spaces removed ("3(a(i)", "5(aii)", "1 (a)" + "(i)"); the mark printed on or just under the row is compared with the paper's.

geo_edexcel.py — Pearson Edexcel GCSE Geography B (1GB0), adapted from edexcel_pipeline.py (question splitter reused unchanged).

edexcel_pipeline.py — Pearson Edexcel GCSE papers (Mathematics 1MA1, Sciences 1BI0/1CH0/1PH0/1SC0): split every question paper into
question parts, find each part's mark-scheme page, and check the split.

Pearson's file list is built in the browser, so the catalogue (one entry per paper: id, series, paper, tier,
label, QP, MS, WRE) is collected from the past-papers page and saved as catalogue.json in the work folder.

  python3 edexcel_pipeline.py --work /tmp/ed-1MA1 --out out-maths-gcse-edexcel.json
  python3 edexcel_pipeline.py --work /tmp/ed-sci --catalogue catalogue-bi0.json --prefix bi0_ --out out-biology-gcse-edexcel.json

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
ap.add_argument("--full-ms", action="store_true", help="mark-scheme rows carry the full question number (sciences)")
ap.add_argument("--maths-al", action="store_true", help="A level maths mark schemes: \"Question  Scheme\" or \"Qu 3  Scheme\" tables, rows indented")
ap.add_argument("--catalogue", default="catalogue.json"); ap.add_argument("--prefix", default="")   # txt/<prefix><id>_QP.txt
A = ap.parse_args()

TOTQ = re.compile(r"\(?Total for [Qq]uestion (\d+)\s*(?:is|=)\s*(\d+) marks?\)?")   # maths "is", sciences "="
TOTP = re.compile(r"TOTAL FOR (?:PAPER|STATISTICS|MECHANICS) (?:IS|=) (\d+) MARKS", re.I)
QH = re.compile(r"^\s*(\d{1,2})(?:\s+\(([a-z])\))?(?:\s*\((i{1,3}|iv|v|vi)\))?(?:\s|$)")
PT = re.compile(r"^\s*\*?\s*\(([a-z])\)(?:\s*\((i{1,3}|iv|v|vi)\))?(?:\s|$)")   # "*(c)": levels-marked extended response
RM = re.compile(r"^\s*\*?\s*\((i{1,3}|iv|v|vi)\)(?:\s|$)")
MK = re.compile(r"(?:^|\s{3,}|\.)\((\d{1,2})\)\s*$")
BAR = re.compile(r"^\s*\*P\d")

def pid(q, a=None, r=None): return f"{q:02d}" + (f"({a})" if a else "") + (f"({r})" if r else "")

SKIP = re.compile(r"^\s*(\*P\d.*\*|Turn over|DO NOT WRITE.*|BLANK PAGE|[.\s]+|\d{1,2})\s*$")

def split_qp(path):
    """Questions are the blocks between "(Total for Question N …)" lines. Inside a block, parts start at "(a)",
    "(b)" … or "(i)", "(ii)" … at the start of a line (in order), and part marks are "(n)" lines."""
    pages = open(path).read().split("\f")
    parts, totals, ptotal, last_at = [], {}, None, None
    q, a, cur, qpage, numseen, item2 = 1, None, None, None, False, False
    def is_pageno(pg, line):          # a lone number followed by the page's "*P…*" barcode is the page number
        ls = [x for x in pg.split("\n") if x.strip()]; i = ls.index(line)
        return any(BAR.match(x) for x in ls[i + 1:i + 3]) or any(BAR.match(x) for x in ls[max(0, i - 2):i])
    # Pearson's reference pages before Section A ("FORMULAE AND STATISTICAL TABLES" and the critical-value tables that
    # follow, e.g. 9PS0) hold no questions: skip them, so a question's stem is never placed on them
    ref = set(); r0 = next((i for i, pg in enumerate(pages, 1) if "FORMULAE AND STATISTICAL TABLES" in pg), None)
    if r0:
        r1 = next((i for i, pg in enumerate(pages, 1) if i > r0 and re.search(r"SECTION A|Answer ALL questions", pg)), None)
        if r1: ref = set(range(r0, r1))
    for pi, pg in enumerate(pages, 1):
        if pi == 1 or pi in ref: continue
        for li, line in enumerate(pg.split("\n")):
            for p_ in parts[-1:]: p_.setdefault("at", last_at)
            last_at = (pi, li)
            line = re.sub(r"^(\s*)`", r"\1 ", line)     # stray backtick before a part label (1BI0 June 2022 1F Q7)
            line = re.sub(r"^(\s*\*?\s*)\(([a-z]) \)", r"\1(\2)", line)   # "(f )": the italic f is kerned apart in the text layer
            line = re.sub(r"\s{3,}DO NOT WRITE IN THIS AREA.*$", "", line)    # margin text run into a mark line
            t = TOTQ.search(line)
            if t:
                n = int(t.group(1)); totals[n] = int(t.group(2))
                if not any(p["q"] == n for p in parts): parts.append(dict(id=pid(n), q=n, page=qpage or pi, marks=None))
                q, a, cur, qpage, numseen = n + 1, None, None, None, False; continue
            t = TOTP.search(line)
            if t: ptotal = int(t.group(1)); continue
            if not line.strip(): continue
            m = re.match(r"^\s*\*?\s?" + str(q) + r"(?:\s+\(([a-z])\))?(?:\s+\((i{1,3}|iv|v|vi)\))?(?:\s|$)", line)
            if m and not numseen and not (not m.group(1) and line.strip() == str(q) and is_pageno(pg, line)):
                qpage = pi; numseen = True
                if m.group(1) == "a":
                    a = "a"; cur = dict(id=pid(q, "a", m.group(2)), q=q, page=pi, marks=None); parts.append(cur)
                continue
            if qpage is None and not numseen and not SKIP.match(line) and not BAR.match(line) and not re.search(r"\*P\d{5}[A-Z]\d+\*", line) and not re.match(r"^\s*(Answer ALL|Write your answers|You must write down|You must show)", line):
                qpage = pi      # the question's stem starts before its number is printed in this text order
            m = PT.match(line)
            if m and (a is None and m.group(1) == "a" or a and len(a) == 1 and ord(m.group(1)) == ord(a) + 1):
                a = m.group(1); cur = dict(id=pid(q, a, m.group(2)), q=q, page=pi, marks=None); parts.append(cur); continue
            m = RM.match(line)
            # "(i)" straight after the stem with no letter: Pearson printed no "(a)" on the question paper
            # (1BI0 November 2021 2H Q1) but the mark scheme numbers it "1(a)(i)"; the course data shows it as 1(i)
            if m and a is None and numseen and m.group(1) == "i" and not any(p["q"] == q for p in parts):
                a = "a"; cur = dict(id=pid(q, "a", "i"), q=q, page=pi, marks=None, label_how="(a) inferred"); parts.append(cur); continue
            # "(a) … (2)" then "(i) …", "(ii) …": the mark came first, so these are gaps inside one fill-in part
            if m and a and parts and parts[-1]["id"] == pid(q, a) and parts[-1]["marks"] is not None: continue
            if m and a and not any(p["id"] == pid(q, a, m.group(1)) for p in parts):
                if parts and parts[-1]["id"] == pid(q, a) and parts[-1]["marks"] is None: parts.pop()
                cur = dict(id=pid(q, a, m.group(1)), q=q, page=pi, marks=None); parts.append(cur); continue
            m = MK.search(line)
            if m and cur is not None and cur["q"] == q: cur.setdefault("allm", []).append(int(m.group(1)))
            # a mark printed after an equation or answer line, e.g. "mass × increase in temperature   (2)"
            if m and cur is not None and cur["q"] == q and cur["marks"] is None: cur["marks"] = int(m.group(1))
            # numbered items inside one part, each with its own mark: "1. State why … (1)", "2. State why … (1)"
            elif m and cur is not None and cur["q"] == q and item2: cur["marks"] += int(m.group(1))
            item2 = bool(re.match(r"^\s*[2-9]\.\s+[A-Z]", line)) or (item2 and not m)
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
        if ps and all(p["marks"] for p in ps) and sum(p["marks"] for p in ps) < tot:
            for p in ps:
                more = sum(p.get("allm", [])) - p["marks"]
                if more > 0 and sum(x["marks"] for x in ps) + more == tot:
                    p["marks"] += more; p["marks_how"] = "sum of printed marks"; break
        # one part's mark unreadable (printed split round an equation, e.g. "(" … "3)"): the printed total minus the rest
        none = [p for p in ps if p["marks"] is None]
        if len(ps) > 1 and len(none) == 1 and tot - sum(p["marks"] for p in ps if p["marks"]) > 0:
            none[0]["marks"] = tot - sum(p["marks"] for p in ps if p["marks"]); none[0]["marks_how"] = "by difference"
    parts.sort(key=lambda p: (p["q"], p["id"]))
    return parts, totals, ptotal


SPAG = re.compile(r"\((?:Total for )?spelling, punctuation,? grammar(?: and use of specialist \w+)? = (\d+) marks?\)", re.I)
EITHER = re.compile(r"(?:Answer|Answer ONE question in this section)[\s–-]+EITHER\s+Question\s+(\d+)\s+OR\s+Question\s+(\d+)", re.I)

def spag_and_options(path):
    """SPaG marks per question (printed before that question's total) and the EITHER/OR groups."""
    spag, groups, pend = {}, [], 0
    secgroups, secq, lastq = [], {}, []
    for line in open(path).read().split("\n"):
        s = SPAG.search(line)
        if s: pend = int(s.group(1)); continue
        t = TOTQ.search(line)
        if t and pend: spag[int(t.group(1))] = pend; pend = 0
        e = EITHER.search(line)
        if e:
            g = (int(e.group(1)), int(e.group(2)))
            if g not in groups: groups.append(g)
        e = re.search(r"Answer\s+EITHER\s+Section\s+([A-D]\d?)\s+OR\s+Section\s+([A-D]\d?)", line, re.I)
        if e and (e.group(1), e.group(2)) not in secgroups: secgroups.append((e.group(1), e.group(2)))
        t2 = TOTQ.search(line)
        if t2: lastq.append(int(t2.group(1)))
        s2 = re.search(r"TOTAL FOR SECTION ([A-D]\d?)", line)
        if s2: secq[s2.group(1)] = lastq[:]; lastq.clear()
    for a, b in secgroups:      # whole sections as alternatives: allowed only when each section is one question
        if len(secq.get(a, [])) == 1 and len(secq.get(b, [])) == 1: groups.append((secq[a][0], secq[b][0]))
        else: groups.append(("bad", a, b))
    return spag, groups

HANDFIX = {("June2023_2", "06(a)(iii)"): r"^\s*6\(iii\)"}     # printed "6(iii)"

def ms_align(path, parts):
    """Rows looked for in order; the search only moves forward."""
    pages = open(path).read().split("\f")
    lines = [(pi, l) for pi, pg in enumerate(pages, 1) for l in pg.split("\n")]
    rows, hdr = [], 99      # hdr: non-blank lines since the last "Question" table header
    for i, (pi, l) in enumerate(lines):
        if l.strip(): hdr += 1
        if re.match(r"^\s{0,12}Question\b", l) and not re.search(r"Question [Pp]aper", l): hdr = 0
        t = re.sub(r"^\s*number\s{2,}", "", l)
        m = re.match(r"^\s{0,8}\*?(\d)\s?\(?([a-e])\)?\s?(?:\(?\s?(i{1,3}|iv|v)\s?\)?)?\)?(?=\s|$)", t)
        if m and (hdr <= 14 or re.search(r"\)\s+AO\d", t) or not t[m.end():].strip()): rows.append((i, int(m.group(1)), m.group(2), m.group(3))); continue
        m = re.match(r"^\s{0,8}\*?(\d)(?=\s{3,}AO\d|\s*$)", l)
        if m and 0 < hdr <= 14: rows.append((i, int(m.group(1)), None, None)); continue
        m = re.match(r"^\s{0,8}\(?(i{1,3}|iv|v)\)(?=\s|$)", l)
        if m and rows: rows.append((i, rows[-1][1], rows[-1][2], m.group(1)))
    k = -1
    for p in parts:
        mm = re.match(r"(\d\d)(?:\(([a-z])\))?(?:\(([ivx]+)\))?$", p["id"]); want = (int(mm.group(1)), mm.group(2), mm.group(3))
        j = next((r[0] for r in rows if r[0] > k and r[1:] == want), None)
        if j is None and want[2] is None: j = next((r[0] for r in rows if r[0] > k and r[1:3] == want[:2]), None)
        if j is None and want[2]:      # numeral row not printed: the letter's own row
            j = next((r[0] for r in rows if r[1:3] == want[:2] and r[3] is None), None)
            if j is not None: p["ms_how"] = "letter row"
            if want[2] != "i":     # numeral misprinted (June 2024 Paper 2: 6(a)(iii) is labelled "6(aiv)"): the next row of the letter
                j2 = next((r[0] for r in rows if r[0] > k and r[1:3] == want[:2] and r[3]), None)
                if j2 is not None: j = j2; p["ms_how"] = "next numeral row"
        if j is None and HANDFIX.get((os.path.basename(path)[:-7], p["id"])):
            j = next(i for i, (pi, l) in enumerate(lines) if re.match(HANDFIX[(os.path.basename(path)[:-7], p["id"])], l)); p["ms_how"] = "hand fix"
        if j is None: p["ms_page"] = None; continue
        p["ms_page"] = lines[j][0]; k = max(k, j)
        mk = re.search(r"\((\d{1,2})\)\s*$", lines[j][1])
        if mk: p["ms_mark"] = int(mk.group(1))
    return pages

cat = json.load(open(os.path.join(A.work, A.catalogue)))
if isinstance(cat, dict): cat = cat["papers"]
out_parts, failed, report = [], [], []
for p in cat:
    if "MS" not in p: continue
    qpl = f"{A.work}/txt/{p['id']}_QPL.txt"
    parts, totals, ptotal = split_qp(qpl)
    spag, groups = spag_and_options(qpl)
    probs = []
    nq = max(totals) if totals else 0
    if sorted(totals) != list(range(1, nq + 1)): probs.append(f"question totals not 1..{nq}: {sorted(totals)}")
    if sorted({x['q'] for x in parts}) != list(range(1, nq + 1)): probs.append("questions in split not 1..N")
    if any(g[0] == "bad" for g in groups): probs.append(f"section options not one question each: {groups}")
    groups = [g for g in groups if g[0] != "bad"]
    opt = {q for g in groups for q in g}
    for g in groups:
        if totals.get(g[0]) != totals.get(g[1]): probs.append(f"options {g} have totals {totals.get(g[0])} and {totals.get(g[1])}")
    need = sum(t for q, t in totals.items() if q not in opt) + sum(totals.get(g[0], 0) for g in groups)
    if ptotal is None or need != ptotal: probs.append(f"compulsory + one of each option = {need}, paper says {ptotal}")
    for qq, tot in totals.items():
        one = [x for x in parts if x["q"] == qq]
        if len(one) == 1 and spag.get(qq) and one[0]["marks"] == tot:      # a single essay question: printed total less printed SPaG
            one[0]["marks"] = tot - spag[qq]; one[0]["marks_how"] = "total less SPaG"
        s = sum(x["marks"] or 0 for x in parts if x["q"] == qq)
        if s != tot - spag.get(qq, 0) or any(x["marks"] is None for x in parts if x["q"] == qq):
            probs.append(f"Q{qq} parts add to {s}, printed total {tot} (SPaG {spag.get(qq, 0)})")
    fatal = [m for m in probs if not m.startswith("Q")]
    if fatal: failed.append((p["id"], probs[:5])); continue
    badq = {int(m[1:].split()[0]) for m in probs}
    ms_align(f"{A.work}/txt/{p['id']}_MS.txt", parts)
    for x in parts:
        if not x.get("ms_page"): badq.add(x["q"]); probs.append(f"{x['id']} no MS row")
        elif x.get("ms_mark") and x["ms_mark"] != x["marks"]: probs.append(f"{x['id']} paper {x['marks']} / MS prints {x['ms_mark']}")
        if x.get("ms_how"): probs.append(f"{x['id']} via {x['ms_how']}")
    keep = [x for x in parts if x["q"] not in badq]
    if len(keep) < len(parts): p["partial"] = [x["id"] for x in parts if x["q"] in badq]
    if not keep: p["left_out"] = True
    for x in keep:
        out_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=x["ms_page"], spec=[], _new=True,
                              section="", topic="", at=x.get("at"), **({"marks_how": x["marks_how"]} if x.get("marks_how") else {})))
    report.append((p["id"], len(parts), len(keep), probs[:4]))
json.dump(dict(papers=cat, parts=out_parts), open(A.out, "w"), indent=0)
print(f"{len(out_parts)} parts")
for r in report: print(r)
for f in failed: print("LEFT OUT:", f)
