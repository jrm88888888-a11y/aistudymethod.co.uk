#!/usr/bin/env python3
"""psy_ocr.py — question parts for OCR A-level Psychology (H567) papers, with QP and MS pages.

Question papers: a question number at the start of a line ("5" alone, or "19 Write …"), parts "(a)" / "(a)*",
sub-parts "(i)"; marks "[n]" at the end of a line. Headers are accepted only in sequence (the next question,
the next letter, the next roman numeral), so numbers in tables and lists are never taken for questions.
Mark schemes: rows start with the label ("5 (a) *", "21 (b)", "1  A  inter-rater" for the multiple-choice key).
Each question-paper part is looked for in order in the mark scheme: a row starting with its question number,
with its letter (and roman numeral) when the part has them; the search only moves forward.
Totals: Papers 1 and 2 must add to the cover total; Paper 3 Section A and each of its four options must each
add to the same block total, and Section A plus two options must equal the cover total.
Usage: psy_ocr.py <pipeline-out.json (papers)> <workdir with txt/> <out m-json>
"""
import json, re, sys, collections

src, work, out = sys.argv[1:4]
d = json.load(open(src))
ROM = ["i", "ii", "iii", "iv", "v", "vi"]
QH = re.compile(r"^\s{0,4}(\d{1,2})\*?(?:\s+(\S.*))?$")
PT = re.compile(r"^\s{0,8}(?:(\d{1,2})\s+)?\(([a-z])\)\s*\*?(.*)$")
RM = re.compile(r"^\s{0,20}\((i{1,3}|iv|v|vi)\)\s*\*?(.*)$")
MK = re.compile(r"\[(\d{1,2})\]\s*$")


def split_qp(path):
    pages = open(path).read().split("\f")
    parts, q, a, r, cur = [], 0, None, None, None
    sec, opt = "", ""
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        for line in pg.split("\n"):
            s = line.strip()
            m = re.match(r"^\s{20,}Section ([A-D])\s*$", line)
            if m: sec, opt = m.group(1), ""; continue
            m = re.match(r"^\s{0,4}OPTION (\d)\s*$", line)
            if m: opt = m.group(1); continue
            mq = QH.match(line)
            if mq and int(mq.group(1)) == q + 1 and not re.match(r"^\d{1,2}\s+\d", s) and not re.search(r"©|OCR \d{4}", line):
                rest = mq.group(2) or ""
                if rest and not re.match(r"[A-Z(“‘\"]", rest): pass
                else:
                    q += 1; a = r = None
                    cur = dict(q=q, a=None, r=None, page=pi, marks=None, sec=sec, opt=opt)
                    parts.append(cur)
                    pm = PT.match(rest) if rest.startswith("(") else None
                    if pm and pm.group(2) == "a":
                        a = "a"; cur["a"] = "a"
                        rr = pm.group(3).strip()
                        mr0 = RM.match(rr) if rr.startswith("(") else None
                        if mr0 and mr0.group(1) == "i": cur["r"] = "i"; r = "i"
                    mk = MK.search(line)
                    if mk: cur["marks"] = int(mk.group(1))
                    continue
            mp = PT.match(line)
            if mp and q and (not mp.group(1) or int(mp.group(1)) == q):
                l = mp.group(2)
                if (a is None and l == "a") or (a and ord(l) == ord(a) + 1):
                    if cur and cur["q"] == q and cur["a"] is None and cur["marks"] is None and l == "a":
                        cur["a"] = "a"; cur["page"] = pi
                    else:
                        cur = dict(q=q, a=l, r=None, page=pi, marks=None, sec=sec, opt=opt); parts.append(cur)
                    a, r = l, None
                    rest = mp.group(3)
                    mr = RM.match(rest) if rest.startswith("(") else None
                    if mr and mr.group(1) == "i": cur["r"] = "i"; r = "i"
                    mk = MK.search(line)
                    if mk: cur["marks"] = int(mk.group(1))
                    continue
            mr = RM.match(line)
            if mr and q:
                ro = mr.group(1)
                nxt = ROM[ROM.index(r) + 1] if r in ROM[:-1] else None
                if (r is None and ro == "i") or ro == nxt:
                    if cur and cur["r"] is None and cur["marks"] is None and ro == "i" and cur["q"] == q:
                        cur["r"] = "i"; cur["page"] = pi
                    else:
                        cur = dict(q=q, a=a, r=ro, page=pi, marks=None, sec=sec, opt=opt); parts.append(cur)
                    r = ro
                    mk = MK.search(line)
                    if mk: cur["marks"] = int(mk.group(1))
                    continue
            if cur is not None and cur["marks"] is None:
                mk = MK.search(line)
                if mk: cur["marks"] = int(mk.group(1))
    for p in parts:
        p["id"] = f"{p['q']:02d}" + (f"({p['a']})" if p["a"] else "") + (f"({p['r']})" if p["r"] else "")
    return parts, pages


def ms_align(path, parts):
    pages = open(path).read().split("\f")
    lines = [(pi, l) for pi, pg in enumerate(pages, 1) for l in pg.split("\n")]
    # start at the first mark-scheme table row header
    start = next((i for i, (pi, l) in enumerate(lines) if re.match(r"^\s*Ques(?:tion)?\s+(?:Answer|Key)", l)), 0)
    k = start; prevq = None
    for p in parts:
        pat = r"^\s{0,10}(?:Question\s+)?" + str(p["q"]) + r"(?!\d)"
        if p["a"]: pat += r"\s*\.?\s*\(?\s*" + p["a"] + r"\s*\)?(?![a-z])"
        if p["r"]: pat += r"\s*\(?\s*" + p["r"] + r"\s*\)?(?![a-z])"
        rx = re.compile(pat + (r"" if (p["a"] or p["r"]) else r"(?=[\s(.*]|$)"))
        rx2 = None
        if p["a"] and (prevq == p["q"] or p["a"] == "a"):     # a later part of the same question: the row may print only "(b)"
            rx2 = re.compile(r"^\s{0,10}\(\s*" + p["a"] + r"\s*\)" + (r"\s*\(?\s*" + p["r"] + r"\s*\)?(?![a-z])" if p["r"] else ""))
        if p["r"] and p["r"] != "i" and prevq == p["q"]:   # a later roman part: the row may print only "(ii)"
            rx2 = re.compile(r"^\s{0,16}(?:\(\s*" + p["a"] + r"\s*\)\s*)?\(?\s*" + p["r"] + r"\s*\)(?![a-z])")
        nextq = re.compile(r"^\s{0,8}" + str(p["q"] + 1) + r"(?!\d)")
        j = None
        for i in range(k, len(lines)):
            if rx.match(lines[i][1]): j = i; break
            if rx2 and rx2.match(lines[i][1]):
                # a bare "(a)" row counts only right after this question's own number row (or a later part of it)
                nxtnum = next((re.match(r"^\s{0,10}(\d{1,2})\s", lines[h][1]) for h in range(i + 1, min(len(lines), i + 400)) if re.match(r"^\s{0,10}\d{1,2}\s+\(", lines[h][1])), None)
                if prevq == p["q"] or (p["a"] == "a" and nxtnum and int(nxtnum.group(1)) == p["q"]) or any(re.match(r"^\s{0,10}(?:Question\s+)?" + str(p["q"]) + r"(?!\d)(?!\s*\(?\s*[a-z]\s*\))", lines[h][1]) for h in range(max(k, i - 4), i)):
                    j = i; break
            if rx2 and nextq.match(lines[i][1]): break
        prevq = p["q"]
        if j is None: p["ms_page"] = None; continue
        p["ms_page"] = lines[j][0]; k = j + 1
    return pages


report, allp = collections.OrderedDict(), []
for P in d["papers"]:
    if "MS" not in P or "QP" not in P: continue
    pid = P["id"]
    parts, qpages = split_qp(f"{work}/txt/{pid}_QP.txt")
    ms_align(f"{work}/txt/{pid}_MS.txt", parts)
    cover = re.search(r"total mark for this paper is (\d+)", "\n".join(qpages[:2]))
    target = int(cover.group(1)) if cover else None
    probs, bad = [], set()
    for p in parts:
        if p["marks"] is None: probs.append(f"{p['id']} no marks"); bad.add(p["id"])
        elif not p.get("ms_page"): probs.append(f"{p['id']} no MS row"); bad.add(p["id"])
    if P["paper"].lstrip("0") == "3":
        blocks = collections.OrderedDict()
        for p in parts: blocks.setdefault(p["opt"] or "A", []).append(p)
        tots = {k: sum(x["marks"] or 0 for x in v) for k, v in blocks.items()}
        opts = [k for k in blocks if k != "A"]
        if len(opts) != 4 or len({tots[k] for k in opts}) != 1 or target is None or tots.get("A", 0) + 2 * tots[opts[0]] != target:
            probs.append(f"option totals {tots}, cover {target}"); bad.update(p["id"] for p in parts)
    else:
        t = sum(x["marks"] or 0 for x in parts)
        if target is None or t != target:
            probs.append(f"marks add to {t}, cover says {target}"); bad.update(p["id"] for p in parts)
    # a question with any failing part is dropped whole (a neighbouring part may have absorbed it)
    badq = {b[:2] for b in bad}
    keep = [p for p in parts if p["id"][:2] not in badq]
    report[pid] = (len(parts), len(keep), probs[:6])
    if keep and len(keep) < len(parts): P["partial"] = sorted({p["id"] for p in parts} - {p["id"] for p in keep})
    elif not keep: P["left_out"] = True
    for p in keep:
        allp.append(dict(paper=pid, id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=[], _new=True,
                         section=p["sec"], topic=(f"Option {p['opt']}" if p["opt"] else "")))
d["parts"] = allp
json.dump(d, open(out, "w"), ensure_ascii=False)
for k, v in report.items(): print(k, v[0], "found,", v[1], "kept", "; ".join(v[2]))
print("total parts", len(allp))
