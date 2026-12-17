#!/usr/bin/env python3
"""eco_edexcel.py — Pearson Edexcel A level Economics A (9EC0), copied from geo_edexcel.py (question splitter and MS search unchanged).
Economics changes: "Answer ONE question from this section" makes the questions of that section alternatives (Papers 1 and 2,
Section C: Q7 or Q8); "EITHER Question 1(d) OR 1(e)" makes two parts of one question alternatives (Paper 3): they must carry
equal marks and the question total counts one of them. Each part records the section it is printed in.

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
ap.add_argument("--ms-labels", action="store_true", help="check part labels against the MS (GCSE Business 1BS0); retry -raw text on a mismatch")
ap.add_argument("--max-part", type=int, default=25, help="a part above this many marks means part labels were lost (GCSE Business 1BS0: 12)")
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
    parts, totals, ptotal = [], {}, None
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
        for line in pg.split("\n"):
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
            m = re.match(r"^\s{0,3}\*?\s?" + str(q) + r"(?:\s+\(([a-z])\))?(?:\s+\((i{1,3}|iv|v|vi)\))?(?:\s|$)", line)
            if m and line.strip() == str(q) and len(line) - len(line.lstrip()) > 3: m = None   # an indented bare number is a chart label (9EC0 June 2024 Paper 2)
            MONTH = r"^\s*\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\b"
            if m and re.match(r"^\s*\d{1,2}\s+\d", line): m = None   # "2 4 15 Year 3 0.751": a table row (9BS0 June 2022 Paper 3)
            if m and re.match(MONTH, line): m = None     # "6 April 2023 …" in an extract is a date, not Question 6 (9EC0 June 2024 Paper 2)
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
            m = MK.search(line)   # a mark printed after an equation or answer line, e.g. "mass × increase in temperature   (2)"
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
        # one part's mark unreadable (printed split round an equation, e.g. "(" … "3)"): the printed total minus the rest
        none = [p for p in ps if p["marks"] is None]
        if len(ps) > 1 and len(none) == 1 and tot - sum(p["marks"] for p in ps if p["marks"]) > 0:
            none[0]["marks"] = tot - sum(p["marks"] for p in ps if p["marks"]); none[0]["marks_how"] = "by difference"
    parts.sort(key=lambda p: (p["q"], p["id"]))
    return parts, totals, ptotal


SPAG = re.compile(r"\((?:Total for )?spelling, punctuation,? grammar(?: and use of specialist \w+)? = (\d+) marks?\)", re.I)
EITHER = re.compile(r"Answer\s+EITHER\s+Question\s+(\d+)\s+OR\s+Question\s+(\d+)", re.I)

def spag_and_options(path):
    """SPaG marks per question (printed before that question's total) and the EITHER/OR groups."""
    spag, groups, pend = {}, [], 0
    secgroups, secq, lastq = [], {}, []
    global PARTOPT, ONESEC
    PARTOPT, ONESEC, cursec = [], set(), None
    for line in open(path).read().split("\n"):
        ms_ = re.match(r"^\s{10,}SECTION ([A-D])\s*$", line)
        if ms_: cursec = ms_.group(1)
        if re.search(r"Answer ONE question from this section", line, re.I) and cursec: ONESEC.add(cursec)
        po = re.search(r"EITHER Questions? (\d+)\s?\(([a-z])\) OR (?:Questions? )?\d*\s?\(([a-z])\)", line, re.I)
        if po: PARTOPT.append((int(po.group(1)), po.group(2), po.group(3)))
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
    global SECQ
    SECQ = secq
    for sec_ in ONESEC:
        qs_ = secq.get(sec_, [])
        if len(qs_) == 2: groups.append(tuple(qs_))
        else: groups.append(("bad", sec_, str(qs_)))
    for a, b in secgroups:      # whole sections as alternatives: allowed only when each section is one question
        if len(secq.get(a, [])) == 1 and len(secq.get(b, [])) == 1: groups.append((secq[a][0], secq[b][0]))
        else: groups.append(("bad", a, b))
    return spag, groups

def ms_align(path, parts):
    """Each question-paper part is looked for in order in the mark scheme; the search only moves forward.
    Labels vary: "1a (i)", "2d(ii)", "3 a", "1(a)(i)", "*8(e)"."""
    pages = open(path).read().split("\f")
    lines = [(pi, l) for pi, pg in enumerate(pages, 1) for l in pg.split("\n")]
    start = next((i for i, (pi, l) in enumerate(lines) if re.match(r"^\s*Question\s+(?:number\s+)?Answer", l) or re.match(r"^\s*Question\s*$", l)), 0)
    k = start
    for p in parts:
        mm = re.match(r"(\d\d)(?:\(([a-z])\))?(?:\(([ivx]+)\))?$", p["id"]); q, la, ro = int(mm.group(1)), mm.group(2), mm.group(3)
        pat = r"^\s{0,12}\*?\s?" + str(q) + r"(?!\d)"
        if la: pat += r"\s?\(?\s?" + la + r"\s?\)?"
        if ro: pat += r"\s?\(?\s?" + ro + r"\s?\)?"
        rx = re.compile(pat + r"\*?(?=[\s(:.]|$)")
        nxt = re.compile(r"^\s{0,6}\*?\s?" + str(q + 1) + r"\s?\(?\s?[a-z]?\s?\)?(?=\s|$)")
        j = None
        for i in range(k, len(lines)):
            if rx.match(lines[i][1]): j = i; break
        if j is None and la:     # label printed without the question number: "a (ii)", "b", "(d)", "(f)(ii)"
            rx3 = re.compile(r"^\s{0,6}\(?" + la + r"\)?" + r"\s?\(?" + ro + r"\)?(?=\s|$)") if ro else re.compile(r"^\s{0,6}(?:\(" + la + r"\)(?=\s|$)|" + la + r"(?=\s{2,}|\s*$|\s?\(|\s(?:Award|Allow|Credit|Answers)\b))")
            for i in range(k, len(lines)):
                if nxt.match(lines[i][1]): break
                if rx3.match(lines[i][1]): j = i; p["ms_how"] = "label without number"; break
        if j is None and ro:     # "(ii)" on a line of its own, under the letter row, before the next question
            for i in range(k, len(lines)):
                if nxt.match(lines[i][1]) or re.match(r"^\s{0,6}\*?\s?(?:\d{1,2}\s?)?\(?(?!" + la + r")[a-h]\)?(?:\s?\([ivx]+\))?(?=\s{2,}|\s*$)", lines[i][1]): break
                if re.match(r"^\s{0,6}\(?" + ro + r"\)?(?=\s|$)", lines[i][1]): j = i; p["ms_how"] = "numeral row"; break
        if j is None and ro:     # "(ii)" not printed: the next row for the same letter
            rx2 = re.compile(r"^\s{0,6}\*?\s?" + str(q) + r"\s?\(?\s?" + la + r"\s?\)?(?=\s|$)")
            j = next((i for i in range(k, len(lines)) if rx2.match(lines[i][1])), None)
            if j is not None: p["ms_how"] = "letter row"
        if j is None and la == "a" and not ro:     # the question row alone ("7   AO3 …") with no letter printed
            rq = re.compile(r"^\s{0,12}\*?\s?" + str(q) + r"(?=\s{2,}|\s*$)")
            j = next((i for i in range(k, len(lines)) if rq.match(lines[i][1])), None)
            if j is not None: p["ms_how"] = "question row"
        if j is None: p["ms_page"] = None; continue
        p["ms_page"] = lines[j][0]; k = j + 1
    return pages

cat = json.load(open(os.path.join(A.work, A.catalogue)))
if isinstance(cat, dict): cat = cat["papers"]
out_parts, failed, report = [], [], []
for p in cat:
    if "MS" not in p: continue
    qpl = f"{A.work}/txt/{p['id']}_QPL.txt"
    parts, totals, ptotal = split_qp(qpl)
    if any((x["marks"] or 0) > A.max_part for x in parts):   # labels lost in the layout text (9BS0 2022+ Q2): use the pdftotext -raw text (txt/<id>_QPR.txt)
        parts2, totals2, ptotal2 = split_qp(f"{A.work}/txt/{p['id']}_QPR.txt")   # pdftotext -raw
        if not any((x["marks"] or 0) > A.max_part for x in parts2) and totals2 == totals:
            parts, totals, ptotal = parts2, totals2, ptotal2 or ptotal; p["qp_text"] = "raw"
    if A.ms_labels:   # GCSE Business: Pearson's MS prints every part label "6(a)"; a question split as one part while the MS has parts means lost labels
        def lab_diff(ps):
            ms = open(f"{A.work}/txt/{p['id']}_MS.txt").read(); msq = collections.defaultdict(set)
            for q_, s_ in re.findall(r"(?m)^\s{0,3}(\d{1,2})\s?\(([a-z]{1,2})\)", ms): msq[int(q_)].add(s_)
            sp = collections.defaultdict(set)
            for x in ps:
                m_ = re.match(r"0?(\d+)(?:\(([a-z]+)\))?", x["id"]); sp[int(m_.group(1))].add(m_.group(2) or "")
            return [q_ for q_ in sorted(sp) if sp[q_] != (msq.get(q_) or {""})]
        if lab_diff(parts):
            parts2, totals2, ptotal2 = split_qp(f"{A.work}/txt/{p['id']}_QPR.txt")
            if not lab_diff(parts2) and totals2 == totals: parts, totals, ptotal = parts2, totals2, ptotal2 or ptotal; p["qp_text"] = "raw"
        p["_labdiff"] = lab_diff(parts)
    spag, groups = spag_and_options(qpl)
    probs = []
    nq = max(totals) if totals else 0
    if p.get("_labdiff"): probs.append(f"part labels differ from the mark scheme for Q{p['_labdiff']}")
    p.pop("_labdiff", None)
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
        for (oq, la, lb) in PARTOPT:
            if oq != qq: continue
            ma = next((x["marks"] for x in parts if x["id"] == pid(qq, la)), None); mb = next((x["marks"] for x in parts if x["id"] == pid(qq, lb)), None)
            if ma is None or ma != mb: probs.append(f"Q{qq} options ({la}) {ma} and ({lb}) {mb} unequal")
            else: s -= mb
        if s != tot - spag.get(qq, 0) or any(x["marks"] is None for x in parts if x["q"] == qq):
            probs.append(f"Q{qq} parts add to {s}, printed total {tot} (SPaG {spag.get(qq, 0)})")
    for x in parts:     # 9EC0 prints no single part worth more than 25: a bigger one means the part labels were missed
        if (x["marks"] or 0) > A.max_part: probs.append(f"Q{x['q']} single part of {x['marks']} marks: part labels missed")
    fatal = [m for m in probs if not m.startswith("Q")]
    if fatal: failed.append((p["id"], probs[:5])); continue
    badq = {int(m[1:].split()[0]) for m in probs}
    ms_align(f"{A.work}/txt/{p['id']}_MS.txt", parts)
    # roman sub-parts the mark scheme marks as one row ("3(b)" only, June 2017 Paper 1): one row for the letter, marks summed
    for (qq, la) in sorted({(x["q"], x["id"][3]) for x in parts if re.match(r"\d\d\([a-z]\)\([ivx]+\)$", x["id"]) and not x.get("ms_page")}):
        ps = [x for x in parts if x["id"].startswith(pid(qq, la) + "(")]
        mp = ms_align(f"{A.work}/txt/{p['id']}_MS.txt", [dict(id=pid(qq, la), q=qq)]) and None
        one = dict(id=pid(qq, la), q=qq); ms_align(f"{A.work}/txt/{p['id']}_MS.txt", [one])
        if one.get("ms_page") and all(x["marks"] for x in ps):
            m = dict(id=pid(qq, la), q=qq, page=ps[0]["page"], marks=sum(x["marks"] for x in ps), ms_page=one["ms_page"], marks_how="roman parts merged (one MS row)")
            i = parts.index(ps[0]); parts[:] = [x for x in parts if x not in ps]; parts.insert(i, m)
    for x in parts:
        if not x.get("ms_page"): badq.add(x["q"]); probs.append(f"{x['id']} no MS row")
    keep = [x for x in parts if x["q"] not in badq]
    if len(keep) < len(parts): p["partial"] = [x["id"] for x in parts if x["q"] in badq]
    if not keep: p["left_out"] = True
    for x in keep:
        out_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=x["ms_page"], spec=[], _new=True,
                              section=next((k for k, v in SECQ.items() if x["q"] in v), ""), topic=("either/or part" if any(x["q"] == oq and x["id"] in (pid(oq, la), pid(oq, lb)) for oq, la, lb in PARTOPT) else ""), **({"marks_how": x["marks_how"]} if x.get("marks_how") else {})))
    report.append((p["id"], len(parts), len(keep), probs[:4]))
json.dump(dict(papers=cat, parts=out_parts), open(A.out, "w"), indent=0)
print(f"{len(out_parts)} parts")
for r in report: print(r)
for f in failed: print("LEFT OUT:", f)
