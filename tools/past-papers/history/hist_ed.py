#!/usr/bin/env python3
"""hist_ed.py — split Pearson Edexcel GCSE History (1HI0) question papers into parts and find each part's mark-scheme page.
Reads raw/<id>_QP.txt and raw/<id>_MS.txt (pdftotext -raw; pages split on form feeds). Writes out.json and fails.txt.
Part ids are Pearson's labels: 1, 2(a), 3(d), 1(c)(i). Paper 2 booklet P Question 3 prints three unlabelled bullets
("Explain two of the following"): ids 3 (bullet 1) ... 3 (bullet 3).
Checks (a paper failing any check is reported and left out):
 - every question's parts agree with Pearson's "(Total for Question N = X marks)" line (alternatives counted once);
 - answered total = cover total, by paper type:
   10-13: Q1 + Q2 + Q3 + Q4 + EITHER Q5 OR Q6 (equal, SPaG included);  30-33: all questions;
   P1-P5: Q1 + Q2 + two of the three Q3 bullets (equal);  B1-B4: 1(a) + 1(b) + EITHER 1(c)(i) OR 1(c)(ii) (equal);
   June 2018 booklets 20-29: Section A (period study, as P) + ONE of the two British depth options (as B; equal).
Option of each part: the code (10-13, 30-33, P1-P5, B1-B4); in June 2018 booklets Q1-3 = the period study of the pair, and later
questions = the 'Option Bn:' heading printed above them."""
import re, json, sys, os
w = sys.argv[1]
cat = json.load(open(f"{w}/catalogue-raw.json"))["papers"]
mx = json.load(open(f"{w}/maxmarks.json"))
P2018 = {"20": "P1", "21": "P1", "22": "P2", "23": "P2", "24": "P3", "25": "P3", "26": "P4", "27": "P4", "28": "P5", "29": "P5"}
def pages(path): return open(path, errors="replace").read().split("\f")
def norm(s): return re.sub(r"[^a-z]", "", s.lower())
QS = re.compile(r"^(\d{1,2}) (?:\(([a-d])\)\s*)?(?:\((i{1,3})\)\s*)?(\S.*)$")
SS = re.compile(r"^\(([a-d])\)\s*(?:\((i{1,3})\)\s*)?(.*)$")
SI = re.compile(r"^\((i{1,3})\) (\S.*)$")
MK = re.compile(r"^\((\d{1,2})\)$")
TOT = re.compile(r"^\(?Total for Question ?(\d*) = (\d+) marks?[)\]]?")
SPG = re.compile(r"^\(Total for spelling, punctuation, grammar and use of specialist terminology = (\d+) marks?\)")
OPT = re.compile(r"^Option (B[1-4]): ")
def split(pid, code):
    pg = pages(f"{w}/raw/{pid}_QP.txt")
    parts, totals, q, cur, opt, bullets = [], {}, 0, None, (P2018.get(code) or code), False
    pend, gid = None, 0
    seen_q = set()
    for pi, page in enumerate(pg, 1):
        if pi == 1: continue
        lines = page.split("\n")
        for li, ln in enumerate(lines):
            ln = re.sub(r"[\x00-\x1f]", " ", ln).strip()    # June 2022 booklet B prints a control character after "(c) (i)"
            if re.match(r"^TOTAL FOR (PAPER|BOOKLET [PB]|SECTION B) = \d+ MARKS", ln): return parts, totals
            m = OPT.match(ln)
            if m and code in P2018: opt = m.group(1); pend = None; continue
            if ln == "EITHER": gid += 1; pend = gid; continue
            if ln == "OR": pend = gid; continue
            m = TOT.match(ln)
            if m:
                totals.setdefault(int(m.group(1)) if m.group(1) else q, int(m.group(2))); continue
            m = SPG.match(ln)
            if m and cur: cur["spag"] = int(m.group(1)); continue
            m = MK.match(ln)
            if m and cur:
                if cur["marks"] is None: cur["marks"] = int(m.group(1))
                elif bullets: pass
                continue
            m = QS.match(ln)
            if m and q and int(m.group(1)) == q and m.group(2) and cur and cur["sub"] and m.group(2) > cur["sub"]:
                ln = ln[len(m.group(1)):].strip()      # "2 (b) Study Source A." repeats the question number
                m = None
            if m and int(m.group(1)) == q + 1 and int(m.group(1)) not in seen_q and (m.group(4)[0].isupper() or m.group(4)[0] in "‘'“\""):
                q = int(m.group(1)); seen_q.add(q); bullets = m.group(4).startswith("Explain two of the following")
                lab = f"{q}" + (f"({m.group(2)})" if m.group(2) else "") + (f"({m.group(3)})" if m.group(3) else "")
                cur = dict(q=q, id=lab, marks=None, spag=0, page=pi, opt=opt, text=m.group(4), sub=m.group(2), bul=0, grp=pend); pend = None; parts.append(cur); continue
            if not q: continue
            m = SS.match(ln)
            if m and cur and (not m.group(3) or m.group(3)[0].isupper() or m.group(3)[0] in "‘'“\"") and (cur["sub"] is None or m.group(1) > cur["sub"] or (m.group(1) == cur["sub"] and m.group(2))):
                if cur["sub"] is None and cur["marks"] is None and m.group(1) == "a" and len(parts) and parts[-1] is cur:
                    pass
                lab = f"{q}({m.group(1)})" + (f"({m.group(2)})" if m.group(2) else "")
                if any(p["id"] == lab for p in parts): continue
                cur = dict(q=q, id=lab, marks=None, spag=0, page=pi, opt=opt, text=m.group(3), sub=m.group(1), bul=0, grp=pend); pend = None; parts.append(cur); continue
            m = SI.match(ln)
            if m and cur and cur["sub"] == "c" and cur["id"].endswith("(i)") and m.group(1) == "ii":
                lab = f"{q}(c)(ii)"
                if not any(p["id"] == lab for p in parts):
                    cur = dict(q=q, id=lab, marks=None, spag=0, page=pi, opt=opt, text=m.group(2), sub="c", bul=0, grp=pend); pend = None; parts.append(cur)
                continue
            if bullets and ln.startswith("•") and cur and cur["q"] == q:
                n = sum(1 for p in parts if p["q"] == q and p["bul"])
                if n < 3 and (n == 0 or parts[-1]["marks"] is not None):
                    if n == 0 and parts[-1]["id"] == str(q) and parts[-1]["marks"] is None: parts.pop()
                    cur = dict(q=q, id=f"{q} (bullet {n + 1})", marks=None, spag=0, page=pi, opt=opt, text=ln.lstrip("• "), sub=None, bul=n + 1, grp=None); parts.append(cur)
                continue
            if cur and len(cur["text"]) < 500 and not ln.startswith("...") and not ln.startswith("*"): cur["text"] += " " + ln
    return parts, totals
def fold(parts, totals):
    """sub-labels inside a question with no marks of their own (Paper 3 Q1 '(i) What I can infer') -> one part with the Total."""
    out = []
    for q in sorted({p["q"] for p in parts}):
        ps = [p for p in parts if p["q"] == q]
        if all(p["marks"] is None for p in ps) and q in totals:
            p0 = dict(ps[0]); p0["id"] = str(q); p0["marks"] = totals[q] - sum(p["spag"] for p in ps); p0["spag"] = sum(p["spag"] for p in ps); out.append(p0); continue
        if len(ps) == 1 and ps[0]["marks"] is None and q in totals:
            ps[0]["marks"] = totals[q] - ps[0]["spag"]
        out.extend(ps)
    return out
def check(code, parts, totals, cover):
    """alternatives come from Pearson's own EITHER / OR lines (grp); P booklet Q3 = two of three bullets."""
    probs = []
    for p in parts:
        if p["marks"] is None: probs.append(f"no marks for {p['id']}")
    if probs: return probs, None
    def val(ps):
        s, groups = 0, {}
        for p in ps:
            if p["bul"]: continue
            if p.get("grp"): groups.setdefault(p["grp"], []).append(p["marks"] + p["spag"])
            else: s += p["marks"] + p["spag"]
        for g, v in groups.items():
            if len(v) != 2 or v[0] != v[1]: probs.append(f"alternatives {[x['id'] for x in ps if x.get('grp') == g]} marks {v}")
            s += v[0]
        buls = [p for p in ps if p["bul"]]
        if buls:
            if len(buls) != 3 or len({b["marks"] for b in buls}) != 1: probs.append(f"Q{buls[0]['q']} bullets: {[b['marks'] for b in buls]}")
            s += 2 * buls[0]["marks"]
        return s
    byq = {}
    for p in parts: byq.setdefault(p["q"], []).append(p)
    # per-question printed totals (a question that is one of an EITHER/OR pair may print its total once for the pair)
    for q, ps in byq.items():
        inner = all(p.get("grp") is None or sum(1 for x in ps if x.get("grp") == p["grp"]) == 2 for p in ps)
        if q in totals:
            v = val(ps) if inner else sum(p["marks"] + p["spag"] for p in ps)
            if v != totals[q]: probs.append(f"Q{q} parts {v} != printed total {totals[q]}")
        elif inner and not any(p.get("grp") for p in ps): probs.append(f"Q{q} has no printed total")
    if code in P2018:
        b = sorted(byq)[3:]
        opts = [byq[x][0]["opt"] for x in b]
        if sorted(byq)[:3] != [1, 2, 3] or len(b) != 2 or len(set(opts)) != 2: probs.append(f"questions {sorted(byq)} options {opts}"); return probs, None
        if val(byq[b[0]]) != val(byq[b[1]]): probs.append("depth options unequal")
        ans = sum(val(byq[q]) for q in (1, 2, 3)) + val(byq[b[0]])
    else:
        allp = [p for p in parts]
        ans = val(allp)
    if probs: return probs, None
    if ans != cover: probs.append(f"answered total {ans} != cover {cover}")
    return probs, ans
def ms_page(pid, p, prev):
    path = f"{w}/raw/{pid}_MS.txt"
    if not os.path.exists(path): return None
    pg = pages(path)
    # the mark scheme leaves out "Study Sources A and B (in the Sources Booklet)." and similar lead-ins: match on the question itself
    key = norm(re.sub(r"^(Study (Sources?|Interpretations?) [^.]*\.\s*)+", "", p["text"]))[:28]
    start = max(prev, 2)
    key2 = norm(p["text"])[:28]            # ... but some print it (November 2020 Paper 3 3(b))
    for pi in range(start, len(pg) + 1):
        t = norm(pg[pi - 1])
        if (key and key in t) or (key2 and key2 in t): return pi
    # fallback: the question number line on or after prev
    for pi in range(start, len(pg) + 1):
        if re.search(rf"(?m)^{p['q']} ", pg[pi - 1]): return pi
    return None
papers, allparts, fails = [], [], []
for e in cat:
    pid, code = e["id"], e["code"]
    parts, totals = split(pid, code)
    parts = fold(parts, totals)
    cover = mx.get(pid) or (32 if code[0] in "PB" else None)
    probs, ans = check(code, parts, totals, cover)
    prev = 2
    for p in parts:
        mp = ms_page(pid, p, prev)
        if mp is None: probs.append(f"MS page not found for {p['id']}")
        else: p["ms_page"] = mp; prev = mp
    ok = not probs
    papers.append(dict(id=pid, series=e["series"], code=code, cover=cover, ok=ok, nparts=len(parts), QP=e["QP"][0], MS=e["MS"][0] if e["MS"] else None, WRE=e["WRE"][0] if e["WRE"] else None))
    if probs: fails.append(f"{pid}: " + "; ".join(probs))
    for p in parts: allparts.append(dict(paper=pid, id=p["id"], marks=p["marks"], spag=p["spag"], page=p["page"], ms_page=p.get("ms_page"), opt=p["opt"], grp=p.get("grp"), bul=p["bul"], text=p["text"][:600], ok=ok))
json.dump(dict(papers=papers, parts=allparts), open(f"{w}/out.json", "w"), ensure_ascii=False, indent=1)
open(f"{w}/fails.txt", "w").write("\n".join(fails) + "\n")
print(len(papers), "papers;", sum(p["ok"] for p in papers), "pass;", len(allparts), "parts")
print("\n".join(fails))
