#!/usr/bin/env python3
"""ccea_pipeline.py — builds a Past Papers data file for one CCEA GCSE qualification.

Modelled on ocr_pipeline.py. CCEA's own past-papers page lists its files from a JSON index that scripts
cannot fetch (the site refuses them), so the catalogue is a text file of the file names, read from that
index in a browser (tools/past-papers/ccea/catalogue-<course>.txt). The PDFs themselves download normally.

CCEA question papers number questions "1" with parts "(a)", "(i)" and marks "[3]" at the end of a line;
mark schemes print "1    (a) (i)" in the left margin. CCEA mark schemes carry no specification
references, so every part is left untagged here (topics are added afterwards by a model).

Checks per paper (all must pass, or the paper is By year only):
  - part marks add up to the cover's "The total mark for this paper is N";
  - every part has a mark; no part carries more than --max-part marks;
  - every part has a mark-scheme page that shows its label; every label the mark scheme shows is a part.

Usage (from the site root):
  python3 tools/past-papers/ccea/ccea_pipeline.py --course physics-gcse-ccea --qual 575 \
     --subject-path "GCSE%20Physics%20%282017%29" --spec-code 1210 \
     --catalogue tools/past-papers/ccea/catalogue-physics-gcse.txt --units tools/past-papers/ccea/units-physics-gcse.json \
     --work _tmp/ccea-physics-gcse --tag-units 1,2 --out classcraft/_data/past-papers/physics-gcse-ccea.json --built "10 December 2026"
"""
import argparse, json, os, re, subprocess, urllib.parse
ap = argparse.ArgumentParser()
for k in ("course", "subject_path", "spec_code", "catalogue", "units", "work", "out", "source"):
    ap.add_argument("--" + k.replace("_", "-"), required=True)
ap.add_argument("--built", default="")
ap.add_argument("--tag-units", default="1,2", help="units whose written papers go into the topic index")
ap.add_argument("--max-part", type=int, default=6)
A = ap.parse_args()
BASE = "https://ccea.org.uk/downloads/docs/Past-Papers/cleared/GCSE/" + A.subject_path + "/{y}-Summer/Standard/0/"
os.makedirs(f"{A.work}/pdf", exist_ok=True); os.makedirs(f"{A.work}/txt", exist_ok=True)

# 1. catalogue
papers = {}
for f in open(A.catalogue, encoding="utf-8"):
    f = f.rstrip("\n")
    if not f or f.startswith("#"): continue
    y = re.search(r"Summer(\d{4})", f).group(1)
    tier = "Foundation" if "Foundation Tier" in f else "Higher"
    unit = re.search(r"Unit (\d)", f).group(1)
    bk = re.search(r"Booklet ([AB])", f); bk = bk.group(1) if bk else ""
    kind = "MS" if f.endswith("-MS.pdf") else "QP"
    pid = f"Summer{y}_{unit}{bk}{tier[0]}"
    p = papers.setdefault(pid, dict(id=pid, series=f"Summer {y}",
                                    comp="Unit 3 Booklet" if bk else "Unit", paper=bk or unit,
                                    label=(f"Unit 3{bk} " if bk else f"Unit {unit}") + tier[0], tier=tier))
    p[kind] = BASE.format(y=y) + urllib.parse.quote(f)
    p["_file_" + kind] = f"{A.work}/pdf/{y}_U{unit}{bk}{tier[0]}_{kind}.pdf"
papers = [papers[k] for k in sorted(papers)]
print(len(papers), "papers in the catalogue")

# 2. download + text (idempotent)
for p in papers:
    for t in ("QP", "MS"):
        if t not in p: continue
        pdf = p["_file_" + t]; txt = pdf.replace("/pdf/", "/txt/")[:-4] + ".txt"
        if not os.path.exists(pdf) or subprocess.run(["pdfinfo", pdf], capture_output=True).returncode:
            subprocess.run(["curl", "-s", "--retry", "3", "-m", "120", "-o", pdf, p[t]], check=True)
        if not os.path.exists(txt): subprocess.run(["pdftotext", "-layout", pdf, txt], check=True)
        p["_txt_" + t] = txt

def cid(q, a=None, r=None): return f"{int(q):02d}" + (f"({a})" if a else "") + (f"({r})" if r else "")
RL = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"]
QN = re.compile(r"^\s{0,4}(\d{1,2})(?:\s{2,}(?=[A-Z(‘“\d])|\s*$)")
PT = re.compile(r"^\s{0,12}(?:(\d{1,2})\s*)?\(([a-z]|i{2,3}|iv|vi{0,3}|ix|x)\)(?:\s*\(([ivx]{1,4})\))?(?=\s|$)")
RO = re.compile(r"^\s{0,20}\((i{1,3}|iv|vi{0,3}|ix|x)\)(?=\s|$)")
MK = re.compile(r"\[(\d{1,2})\]\s*$")

def label_step(state, line):
    """Advance the (q, a, r) state on one line; returns the new part id or None.
    A number is accepted only as the next question; a letter only as "a" or the next letter;
    a numeral only as "i" or the next numeral. Anything else is answer text, a unit or a label."""
    q, a, r = state
    pm = PT.match(line); rm = RO.match(line); qm = QN.match(line)
    if pm:
        n = int(pm.group(1)) if pm.group(1) else q
        if pm.group(1) and n != q + 1 and not (n == q and q): return None
        x, y = pm.group(2), pm.group(3)
        nxt = "a" if (n != q or not a) else chr(ord(a) + 1)
        if x == nxt or (x == a and y and n == q):
            if n != q: r = None
            q, a = n, x
            if y:
                if not (y == "i" or (r in RL and RL.index(r) + 1 < len(RL) and y == RL[RL.index(r) + 1])): return None
                r = y
            else: r = None
            state[:] = [q, a, r]; return cid(q, a, r)
        if x in RL and not y and a and n == q and (x == "i" or (r in RL and x == RL[RL.index(r) + 1])):
            state[:] = [q, a, x]; return cid(q, a, x)
        # a question whose parts are numbered "(i)", "(ii)" directly, with no letters: "3   (i) Scales…"
        if x in RL and not y and (n == q + 1 or (n == q and not a)) and (x == "i" if n != q else (x == "i" or (r in RL and x == RL[RL.index(r) + 1]))):
            state[:] = [n, None, x]; return cid(n, None, x)
        return None
    if rm and q:
        x = rm.group(1)
        if x == "i" or (r in RL and RL.index(r) + 1 < len(RL) and x == RL[RL.index(r) + 1]):
            state[:] = [q, a, x]; return cid(q, a, x)
        return None
    if qm and int(qm.group(1)) == q + 1:
        state[:] = [q + 1, None, None]; return cid(q + 1)
    return None

# Some papers carry stale marks in white text beneath the printed ones ("[5]" in white above a printed "[4]");
# pdftotext keeps them. pdfplumber gives each "[n]" with its fill colour, top to bottom on the page; when the
# count matches the text layer's line-end marks, white ones are ignored.
VISIBLE = {}
def white(c):
    c = tuple(c or ())
    return c in ((1,), (1.0,), (1, 1, 1), (1.0, 1.0, 1.0), (0, 0, 0, 0), (0.0, 0.0, 0.0, 0.0))
def read_visibility(pdf, txt):
    import pdfplumber
    pages = open(txt, encoding="utf-8").read().split("\f")
    with pdfplumber.open(pdf) as doc:
        for pi, pg in enumerate(doc.pages, 1):
            cs = pg.chars; found = []
            for i in range(len(cs) - 2):
                if cs[i]["text"] == "[" and cs[i + 1]["text"].isdigit():
                    j = i + 1
                    while j < len(cs) and cs[j]["text"].isdigit(): j += 1
                    if j < len(cs) and cs[j]["text"] == "]":
                        found.append((round(cs[i]["top"]), cs[i]["x0"], not white(cs[i + 1].get("non_stroking_color"))))
            found.sort()
            n_txt = sum(1 for l in (pages[pi - 1].split("\n") if pi <= len(pages) else []) if MK.search(l))
            # only marks at the right edge (line ends) are counted in the text; keep the same subset
            right = [f for f in found if f[1] > pg.width * 0.6]
            if len(right) == n_txt and not all(f[2] for f in right):
                VISIBLE[(txt, pi)] = [f[2] for f in right]

# 3. question papers: page 1 is the cover; the rest are split by labels; marks "[n]" at line ends
def split_qp(path):
    pages = open(path, encoding="utf-8").read().split("\f"); parts = []; cur = None; st = [0, None, None]
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        vis = VISIBLE.get((path, pi)); mi = 0
        for li, line in enumerate(pg.split("\n")):
            nid = label_step(st, line)
            if nid and not any(x["id"] == nid for x in parts):
                cur = dict(id=nid, page=pi, marks=None); parts.append(cur)
            mk = MK.search(line)
            if mk:
                shown = vis[mi] if vis else True; mi += 1
                if cur is not None and shown: cur["marks"] = (cur["marks"] or 0) + int(mk.group(1))
    # a heading with its own sub-parts and no marks of its own ("2 (a)" above "(i)") is not a part
    return [p for p in parts if p["marks"] or not any(x["id"] != p["id"] and x["id"].startswith(p["id"]) for x in parts)]

# 4. mark schemes: the same labels in the left margin, after the general marking instructions
def ms_pages(path, ids):
    page, seen = {}, []; st = [0, None, None]; started = False
    for pi, pg in enumerate(open(path, encoding="utf-8").read().split("\f"), 1):
        lines = pg.split("\n")
        # "1   (i) Wavelength…" with its "(a)" pushed onto the next line: "1 (a) (i)"
        for li in range(len(lines) - 2):
            m = re.match(r"^(\s{0,4}\d{1,2}\s+)\((i)\)", lines[li])
            nx = next((j for j in (li + 1, li + 2) if lines[j].strip()), None)
            if m and nx is not None and re.match(r"^\s{0,8}\(a\)(?=\s|$)", lines[nx]):
                lines[li] = m.group(1) + "(a) (i)" + lines[li][m.end():]
                lines[nx] = re.sub(r"\(a\)", "   ", lines[nx], count=1)
        for line in lines:
            if not started:
                if re.match(r"^\s{0,4}1(?:\s+\(a\)|\s{2,}\S)", line) and pi > 1: started = True
                else: continue
            nid = label_step(st, line)
            if not nid: continue
            seen.append(nid)
            k = nid if nid in ids else next((i for i in ids if nid.startswith(i)), None)   # MS splits a part
            if k: page.setdefault(k, pi)
            for i in ids:                                                                   # MS shows a heading only
                if i.startswith(nid) and i not in page and nid not in ids: page.setdefault(i, pi)
    return page, seen

tag_units = set(A.tag_units.split(","))
all_parts, failed, partial = [], [], []
for p in papers:
    if p["comp"] != "Unit" or p["paper"] not in tag_units: continue
    if "MS" not in p: failed.append((p["id"], ["no mark scheme on CCEA's page"])); continue
    read_visibility(p["_file_QP"], p["_txt_QP"])
    hidden = sum(v.count(False) for (t, _), v in VISIBLE.items() if t == p["_txt_QP"])
    if hidden: print("NOTE", p["id"], f"{hidden} white (unprinted) mark(s) ignored")
    parts = split_qp(p["_txt_QP"]); ids = [x["id"] for x in parts]
    page, seen = ms_pages(p["_txt_MS"], ids)
    # the mark scheme leaves a part unlabelled (a table answer under "(ii)" serving "(iii)"): when the parts either
    # side of it in the same question sit on the same mark-scheme page, it is on that page too
    between = set()
    for i, x in enumerate(ids):
        if x in page or i == 0 or i == len(ids) - 1: continue
        a_, b_ = ids[i - 1], ids[i + 1]
        if a_[:2] == x[:2] == b_[:2] and page.get(a_) and page.get(a_) == page.get(b_):
            page[x] = page[a_]; between.add(x)
    cover = open(p["_txt_QP"], encoding="utf-8").read().split("\f")[0]
    mx = re.search(r"total mark for this paper is (\d+)", cover); target = int(mx.group(1)) if mx else None
    total = sum(x["marks"] or 0 for x in parts)
    probs = []
    if total != target: probs.append(f"marks add to {total}, cover says {target}")
    for x in parts:
        if not x["marks"]: probs.append(f"{x['id']} has no mark")
        elif x["marks"] > A.max_part: probs.append(f"{x['id']} has {x['marks']} marks")
        if x["id"] not in page: probs.append(f"{x['id']} has no MS page")
    for k in dict.fromkeys(seen):
        if k not in ids and not any(i.startswith(k) or k.startswith(i) for i in ids):
            probs.append(f"mark scheme has {k}, question paper split does not")
    if probs:
        if any(m.startswith("marks add") for m in probs): failed.append((p["id"], probs[:6])); continue
        badq = {m.split()[0][:2] if not m.startswith("mark scheme has") else m.split()[3][:2] for m in probs}
        keep = [x for x in parts if x["id"][:2] not in badq]
        dropped = [x["id"] for x in parts if x["id"][:2] in badq]
        partial.append((p["id"], dropped, probs[:6])); p["partial"] = dropped; parts = keep
    for x in parts:
        all_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=page[x["id"]], spec=[],
                              **({"ms_how": "unlabelled in the mark scheme; page taken from the parts either side"} if x["id"] in between else {})))
        if x["id"] in between: print("NOTE", p["id"], x["id"], "mark-scheme page from its neighbours")

units = json.load(open(A.units, encoding="utf-8"))
for p in papers:
    if p.get("_qcheck"): print("NOTE", p["id"], p["_qcheck"])
    for k in [k for k in p if k.startswith("_")]: del p[k]
data = dict(course=A.course, level="GCSE", subject=units["subject"], board="CCEA", spec=A.spec_code, unit_prefix="",
            source=A.source, tagging="", built=A.built, units=units["units"], papers=papers, parts=all_parts)
json.dump(data, open(A.out, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
print(f"{len(all_parts)} parts from {len({x['paper'] for x in all_parts})} papers")
for f in failed: print("LEFT OUT of topic index:", f)
for f in partial: print("PARTIAL (parts dropped):", f)
