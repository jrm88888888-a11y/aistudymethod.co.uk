#!/usr/bin/env python3
"""fm_edexcel.py — Pearson Edexcel A level Further Mathematics (9FM0), a copy of edexcel_pipeline.py --maths-al with the changes listed under FM CHANGES.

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

TOTQ = re.compile(r"\(?Total for [Qq]uestion (\d+)\s*(?:is|=)\s*(\d+) marks?\)")   # maths "is", sciences "="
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
            m = re.match(r"^\s*\*?\s?" + str(q) + r"\.?(?:\s+\(([a-z])\))?(?:\s+\((i{1,3}|iv|v|vi)\))?(?:\s|$)", line)   # FM CHANGE: "3. (a)"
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
    # FM CHANGE: Decision papers repeat part labels on spare copies of diagrams ("Copy of …") after the question;
    # a repeated label with no mark of its own is a copy, not a part
    _seen = {}
    for p in list(parts):
        if p["id"] in _seen and p["marks"] is None: parts.remove(p)
        else: _seen.setdefault(p["id"], p)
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
    # FM CHANGE: questions numbered "(i)", "(ii)" first with letters inside them ("9. (i) (a) … (b) … (ii) …"):
    # when the usual split does not add up to the printed total, re-read the question's block that way.
    blocks = {}; qn = 1; pi_ = 0
    for pi, pg in enumerate(pages, 1):
        for line in pg.split("\n"):
            t = TOTQ.search(line)
            if t: qn = int(t.group(1)) + 1; continue
            blocks.setdefault(qn, []).append((pi, re.sub(r"\s{3,}DO NOT WRITE IN THIS AREA.*$", "", line)))
    for qq, tot in totals.items():
        ps = [p for p in parts if p["q"] == qq]
        first = next((m_.group(1) for _, ln in blocks.get(qq, []) for m_ in [re.match(r"^\s*(?:\*?" + str(qq) + r"\.?\s+)?\((i|a)\)(?=\s|$)", ln)] if m_), None)
        if first != "i" and sum(p["marks"] or 0 for p in ps) == tot and all(p["marks"] is not None for p in ps): continue
        rf, r, cur = [], None, None
        for pi, line in blocks.get(qq, []):
            m = re.match(r"^\s*(?:\*?" + str(qq) + r"\.?\s+)?\((i{1,3}|iv|v|vi)\)(?:\s+\(([a-h])\))?(?=\s|$)", line)
            if m and (r is None and m.group(1) == "i" or r and ROMAN.index(m.group(1)) == ROMAN.index(r) + 1):
                r = m.group(1); cur = dict(id=pid(qq) + f"({r})" + (f"({m.group(2)})" if m.group(2) else ""), q=qq, page=pi, marks=None, rf=True); rf.append(cur); continue
            m = re.match(r"^\s*\(([a-h])\)(?=\s|$)", line)
            if m and r:
                if rf and rf[-1]["id"] == pid(qq) + f"({r})" and rf[-1]["marks"] is None: rf.pop()
                cur = dict(id=pid(qq) + f"({r})({m.group(1)})", q=qq, page=pi, marks=None, rf=True); rf.append(cur); continue
            m = MK.search(line)
            if m and cur is not None and cur["marks"] is None: cur["marks"] = int(m.group(1))
        # letters inside one roman part that share a single printed mark ("(i) (a) … (b) … (4)") become one row for the roman part
        for rr in dict.fromkeys(re.match(r"\d\d\(([ivx]+)\)", p["id"]).group(1) for p in rf):
            kids = [p for p in rf if re.match(r"\d\d\(" + rr + r"\)\(", p["id"])]
            if kids and any(p["marks"] is None for p in kids) and any(p["marks"] is not None for p in kids):
                i = rf.index(kids[0]); rf[:] = [p for p in rf if p not in kids]
                rf.insert(i, dict(id=pid(qq) + f"({rr})", q=qq, page=kids[0]["page"], marks=sum(p["marks"] or 0 for p in kids), rf=True))
        if rf and r and sum(p["marks"] or 0 for p in rf) == tot and all(p["marks"] is not None for p in rf):
            i = parts.index(ps[0]) if ps else len(parts)
            parts[:] = [p for p in parts if p["q"] != qq]; parts[i:i] = rf
    parts.sort(key=lambda p: (p["q"], p["id"]))
    return parts, totals, ptotal
ROMAN = ["i", "ii", "iii", "iv", "v", "vi"]

MSQ = re.compile(r"^\s{0,8}(\d{1,2})(?:\s*\(([a-z])\)|\s+([a-z])(?=\s))?(?:\s*\((i{1,3}|iv|v|vi)\)|\s+(i{1,3}|iv|v|vi)(?=\s))?(?=\s|$)")
MSP = re.compile(r"^\s{0,10}(?:\(([a-z])\)|([a-z])(?=\s{2,}))(?:\s*\((i{1,3}|iv|v|vi)\)|\s+(i{1,3}|iv|v|vi)(?=\s{2,}))?(?=\s|$)")
MSR = re.compile(r"^\s{0,14}\(?(i{1,3}|iv|v|vi)\)?(?=\s{2,})")

# "1(a)(i)", "1 (a)(ii)", "*7(c)", "7(c)*", "3(C)(H)", "2(ai)(H)", and "(b)(i)" continuing the current question
MSF = re.compile(r"^\s{0,4}\*?\s?(\d{1,2})?\s?\(([a-zA-Z])\s?(i{1,3}|iv|v|vi)?\)\s?(?:\((i{1,3}|iv|v|vi)\))?\*?(?:\s?\(H\))?(?=\s|$)")

# looser labels in some 2020-21 science mark schemes: "1 ai", "3bii", "2a (ii)", "10 bi (F)", "2(aiii) (H)", "5b"
MSX = re.compile(r"^\s{0,4}\*?\s?(\d{1,2})\s?\(?\s?([a-h])\s?\)?\s?\(?\s?(i{1,3}|iv|v|vi)?\s?\)?\s?(?:\((F|H)\))?(?=\s|$)")

def ms_pages_full(path, nq):
    """Sciences: every row of the mark scheme's Question column carries the full number, e.g. "1(a)(i)",
    "1 (a)(ii)", "*7(c)"; a part-less question is a bare number. Rows are read in order; a row is accepted
    when its question number is the current one or the next."""
    pages = open(path).read().split("\f"); seen = {}; q = 0; started = False
    t = re.search(r"_\d[BCP]?([FH])_MS", path); tier = t.group(1) if t else None   # Foundation or Higher paper
    for pi, pg in enumerate(pages, 1):
        if not started:     # skip the general guidance; the tables start at the first "Question … Answer" header
            if not re.search(r"(?m)Question\s+(?:number\s+)?Answer|Question\s*\n\s*number|^\s*Answer\s.*\bMark\b|^\s*Acceptable [Aa]nswers?\b|Question\s+Acceptable|Question\s*\n(?:[^\n]*\n)?\s*Number|Question\s+Indicative\s+[Cc]ontent", pg): continue
            started = True
        for line in pg.split("\n"):
            m = MSF.match(line)
            if m and re.search(r"\(F\)", line[:20]) and tier == "H" or m and re.search(r"\(H\)", line[:20]) and tier == "F": continue
            if not m:
                x = MSX.match(line)
                if x and not (x.group(4) and tier and x.group(4) != tier):
                    n = int(x.group(1)); la, ro = x.group(2), x.group(3)
                    if n in (q, q + 1) and n <= nq:
                        q = n; seen.setdefault(pid(q), pi); seen.setdefault(pid(q, la), pi)
                        if ro: seen.setdefault(pid(q, la, ro), pi)
                    continue
            if m:
                n = int(m.group(1)) if m.group(1) else q
                la, ro = m.group(2).lower(), m.group(3) or m.group(4)
                if not ro:      # "4 (c) iv", "4 (b) i": the roman numeral printed without brackets
                    r2 = re.match(r"\s?(i{1,3}|iv|v|vi)(?=\s|$)", line[m.end():]); ro = r2.group(1) if r2 else None
                if n and n in (q, q + 1) and n <= nq and not (not m.group(1) and la in "iv" and not ro and len(la) == 1 and la != "i" and False):
                    q = n; seen.setdefault(pid(q), pi); seen.setdefault(pid(q, la), pi)
                    if ro: seen.setdefault(pid(q, la, ro), pi)
                    continue
            m = re.match(r"^\s{0,8}\*?(\d{1,2})\*?(?=\s{2,}|\s*$)", line)
            if m and int(m.group(1)) == q + 1 and q + 1 <= nq: q += 1; seen.setdefault(pid(q), pi)
    return seen, pages

def ms_pages(path, nq):
    """first MS page for each question and part, reading the Question column in order"""
    pages = open(path).read().split("\f"); seen = {}; q = 0; a = None
    for pi, pg in enumerate(pages, 1):
        if not re.search(r"Question\s+(?:\S+\s+){0,2}Answer|Question\s+Working\s+Answer|Question\s+Scheme\s", pg): continue   # only the mark-scheme tables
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

def ms_pages_maths(path, nq, parts=None):
    """A level maths: tables headed "Question  Scheme" (numbers in the rows: "2 (a) (i)", "   (b)") or "Qu 3  Scheme"
    (number in the header). Every label-like line is collected in order, then the question paper's own labels are
    matched against them in order: question q from the next line carrying q, each part from the next line carrying
    its letter (and numeral) before question q+1 starts. Stray numbers in formulae are never asked for, so they
    cannot move the reading on."""
    pages = open(path).read().split("\f"); cand = []; started = False
    for pi, pg in enumerate(pages, 1):
        if not started and not re.search(r"(?m)^\s*(?:Question|Qu|Qn)(?:\s+\d{1,2})?\s+(?:\S+\s+){0,1}Scheme\b|^\s+Scheme\s+Marks?\b", pg): continue   # FM CHANGE: bare "Qu  Scheme" header
        started = True
        for line in pg.split("\n"):
            h = re.match(r"^\s*Qu\s+(\d{1,2})(?:\s*\(([a-z])\))?(?=\s)", line)
            if h: cand.append((pi, int(h.group(1)), h.group(2), None, True)); continue
            m = re.match(r"^\s{0,16}(\d{1,2})?\.?\s*(?:\(([a-z])\)|(?<=\d)\s?([a-z])(?=\s))?\s*(?:\((i{1,3}|iv|vi{0,3}|ix)\))?(?=\s|$)", line)
            if not m or not (m.group(1) or m.group(2) or m.group(3) or m.group(4)): continue
            row = bool(m.group(1)) and (bool(m.group(2) or m.group(3) or m.group(4)) or bool(re.match(r"^\s{0,16}\d{1,2}\.?\s{2,}[^\d\s]", line)))   # FM CHANGE: not "6   4   6" (fraction lines)
            cand.append((pi, int(m.group(1)) if m.group(1) else None, m.group(2) or m.group(3), m.group(4), row))
    seen = {}; k = 0
    byq = collections.OrderedDict()
    for x in parts or []: byq.setdefault(x["q"], []).append(x["id"])
    RF = {x["id"] for x in parts or [] if x.get("rf")}
    for q, ids in byq.items():
        nxt = next((t for t in range(k, len(cand)) if cand[t][1] in (q + 1, q + 2) and cand[t][4]), len(cand))
        st = next((t for t in range(k, nxt) if cand[t][1] == q and cand[t][4]), None)
        if st is None: st = next((t for t in range(k, nxt) if cand[t][1] == q), None)   # a number alone on its line
        if st is None: continue
        seen[pid(q)] = cand[st][0]
        end = next((t for t in range(st + 1, len(cand)) if cand[t][1] == q + 1 and cand[t][4]), len(cand))
        t = st
        for i_ in ids:
            if i_ in RF: continue   # FM CHANGE: roman-first parts are found separately
            mm = re.match(r"\d\d(?:\(([a-z])\))?(?:\(([ivx]+)\))?$", i_); la, ro = mm.group(1), mm.group(2)
            if not la and not ro: continue
            f = next((u for u in range(t, end) if cand[u][1] in (None, q) and cand[u][2] == la and (ro is None or cand[u][3] in (ro, None) and (cand[u][3] == ro or u == t and False) or cand[u][3] == ro)), None)
            if f is None and ro:   # "(ii)" on a line of its own under the letter
                f = next((u for u in range(t, end) if cand[u][1] is None and cand[u][2] is None and cand[u][3] == ro), None)
            if f is not None:
                seen.setdefault(i_, cand[f][0]); t = f
                if la: seen.setdefault(pid(q, la), cand[f][0])
        k = t + 1
    return seen, pages

SECT = re.compile(r"TOTAL FOR SECTION ([A-D]):?(?: OPTION (\d))?\s*(?:IS|=)\s*(\d+) MARKS", re.I)
def option_totals_ok(path, totals, ptotal):
    """Papers with optional sections (e.g. 9PS0 Paper 2: Section A plus one of three options in Section B).
    Each section's (or option's) questions must add to its printed total, and Section A plus any one
    option must equal the paper total. Returns None when the paper has no options."""
    text = open(path).read()
    if not re.search(r"TOTAL FOR SECTION [A-D]:? OPTION \d", text, re.I): return None
    blocks, cur = [], []
    for line in text.split("\n"):
        t = TOTQ.search(line)
        if t: cur.append(int(t.group(1)))
        s2 = SECT.search(line)
        if s2: blocks.append((s2.group(1), s2.group(2), int(s2.group(3)), cur)); cur = []
    if not blocks or cur: return False
    compulsory = sum(b[2] for b in blocks if not b[1])
    opts = [b for b in blocks if b[1]]
    if any(sum(totals.get(q, 0) for q in b[3]) != b[2] for b in blocks): return False
    if len({b[2] for b in opts}) != 1: return False
    return ptotal == compulsory + opts[0][2] and sum(totals.values()) == compulsory + sum(b[2] for b in opts)

cat = json.load(open(os.path.join(A.work, A.catalogue)))
out_parts, failed, report, partial = [], [], [], []
for p in cat:
    parts, totals, ptotal = split_qp(f"{A.work}/txt/{A.prefix}{p['id']}_QPL.txt")
    probs = []
    nq = max(totals) if totals else 0
    if sorted(totals) != list(range(1, nq + 1)): probs.append(f"question totals not 1..{nq}: {sorted(totals)}")
    if sorted({x['q'] for x in parts}) != list(range(1, nq + 1)): probs.append("questions in split not 1..N")
    oo = option_totals_ok(f"{A.work}/txt/{A.prefix}{p['id']}_QPL.txt", totals, ptotal)
    if oo is False: probs.append("section/option totals do not add up")
    elif oo is None and (ptotal is None or sum(totals.values()) != ptotal): probs.append(f"question totals add to {sum(totals.values())}, paper says {ptotal}")
    for qq, tot in totals.items():
        s = sum(x["marks"] or 0 for x in parts if x["q"] == qq)
        if s != tot or any(x["marks"] is None for x in parts if x["q"] == qq): probs.append(f"Q{qq} parts add to {s}, printed total {tot}")
    # FM CHANGE: a question placed on the page before its printed number (stem text read before the number, or the
    # previous question's last lines on that page): move it to the page that prints "N." when only that page does
    qpgs = open(f"{A.work}/txt/{A.prefix}{p['id']}_QPL.txt").read().split("\f")
    for qq in sorted({x["q"] for x in parts}):
        first = min(x["page"] for x in parts if x["q"] == qq)
        pat = re.compile(r"(?m)^\s{0,20}\*?" + str(qq) + r"\.\s")
        if first < len(qpgs) and not pat.search(qpgs[first - 1]) and pat.search(qpgs[first]):
            for x in parts:
                if x["q"] == qq and x["page"] == first: x["page"] = first + 1
    seen, mpages = (ms_pages_maths(f"{A.work}/txt/{A.prefix}{p['id']}_MS.txt", nq, parts) if A.maths_al else (ms_pages_full if A.full_ms else ms_pages)(f"{A.work}/txt/{A.prefix}{p['id']}_MS.txt", nq))
    # FM CHANGE: roman-first parts: the first row "9(i)(a)", "(i)(b)", "(ii)" … after the question's own row, in order
    rfpos = {}
    for x in parts:
        if not x.get("rf"): continue
        mm = re.match(r"\d\d\(([ivx]+)\)(?:\(([a-h])\))?$", x["id"]); r, la = mm.groups()
        pat = re.compile(r"^\s{0,16}(?:" + str(x["q"]) + r"\s*)?\(" + r + r"\)" + (r"\s*\(" + la + r"\)" if la else r"(?!\s*\([a-h]\))") + r"(?=\s|$)")
        start = rfpos.get(x["q"], (seen.get(pid(x["q"])) or max([v for k_, v in seen.items() if int(k_[:2]) < x["q"]] or [1]), -1))
        end = seen.get(pid(x["q"] + 1)) or len(mpages)
        hit = None
        for pg in range(start[0], end + 1):
            for li, line in enumerate(mpages[pg - 1].split("\n")):
                if (pg, li) <= start: continue
                if pat.match(line): hit = (pg, li); break
            if hit: break
        if hit: seen[x["id"]] = hit[0]; rfpos[x["q"]] = hit; x["ms_how"] = "roman-first row"
    for x in parts:
        x["ms_page"] = seen.get(x["id"])
        if not x["ms_page"]:
            # the mark scheme lists the part under its parent row: (a)(i) under (a); the first part under the question row
            mm = re.match(r"(\d\d)(?:\(([a-z])\))?(?:\(([ivx]+)\))?", x["id"]); qn, la, ro = mm.groups()
            if ro and seen.get(f"{qn}({la})"): x["ms_page"], x["ms_how"] = seen[f"{qn}({la})"], "parent row"
            elif (la in (None, "a")) and (ro in (None, "i")) and seen.get(qn): x["ms_page"], x["ms_how"] = seen[qn], "question row"
        if not x["ms_page"] and A.maths_al:
            # FM CHANGE: the part's own row not read: search from the previous part's page up to the next question's row
            # for a line opening with the part's label ("(c)", "b(ii)", "(ii)"); failing that, the previous part's page
            prev = [y.get("ms_page") for y in parts if y["q"] == x["q"] and y["id"] < x["id"] and y.get("ms_page")]
            if prev:
                mm = re.match(r"\d\d(?:\(([a-z]+)\))?(?:\(([ivx]+)\))?(?:\(([a-h])\))?$", x["id"])
                labs = [g for g in mm.groups() if g]
                pat = re.compile(r"^\s{0,16}(?:" + str(x["q"]) + r"\s*)?" + r"\s*".join(r"\(?" + g + r"\)?" for g in labs) + r"(?=\s|$)") if labs else None
                nxt = seen.get(pid(x["q"] + 1)) or len(mpages)
                hit = next((pg for pg in range(max(prev), nxt + 1) if pat and any(pat.match(l) for l in mpages[pg - 1].split("\n"))), None)
                x["ms_page"], x["ms_how"] = (hit, "label search") if hit else (max(prev), "previous-part")
        if not x["ms_page"] and A.full_ms:
            prev = [y.get("ms_page") for y in parts if y["q"] == x["q"] and y["id"] < x["id"] and y.get("ms_page")]
            nxt = seen.get(pid(x["q"] + 1)) or len(mpages)
            lab = re.sub(r"^0", "", x["id"])
            if prev:
                for pg in range(max(prev), nxt + 1):
                    t = mpages[pg - 1]
                    if re.search(r"Indicative content|Level\s+Mark\s+Descriptor", t) or lab.replace("(", r"\s?\(").replace(")", r"\)") and re.search(lab.replace("(", r"\s?\(").replace(")", r"\)"), t):
                        x["ms_page"], x["ms_how"] = pg, "levels page"; break
        if not x["ms_page"]: probs.append(f"{x['id']} has no MS page")
        elif not re.search(r"(?m)^\s{0,%d}\*?(?:Qu\s+)?" % (16 if A.maths_al else 8) + str(x["q"]) + r"\.?(\s|\(|[a-h]|$)", "\n".join(mpages[x["ms_page"] - 1 - k] for k in range(0, min(4, x["ms_page"])))):
            probs.append(f"{x['id']} question number not on MS p{x['ms_page']} or the 3 pages before")
    # marks that don't add up, or questions missing from the split, keep the whole paper out of the topic index;
    # a question whose mark-scheme rows can't be found is dropped on its own (the rest of the paper still counts)
    fatal = [m for m in probs if "MS" not in m]
    if fatal:
        failed.append((p["id"], probs[:6])); continue
    badq = sorted({m[:2] for m in probs})
    if badq:
        dropped = [x["id"] for x in parts if x["id"][:2] in badq]
        parts = [x for x in parts if x["id"][:2] not in badq]; p["partial"] = dropped
        partial.append((p["id"], badq, probs[:3] if os.environ.get("PPDEBUG") else ""))
    for x in parts:
        out_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=x["ms_page"], spec=[],
                              **({"marks_how": x["marks_how"]} if x.get("marks_how") else {}), **({"ms_how": x["ms_how"]} if x.get("ms_how") else {})))
    report.append((p["id"], len(parts), ptotal))
json.dump(dict(papers=cat, parts=out_parts), open(A.out, "w"), indent=0)
print(f"{len(out_parts)} parts from {len(report)} of {len(cat)} papers")
for f in failed: print("LEFT OUT:", f)
for f in partial: print("PARTIAL (questions dropped):", f)
