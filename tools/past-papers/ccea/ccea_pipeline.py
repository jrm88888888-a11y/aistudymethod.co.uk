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
ap.add_argument("--scheme", default="sci3", choices=["sci3", "da", "maths", "gce"])
ap.add_argument("--level", default="GCSE")
ap.add_argument("--loose-qn", action="store_true", help="maths: a question number may be followed by any text (\"1   q = 5i + 2j\")")
A = ap.parse_args()
BASE = "https://ccea.org.uk/downloads/docs/Past-Papers/cleared/GCSE/" + A.subject_path + "/{y}-Summer/Standard/0/"
os.makedirs(f"{A.work}/pdf", exist_ok=True); os.makedirs(f"{A.work}/txt", exist_ok=True)

# 1. catalogue
papers = {}
SERIES = {"S": "Summer", "N": "November", "M": "March", "J": "January", "R": "Summer Reserve"}
UNKNOWN = []
def classify(title):
    """Title (as CCEA's index gives it) → (unit key, booklet, tier), or None for files that are not papers.
    unit key: GCSE sciences "1"/"2"/"3"; Double Award "B1"…"P2" or "7 Biology"; Maths "M1"…"M8" (+ paper "1"/"2");
    GCE "AS 1"…"A2 3"."""
    t = re.sub(r"\s+", " ", title.replace("(MS)", "")).strip()
    tier = "Foundation" if t.startswith("Foundation") else "Higher" if t.startswith("Higher") else ""
    bk = re.search(r"Booklet ([AB])", t); bk = bk.group(1) if bk else ""
    if A.scheme == "sci3":
        m = re.search(r"Uni?t (\d)", t); return (m.group(1), bk, tier) if m else None
    if A.scheme == "da":
        m = re.search(r"Unit 7\W+(Biology|Chemistry|Physics)?", t)
        if m: return (("7 " + m.group(1)) if m.group(1) else "7 ?", bk, tier)
        m = re.search(r"\b([BCP])([12])\b", t)
        if m: return (m.group(1) + m.group(2), "", tier)
        m = re.search(r"Unit 1: (Biology|Chemistry|Physics)", t)
        if m: return (m.group(1)[0] + "1", "", tier)
        return None
    if A.scheme == "maths":
        m = re.search(r"\bM(\d)(?:\.(\d))?|Unit (\d)", t.replace("MI:", "M1:"))
        if not m: return None
        u = m.group(1) or m.group(3); pp = m.group(2) or (re.search(r"Paper (\d)", t).group(1) if re.search(r"Paper (\d)", t) else "")
        return ("M" + u, pp, tier)
    if A.scheme == "gce":
        if re.search(r"Formulae|Data and Formulae|Apparatus", t): return None
        m = re.match(r"(AS|A2) ?(\d)\s*([AB])?", t)
        if not m: return None
        b = m.group(3) or bk
        return (f"{m.group(1)} {m.group(2)}", b, "")
    raise SystemExit("unknown --scheme")

def entries():
    """The catalogue: either an encoded index (#name, D<n>=dir|prefix, T<n>="title", then codes
    <series letter><yy><P|M><title n>[_n][d<dir n>]) or, for Physics, plain file names."""
    lines = [l.rstrip("\n") for l in open(A.catalogue, encoding="utf-8")]
    if not any(l.startswith("D0=") for l in lines):
        for f in lines:
            if not f or f.startswith("#"): continue
            y = re.search(r"Summer(\d{4})", f).group(1)
            m = re.match(r".*-Summer\d{4}-(.*)-(Paper|MS)(_\d+)?\.pdf$", f)
            yield ("Summer", y, "MS" if f.endswith("-MS.pdf") else "QP", m.group(1),
                   BASE.format(y=y) + urllib.parse.quote(f))
        return
    qual = None; D = {}; T = {}
    for l in lines:
        if re.fullmatch(r"#\w+ \d+", l): qual = l.split()[1]; continue
        if l.startswith("#") or not l.strip(): continue
        if re.match(r"D\d+=", l): k, v = l.split("=", 1); D[k[1:]] = v.split("|"); continue
        if re.match(r"T\d+=", l): k, v = l.split("=", 1); T[k[1:]] = json.loads(v); continue
        for code in l.split():
            m = re.fullmatch(r"([SNMJR])(\d\d)([PM])(\d+)(_\d+)?(?:d(\d+))?", code)
            if not m: raise SystemExit("bad code " + code)
            s, y, kind = SERIES[m.group(1)], "20" + m.group(2), "MS" if m.group(3) == "M" else "QP"
            dirp, pre = D[m.group(6) or "0"]; title = T[m.group(4)]
            fn = f"{pre}-{qual}-{s}{y}-{title}-{'MS' if kind == 'MS' else 'Paper'}{m.group(5) or ''}.pdf"
            yield (s, y, kind, title, "https://ccea.org.uk" + urllib.parse.quote(dirp.replace("@", f"{y}-{s}") + "/" + fn))

for s, y, kind, title, url in entries():
    if "(MS)" in title: kind = "MS"          # CCEA lists some 2018 mark schemes as papers; the title says (MS)
    c = classify(title)
    if not c: UNKNOWN.append((s, y, kind, title)); continue
    unit, bk, tier = c
    sl = s.replace(" ", "")
    key = unit.replace(" ", "") + bk + tier[:1]
    pid = f"{sl}{y}_{key}"
    if A.scheme == "sci3":
        comp, paper, label = ("Unit 3 Booklet", bk, f"Unit 3{bk} " + tier[0]) if bk else ("Unit", unit, f"Unit {unit}" + tier[0])
    elif A.scheme == "da":
        if unit.startswith("7"): comp, paper, label = (f"Unit 7 {unit[2:]} Booklet", bk, f"7 {unit[2:5]} {bk} {tier[0]}")
        else: comp, paper, label = ("Unit", unit, unit + tier[0])
    elif A.scheme == "maths":
        comp, paper, label = (unit, ("Paper " + bk) if bk else "", unit + (f" Paper {bk}" if bk else ""))
    else:
        comp, paper, label = ((f"{unit} Booklet", bk, f"{unit}{bk}") if bk else (unit[:2], unit[3:], unit))
    p = papers.setdefault(pid, dict(id=pid, series=f"{s} {y}", comp=comp, paper=paper, label=label, tier=tier, _unit=unit, _bk=bk))
    if kind in p: UNKNOWN.append((s, y, kind, title + "  [duplicate of " + pid + "]")); continue
    p[kind] = url
    p["_file_" + kind] = f"{A.work}/pdf/{y}{sl[:1]}_{key}_{kind}.pdf" if A.scheme != "sci3" else f"{A.work}/pdf/{y}_U{unit}{bk}{tier[0]}_{kind}.pdf"
for k in [k for k, p in papers.items() if "QP" not in p]:
    print("NOT USED (mark scheme with no question paper on CCEA's page):", k); del papers[k]
papers = [papers[k] for k in sorted(papers)]
print(len(papers), "papers in the catalogue")
for u in UNKNOWN: print("NOT USED:", u)

# 2. download + text (idempotent)
for p in papers:
    for t in ("QP", "MS"):
        if t not in p: continue
        pdf = p["_file_" + t]; txt = pdf.replace("/pdf/", "/txt/")[:-4] + ".txt"
        if not os.path.exists(pdf) or subprocess.run(["pdfinfo", pdf], capture_output=True).returncode:
            subprocess.run(["curl", "-s", "--retry", "3", "-m", "120", "-o", pdf, p[t]], check=True)
        if subprocess.run(["pdfinfo", pdf], capture_output=True).returncode:
            # CCEA's own link is broken (its server answers with an error page): never link to it
            print("BROKEN LINK on CCEA's page (not linked):", p["id"], t, p[t]); del p[t]; continue
        if not os.path.exists(txt): subprocess.run(["pdftotext", "-layout", pdf, txt], check=True)
        p["_txt_" + t] = txt
for p in [p for p in papers if "QP" not in p]:
    print("NOT USED (question paper link broken):", p["id"]); papers.remove(p)

def cid(q, a=None, r=None): return f"{int(q):02d}" + (f"({a})" if a else "") + (f"({r})" if r else "")
RL = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"]
QN = re.compile(r"^\s{0,6}(\d{1,2})(?:\s+(?=[A-Z‘“(])|\s+(?=\d[-\w])|\s{2,}(?=\d)|\s*$)")
PT = re.compile(r"^\s{0,32}(?:(\d{1,2})\s*)?\(([a-z]|i{2,3}|iv|vi{0,3}|ix|x)\)(?:\s*\(([ivx]{1,4})\))?(?=\s|$)")
RO = re.compile(r"^\s{0,60}\((i{1,3}|iv|vi{0,3}|ix|x)\)(?=\s|$)")
MK = re.compile(r"\[(\d{1,2})\]\s*$")
MKALL = re.compile(r"\[(\d{1,2})\](?!\S)")      # every printed mark on a line: tables print one per cell

QNMS = re.compile(r"^\s{0,6}(\d{1,2})(?:\s{2,}(?=\S)|\s+(?=[A-Z‘“(])|(?=[A-Z][a-z])|\s*$)")   # mark schemes: an answer may start lower-case
def label_step(state, line, ms=False):
    """Advance the (q, a, r) state on one line; returns the new part id or None.
    A number is accepted only as the next question; a letter only as "a" or the next letter;
    a numeral only as "i" or the next numeral. Anything else is answer text, a unit or a label."""
    q, a, r = state
    pm = PT.match(line); rm = RO.match(line); qm = (QNMS if ms or A.loose_qn else QN).match(line)
    # GCSE Mathematics mark schemes print "10 b54 …": a question number at the margin, one space, then any answer
    # (answer lines are indented, so a number in the first two columns is a label)
    if not qm and ms and A.scheme == "maths": qm = re.match(r"^\s?(\d{1,2}) (?=\S)", line)
    # GCSE Mathematics question papers: "   11 6% of pupils…" (a question may start with a number)
    # and some pages are shifted right: "               2        The distance–time graph…"
    if not qm and not ms and A.scheme == "maths":
        qm = re.match(r"^\s{0,3}(\d{1,2}) (?=\S)", line) or re.match(r"^\s{0,32}(\d{1,2})\s+(?=[A-Z](?:[a-z]|\s))", line)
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
        if x in RL and not y and n >= 1 and (n == q + 1 or (n == q and not a)) and (x == "i" if n != q else (x == "i" or (r in RL and x == RL[RL.index(r) + 1]))):
            state[:] = [n, None, x]; return cid(n, None, x)
        return None
    if rm and q:
        x = rm.group(1)
        if x == "i" or (r in RL and RL.index(r) + 1 < len(RL) and x == RL[RL.index(r) + 1]):
            state[:] = [q, a, x]; return cid(q, a, x)
        return None
    if qm and int(qm.group(1)) == q + 1:
        state[:] = [q + 1, None, None]; return cid(q + 1)
    # GCSE Mathematics mark schemes: a label lost in the text layer ("42x < 10" is "4" beside "2x < 10") would stop
    # every later label; the next number at the margin is taken instead, and the lost question has no mark-scheme page
    if ms and A.scheme == "maths" and q:
        sk = re.match(r"^(\d{1,2})(?:\s{2,}\S| \()", line)
        if sk and int(sk.group(1)) == q + 2:
            state[:] = [q + 2, None, None]; return cid(q + 2)
    return None

# Some papers carry stale marks in white text beneath the printed ones ("[5]" in white above a printed "[4]");
# pdftotext keeps them. pdfplumber gives each "[n]" with its fill colour, top to bottom on the page; when the
# count matches the text layer's line-end marks, white ones are ignored.
VISIBLE = {}
def white(ch):
    """True when a glyph is filled white (an unprinted leftover). The colour space matters: (1.0,) is white in
    DeviceGray but full ink in a Separation (spot colour) space."""
    c = tuple(ch.get("non_stroking_color") or ()); cs = str(ch.get("ncs") or "")
    if "CMYK" in cs or len(c) == 4: return c == (0, 0, 0, 0)
    if "RGB" in cs or len(c) == 3: return all(v == 1 for v in c)
    if "Gray" in cs: return c in ((1,),)
    return False
def read_visibility(pdf, txt):
    pages = open(txt, encoding="utf-8").read().split("\f")
    # the per-page "[n]" glyph scan is slow; it is cached beside the text file (<txt>.vis.json), keyed by the PDF's size
    cache = txt + ".vis.json"; size = os.path.getsize(pdf); scan = None
    if os.path.exists(cache):
        c = json.load(open(cache))
        if c.get("size") == size: scan = [[tuple(f) for f in pg] for pg in c["pages"]]
    if scan is None:
        import pdfplumber
        scan = []
        with pdfplumber.open(pdf) as doc:
            for pg in doc.pages:
                cs = pg.chars; found = []
                for i in range(len(cs) - 2):
                    if cs[i]["text"] == "[" and cs[i + 1]["text"].isdigit():
                        j = i + 1
                        while j < len(cs) and cs[j]["text"].isdigit(): j += 1
                        if j < len(cs) and cs[j]["text"] == "]":
                            found.append((round(cs[i]["top"]), cs[i]["x0"], not white(cs[i + 1])))
                scan.append(found)
        json.dump(dict(size=size, pages=scan), open(cache, "w"))
    for pi, found in enumerate(scan, 1):
            found = sorted(found)
            n_txt = sum(len(MKALL.findall(l)) for l in (pages[pi - 1].split("\n") if pi <= len(pages) else []))
            if len(found) == n_txt and not all(f[2] for f in found):
                VISIBLE[(txt, pi)] = [f[2] for f in found]
            elif not all(f[2] for f in found):
                VISIBLE[(txt, pi)] = None; print("NOTE", txt, "page", pi, "has white marks that could not be matched to the text")

# 3. question papers: page 1 is the cover; the rest are split by labels; marks "[n]" at line ends
def split_qp(path):
    pages = open(path, encoding="utf-8").read().split("\f"); parts = []; cur = None; st = [0, None, None]; ended = False
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        if re.search(r"PERIODIC TABLE OF (THE )?ELEMENTS", pg): continue   # reference pages at the back
        if ended: continue                                                   # tables and formulae after the last question
        if re.search(r"(?i)THIS IS THE END OF THE QUESTION PAPER", pg): ended = True
        vis = VISIBLE.get((path, pi)); mi = 0
        for li, line in enumerate(pg.split("\n")):
            if A.scheme == "maths": line = line.replace("]]", "]")      # "Answer ____ [3]]" (a typo in one paper)
            # Double Award: the tick symbol extracts as "[3]" in "Place a tick [3] in one empty box"; it is not a mark
            if A.scheme == "da": line = re.sub(r"(?i)(tick(?: \(\w\))?\s*)\[\d\](?= (?:in|to)\b)", r"\1", line)
            nid = label_step(st, line)
            if nid and not any(x["id"] == nid for x in parts):
                cur = dict(id=nid, page=pi, marks=None); parts.append(cur)
            mks = MKALL.findall(line)
            if len(mks) > 1 and cur is not None: cur["table"] = True       # a table with a mark per cell
            for mk in mks:
                shown = vis[mi] if vis else True; mi += 1
                if cur is not None and shown: cur["marks"] = (cur["marks"] or 0) + int(mk)
    # Section A multiple choice: "Select the correct response for each question"; one mark each, printed once
    # in the instructions rather than beside each question
    if re.search(r"Select the correct response", "\f".join(pages[:4])):
        for p in parts:
            if not p["marks"] and len(p["id"]) == 2 and not any(x["id"].startswith(p["id"] + "(") for x in parts):
                p["marks"] = 1; p["mcq"] = True
    # a heading with its own sub-parts and no marks of its own ("2 (a)" above "(i)") is not a part
    return [p for p in parts if p["marks"] or not any(x["id"] != p["id"] and x["id"].startswith(p["id"]) for x in parts)]

# 4. mark schemes: the same labels in the left margin, after the general marking instructions
QTOT = {}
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
                if re.match(r"^\s{0,8}1(?:\s+\(|\s{2,}\S|\s*$)", line) and pi > 1: started = True
                else: continue
            mk = re.match(r"^\s{0,8}(\d{1,2})\s+(?:[A-D]|\[1\])?\s*[A-D]\s*$", line)   # multiple-choice key: "  4       A"
            if mk and int(mk.group(1)) == st[0] + 1:
                st[:] = [st[0] + 1, None, None]; nid = cid(st[0])
            else:
                nid = label_step(st, line, ms=True)
            # maths and Double Award mark schemes print each question's total at the far right of its last line
            # ("…  A1      4", "…  [1]      5"); kept so the question paper's split can be checked question by question
            if A.scheme in ("maths", "da") and st[0]:
                tm = re.search(r"(?:\b[A-Z]{1,2}\d|\])\s{2,}(\d{1,2})\s*$", line)
                if tm and not re.search(r"(?i)\btotal\b", line): QTOT.setdefault(path, {})[st[0]] = int(tm.group(1))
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
    if p["_unit"] not in tag_units or (p["_bk"] and A.scheme != "maths"): continue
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
    qt = QTOT.get(p["_txt_MS"], {})
    if A.scheme in ("maths", "da") and len(qt) >= len({x["id"][:2] for x in parts}) // 2:
        for qn, tot in qt.items():
            got = sum(x["marks"] or 0 for x in parts if int(x["id"][:2]) == qn)
            if got and got != tot: probs.append(f"{qn:02d} marks add to {got}, mark scheme's question total is {tot}")
    for x in parts:
        if not x["marks"]: probs.append(f"{x['id']} has no mark")
        elif x["marks"] > A.max_part and not x.get("table"): probs.append(f"{x['id']} has {x['marks']} marks")
        if x["id"] not in page: probs.append(f"{x['id']} has no MS page")
    for k in dict.fromkeys(seen):
        if k not in ids and not any(i.startswith(k) or k.startswith(i) for i in ids):
            probs.append(f"mark scheme has {k}, question paper split does not")
    if probs:
        if any(m.startswith("marks add") for m in probs): failed.append((p["id"], probs[:6])); continue
        badq = {m.split()[0][:2] if not m.startswith("mark scheme has") else m.split()[3][:2] for m in probs}
        keep = [x for x in parts if x["id"][:2] not in badq]
        dropped = [x["id"] for x in parts if x["id"][:2] in badq]
        # parts the mark scheme has that the question-paper split never found (absorbed into another part)
        dropped += [m.split()[3].rstrip(",") for m in probs if m.startswith("mark scheme has") and m.split()[3].rstrip(",") not in dropped]
        partial.append((p["id"], dropped, probs[:6])); p["partial"] = dropped; parts = keep
    for x in parts:
        all_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=page[x["id"]], spec=[],
                              **({"ms_how": "unlabelled in the mark scheme; page taken from the parts either side"} if x["id"] in between else {})))
        if x["id"] in between: print("NOTE", p["id"], x["id"], "mark-scheme page from its neighbours")

units = json.load(open(A.units, encoding="utf-8"))
for p in papers:
    if p.get("_qcheck"): print("NOTE", p["id"], p["_qcheck"])
    for k in [k for k in p if k.startswith("_")]: del p[k]
data = dict(course=A.course, level=A.level, subject=units["subject"], board="CCEA", spec=A.spec_code, unit_prefix="",
            source=A.source, tagging="", built=A.built, units=units["units"], papers=papers, parts=all_parts)
json.dump(data, open(A.out, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
print(f"{len(all_parts)} parts from {len({x['paper'] for x in all_parts})} papers")
for f in failed: print("LEFT OUT of topic index:", f)
for f in partial: print("PARTIAL (parts dropped):", f)
