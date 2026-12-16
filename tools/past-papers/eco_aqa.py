#!/usr/bin/env python3
"""eco_aqa.py — question parts for AQA A-level Economics (7136), with QP and MS pages.

Questions are printed "0 1" … "3 3" with no sub-parts; headers are accepted only in sequence (next question),
so numbers in tables and figures are never taken for questions. Marks: the first "[n mark(s)]" after the header.
Papers 1 and 2: Section A is EITHER Context 1 (01-04) OR Context 2 (05-08), each 40 marks; Section B is one essay
from three (09-10, 11-12, 13-14), each 40 marks; the answered route must equal the cover maximum (80).
Paper 3: Section A 30 multiple-choice questions (1 mark each), Section B all compulsory; the total must equal 80.
Mark scheme page: where "0 1" etc. starts a line in the MS (moving forward only); multiple-choice questions take the
page of the KEY LIST.
Usage: eco_aqa.py <catalogue.json> <workdir with txt/> <out m-json>
"""
import json, re, sys, collections

src, work, out = sys.argv[1:4]
d = json.load(open(src))
H = re.compile(r"^\s{0,10}(\d)\s{1,6}(\d)(?:\s{2,}(\S.*))?\s*$")
MK = re.compile(r"\[(\d+) marks?\]")


def heads(path):
    pages = open(path).read().split("\f")
    res, sec, ctx, last = [], "", "", None
    for pi, pg in enumerate(pages, 1):
        for line in pg.split("\n"):
            ms = re.match(r"^\s{4,}Section ([AB])(?:\s{10,}\S+)?\s*$", line)
            if ms and pi > 1: sec = ms.group(1); ctx = ""
            mc = re.match(r"^\s{0,4}Context ([12])\b", line, re.I)
            if mc: ctx = mc.group(1)
            m = H.match(line)
            if m and pi > 1:
                q = int(m.group(1) + m.group(2))
                if (last is None and q == 1) or (last is not None and q == last["q"] + 1):
                    last = dict(q=q, id=f"{q:02d}", page=pi, marks=None, sec=sec, ctx=ctx, text=(m.group(3) or "").strip())
                    res.append(last); continue
            if last is not None and last["marks"] is None:
                mk = MK.search(line)
                if mk: last["marks"] = int(mk.group(1))
    return res, pages


report, allp = collections.OrderedDict(), []
for P in d["papers"]:
    if "MS" not in P or "QP" not in P: continue
    pid = P["id"]
    qp, qpages = heads(f"{work}/txt/{pid}_QP.txt")
    mpages = open(f"{work}/txt/{pid}_MS.txt").read().split("\f")
    mlines = [(pi, l) for pi, pg in enumerate(mpages, 1) for l in pg.split("\n")]
    keyp = next((i for i, pg in enumerate(mpages, 1) if re.search(r"KEY LIST|Key List|KEY\s*$", pg, re.M)), None)
    probs, bad, k = [], set(), 0
    paper3 = P["paper"] == "3"
    for h in qp:
        if paper3 and h["sec"] == "A":
            if h["marks"] is None: h["marks"] = 1
            if keyp is None: probs.append("no key list"); bad.add(h["q"])
            h["ms_page"] = keyp; continue
        rx = re.compile(r"^\s{0,12}\[?" + str(h["q"] // 10) + r"\s{0,6}" + str(h["q"] % 10) + r"\]?(?=\s{2,}[A-Za-z‘'(]|\s*$)")
        j = next((i for i in range(k, len(mlines)) if rx.match(mlines[i][1])), None)
        if j is None: probs.append(f"{h['id']} not in MS"); bad.add(h["q"]); continue
        h["ms_page"] = mlines[j][0]; k = j + 1
        w = re.findall(r"[a-z]{4,}", h["text"].lower())[:2]
        if w and not all(x in (mlines[j][1] + " ".join(l for _, l in mlines[j + 1:j + 3])).lower() for x in w): h["ms_words"] = False
        if h["marks"] is None: probs.append(f"{h['id']} no marks"); bad.add(h["q"])
    cover = re.search(r"maximum mark for this paper is (\d+)|There are (\d+) marks available on this paper", qpages[0] + (qpages[1] if len(qpages) > 1 else ""))
    target = int(cover.group(1) or cover.group(2)) if cover else None
    mk = {h["q"]: h["marks"] or 0 for h in qp}
    if paper3:
        a = sum(mk[h["q"]] for h in qp if h["sec"] == "A"); tot = sum(mk.values())
        na = sum(1 for h in qp if h["sec"] == "A")
        ok = tot == target and na == 30 and a == 30
        if not ok: probs.append(f"paper 3: {na} MCQ ({a} marks), total {tot}, cover {target}")
    else:
        A_ = [h for h in qp if h["sec"] == "A"]; B_ = [h for h in qp if h["sec"] == "B"]
        c = collections.defaultdict(int)
        for h in A_: c[h["ctx"]] += mk[h["q"]]
        ess = [sum(mk[h["q"]] for h in B_[i:i + 2]) for i in range(0, len(B_), 2)]
        ok = (set(c) == {"1", "2"} and len(set(c.values())) == 1 and len(B_) == 6 and len(set(ess)) == 1
              and target is not None and list(c.values())[0] + ess[0] == target)
        if not ok: probs.append(f"contexts {dict(c)}, essays {ess}, cover {target}")
    if not ok or not qp: bad |= set(mk)
    keep = [h for h in qp if h["q"] not in bad]
    report[pid] = (len(qp), len(keep), probs[:5], sum(1 for h in qp if h.get("ms_words") is False))
    if keep and len(keep) < len(qp): P["partial"] = [h["id"] for h in qp if h["q"] in bad]
    elif not keep: P["left_out"] = True
    for h in keep:
        topic = (f"Context {h['ctx']}" if h["sec"] == "A" and h["ctx"] else "")
        allp.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True,
                         section=h["sec"], topic=topic))
d["parts"] = allp
json.dump(d, open(out, "w"), ensure_ascii=False)
for k_, v in report.items(): print(k_, v[0], "found,", v[1], "kept; wording mismatches", v[3], "; ".join(v[2]))
print("total parts", len(allp))
