#!/usr/bin/env python3
"""soc_aqa.py — question parts for AQA A-level Sociology (7192), adapted from psy_aqa.py.

Papers number questions "0 1" … "2 4" (no sub-parts). Paper 1 (Education with Theory and Methods) and Paper 3
(Crime and Deviance with Theory and Methods): six compulsory questions. Paper 2 (Topics in Sociology): Section A four
optional topics (A1-A4), Section B four (B1-B4), three questions each; one topic is answered from each section.
  - headers are accepted only in sequence, so numbers inside items or tables are never taken for questions;
  - each part's marks are the first "[n marks]" after its header;
  - the mark-scheme row is found by searching forward for the question number at the start of a line ("01", "1 2",
    "12"); the mark AQA prints in that row's right margin must equal the question paper's bracket (the 2015 sample
    mark schemes print the question again with its "[n marks]" bracket instead, which must equal it);
  - totals: Papers 1 and 3 must add to the cover's maximum mark; on Paper 2 every optional topic must add to 40 on its
    own, Section A and Section B must each hold 4 topics, and one topic from each section must equal the cover (80).
A paper that fails stays By year only.
Usage: soc_aqa.py <catalogue.json> <workdir with txt/> <out m-json>
"""
import json, re, sys, collections

src, work, out = sys.argv[1:4]
d = json.load(open(src))
H = re.compile(r"^\s{0,8}(\d)\s{1,6}(\d)(?:\s{2,}(\S.*))?\s*$")
MK = re.compile(r"\[(\d+) marks?\]")
TOP = re.compile(r"^\s{4,}Topic\s+([AB])\s?([1-4])\s+(\S.*?)\s*$")


def heads(path):
    pages = open(path).read().split("\f")
    out, sec, topic, last = [], "", "", None
    for pi, pg in enumerate(pages, 1):
        lines = pg.split("\n")
        for li, line in enumerate(lines):
            if pi == 1: continue
            mt = TOP.match(line)
            if mt: sec, topic = mt.group(1), f"{mt.group(1)}{mt.group(2)} {mt.group(3)}"; continue
            m = H.match(line)
            ok = False
            if m:
                q = int(m.group(1) + m.group(2))
                ok = (last is None and q == 1) or (last is not None and q == last["q"] + 1)
            if ok:
                text = (m.group(3) or "").strip() or " ".join(l.strip() for l in lines[li + 1:li + 3])
                last = dict(q=q, id=f"{q:02d}", page=pi, text=text, section=sec, topic=topic, marks=None)
                out.append(last)
            elif last is not None and last["marks"] is None:
                mk = MK.search(line)
                if mk: last["marks"] = int(mk.group(1))
    return out, pages


parts_all, report = [], collections.OrderedDict()
for P in d["papers"]:
    if "MS" not in P: continue
    pid = P["id"]
    qp, qpages = heads(f"{work}/txt/{pid}_QP.txt")
    mlines = [(pi, l) for pi, pg in enumerate(open(f"{work}/txt/{pid}_MS.txt").read().split("\f"), 1) for l in pg.split("\n")]
    probs, bad, k = [], set(), 0
    cover = re.search(r"maximum mark for this paper is (\d+)", " ".join(qpages[:2]))
    target = int(cover.group(1)) if cover else None
    for h in qp:
        if h["marks"] is None: probs.append(f"{h['id']} no marks"); bad.add(h["id"]); continue
        qa, qb = divmod(h["q"], 10)
        rx = re.compile(rf"^\s{{0,10}}{qa}\s{{0,3}}{qb}\s{{2,}}\S.*?\s(\d{{1,2}})\s*$")
        j = next((i for i in range(k, len(mlines)) if rx.match(mlines[i][1]) and len(mlines[i][1]) > 50), None)
        if j is not None: msm = int(rx.match(mlines[j][1]).group(1))
        else:   # 2015 sample mark schemes repeat the question with its "[n marks]" bracket instead of a margin mark
            rh = re.compile(rf"^\s{{0,10}}{qa}\s{{1,10}}{qb}\s{{2,}}\S")
            j = next((i for i in range(k, len(mlines)) if rh.match(mlines[i][1])), None)
            mk = next((MK.search(l) for _, l in mlines[j:j + 6] if MK.search(l)), None) if j is not None else None
            if mk is None: probs.append(f"{h['id']} not in MS"); bad.add(h["id"]); continue
            msm = int(mk.group(1)); h["ms_how"] = "bracket"
        if msm != h["marks"]: probs.append(f"{h['id']} QP [{h['marks']}] vs MS margin {msm}"); bad.add(h["id"]); continue
        h["ms_page"] = mlines[j][0]; k = j + 1
        w = [x for x in re.findall(r"[a-z]{4,}", h["text"].lower()) if x not in ("read", "item", "below", "answer", "question", "follows", "that")][:3]
        ml = " ".join(l for _, l in mlines[j:j + 4]).lower()
        if w and not all(x in ml for x in w): h["ms_words"] = False
    if P["paper"] == "2":
        blocks = collections.OrderedDict()
        for h in qp: blocks.setdefault(h["topic"], []).append(h)
        tots = {t: sum(h["marks"] or 0 for h in hs) for t, hs in blocks.items()}
        for t, v in tots.items():
            if v != 40 or not t: probs.append(f"topic '{t}' adds to {v}, expected 40"); bad.update(h["id"] for h in blocks[t])
        na = sum(1 for t in blocks if t.startswith("A")); nb = sum(1 for t in blocks if t.startswith("B"))
        if (na, nb) != (4, 4) or target != 80:
            probs.append(f"topics A {na}, B {nb}, cover {target}"); bad.update(h["id"] for h in qp)
    else:
        t = sum(h["marks"] or 0 for h in qp)
        if t != target or not qp: probs.append(f"marks add to {t}, cover {target}"); bad.update(h["id"] for h in qp)
    keep = [h for h in qp if h["id"] not in bad]
    report[pid] = (len(qp), len(keep), probs, sum(1 for h in qp if h.get("ms_words") is False))
    if keep and len(keep) < len(qp): P["partial"] = sorted(bad)
    elif not keep: P["left_out"] = True
    for h in keep:
        parts_all.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True,
                              section=h["section"], topic=h["topic"]))
d["parts"] = parts_all
json.dump(d, open(out, "w"), ensure_ascii=False)
for k_, v in report.items(): print(k_, v[0], "found,", v[1], "kept; wording mismatches", v[3], "; ".join(v[2][:6]))
print("total parts", len(parts_all))
