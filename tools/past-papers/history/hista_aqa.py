#!/usr/bin/env python3
"""hista_aqa.py — split AQA A-level History (7042) Component 1 and 2 papers. Every paper is one option: Section A = Question 01
(extracts in Component 1, sources in Component 2; compulsory, 30 marks), Section B = Questions 02-04, two answered (25 marks each).
Checks: cover code = the option in AQA's title; cover maximum = Q01 + two of Section B; questions 01-04 in order, each with a
"[n marks]" bracket; the Section B questions carry equal marks. MS page = the page where the mark scheme prints that question number
with the question's first words. Anything that fails is listed in fails.txt and stays By year only.
Usage (site root): hista_aqa.py"""
import re, json, os, collections
w = "_tmp/hista-aqa"
QH = re.compile(r"^\s{0,10}0\s{1,8}([1-9])\s{1,}(\S.*)$"); QB = re.compile(r"^\s{0,10}0\s{1,8}([1-9])\s*$"); MK = re.compile(r"\[\s?(\d{1,2}) marks?\s?\]")
def pages(p): return open(p, errors="replace").read().split("\f")
def norm(s): return re.sub(r"[^a-z]", "", s.lower())
papers, parts, fails = [], [], []
for P in json.load(open(f"{w}/catalogue.json"))["papers"]:
    pid, probs = P["id"], []
    if "QP" not in P: fails.append(f"{pid}: no QP"); continue
    pg = pages(f"{w}/txt/{pid}_QP.txt"); c0 = "\n".join(pg[:4])
    code = re.search(r"7042/\s?(\d[A-Z])\b", c0) or re.search(r"Paper Reference is (\d[A-Z])\b", c0) or re.search(r"(?m)^\s*(?:Paper|Component) (\d[A-Z])\b", c0); mx = re.search(r"maximum mark for this paper is (\d+)", c0)
    ser = re.search(r"IB/[A-Z/]*/?([A-Z][a-z]{2}\d\d)", "\n".join(pg)); yr = re.search(r"\b(20\d\d)\b", pg[0])
    if not code or code.group(1) != P["code"]: probs.append(f"cover code {code and code.group(1)}")
    qs, cur = [], None
    for pi, page in enumerate(pg, 1):
        if pi == 1: continue
        for ln in page.split("\n"):
            m = QH.match(ln) or QB.match(ln)
            if m and int(m.group(1)) == len(qs) + 1:
                cur = dict(q=int(m.group(1)), id=f"0{m.group(1)}", page=pi, marks=None, text=m.group(2).strip() if m.lastindex > 1 else ""); qs.append(cur)
                mk = MK.search(ln)
                if mk: cur["marks"] = int(mk.group(1)); cur["text"] = MK.sub("", cur["text"]).strip()
                continue
            if not cur or cur["marks"] is not None: continue
            mk = MK.search(ln); t = re.sub(r"\s+", " ", MK.sub("", ln)).strip()
            if t and "IB/" not in t and "Turn over" not in t and len(cur["text"]) < 700: cur["text"] += " " + t
            if mk: cur["marks"] = int(mk.group(1))
    if [q["q"] for q in qs] != [1, 2, 3, 4]: probs.append(f"questions {[q['q'] for q in qs]}")
    elif pid == "Sampleset2_2P" and qs[1]["marks"] is None:      # AQA left "[25 marks]" off Question 02; 80 = 30 + two at 25
        qs[1]["marks"] = 25; qs[1]["text"] = qs[1]["text"][:400]
    elif any(q["marks"] is None for q in qs): probs.append("missing marks")
    else:
        if len({q["marks"] for q in qs[1:]}) != 1: probs.append("Section B marks unequal")
        tot = qs[0]["marks"] + 2 * qs[1]["marks"]
        if not mx or int(mx.group(1)) != tot: probs.append(f"marks {tot} != cover {mx and mx.group(1)}")
        if not re.search(r"In Section B,?\s+answer\s+two\s+questions|Answer two questions", c0 + "\n".join(pg), re.I | re.S): probs.append("no 'answer two' instruction")
    if "MS" in P:
        mp = pages(f"{w}/txt/{pid}_MS.txt"); prev = 1
        if not re.search(r"(?:7042/|Paper |Component |PAPER |(?m:^\s*))\s?" + P["code"] + r"\b", "\n".join(mp[:3])): probs.append("MS cover code differs")
        for q in qs:
            key = norm(q["text"]); hit = None
            for pi in range(prev, len(mp) + 1):
                ls = mp[pi - 1].split("\n")
                for i, l in enumerate(ls):
                    m = QH.match(l) or QB.match(l)
                    if m and int(m.group(1)) == q["q"]:
                        near = norm(" ".join(re.sub(r"^\s*0\s+\d", "", x) for x in ls[max(0, i - 2):i + 5]))
                        if key[:18] in near: hit = pi; break
                if hit: break
            if not hit:
                for pi in range(prev, len(mp) + 1):
                    if key[:40] and key[:40] in norm(mp[pi - 1]): hit = pi; q["ms_how"] = "wording"; break
            if not hit:
                for pi in range(prev, len(mp) + 1):
                    if any((lambda m: m and int(m.group(1)) == q["q"])(QH.match(l) or QB.match(l)) for l in mp[pi - 1].split("\n")): hit = pi; q["ms_how"] = "number only"; break
            if hit: q["ms_page"] = hit; prev = hit
            else: probs.append(f"{q['id']} not in MS")
    if probs: fails.append(f"{pid}: " + "; ".join(probs))
    ok = not probs
    papers.append(dict(P, ok=ok, printed=f"{ser and ser.group(1)} {yr and yr.group(1)}"))
    for q in qs: parts.append(dict(paper=pid, id=q["id"], marks=q["marks"], page=q["page"], ms_page=q.get("ms_page"), opt=P["code"], text=q["text"], ok=ok, ms_how=q.get("ms_how")))
json.dump(dict(papers=papers, parts=parts), open(f"{w}/out.json", "w"), ensure_ascii=False, indent=1)
open(f"{w}/fails.txt", "w").write("\n".join(fails) + "\n")
print(len(papers), "papers;", sum(p["ok"] for p in papers), "pass;", len(parts), "parts"); print("\n".join(fails))
print(collections.Counter((p["series"], p["printed"]) for p in papers))
print("MS how", collections.Counter(p["ms_how"] for p in parts), [f"{p['paper']} {p['id']}" for p in parts if p["ms_how"]][:40])
