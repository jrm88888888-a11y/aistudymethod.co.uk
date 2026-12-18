#!/usr/bin/env python3
"""hist_aqa.py — split AQA GCSE History (8145) option question papers into questions and find each question's mark-scheme page.
Reads txt/<id>_QP.txt and txt/<id>_MS.txt (pdftotext -layout; pages split on form feeds); odd section-level files are mapped
to their option from the cover (AQA-81451B-QP-JUN25 = 1B/B; AQA-81452A-QP-JUN25 = 2B/A). Writes out.json and fails.txt.
Every AQA option paper is one option, all questions compulsory ("Answer all four questions" checked on the cover).
Checks: questions 01-04 in order, each with a "[n marks]" bracket; "[SPaG n marks]" counted separately;
sum(marks) + SPaG = the cover's maximum mark. MS page: the page where the mark scheme prints the question (matched by
its first words, after the general guidance)."""
import re, json, sys, os
w = sys.argv[1]
raw = json.load(open(f"{w}/catalogue-raw.json"))
mx = json.load(open(f"{w}/maxmarks.json"))
ODD = {"1B": "1BB", "2A": "2BA"}          # confirmed on the covers, 17 Dec 2026
# AQA's covers for these two Sample set 2 papers print "maximum mark 44", but neither paper assesses SPaG (no SPaG line on the cover
# or at any question), the questions add to 40, and the specification gives 40 for every Paper 1 Section A and Paper 2 Section B
# option (the other Sample set 2 papers of those sections print 40). Checked against 40; reported in HANDOVER.md.
COVER_ERR = {"Sampleset2_1AC": 40, "Sampleset2_2BD": 40}
cat = {}
for k, v in raw["cat"].items():
    s, c = k.split("|"); cat[(s, c)] = dict(v)
for o in raw["odd"]:
    c = ODD[o["sect"]]; e = cat.setdefault((o["series"], c), {})
    assert "QP" not in e, (o, e); e["QP"] = o["url"]; e["_odd"] = f"odd_{o['sect']}_{o['series'].replace(' ', '')}"
def pages(p): return open(p, errors="replace").read().split("\f")
def norm(s): return re.sub(r"[^a-z]", "", s.lower())
QH = re.compile(r"^\s{0,8}0\s{1,6}([1-9])\s{2,}(\S.*)$")
MK = re.compile(r"\[(\d{1,2}) marks?\]")
SP = re.compile(r"\[SPaG:? (\d) marks?\]")
SER = {"June 2022": "June2022", "June 2023": "June2023", "June 2024": "June2024", "June 2025": "June2025", "November 2020": "November2020",
       "November 2021": "November2021", "Sample set 1": "Sampleset1", "Sample set 2": "Sampleset2"}
papers, parts, fails = [], [], []
for (s, c), v in sorted(cat.items()):
    pid = f"{SER[s]}_{c}"
    if "QP" not in v: fails.append(f"{pid}: no QP on AQA's page (not in topic index)"); continue
    tid = v.get("_odd", pid)
    pg = pages(f"{w}/txt/{tid}_QP.txt")
    cover = mx.get(pid) if not v.get("_odd") else int(re.search(r"maximum mark for this paper is (\d+)", pg[0]).group(1))
    probs = []
    if pid in COVER_ERR: cover = COVER_ERR[pid]
    an = re.search(r"Answer\s+all\s+(four|six)\s+questions", pg[0], re.I)
    nq = {"four": 4, "six": 6}[an.group(1).lower()] if an else None
    if not an: probs.append("cover does not say 'Answer all four/six questions'")
    qs, cur = [], None
    for pi, page in enumerate(pg, 1):
        if pi == 1: continue
        for ln in page.split("\n"):
            m = QH.match(ln)
            if m and int(m.group(1)) == len(qs) + 1:
                cur = dict(q=int(m.group(1)), id=f"0{m.group(1)}", page=pi, marks=None, spag=0, text=re.sub(r"\s{2,}(box|Do not write.*)$", "", m.group(2)).strip()); qs.append(cur); continue
            if not cur: continue
            sp = SP.search(ln)
            if sp: cur["spag"] = int(sp.group(1)); continue
            mk = MK.search(ln)
            if mk and cur["marks"] is None: cur["marks"] = int(mk.group(1)); continue
            if cur["marks"] is None and len(cur["text"]) < 600:
                t = re.sub(r"\s{3,}.*$", "", ln.strip())
                if t and not t.startswith("*") and "IB/M/" not in t: cur["text"] += " " + t
    if [q["q"] for q in qs] != list(range(1, (nq or 4) + 1)): probs.append(f"questions found {[q['q'] for q in qs]}")
    if any(q["marks"] is None for q in qs): probs.append("a question has no [n marks]")
    tot = sum((q["marks"] or 0) + q["spag"] for q in qs)
    if tot != cover: probs.append(f"marks {tot} != cover {cover}")
    msp = f"{w}/txt/{pid}_MS.txt"
    if os.path.exists(msp):
        mpg = pages(msp); prev = 2
        for q in qs:
            key = norm(q["text"])[:30]; found = None
            for pi in range(prev, len(mpg) + 1):
                for ln in mpg[pi - 1].split("\n"):
                    m = QH.match(ln)
                    if m and int(m.group(1)) == q["q"] and (norm(m.group(2))[:12] == key[:12] or not key): found = pi; break
                if found: break
            if not found:
                for pi in range(prev, len(mpg) + 1):
                    if any((lambda m: m and int(m.group(1)) == q["q"])(QH.match(l)) for l in mpg[pi - 1].split("\n")): found = pi; break
            if not found: probs.append(f"MS page not found for {q['id']}")
            else: q["ms_page"] = found; prev = found
    ok = not probs
    if probs: fails.append(f"{pid}: " + "; ".join(probs))
    papers.append(dict(id=pid, series=s, code=c, cover=cover, ok=ok, QP=v["QP"], MS=v.get("MS"), INS=v.get("INS"), WRE=v.get("WRE"), odd=v.get("_odd")))
    for q in qs: parts.append(dict(paper=pid, id=q["id"], marks=q["marks"], spag=q["spag"], page=q["page"], ms_page=q.get("ms_page"), opt=c, text=q["text"][:600], ok=ok))
json.dump(dict(papers=papers, parts=parts), open(f"{w}/out.json", "w"), ensure_ascii=False, indent=1)
open(f"{w}/fails.txt", "w").write("\n".join(fails) + "\n")
print(len(papers), "papers;", sum(p["ok"] for p in papers), "pass;", len(parts), "parts"); print("\n".join(fails))
