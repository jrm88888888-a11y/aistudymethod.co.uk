#!/usr/bin/env python3
"""dt_aqa.py — question parts for AQA GCSE Design and Technology (8552) Paper 1, with QP and MS pages.
Paper: Section A core technical principles (Q01-10 multiple choice, 1 mark each, then short questions), Section B specialist
technical principles, Section C designing and making; all compulsory; cover maximum 100 (20 + 30 + 50).
QP headers: AQA's spaced labels "0 1", "1 5 . 1" (Sample set 1: plain "11", "11.1"), accepted only in sequence; a bare question
heading followed by its own parts is an introduction. Marks: "[n mark(s)]", "[a x b marks]" = a*b (several brackets add up).
MS rows: "01  B  Brass  1 mark", "11  1  Name one alloy.  1 mark" (June 2020 / sample: "1", "11  1"): each part is looked for in
order and its row mark, when printed, must equal the QP marks. Checks: sum = cover (100); section totals 20/30/50 when the
section headings are read. A paper that fails stays By year only.
Usage: dt_aqa.py <catalogue.json> <workdir with txt/<id>_QP.txt, _MS.txt> <out m-json>"""
import json, re, sys, collections
src, work, out = sys.argv[1:4]
d = json.load(open(src))
HS = re.compile(r"^\s{0,8}(\d)\s{1,12}(\d)(?:\s{1,20}\.\s{1,20}(\d)(?:\s{1,4}(\d)(?=\s))?)?(?:\s+(\S.*))?$")
HP = re.compile(r"^\s{0,12}(\d{1,2})(?:\s*\.\s*(\d{1,2})(?:\s+(\S.*))?|(?:\s{2,}(\S.*))?)\s*$")
MK = re.compile(r"[\[(](?:(\d+)\s*x\s*)?(\d+) marks?[\])]")
def heads(path):
    pages = open(path).read().split("\f")
    res, last, sec, secs = [], None, "", {}
    # plain labels ("11", "11.1") only on papers that print no spaced labels at all (Sample set 1): elsewhere a list item "3  ..." is not a question
    spaced = any(re.match(r"^\s{0,8}0\s{1,6}1(\s{1,20}\.\s{1,20}1)?\s{2,}\S", l) for pg in pages[1:] for l in pg.split("\n"))
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        for line in pg.split("\n"):
            ms = re.match(r"^\s{4,}Section ([A-D])\b", line, re.I)
            if ms: sec = ms.group(1).upper(); secs.setdefault(sec, 0)
            m = HS.match(line); q = sub = None
            if m: q = int(m.group(1) + m.group(2)); sub = int(m.group(3) + (m.group(4) or "")) if m.group(3) else None; text = m.group(5) or ""
            elif not spaced:
                m = HP.match(line)
                if m: q = int(m.group(1)); sub = int(m.group(2)) if m.group(2) else None; text = m.group(3) or m.group(4) or ""
            ok = False
            if q is not None:
                if last is None: ok = q == 1 and sub in (None, 1)
                elif q == last["q"] and sub is not None and sub == (last["sub"] or 0) + 1: ok = True
                elif q == last["q"] + 1 and sub in (None, 1): ok = True
                if ok and text.strip() and sub is None and not re.match(r"[A-Z0-9‘'“(£]", text.strip()) and not text.strip().startswith("box"): ok = False
            if ok:
                last = dict(q=q, sub=sub, id=f"{q:02d}" + (f".{sub}" if sub else ""), page=pi, brk=[], sec=sec, text=text.strip()); res.append(last); continue
            if last:
                for mk in MK.finditer(line): last["brk"].append(int(mk.group(1) or 1) * int(mk.group(2)))
                t = re.sub(r"\s{3,}(box|Do not write.*|outside the.*)$", "", line.strip())
                if not last["brk"] and t and len(last["text"]) < 700 and not re.search(r"Turn over|IB/G/|DO NOT WRITE|^\*|^\d+$|^box$|Do not write|outside the", t):
                    last["text"] += " " + re.sub(r"\s{2,}", " ", t)
    res = [h for i, h in enumerate(res) if not (h["sub"] is None and i + 1 < len(res) and res[i + 1]["q"] == h["q"])]
    return res, pages
report, allp = {}, []
for P in d["papers"]:
    pid = P["id"]
    qp, qpages = heads(f"{work}/txt/{pid}_QP.txt")
    probs = []
    mlines = [(pi, l) for pi, pg in enumerate(open(f"{work}/txt/{pid}_MS.txt").read().split("\f"), 1) for l in pg.split("\n")]
    k = 0
    for h in qp:
        h["marks"] = sum(h["brk"]) if h["brk"] else None
        if h["marks"] is None: probs.append(f"{h['id']} no [marks]")
        qn = rf"0?{h['q']}" if h["q"] < 10 else str(h["q"])
        # a combined row "20   1,2,3" (June 2020, Sample set 1) serves every part it lists
        rx = re.compile(r"^\s{0,12}" + qn + (rf"(?:\s{{1,12}}|\.)(?:\d,)*{h['sub']}(?:,\d)*(?=\s)" if h["sub"] else r"(?:\.0)?(?=\s{2,}\S|\s*$)"))   # Psychology Sample set 1 Paper 2 MS labels a whole question "08.0"
        j = next((i for i in range(k, len(mlines)) if rx.match(mlines[i][1]) and i > 20), None)
        if j is None: probs.append(f"{h['id']} not in MS"); continue
        h["ms_page"] = mlines[j][0]
        combined = h["sub"] and re.match(r"^\s{0,8}\d{1,2}\s+\d(?:,\d)+", mlines[j][1])
        k = j if combined else j + 1
        row = " ".join(l for _, l in mlines[j:j + 3])
        mm = re.search(r"\S\s{3,}(\d{1,2})\s*$", mlines[j][1]) if len(mlines[j][1]) > 50 else None   # mark at the row's right edge (Sociology "06  Identify ...   4")
        mm = mm or re.search(r"\b(\d{1,2}) marks?\s+AO", row)
        mm = mm or re.search(r"\s(\d{1,2})\s+AO\d", row)
        aos = sum(int(x) for x in re.findall(r"\s(\d{1,2})\s+AO\d", " ".join(l for _, l in mlines[j:j + 8])))   # marks split by AO (Sample set 1 Q18: 8 AO3 + 2 AO4)
        if mm and not combined and h["marks"] is not None and int(mm.group(1)) != h["marks"] and aos != h["marks"]: probs.append(f"{h['id']} QP {h['marks']} vs MS {mm.group(1)}")
    cover = re.search(r"(?:maximum mark|total number of marks available) for this paper is (\d+)", qpages[0])
    tot = sum(h["marks"] or 0 for h in qp)
    if not cover or tot != int(cover.group(1)): probs.append(f"total {tot} vs cover {cover.group(1) if cover else None}")
    st = collections.Counter()
    for h in qp: st[h["sec"]] += h["marks"] or 0
    if set(st) == {"A", "B", "C"} and (st["A"], st["B"], st["C"]) != (20, 30, 50): probs.append(f"sections {dict(st)}")   # D&T 8552 section totals
    report[pid] = (len(qp), dict(st), probs)
    if probs: P["left_out"] = True; continue
    for h in qp:
        allp.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True, section=h["sec"], topic="", text=h["text"]))
d["parts"] = allp
json.dump(d, open(out, "w"), ensure_ascii=False, indent=1)
for k_, v in report.items(): print(k_, v[0], "parts", v[1], "; ".join(v[2][:6]))
print("total parts", len(allp))
