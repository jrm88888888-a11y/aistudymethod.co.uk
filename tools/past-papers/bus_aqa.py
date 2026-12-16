#!/usr/bin/env python3
"""bus_aqa.py — question parts for AQA A-level Business (7132), copied from geo_aqa.py.
Business changes: option instructions name two-digit questions ("Answer either Question 21 or Question 22"); Paper 1
Section A multiple-choice questions carry 1 mark each and their mark-scheme page is the page of the answer key.

geo_aqa.py — question parts for AQA GCSE Geography (8035) papers, with QP and MS pages.

Question papers number parts "0 1 . 1" … "0 1 . 1 0" (two-digit parts are printed "1 0"); a question with no parts is "0 3".
Each part's marks: the "[n mark(s)]" brackets under its header, settled against the mark the mark scheme prints in its
margin for that row (first bracket, or the sum when a part has several items, e.g. 04.3 June 2025 Paper 2; an either/or
essay prints two equal brackets and counts once); "[+ 3 SPaG marks]" is read separately.
Headers are accepted only in sequence (next part of the same question, or the next question), so numbers in tables are
never taken for questions. Optional questions come from each section's own instructions:
  "Answer two questions from the following"           -> every question in that section is an option, two are answered;
  "Answer Question 3 and either Question 4 … or …"    -> 3 compulsory, one of the listed questions answered.
Totals: compulsory questions + the answered options (marks + SPaG) must equal the cover's maximum mark, and the
alternative options must carry equal marks. A paper that fails stays By year only.
Mark schemes print "01   5   <question wording>": each part is looked for in order, the search only moves forward.
Usage: geo_aqa.py <catalogue.json> <workdir with txt/> <out m-json>
"""
import json, re, sys, collections

src, work, out = sys.argv[1:4]
d = json.load(open(src))
H = re.compile(r"^\s{0,8}(\d)\s{1,6}(\d)(?:\s{1,20}\.\s{1,20}(\d)(?:\s{1,4}(\d)(?=\s))?)?(?:\s+(\S.*))?$")
MK = re.compile(r"\[(\d+) marks?\]")
SP = re.compile(r"\[\+\s?(\d+) SPaG marks?\]")


def heads(path):
    pages = open(path).read().split("\f")
    res, sec, secs, last = [], "", collections.OrderedDict(), None
    for pi, pg in enumerate(pages, 1):
        lines = pg.split("\n")
        for li, line in enumerate(lines):
            ms = re.match(r"^\s{4,}Section ([A-D])\b", line)
            if ms and pi > 1:
                sec = ms.group(1); secs.setdefault(sec, dict(instr=" ".join(l.strip() for l in lines[li:li + 8]), qs=[]))
            if re.search(r"Answer\s+(?:either\s+)?Question\s+\d", line, re.I) and sec:
                secs[sec]["instr"] += " " + " ".join(l.strip() for l in lines[li:li + 3])
            m = H.match(line)
            ok = False
            if m and pi > 1:
                q = int(m.group(1) + m.group(2)); sub = int(m.group(3) + (m.group(4) or "")) if m.group(3) else None
                if last is None: ok = q == 1 and sub in (None, 1)
                elif q == last["q"] and sub is not None and sub == (last["sub"] or 0) + 1: ok = True
                elif q == last["q"] + 1 and sub in (None, 1): ok = True
            if ok:
                last = dict(q=q, sub=sub, id=f"{q:02d}" + (f".{sub}" if sub else ""), page=pi, marks=None, spag=0, sec=sec,
                            text=(m.group(5) or "").strip())
                res.append(last)
                if sec and q not in secs[sec]["qs"]: secs[sec]["qs"].append(q)
            if last is not None:
                for mk in MK.finditer(line): last.setdefault("brk", []).append(int(mk.group(1)))
                sp = SP.search(line)
                if sp and not last["spag"]: last["spag"] = int(sp.group(1))
    # a bare "0 1" heading followed by its own parts is only an introduction
    res = [h for i, h in enumerate(res) if not (h["sub"] is None and i + 1 < len(res) and res[i + 1]["q"] == h["q"])]
    return res, pages, secs


def options(secs):
    """[(compulsory question set), [(option set, how many answered)]]"""
    comp, opts, notes = set(), [], []
    for s, v in secs.items():
        ins, qs = re.sub(r"\s+", " ", v["instr"]), v["qs"]
        if re.search(r"Answer two questions from", ins, re.I): opts.append((set(qs), 2))
        elif re.search(r"either Question", ins, re.I):
            alt = {int(x) for x in re.findall(r"(?:either|or) Question (\d+)", ins, re.I)}
            opts.append((alt & set(qs), 1)); comp |= set(qs) - alt
        elif re.search(r"Answer all questions in this section", ins, re.I): comp |= set(qs)
        else: comp |= set(qs); notes.append(f"section {s}: no instruction read")
    return comp, opts, notes


report, allp = collections.OrderedDict(), []
for P in d["papers"]:
    if "MS" not in P: continue
    pid = P["id"]
    qp, qpages, secs = heads(f"{work}/txt/{pid}_QP.txt")
    if not secs:   # older papers: no "Section" headings found, all compulsory
        secs = {"": dict(instr="Answer all questions in this section", qs=sorted({h["q"] for h in qp}))}
    mlines = [(pi, l) for pi, pg in enumerate(open(f"{work}/txt/{pid}_MS.txt").read().split("\f"), 1) for l in pg.split("\n")]
    k, probs, bad = 0, [], set()
    for h in qp:
        rx = re.compile(r"^\s{0,8}" + (f"{h['q']:02d}" if h["sub"] else str(h["q"] // 10) + r"\s{0,6}" + str(h["q"] % 10)) + (r"\s{1,}" + str(h["sub"]) + r"(?=\s{2,}|\s*$|\s\D)" if h["sub"] else r"(?=\s{2,}(?!\d{1,2}\s{2,})\S|\s*$)"))
        j = next((i for i in range(k, len(mlines)) if rx.match(mlines[i][1])), None)
        if j is None and not h["sub"]:   # multiple-choice key rows printed without the leading zero: "   2      D" (November 2020)
            rk = re.compile(r"^\s{0,8}" + str(h["q"]) + r"\s{2,}[A-D](?:\s|$)")
            j = next((i for i in range(k, len(mlines)) if rk.match(mlines[i][1])), None)
            if j is not None: h["ms_how"] = "key row"
        if j is None and len(re.findall(r"[A-Za-z]+", h["text"])) >= 5:   # label missing from the text layer: find the question's own wording
            key = " ".join(re.findall(r"[a-z]+", h["text"].lower())[:6])
            j = next((i for i in range(k, len(mlines)) if key in " ".join(re.findall(r"[a-z]+", mlines[i][1].lower()))), None)
            if j is not None: h["ms_how"] = "wording"
        if j is None: probs.append(f"{h['id']} not in MS"); bad.add(h["q"]); continue
        h["ms_page"] = mlines[j][0]; k = j + 1
        brk = h.get("brk", [])
        mm_ = re.search(r"\s{3,}(\d{1,2})\s*$", mlines[j][1]); msm = int(mm_.group(1)) if mm_ and len(mlines[j][1]) > 60 else None
        if not brk: h["marks"] = None
        elif msm is None or msm == brk[0]: h["marks"] = brk[0]
        elif msm == sum(brk): h["marks"] = msm; h["marks_how"] = "sum of brackets (MS margin)"
        else: h["marks"] = None; probs.append(f"{h['id']} brackets {brk} vs MS margin {msm}")
        if msm is None and len(brk) > 1 and len(set(brk)) > 1: probs.append(f"{h['id']} several brackets {brk}, no MS margin mark")
        w = re.findall(r"[a-z]{4,}", h["text"].lower())[:2]
        if w and not all(x in mlines[j][1].lower() + " ".join(l for _, l in mlines[j + 1:j + 3]).lower() for x in w):
            h["ms_words"] = False
        if h["marks"] is None: probs.append(f"{h['id']} no marks"); bad.add(h["q"])
    cover = re.search(r"(?:maximum mark|total number of marks available) for this paper is (\d+)", qpages[0] + (qpages[1] if len(qpages) > 1 else ""))
    target = int(cover.group(1)) if cover else None
    qt = collections.defaultdict(int)
    for h in qp: qt[h["q"]] += (h["marks"] or 0) + h["spag"]
    comp, opts, notes = options(secs)
    probs += notes
    need = sum(qt[q] for q in comp) + sum(n * qt[min(s)] for s, n in opts if s)
    if re.search(r"Answer either Section B or Section C", qpages[0] + qpages[1]) and "B" in secs and "C" in secs:
        # June 2022 adapted Paper 2: Section A plus EITHER all of Section B OR (Section C's compulsory question + one option)
        a_ = sum(qt[q] for q in secs["A"]["qs"]); b_ = sum(qt[q] for q in secs["B"]["qs"])
        copt = [(s_, n_) for s_, n_ in opts if s_ <= set(secs["C"]["qs"])]
        c_ = sum(qt[q] for q in set(secs["C"]["qs"]) - {q for s_, n_ in copt for q in s_}) + sum(n_ * qt[min(s_)] for s_, n_ in copt)
        need = a_ + b_ if a_ + b_ == a_ + c_ else -1
        probs.append(f"either Section B ({b_}) or Section C ({c_}) after Section A ({a_})")
        P["note"] = "Section B or Section C (adapted 2022 paper)"
    if any(len({qt[q] for q in s}) != 1 for s, n in opts):
        probs.append(f"options unequal: {[{q: qt[q] for q in s} for s, n in opts]}"); bad |= set(qt)
    if target is None or need != target or notes or not qp or set(qt) != comp | {q for s, n in opts for q in s}:
        probs.append(f"compulsory {sorted(comp)} + options {[(sorted(s), n) for s, n in opts]} = {need}, cover {target}")
        bad |= set(qt)
    keep = [h for h in qp if h["q"] not in bad]
    report[pid] = (len(qp), len(keep), probs[:5], sum(1 for h in qp if h.get("ms_words") is False))
    if keep and len(keep) < len(qp): P["partial"] = [h["id"] for h in qp if h["q"] in bad]
    elif not keep: P["left_out"] = True
    for h in keep:
        allp.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True,
                         section=h["sec"], topic="", **({"spag": h["spag"]} if h["spag"] else {})))
d["parts"] = allp
json.dump(d, open(out, "w"), ensure_ascii=False)
for k_, v in report.items(): print(k_, v[0], "found,", v[1], "kept;", "wording mismatches", v[3], "; ".join(v[2]))
print("total parts", len(allp))
