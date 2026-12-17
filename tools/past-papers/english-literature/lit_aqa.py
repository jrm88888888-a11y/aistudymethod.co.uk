#!/usr/bin/env python3
"""lit_aqa.py — AQA GCSE English Literature 8702: one row per question, filed under its set text.
Set text from the QP's own contents table (text -> question numbers -> page). Marks from the "[30 marks]" / "AO4 [4 marks]"
brackets between one question and the next. MS page = page printing "Question N" (or "Questions N–M").
Checks: every question in a section carries the same marks; one question per section (both unseen questions) = cover total.
Usage: lit_aqa.py <workdir with items.json, txt/> -> out.json, fails.txt"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from lit_texts import key_for
w = sys.argv[1]
items = json.load(open(f"{w}/items.json"))
def pages(fn): return open(f"{w}/txt/{fn}").read().split("\f")
cat = {}
for f, i in items.items():
    F = f.upper()
    m = re.match(r"AQA-8702(1[MNP]?|2)-(W-)?(QP|MS)-(JUN|NOV)(\d\d)(-CR)?\.PDF$", F)
    if m: cat.setdefault((("June " if m.group(4) == "JUN" else "November ") + "20" + m.group(5), m.group(1)), {})[m.group(3)] = (f, i["url"]); continue
    m = re.match(r"AQA-8702(1|2)-(SQP|SMS)", F)
    if m: cat.setdefault(("Sample set 1", m.group(1)), {})["QP" if m.group(2) == "SQP" else "MS"] = (f, i["url"])
ROW = re.compile(r"^\s*(?P<name>\S.*?)?\s{2,}(?P<q>\d{1,2}(?:\.\d)?(?:\s*[–-]\s*\d{1,2})?)\s{2,}(?P<pg>\d{1,2})(?:\s*[–-]\s*\d{1,2})?\s*$")
out, fails = dict(papers=[], parts=[]), []
for (series, pc), v in sorted(cat.items()):
    if "QP" not in v: fails.append(f"{series} {pc}: no QP"); continue
    pid = f"{series.replace(' ', '')}_{pc}"
    qp = pages(v["QP"][0].rsplit(".", 1)[0] + ".txt")
    cover = int(re.search(r"maximum mark for this paper is (\d+)", qp[0]).group(1))
    # ---- contents table (pages 1-3)
    rows, sec = [], None
    for ln in "\n".join(qp[:3]).splitlines():
        if re.search(r"Questions?\s+Page|^\s*SECTION [ABC]\s*$|Unseen poetry", ln):
            if re.search(r"Unseen", ln): sec = "unseen"
            elif re.search(r"Shakespeare", ln): sec = "shakespeare"
            elif re.search(r"novel", ln): sec = "novel"
            elif re.search(r"Modern", ln): sec = "modern"
            elif re.search(r"Poetry", ln): sec = "poetry"
        m = ROW.match(ln)
        if not m: continue
        name = (m.group("name") or "").strip()
        if sec == "unseen" or re.search(r"Unseen", name): key = "unseen"; sec = "unseen"
        else:
            key = key_for(re.split(r"\s{2,}", name)[-1]) if name else None
            if not key: fails.append(f"{pid}: contents row not matched: {ln.strip()}"); continue
        qs = m.group("q").replace(" ", "")
        if "–" in qs or "-" in qs:
            a, b = re.split(r"[–-]", qs); qn = [str(x) for x in range(int(a), int(b) + 1)]
        else: qn = [qs]
        for q in qn: rows.append(dict(q=q, key=key, sec=("unseen" if key == "unseen" else sec), page=int(m.group("pg"))))
    # unseen: x.1 listed, x.2 follows
    if any(r["q"].endswith(".1") for r in rows) and not any(r["q"].endswith(".2") for r in rows):
        r1 = next(r for r in rows if r["q"].endswith(".1")); rows.append(dict(r1, q=r1["q"][:-1] + "2", page=None))
    secs = {}
    for r in rows:
        if r["sec"] is None: r["sec"] = "shakespeare" if r["key"] in ("macbeth","romeojuliet","tempest","merchant","muchado","juliuscaesar") else "?"
    # ---- marks: walk the QP from page 4, cutting at each question header
    text = "\n".join(f"\x00PAGE{i+1}\x00\n" + p for i, p in enumerate(qp))
    def qhead(q):
        a, b = (q.split(".") + [None])[:2]; z = a.zfill(2)
        tail = (r"\s*\.\s*" + b) if b else r"(?!\s*\.\s*\d)"
        return re.compile(r"^\s{0,8}" + z[0] + r"\s{0,8}" + z[1] + tail + r"(?:\s{2,}\S|\s*$)", re.M)
    # find start offsets in order
    pos, start = [], text.find("\x00PAGE4\x00")
    for r in rows:
        pg = r["page"]
        lo = text.find(f"\x00PAGE{pg}\x00") if pg else start
        m = qhead(r["q"]).search(text, max(lo, start))
        if not m: fails.append(f"{pid}: Q{r['q']} header not found"); r["off"] = None; continue
        r["off"] = m.start(); start = m.start() + 1
    good = [r for r in rows if r.get("off") is not None]
    for i, r in enumerate(good):
        seg = text[r["off"]: good[i + 1]["off"] if i + 1 < len(good) else len(text)]
        mk = [int(x) for x in re.findall(r"\[(\d+) marks?\]", seg)]
        if not mk: fails.append(f"{pid}: Q{r['q']} no marks"); continue
        r["marks"] = sum(mk)
        r["qpage"] = int(re.findall(r"\x00PAGE(\d+)\x00", text[:r["off"]])[-1])
        if r["page"] and r["qpage"] != r["page"]: fails.append(f"{pid}: Q{r['q']} header on PDF page {r['qpage']}, contents says {r['page']}")
    # ---- MS pages
    ms = pages(v["MS"][0].rsplit(".", 1)[0] + ".txt") if "MS" in v else None
    for r in good:
        if ms is None: continue
        z = r["q"] if "." in r["q"] else r["q"]
        pat = re.compile(r"^\s*Question\s+0?" + re.escape(z.lstrip("0") if "." not in z else z.lstrip("0")) + r"\s*$", re.M)
        hit = [i + 1 for i, p in enumerate(ms) if pat.search(p)]
        if not hit:   # 2021/22 1P style "Questions 01–02"
            hit = [i + 1 for i, p in enumerate(ms) if re.search(r"^\s*Question\s+0?" + re.escape(z.lstrip("0")) + r"\b", p, re.M)]
        if hit: r["ms_page"] = hit[0]
        else: fails.append(f"{pid}: Q{r['q']} MS page not found")
    # ---- checks
    bysec = {}
    for r in good:
        if "marks" in r: bysec.setdefault(r["sec"], []).append(r["marks"])
    tot = 0; ok = True
    for s, mm in bysec.items():
        if s == "unseen": tot += sum(mm)
        else:
            if len(set(mm)) != 1: fails.append(f"{pid}: section {s} marks differ {mm}"); ok = False
            tot += max(mm)
    if tot != cover: fails.append(f"{pid}: one per section = {tot}, cover {cover}"); ok = False
    if len(good) != len(rows) or any("marks" not in r or ("MS" in v and "ms_page" not in r) for r in good): ok = False
    label = pc
    out["papers"].append(dict(id=pid, series=series, paper=pc, comp="", label=label, tier="", QP=v["QP"][1], **({"MS": v["MS"][1]} if "MS" in v else {}), ok=ok, cover=cover, nq=len(rows)))
    for r in good:
        if "marks" in r:
            qid = r["q"] if "." in r["q"] else r["q"].zfill(2)
            if "." in qid: qid = qid.split(".")[0].zfill(2) + "." + qid.split(".")[1]
            out["parts"].append(dict(paper=pid, id=qid, marks=r["marks"], page=r["qpage"], ms_page=r.get("ms_page"), spec=[r["key"]], sec=r["sec"]))
json.dump(out, open(f"{w}/out.json", "w"), indent=1)
open(f"{w}/fails.txt", "w").write("\n".join(fails) + "\n")
for p in out["papers"]: print(p["id"], "OK" if p["ok"] else "FAIL", p["cover"], p["nq"], sum(x["marks"] for x in out["parts"] if x["paper"] == p["id"]))
print("\n".join(fails))
