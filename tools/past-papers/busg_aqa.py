#!/usr/bin/env python3
"""busg_aqa.py — question parts for AQA GCSE Business (8132), Papers 1 and 2 (all questions compulsory, Sections A-C).
QP headers "0 1 . 1" … "0 1 . 10" (two-digit parts printed "10" or "1 0"), accepted only in sequence; marks = first "[n mark(s)]"
after the header. MS rows print "1.7  <question wording>" with the "[n marks]" bracket under them (must equal the QP bracket);
multiple-choice parts are rows of the answer-key table ("1.1   B   …", 1 mark each, MS page = the key's page).
Totals: all parts must add to the cover's maximum mark (90). A paper that fails stays By year only.
Usage: busg_aqa.py <catalogue.json> <workdir with txt/> <out m-json>"""
import json, re, sys, collections
src, work, out = sys.argv[1:4]
d = json.load(open(src))
H = re.compile(r"^\s{0,8}(\d)\s{1,8}(\d)\s{1,8}\.\s{1,8}(\d)(?:\s{0,3}(\d))?(?=\s|$)(.*)$")
MK = re.compile(r"\[(\d+) marks?\]")


def heads(path):
    pages = open(path).read().split("\f"); res, last = [], None
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        for line in pg.split("\n"):
            m = H.match(line); ok = False
            if m:
                q = int(m.group(1) + m.group(2)); sub = int(m.group(3) + (m.group(4) or ""))
                if m.group(4) and not ((last and q == last["q"] and sub == last["sub"] + 1)):
                    sub = int(m.group(3))   # "0 1 . 1  0 …" can also be part 1 followed by a number in the text
                ok = (last is None and q == 1 and sub == 1) or (last is not None and ((q == last["q"] and sub == last["sub"] + 1) or (q == last["q"] + 1 and sub == 1)))
            if ok:
                last = dict(q=q, sub=sub, id=f"{q:02d}.{sub}", page=pi, marks=None, text=m.group(5).strip()); res.append(last); continue
            if last is not None and last["marks"] is None:
                mk = MK.search(line)
                if mk: last["marks"] = int(mk.group(1))
    return res, pages


parts, report = [], collections.OrderedDict()
for P in d["papers"]:
    if "MS" not in P: continue
    pid = P["id"]; qp, qpages = heads(f"{work}/txt/{pid}_QP.txt")
    ml = [(pi, l) for pi, pg in enumerate(open(f"{work}/txt/{pid}_MS.txt").read().split("\f"), 1) for l in pg.split("\n")]
    cover = re.search(r"maximum mark for this paper is (\d+)", " ".join(qpages[:2])); target = int(cover.group(1)) if cover else None
    k, probs, bad = 0, [], set()
    for h in qp:
        if h["marks"] is None: probs.append(f"{h['id']} no marks"); bad.add(h["id"]); continue
        rx = re.compile(rf"^\s{{0,50}}(?:Q\s?)?0?{h['q']}\.{h['sub']}(?![\d.])\s+(\S.*)$")
        j = next((i for i in range(k, len(ml)) if rx.match(ml[i][1])), None)
        if j is None: probs.append(f"{h['id']} not in MS"); bad.add(h["id"]); continue
        rest = rx.match(ml[j][1]).group(1)
        if re.match(r"^[A-D](?:\s*$|\s{2,}|\s[–-]\s)", rest): msm = 1; h["ms_how"] = "key row"
        else:
            win = []
            for _, l in ml[j:j + 25]:
                if win and "Marks for this question" in l: break
                win.append(l)
            mk = next((MK.search(l) for l in win if MK.search(l)), None); msm = int(mk.group(1)) if mk else None
        if msm != h["marks"]: probs.append(f"{h['id']} QP [{h['marks']}] vs MS {msm}"); bad.add(h["id"]); continue
        h["ms_page"] = ml[j][0]; k = j + 1
    t = sum(h["marks"] or 0 for h in qp)
    if t != target or not qp: probs.append(f"marks add to {t}, cover {target}"); bad |= {h["id"] for h in qp}
    keep = [h for h in qp if h["id"] not in bad]
    report[pid] = (len(qp), len(keep), probs)
    if keep and len(keep) < len(qp): P["partial"] = sorted(bad)
    elif not keep: P["left_out"] = True
    for h in keep:
        parts.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True, section="", topic=""))
d["parts"] = parts
json.dump(d, open(out, "w"), ensure_ascii=False)
for k_, v in report.items(): print(k_, v[0], "found,", v[1], "kept;", "; ".join(v[2][:6]))
print("total parts", len(parts))
