#!/usr/bin/env python3
"""lit_edexcel.py — Pearson Edexcel GCSE English Literature 1ET0: rows per question part, filed under the set text.
Set text from the Questions and Extracts Booklet's own contents table ("7 OR 8 – An Inspector Calls: J B Priestley  16").
Marks from "(Total for Question N = M marks)"; Section A parts (a)/(b) from the "(20)" marks beside each part.
PDF page of a question: contents page + offset, where offset is fixed per paper from the Total lines (checked for every question).
MS page: the indicative-content row "N(a)" / "N (b)" / "N".
Checks: every question in a section has the same total; one question per section (Section B Part 1 + Part 2 on Paper 2) = cover total.
Usage: lit_edexcel.py <workdir with full.txt, pdf/, txt/>"""
import json, re, sys, os, datetime
sys.path.insert(0, os.path.dirname(__file__)); from lit_texts import key_for
w = sys.argv[1]
urls = {os.path.basename(u.strip()): u.strip() for u in open(f"{w}/full.txt") if u.strip()}
def ok_pdf(f): return open(f"{w}/pdf/{f}", "rb").read(5) == b"%PDF-"
files = []
for f in urls:
    m = re.match(r"1et0[-_](0?1|0?2|2n|2p)[-_]+(que|rms|msc)[-_](\d{8})\.pdf$", f, re.I)
    if m and ok_pdf(f): files.append((m.group(1).lower().lstrip("0") if m.group(1).lower() in ("01", "02") else m.group(1).lower(), m.group(2).lower(), m.group(3), f))
papers = {}
for comp, kind, date, f in sorted(files, key=lambda x: x[2]):
    if kind != "que": continue
    y, mo = int(date[:4]), int(date[4:6])
    series = ("June " if mo in (5, 6) else "November ") + str(y)
    key = (series, comp)
    if key in papers: continue   # a second copy of the same paper (the first working copy is kept)
    ms = [x for x in files if x[0] == comp and x[1] != "que" and x[2] > date]
    ms = min(ms, key=lambda x: x[2]) if ms else None
    papers[key] = dict(QP=f, MS=ms[3] if ms else None)
def pages(f): return open(f"{w}/txt/{f[:-4]}.txt").read().split("\f")
SEC = {"shakespeare": "A", "modern": "B", "novel": "A", "poetry": "B1", "unseen": "B2"}
from lit_texts import UNITS
UNIT_OF = {k: u[0] for u in UNITS["edexcel"] for k, _ in u[2]}; UNIT_OF["unseen"] = "unseen"
# MS rows whose question number is missing from Pearson's text layer (checked by reading the page):
HANDFIX = {("November2020_2", "4(a)"): 20}   # page 20 is headed "A Christmas Carol" and its row reads "(a)" (the 4 is not in the text layer); 3(b) is p.17, 4(b) p.22
out, fails = dict(papers=[], parts=[]), []
for (series, comp), v in sorted(papers.items()):
    pid = f"{series.replace(' ', '')}_{comp.upper()}"
    qp = pages(v["QP"])
    T = [(i + 1, int(m.group(1)), int(m.group(2))) for i, p in enumerate(qp) for m in re.finditer(r"\(Total for Question (\d+) = (\d+) marks?\)", p)]
    cov = [int(x) for p in qp for x in re.findall(r"TOTAL FOR PAPER = (\d+) MARKS", p)]
    cover = cov[0] if cov else None
    # contents page: the page holding the most contents rows
    RX = re.compile(r"^\s*(\d{1,2})(?:\s*\(a\)\s*and\s*\d{1,2}\s*\(b\))?(?:\s+OR\s+(\d{1,2}))?\s*(?:[–-]\s*)?([A-Z][^\n]*?)\s*?(\d{1,2})?\s*$")
    best = None
    for i, p in enumerate(qp):
        rows = []
        for ln in p.splitlines():
            m = RX.match(ln)
            if not m: continue
            title = re.sub(r"\s{2,}.*$", "", m.group(3)).split(":")[0].strip()
            title = re.sub(r"\d+$", "", title).strip()
            k = key_for(title)
            if k: rows.append((int(m.group(1)), int(m.group(2)) if m.group(2) else None, k, int(m.group(4)) if m.group(4) else (int(re.search(r"(\d+)\s*$", m.group(3)).group(1)) if re.search(r"[A-Za-z](\d+)\s*$", m.group(3)) else None)))
        if len(rows) >= 2 and (best is None or len(rows) > len(best[1])): best = (i + 1, rows)
    if not best: fails.append(f"{pid}: no contents table"); continue
    qs = {}
    for a, b, k, pg in best[1]:
        for q in ([a, b] if b else [a]): qs[q] = dict(key=k, cpage=pg)
    totals = {}
    for pg, q, mk in T:
        if pg > best[0] and q not in totals: totals[q] = (pg, mk)
    # offset: PDF page - printed page number (the number printed beside the paper reference "P48674A" in the booklet)
    from collections import Counter
    cand = Counter()
    for i, p in enumerate(qp):
        if i + 1 <= best[0] - 1: continue
        L = p.splitlines()
        for j, ln in enumerate(L):
            m = re.match(r"^\s*(\d{1,2})\s{2,}P\d{4,5}[A-Z]{1,2}\s*$", ln) or re.match(r"^\s*P\d{4,5}[A-Z]{1,2}\s{2,}(\d{1,2})\s*$", ln)
            if not m and re.match(r"^\s*(\d{1,2})\s*$", ln) and any(re.match(r"^\s*P\d{4,5}[A-Z]{1,2}\s*$", x) for x in L[max(0, j - 2): j + 3]): m = re.match(r"^\s*(\d{1,2})\s*$", ln)
            if m: cand[i + 1 - int(m.group(1))] += 1; break
    off, n = cand.most_common(1)[0] if cand else (None, 0)
    if n < 3: fails.append(f"{pid}: printed page numbers not found ({dict(cand)})"); continue
    diffs = [totals[q][0] - (qs[q]["cpage"] + off) for q in qs if q in totals and qs[q]["cpage"]]
    if any(dd not in (0, 1, 2) for dd in diffs): fails.append(f"{pid}: a Total line is {sorted(set(diffs))} pages after its contents page"); continue
    ms = pages(v["MS"]) if v["MS"] else None
    bysec = {}
    good = True
    for q in sorted(qs):
        r = qs[q]
        if q not in totals: fails.append(f"{pid}: Q{q} has no Total line"); good = False; continue
        tpg, tot = totals[q]
        start = r["cpage"] + off if r["cpage"] else (totals[q - 1][0] + (0 if UNIT_OF[r["key"]] == "modern" else 1) if q - 1 in totals else tpg)
        if not r["cpage"] and UNIT_OF[r["key"]] == "modern": start = tpg   # contents row lost its page number: Section B questions sit on one page
        u = UNIT_OF[r["key"]]
        parts = []
        if u in ("shakespeare", "novel"):
            seg = "\n".join(qp[start - 1: tpg])
            mk = [int(x) for x in re.findall(r"^\s*\((\d+)\)\s*$", seg, re.M)]
            bline = next((i for i in range(start, tpg + 1) if re.search(r"^\s*\(b\)\s", qp[i - 1], re.M)), tpg)
            if len(mk) == 2 and sum(mk) == tot: parts = [(f"{q}(a)", mk[0], start), (f"{q}(b)", mk[1], bline)]
            else: fails.append(f"{pid}: Q{q} part marks {mk} vs total {tot}"); good = False; continue
        else: parts = [(str(q), tot, start)]
        bysec.setdefault(SEC[u], []).append(tot)
        for pidn, mk, pg in parts:
            msp = None
            if ms:
                lab = re.escape(pidn).replace(r"\(", r"\s?\(")
                pat = re.compile(r"^\s{0,6}" + lab + r"(?:\.|\s{2,}|\s*$|\s+The |\s+[A-Z])", re.M)
                hit = [i + 1 for i, p in enumerate(ms) if i > 2 and pat.search(p)]
                if not hit and (pid, pidn) in HANDFIX: hit = [HANDFIX[(pid, pidn)]]
                if hit: msp = hit[0]
                else: fails.append(f"{pid}: {pidn} MS row not found"); good = False
            out["parts"].append(dict(paper=pid, id=pidn, marks=mk, page=pg, ms_page=msp, spec=[r["key"]], sec=SEC[u]))
    tsum = 0
    for s, mm in bysec.items():
        if len(set(mm)) != 1: fails.append(f"{pid}: section {s} totals differ {mm}"); good = False
        tsum += max(mm)
    if tsum != cover: fails.append(f"{pid}: one per section = {tsum}, cover {cover}"); good = False
    out["papers"].append(dict(id=pid, series=series, paper=comp.upper(), comp="", label=comp.upper(), tier="", QP=urls[v["QP"]], **({"MS": urls[v["MS"]]} if v["MS"] else {}), ok=good, cover=cover, nq=len(qs), offset=off))
json.dump(out, open(f"{w}/out.json", "w"), indent=1)
open(f"{w}/fails.txt", "w").write("\n".join(fails) + "\n")
for p in out["papers"]: print(p["id"], "OK" if p["ok"] else "FAIL", p["cover"], p["nq"], "off", p["offset"])
print("\n".join(fails))
