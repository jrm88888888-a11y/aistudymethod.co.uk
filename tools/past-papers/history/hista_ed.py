#!/usr/bin/env python3
"""hista_ed.py — split Pearson Edexcel A-level History (9HI0) papers. Questions end "(Total for Question N = 20 marks)".
Paper 1 (1A-1H): one option; EITHER 1 OR 2, EITHER 3 OR 4, 5 = 60. Paper 2 (2A-2H): two options (2X.1, 2X.2) on one paper; 1 or 2 by
option, then EITHER/OR for each option (3/4, 5/6) = 40. Paper 3: 30-33 one option (1; 2/3; 4/5), 34-39 two options (1 or 2; 3/4 or 5/6;
7/8 or 9/10) = 60. The option of every question comes from the "Option ..." heading printed above it. Checks: cover code; question
numbers 1..N with that exact option pattern; every question 20 marks; marks answered = the cover total; a mark-scheme page for each
question ("Question / Indicative content" table row). Pearson's candidates: the first copy that is a PDF with the right cover is used.
Usage (site root): hista_ed.py"""
import re, json, os, collections
w = "_tmp/hista-ed"
TOT = re.compile(r"\(Total for Question (\d+)\s*(?:=|is)\s*(\d+) marks\)", re.I)
def pages(p): return open(p, errors="replace").read().split("\f")
def pattern(code):
    if code[0] == "1": return {i: code for i in range(1, 6)}, 60
    a, b = code + ".1", code + ".2"
    if code[0] == "2": return {1: a, 2: b, 3: a, 4: a, 5: b, 6: b}, 40
    if code in ("30", "31", "32", "33"): return {i: code for i in range(1, 6)}, 60
    return {1: a, 2: b, 3: a, 4: a, 5: b, 6: b, 7: a, 8: a, 9: b, 10: b}, 60
papers, parts, fails, notes = [], [], [], []
for P in json.load(open(f"{w}/catalogue-raw.json"))["papers"]:
    pid, code, probs = P["id"], P["code"], []
    def pick(kind):
        for i, u in enumerate(P[kind]):
            f = f"{w}/txt/{pid}_{kind}{i or ''}.txt"
            if os.path.exists(f) and re.search(r"9HI0\s?/\s?" + code + r"\b|Option " + re.escape(code) + r"\b|9HI0_" + code, "\n".join(pages(f)[:3]), re.I): return u, f
        return None, None
    qu, qf = pick("QP"); mu, mf = pick("MS")
    if not qf: fails.append(f"{pid}: no usable question paper {[u.split('/')[-1] for u in P['QP']]}"); continue
    pat, want = pattern(code); pg = pages(qf); qs = []
    cov = re.search(r"total mark for this paper is (\d+)", pg[0] + pg[1], re.I)
    if not cov or int(cov.group(1)) != want: probs.append(f"cover total {cov and cov.group(1)}")
    opt, start = None, None
    for pi, page in enumerate(pg, 1):
        if pi == 1: continue
        for ln in page.split("\n"):
            ln = re.sub(r"\s{4,}(?:DO NOT WRITE.*)$", "", ln)
            m = re.match(r"^\s*Option\s+(\d[A-H]?(?:\d)?(?:\.\d)?)\s*:", ln)
            if m: opt = m.group(1)
            t = TOT.search(ln)
            if t:
                n = int(t.group(1))
                if start and start["n"] == n: qs.append(dict(q=n, id=str(n), marks=int(t.group(2)), page=start["page"], text=start["text"].strip(), opt=opt if "." in pat.get(n, "") else code))
                else: probs.append(f"Q{n} total without its start")
                start = None; continue
            m = re.match(r"^\s{0,8}(\d{1,2})\s+(\S.*)$", ln)
            if not m: m = re.match(r"^\s+(5)\s+(In the light of differing.*)$", ln)      # 2024-25 Paper 1: Question 5 is set far right
            if m and int(m.group(1)) == len(qs) + 1 and not re.match(r"\*P", m.group(2)) and (start is None) and re.search(r"[A-Za-z]{2}", m.group(2)): start = dict(n=int(m.group(1)), page=pi, text=m.group(2)); continue
            s_ = re.sub(r"\s+", " ", ln).strip()
            if start and pi == start["page"] and not re.search(r"(\. ?){6}", s_) and s_ and not s_.startswith("Explain your answer") and "*P" not in s_ and len(start["text"]) < 700: start["text"] += " " + s_
    got = {q["q"]: q["opt"] for q in qs}
    if got != pat: probs.append(f"questions/options {got}")
    if any(q["marks"] != 20 for q in qs): probs.append("a question is not 20 marks")
    if mf:
        mp = pages(mf); prev = 1
        for q in qs:
            hit = None
            for pi in range(prev, len(mp) + 1):
                ls = mp[pi - 1].split("\n")
                for i, l in enumerate(ls):
                    if re.match(r"^\s*Question\s+Indicative content", l) and any(re.match(r"^\s{0,10}" + str(q["q"]) + r"\.?(\s|$)", x) for x in ls[i + 1:i + 10]): hit = pi; break
                    if re.match(r"^\s{0,10}" + ("22" if (pid, q["q"]) == ("June2025_33", 2) else str(q["q"])) + r"\.?(\s|$)", l) and any("Answers will be credited" in x for x in ls[max(0, i - 4):i + 4]): hit = pi; break
                if hit: break
            if hit: q["ms_page"] = hit; prev = hit
            else: probs.append(f"Q{q['q']} not in MS")
    else: probs.append("no mark scheme")
    ok = not probs
    if probs: fails.append(f"{pid}: " + "; ".join(probs)[:300])
    e = dict(id=pid, series=P["series"], code=code, ok=ok, QP=qu)
    if mu: e["MS"] = mu
    if P["WRE"]: e["WRE"] = P["WRE"][0]
    d = re.search(r"\b((?:Mon|Tues|Wednes|Thurs|Fri|Satur)day \d+ \w+ 20\d\d)", pg[0]); e["printed"] = d.group(1) if d else re.search(r"©\s?(20\d\d)", pg[0]).group(1) if re.search(r"©\s?(20\d\d)", pg[0]) else ""
    papers.append(e)
    for q in qs: parts.append(dict(paper=pid, id=q["id"], marks=q["marks"], page=q["page"], ms_page=q.get("ms_page"), opt=q["opt"], text=q["text"], ok=ok))
json.dump(dict(papers=papers, parts=parts), open(f"{w}/out.json", "w"), ensure_ascii=False, indent=1)
open(f"{w}/fails.txt", "w").write("\n".join(fails) + "\n")
print(len(papers), "papers;", sum(p["ok"] for p in papers), "pass;", len(parts), "parts"); print("\n".join(fails))
print(collections.Counter((p["series"], p["printed"][-4:]) for p in papers))
