#!/usr/bin/env python3
"""hista_ocr.py — split OCR A-level History A (H505) papers. One unit = one option.
Y101-Y113 (50): Q1 four sources [30] + Q2 or Q3 [20]. Y201-Y224 (30): Q1 or Q2, each (a) [10] + (b)* [20].
Y301-Y321 (80): Q1 two passages [30] + any two of Q2-4 [25]. Checks: exact question pattern, marks, cover total, mark-scheme row
(label + the question's own first words). A paper whose mark scheme is not available keeps its questions without a mark-scheme page.
Usage (site root): hista_ocr.py"""
import re, json, os, collections
w = "_tmp/hista-ocr"; MK = re.compile(r"\[\s?(\d{1,2})\s?\]")
PAT = {"1": ([("1", 30), ("2", 20), ("3", 20)], 50), "2": ([("1(a)", 10), ("1(b)", 20), ("2(a)", 10), ("2(b)", 20)], 30), "3": ([("1", 30), ("2", 25), ("3", 25), ("4", 25)], 80)}
def norm(s): return re.sub(r"[^a-z]", "", s.lower())
# page 4 (Section B) of these two papers has no text layer: read from the page image, 22 Dec 2026
HAND = {"November2021_Y104": [("2", "How successfully did Henry IV overcome the problems which he faced?"), ("3", "‘The main reason for discontent in 1450 was the behaviour and actions of the Duke of Suffolk.’ How far do you agree?")],
        "November2021_Y113": [("2", "How successful were Conservative economic policies during the period from 1951 to 1964?"), ("3", "Assess the reasons why Thatcher won the 1979 election.")]}
MSHAND = {("November2021_Y311", "4"): 8}      # the row's number is lost in the text layer; the question is printed on page 8
papers, parts, fails = [], [], []
for P in json.load(open(f"{w}/catalogue.json"))["papers"]:
    pid, code, probs = P["id"], P["code"], []; pat, want = PAT[code[1]]
    pg = open(f"{w}/txt/{pid}_QP.txt", errors="replace").read().split("\f"); qs, cur, num = [], None, None
    cov = re.search(r"total mark for this paper is (\d+)", "\n".join(pg[:2]))
    blank = len(re.findall(r"\w", pg[0])) < 20 or "Time allowed" not in "\n".join(pg[:2])      # five covers are pictures: pattern and marks still checked
    if not (blank and not cov) and (not cov or int(cov.group(1)) != want): probs.append(f"cover {cov and cov.group(1)}")
    for pi, page in enumerate(pg, 1):
        if pi == 1: continue
        for ln in page.split("\n"):
            if re.search(r"Copyright Information|OCR is committed", ln): cur = None; break
            if len(qs) < len(pat):
                nid = pat[len(qs)][0]; q, a = nid[0], nid[2:3]
                rx = r"^\s{0,16}(?:" + q + r"\s?\*?\s*)" + ("?" if num == q else "") + r"\(\s?a\s?\)\s?\*?\s*(.*)$" if a == "a" else r"^\s{0,18}(?:" + q + r"\s*)?\(\s?b\s?\)\s?\*?\s*(.*)$" if a == "b" else r"^\s{0,16}" + q + r"\s?\*?\s{1,}((?![\d(])\S.*)$"
                if a == "a" and re.match(r"^\s{0,16}" + q + r"\s*$", ln): num = q      # 2024-25: the number on a line of its own
                m = re.match(rx, ln)
                if m and (cur is None or cur["marks"] is not None):
                    cur = dict(id=nid, page=pi, marks=None, text="", ln=ln); qs.append(cur); ln = m.group(1)
            if cur and cur["marks"] is None:
                mk = MK.search(ln); t = re.sub(r"\s+", " ", MK.sub("", ln)).strip()
                if t and "© OCR" not in t and "Turn over" not in t: cur["text"] += (" " if cur["text"] else "") + t
                if mk: cur["marks"] = int(mk.group(1))
    for i_, t_ in HAND.get(pid, []): qs.append(dict(id=i_, page=4, marks=20, text=t_))
    if [(q["id"], q["marks"]) for q in qs] != pat: probs.append(f"questions {[(q['id'], q['marks']) for q in qs]}")
    mf = f"{w}/txt/{pid}_MS.txt"
    if "MS" in P:
        L = [(pi, l) for pi, p in enumerate(open(mf, errors="replace").read().split("\f"), 1) for l in p.split("\n")]; k = 0
        for q in qs:
            a = q["id"][2:3]; n = q["id"][0]; key = norm(q["text"]); hit = None
            rx = re.compile(r"^\s{0,14}" + n + r"\s*\*?\s*" + (r"\.?\s*\(?\s?" + a + r"\s?\)?\s*\*?" if a else r"\*?") + r"(?=\s|$|[‘'“])")
            for i in range(k, len(L)):
                if rx.match(L[i][1]):
                    if a or re.match(r"^\s{0,14}" + n + r"\*?\s+(?:\S.*\s)?" + str(q["marks"]) + r"(?=\s{2,}|\s*$)", L[i][1]): hit = i; break      # number + letter rows are unambiguous and in order
                    near = norm(" ".join(l for _, l in L[max(0, i - 3):i + 6]))
                    if key[:14] in near or sum(x in near for x in re.findall(r"[a-z]{6,}", q["text"].lower())[:6]) >= 3: hit = i; break
            if hit is None:
                hit = next((i for i in range(k, len(L)) if key[:26] and key[:26] in norm(" ".join(l for _, l in L[i:i + 4]))), None)
                if hit is not None: q["ms_how"] = "wording"
            if hit is None and (pid, q["id"]) in MSHAND: q["ms_page"] = MSHAND[(pid, q["id"])]; continue
            if hit is None: probs.append(f"{q['id']} not in MS"); continue
            q["ms_page"] = L[hit][0]; k = hit + 1
    if probs: fails.append(f"{pid}: " + "; ".join(probs)[:330])
    ok = not probs; papers.append(dict(P, ok=ok))
    for q in qs: parts.append(dict(paper=pid, id=q["id"], marks=q["marks"], page=q["page"], ms_page=q.get("ms_page"), opt=code, text=q["text"], ok=ok, ms_how=q.get("ms_how")))
json.dump(dict(papers=papers, parts=parts), open(f"{w}/out.json", "w"), ensure_ascii=False, indent=1)
print(len(papers), "papers;", sum(p["ok"] for p in papers), "pass;", len(parts), "parts;", collections.Counter(p["ms_how"] for p in parts)); print("\n".join(fails))
