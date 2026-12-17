#!/usr/bin/env python3
"""rs_aqa.py — question parts for AQA GCSE Religious Studies A (8062), adapted from busg_aqa.py.
Paper 1 (components 11-17, one booklet per religion): Question 01 Beliefs and teachings, Question 02 Practices, parts .1-.5;
cover "The maximum mark for this paper/option is 51" = 24 + 24 + SPaG 3 (shown under one 12-mark part).
Paper 2A: Themes A-F as Questions 01-06, a student answers four; Paper 2B: Section A Themes A-F (two answered), Section B
Themes G and H (St Mark's Gospel, Questions 07-08, both answered); cover "96 plus 3 marks for spelling, punctuation and grammar"
(the best SPaG mark counts once). Question formats: up to June 2025 each question is 1, 2, 4, 5, 12 marks; from 2026
(sample set) 1, 1, 4, 6, 12. Either way every question must total 24.
  - headers "0 1 . 1" accepted only in sequence; marks = first "[n mark(s)]" after the header; "[SPaG 3 marks]" /
    "[Plus SPaG 3 marks]" read separately;
  - MS rows "0 1 . 1  <wording>" (or "01.1") found by searching forward; the "[n marks]" under the row must equal the QP mark
    (2026 sample MSs print "01   4   <wording>   6": the margin mark must equal it);
  - totals: every question = 24; Paper 1: 24 + 24 + SPaG = cover; 2A: 4 x 24 + 3 = cover; 2B: 2 x 24 (Section A) + 07 + 08 + 3 = cover.
Usage: rs_aqa.py <catalogue.json> <workdir with txt/> <out m-json>"""
import json, re, sys, collections
src, work, out = sys.argv[1:4]
d = json.load(open(src))
H = re.compile(r"^\s{0,8}(\d)\s{1,8}(\d)\s{1,8}\.\s{1,8}(\d)(?=\s|$)(.*)$")
TH = re.compile(r"^\s{0,8}(\d)\s{1,8}(\d)\s{3,}(Theme [A-H]:.*?)\s*$")
MK = re.compile(r"\[(\d+) marks?\]"); SP = re.compile(r"\[(?:Plus |\+ ?)?(?:SPaG (\d+)|(\d+) SPaG) marks?\]", re.I)


def heads(path, comp):
    pages = open(path).read().split("\f"); res, last, theme, pending = [], None, {}, None
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        for line in pg.split("\n"):
            mt = TH.match(line)
            if mt: theme[int(mt.group(1) + mt.group(2))] = mt.group(3).strip(); continue
            mb = re.match(r"^\s{0,8}(Theme [A-H]:.*?)\s*$", line)   # June 2023: heading printed without its question number
            if mb: pending = mb.group(1).strip(); continue
            m = H.match(line); ok = False
            if m:
                q = int(m.group(1) + m.group(2)); sub = int(m.group(3))
                ok = (last is None and q == 1 and sub == 1) or (last is not None and ((q == last["q"] and sub == last["sub"] + 1) or (q == last["q"] + 1 and sub == 1)))
            if ok:
                if sub == 1 and pending and q not in theme: theme[q] = pending
                if sub == 1: pending = None
                last = dict(q=q, sub=sub, id=f"{q:02d}.{sub}", page=pi, marks=None, spag=0, text=m.group(4).strip()); res.append(last); continue
            if last is not None:
                sp = SP.search(line)
                if sp: last["spag"] = int(sp.group(1) or sp.group(2)); continue
                if last["marks"] is None:
                    mk = MK.search(line)
                    if mk: last["marks"] = int(mk.group(1))
    for h in res:
        h["topic"] = theme.get(h["q"], "") if comp.startswith("2") else {1: "Beliefs and teachings", 2: "Practices"}.get(h["q"], "")
    return res, pages


parts, report = [], collections.OrderedDict()
for P in d["papers"]:
    if "MS" not in P: continue
    pid, comp = P["id"], P["paper"]
    qp, qpages = heads(f"{work}/txt/{pid}_QP.txt", comp)
    ml = [(pi, l) for pi, pg in enumerate(open(f"{work}/txt/{pid}_MS.txt").read().split("\f"), 1) for l in pg.split("\n")]
    cv = re.search(r"maximum mark for this (?:paper|option) is (\d+)(?: plus (\d+) marks)?", re.sub(r"\s+", " ", " ".join(qpages[:2])))
    target = int(cv.group(1)) + int(cv.group(2) or 0) if cv else None
    k, probs, bad = 0, [], set()
    for h in qp:
        if h["marks"] is None: probs.append(f"{h['id']} no marks"); bad.add(h["q"]); continue
        qa, qb = divmod(h["q"], 10)
        rx = re.compile(rf"^\s{{0,12}}(?:{qa}\s{{1,8}}{qb}\s{{1,8}}\.\s{{1,8}}|{qa}{qb}\.){h['sub']}(?!\d)(?:\s|$)")
        j = next((i for i in range(k, len(ml)) if rx.match(ml[i][1])), None)
        rm = re.compile(rf"^\s{{0,12}}{h['q']:02d}\s{{2,}}{h['sub']}\s{{2,}}\S.*?\s(\d{{1,2}})\s*$")   # 2026 sample MSs: "01   4   <wording>   6"
        jm = next((i for i in range(k, len(ml)) if rm.match(ml[i][1])), None)
        if jm is not None and (j is None or jm < j):
            if int(rm.match(ml[jm][1]).group(1)) != h["marks"]: probs.append(f"{h['id']} QP [{h['marks']}] vs MS margin"); bad.add(h["q"]); continue
            h["ms_page"] = ml[jm][0]; k = jm + 1; continue
        if j is None: probs.append(f"{h['id']} not in MS"); bad.add(h["q"]); continue
        win = []
        for _, l in ml[j:j + 30]:
            if win and (rx.match(l) or H.match(l)): break
            win.append(l)
        mk = next((MK.search(l) for l in win if MK.search(l)), None); msm = int(mk.group(1)) if mk else None
        if msm != h["marks"]: probs.append(f"{h['id']} QP [{h['marks']}] vs MS {msm}"); bad.add(h["q"]); continue
        h["ms_page"] = ml[j][0]; k = j + 1
    qt = collections.Counter(); spag = collections.Counter()
    for h in qp: qt[h["q"]] += h["marks"] or 0; spag[h["q"]] += h["spag"]
    if any(v != 24 for v in qt.values()): probs.append(f"question totals {dict(qt)}"); bad |= {q for q, v in qt.items() if v != 24}
    if comp.startswith("1"):
        need = sum(qt.values()) + sum(spag.values()); ok = sorted(qt) == [1, 2]
    elif comp == "2A":
        need = 4 * 24 + max(spag.values() or [0]); ok = sorted(qt) == [1, 2, 3, 4, 5, 6]
    else:
        need = 2 * 24 + qt[7] + qt[8] + max(spag.values() or [0]); ok = sorted(qt) == [1, 2, 3, 4, 5, 6, 7, 8]
    if not ok or need != target: probs.append(f"questions {sorted(qt)}, need {need}, cover {target}"); bad |= set(qt)
    keep = [h for h in qp if h["q"] not in bad]
    report[pid] = (len(qp), len(keep), probs)
    if keep and len(keep) < len(qp): P["partial"] = sorted(h["id"] for h in qp if h["q"] in bad)
    elif not keep: P["left_out"] = True
    for h in keep:
        parts.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True,
                          section=comp, topic=h["topic"], **({"spag": h["spag"]} if h["spag"] else {})))
d["parts"] = parts
json.dump(d, open(out, "w"), ensure_ascii=False)
for k_, v in report.items():
    if v[2] or v[0] != v[1]: print(k_, v[0], "found,", v[1], "kept;", "; ".join(v[2][:5]))
print(len(report), "papers;", sum(1 for v in report.values() if v[0] == v[1] and not v[2]), "clean; total parts", len(parts))
