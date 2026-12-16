#!/usr/bin/env python3
"""fm_ocr.py — OCR A Level Further Mathematics A (H245): ocr_pipeline.py with the catalogue read from a manifest saved in Chrome
(see section 1). Everything else is ocr_pipeline.py.

ocr_pipeline.py — builds a Past Papers data file for one OCR qualification.

OCR question papers number questions "16" with parts "(a)", "(i)" on their own lines and marks "[3]";
mark schemes are text tables "Question | Answer | Marks | Guidance" with "16 (a) (i)". OCR mark schemes
carry no specification references, so every part is left untagged here (topics are added afterwards).

Checks per paper (all must pass, or the paper is By year only):
  - part marks add up to the cover's "The total mark for this paper is N";
  - every part's label is found on its QP page; every part has a mark-scheme page whose text shows
    its label in the Question column.
"""
import argparse, json, os, re, subprocess, collections, html
ap = argparse.ArgumentParser()
ap.add_argument("--course", required=True); ap.add_argument("--code", required=True)
ap.add_argument("--url", required=True); ap.add_argument("--spec", required=True)
ap.add_argument("--work", required=True); ap.add_argument("--out", required=True); ap.add_argument("--built", default="")
ap.add_argument("--strict-labels", action="store_true", help="maths: ignore (x), (k), (v)… in mark-scheme working unless they follow the previous label in sequence")
ap.add_argument("--roman-top", action="store_true", help="first-series papers that number parts (i), (ii) directly under the question")
ap.add_argument("--manifest", required=True); ap.add_argument("--downloads", required=True)
ap.add_argument("--max-part", type=int, default=6, help="largest mark one part can carry (6 for OCR GCSE sciences)")
A = ap.parse_args()
os.makedirs(f"{A.work}/pdf", exist_ok=True); os.makedirs(f"{A.work}/txt", exist_ok=True)
UA = ["-A", "Mozilla/5.0"]
def curl(url, path): subprocess.run(["curl", "-sL", "--retry", "3", "-m", "170", *UA, "-o", path, url], check=True)

# 1. catalogue (FM): ocr.org.uk is behind Cloudflare, so the A Level panel of OCR's assessment page was saved from Chrome as a
# manifest (series <tab> link text <tab> /Images/… link), and the PDFs were downloaded in Chrome as fmocr-<file name>.
UNIT = {"pure core 1": "Y540", "pure core 2": "Y541", "statistics": "Y542", "mechanics": "Y543", "discrete mathematics": "Y544", "additional pure mathematics": "Y545"}
NAME = {"Y540": "Pure Core 1", "Y541": "Pure Core 2", "Y542": "Statistics", "Y543": "Mechanics", "Y544": "Discrete Mathematics", "Y545": "Additional Pure Mathematics"}
cat = collections.defaultdict(dict)
for line in open(A.manifest):
    ser, title, href = line.rstrip("\n").split("\t")
    sm = re.match(r"(\d{4}) - (June|November)", ser)
    if not sm: continue
    t = re.sub(r"\s+", " ", title.lower()).strip().rstrip(".")
    m = re.match(r"(question paper|mark scheme) - (.+)$", t)
    if not m or m.group(2) not in UNIT: continue
    key = (f"{sm.group(2)} {sm.group(1)}", UNIT[m.group(2)])
    cat[key].setdefault("QP" if m.group(1) == "question paper" else "MS", "https://www.ocr.org.uk" + href)
papers = []
for (series, unit), v in sorted(cat.items()):
    if "QP" not in v: continue
    pid = f"{series.replace(' ', '')}_{unit}"
    papers.append(dict(id=pid, series=series, paper=unit, comp="", label=f"{unit} {NAME[unit]}", tier="", **v))
    for k in ("QP", "MS"):
        if k in v:
            src = os.path.join(A.downloads, "fmocr-" + v[k].rsplit("/", 1)[1]); dst = f"{A.work}/pdf/{pid}_{k}.pdf"
            if not os.path.exists(dst): subprocess.run(["cp", src, dst], check=True)
print(len(papers), "papers in OCR's A Level list")

# 2. download + text
for p in papers:
    for t in ("QP", "MS"):
        if t not in p: continue
        pdf, txt = f"{A.work}/pdf/{p['id']}_{t}.pdf", f"{A.work}/txt/{p['id']}_{t}.txt"
        if not os.path.exists(pdf) or subprocess.run(["pdfinfo", pdf], capture_output=True).returncode: curl(p[t], pdf)
        subprocess.run(["pdftotext", "-layout", pdf, txt], check=True)

def cid(q, a=None, r=None): return f"{int(q):02d}" + (f"({a})" if a else "") + (f"({r})" if r else "")
ROMAN = {"i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"}
# 3. split QPs: "16 This question…", "(a) …", "(i) …", marks "[3]" at the end of a line
# a question may open with a number ("12 4.8 dm3 of air…"); only the next question number in sequence is accepted
QN = re.compile(r"^\s{0,3}(\d{1,2})\*?(?:\s{1,8}(?=[A-Z(*‘“]|\d)|\s{9,120}(?=\S)|\s*$)")   # FM: stem pushed right by a formula ("7        24 and Q …")
PT = re.compile(r"^\s{0,8}(?:(\d{1,2})\s+)?\*?\(([a-z]|i{2,3}|iv|vi{0,3}|ix)\)(?:\s*\(([ivx]{1,4})\))?\*?(?=\s|$)")
MK = re.compile(r"\[(\d{1,2})\]\s*$")
def split_qp(path):
    pages = open(path).read().split("\f"); parts = []; cur = None; q = 0; a = None; rt = {}
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        lines = pg.split("\n")
        for li, line in enumerate(lines):
            pm = PT.match(line); qm = QN.match(line)
            # "(a) Express 3x 2 …" with the question number pushed onto a later line by a superscript: "1      [3]"
            if pm and not pm.group(1) and pm.group(2) == "a" and (q == 0 or a):
                for j in range(li + 1, min(li + 4, len(lines))):
                    nm = re.match(r"^(\s{0,3})(\d{1,2})(?=\s|$)", lines[j])
                    if nm and int(nm.group(2)) == q + 1 and not PT.match(lines[j]) and re.fullmatch(r"\s*(?:\[\d{1,2}\])?\s*", lines[j][nm.end():]):
                        lines[j] = nm.group(1) + " " * len(nm.group(2)) + lines[j][nm.end():]
                        line = re.sub(r"^\s{0,8}", lambda z: f"{q + 1} ", line, count=1); pm = PT.match(line); qm = None
                        break
            if not pm and a:
                rm = re.match(r"^\s{0,18}\*?\((i{1,3}|iv|vi{0,3}|ix|x)\)\*?(?=\s|$)", line)
                if rm and not any(p["id"] == cid(q, a, rm.group(1)) for p in parts):
                    nid = cid(q, a, rm.group(1))
                    cur = dict(id=nid, q=f"{q:02d}", page=pi, marks=None); parts.append(cur)
                    mk = MK.search(line)
                    if mk: cur["marks"] = (cur["marks"] or 0) + int(mk.group(1))
                    continue
            nid = None
            if pm:
                qq = int(pm.group(1)) if pm.group(1) else q
                if pm.group(1) and qq not in (q, q + 1): pm = None
            RLs = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"]
            if pm and A.roman_top and not pm.group(3):
                qq2 = int(pm.group(1)) if pm.group(1) else q; x = pm.group(2)
                if x == "i" and (qq2 != q or not a):
                    q = qq2; a = None; rt[q] = "i"; nid = cid(q, "i"); pm = None
                elif qq2 == q and q in rt and x in RLs and RLs.index(x) == RLs.index(rt[q]) + 1:
                    rt[q] = x; nid = cid(q, x); pm = None
                elif qq2 == q and q in rt:
                    pm = None                       # "(a)" inside an "(i)" part: kept with that part
            if pm:
                x, r = pm.group(2), pm.group(3)
                nxt_letter = "a" if (not a or qq != q) else chr(ord(a) + 1)
                if x in ROMAN and not r and a and qq == q and x != nxt_letter:
                    nid = cid(qq, a, x)            # "(ii)" under the current letter
                elif x == nxt_letter or (x == a and r):
                    a = x; nid = cid(qq, x, r)
                else:
                    nid = None                     # "(m)", "(cm)": a unit or label, not a part
                if nid: q = qq
            elif nid: pass
            elif qm and int(qm.group(1)) == q + 1:
                q = int(qm.group(1)); a = None; nid = cid(q)
            if nid and not any(p["id"] == nid for p in parts):
                cur = dict(id=nid, q=f"{int(nid[:2]):02d}", page=pi, marks=None); parts.append(cur)
            mk = MK.search(line)
            if mk and cur is not None:
                cur["marks"] = (cur["marks"] or 0) + int(mk.group(1))
    # headers followed by their own sub-parts, with no marks of their own, are intros
    out = []
    for i, p in enumerate(parts):
        kids = [x for x in parts if x["id"] != p["id"] and x["id"].startswith(p["id"])]
        if kids and not p["marks"]: continue
        out.append(p)
    return out

# 4. mark schemes: text lines in the Question column ("18   (a)   (i)", "16   a    i", "(ii)", "(b)")
LET = r"(?:[a-z]|i{2,3}|iv|vi{0,3}|ix)"
MSL = re.compile(r"^\s{0,12}(?:\*?(\d{1,2})\*?(?=\s|$|\()|\*(?=\s))?\s{0,12}\*?(\(" + LET + r"\)|" + LET + r"(?=\s{2,}))?\*?\s{0,8}(\([ivx]{1,4}\)|[ivx]{1,4}(?=\s{2,}))?\*?(?=\s|$)")
SEEN = set(); MSSPLIT = set()
def ms_pages(path, parts):
    SEEN.clear(); MSSPLIT.clear()
    valid = {p["id"] for p in parts}; page = {}; q = 0; a = None; r = None; started = False
    for pi, pg in enumerate(open(path).read().split("\f"), 1):
        lines = pg.split("\n")
        for li, line in enumerate(lines):
            # a two-digit number printed down a narrow column: "1   *  Please refer…" then "2   mark scheme…" is 12
            v = re.match(r"^(\s{0,12})(\d)(?=\s)", line)
            if v and started and int(v.group(2)) not in (q, q + 1):
                nx = next((j for j in range(li + 1, min(li + 3, len(lines))) if lines[j].strip()), None)
                w = re.match(r"^\s{0,12}(\d)(?=\s|$)", lines[nx]) if nx is not None else None
                if w and int(v.group(2) + w.group(1)) in (q, q + 1):
                    line = v.group(1) + v.group(2) + w.group(1) + line[v.end():]; lines[nx] = re.sub(r"^(\s*)\d", r"\1 ", lines[nx])
            if re.match(r"^\s*(?:(?:Question|Qn\.?)\s+(?:Answer|Key)|Questio\s+(?:AO|Answer)?\s*$|Questio\s{2,}\S)", line): started = True; continue   # FM: header split "Questio" / "n"
            if not started: continue
            # a multiple-choice key row, however far it is indented: "             7         A                 1"
            if re.match(r"^\s{0,24}\d{1,2}\s{2,}[A-D]\s{2,}1(?:\s|$)", line): line = line.lstrip()
            m = MSL.match(line)
            if not m or not (m.group(1) or m.group(2) or m.group(3)): continue
            q0 = q
            if m.group(1):
                n = int(m.group(1))
                if n not in (q, q + 1): continue          # a number in the answer column
                if n != q: a = None
                q = n
            if not q: continue
            g2 = m.group(2).strip("()") if m.group(2) else None
            g3 = m.group(3).strip("()") if m.group(3) else None
            if A.roman_top and cid(q, "i") in valid:
                RL = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"]
                rom = g3 if g3 else g2
                if m.group(1) and int(m.group(1)) != q0: r = None
                if rom not in RL:
                    if not m.group(1): continue
                    k = cid(q)
                else:
                    if not (rom == "i" or (r in RL and RL.index(r) + 1 < len(RL) and rom in (r, RL[RL.index(r) + 1]))): continue
                    r = rom; k = cid(q, rom)
                SEEN.add(k)
                if k in valid: page.setdefault(k, pi)
                continue
            if A.strict_labels:
                RL = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"]
                if m.group(1) and int(m.group(1)) != q0: r = None
                rom = g3 if g3 else (g2 if g2 in ROMAN and a and g2 != "i" and g2 != chr(ord(a) + 1) else None)
                let = g2 if g2 and g2 != rom else None
                if let and not (let == "a" or (a and let in (a, chr(ord(a) + 1)))): continue
                if rom and not (rom == "i" or (r in RL and RL.index(r) + 1 < len(RL) and rom in (r, RL[RL.index(r) + 1]))): continue
                if let and let != a: r = None
                if rom: r = rom
            if g2:
                if g2 in ROMAN and not g3 and a and g2 != "i" and g2 != chr(ord(a) + 1): k = cid(q, a, g2)
                else: a = g2; k = cid(q, g2, g3)
            elif g3: k = cid(q, a, g3) if a else cid(q, None, None)
            else: k = cid(q)
            SEEN.add(k)
            if k in valid: page.setdefault(k, pi)
            # a one-part question the mark scheme labels "(a)", or a header row for a question
            if k not in valid and cid(q) in valid: page.setdefault(cid(q), pi)
            # the mark scheme splits a part the question paper prints whole: "11(a)(i)", "(ii)" for the paper's 11(a)
            if k not in valid and g3 and a and cid(q, a) in valid: page.setdefault(cid(q, a), pi); MSSPLIT.add(cid(q, a))
    return page

spec = json.load(open(A.spec))
def triage(parts, probs):
    """Decide what a failed paper can still contribute to the topic index.
    A marks total that does not match the cover means the split itself is unreliable: the whole paper stays out.
    Otherwise only the parts named in a problem are dropped (the whole question, when the mark scheme
    shows a part the question-paper split did not find, because a neighbouring part may have absorbed it)."""
    if any(m.startswith("marks add") for m in probs) or not parts: return None, []
    bad, badq = set(), set()
    for m in probs:
        if m.startswith("mark scheme has "): badq.add(m.split()[3][:2])
        else: bad.add(m.split()[0])
    # a question missing from the split entirely: its text (and marks) ran into the question before it
    have = {x["id"][:2] for x in parts}
    for qq in list(badq):
        if qq not in have and f"{int(qq) - 1:02d}" in have: badq.add(f"{int(qq) - 1:02d}")
    # no single part is worth more than --max-part marks: a bigger one has absorbed a lost question
    for x in parts:
        if (x["marks"] or 0) > A.max_part: badq.add(x["id"][:2])
    keep = [x for x in parts if x["id"] not in bad and x["id"][:2] not in badq]
    dropped = sorted({x["id"] for x in parts} - {x["id"] for x in keep})
    return keep, dropped
all_parts, failed = [], []
partial = []
for p in papers:
    if "MS" not in p: continue
    parts = split_qp(f"{A.work}/txt/{p['id']}_QP.txt")
    page = ms_pages(f"{A.work}/txt/{p['id']}_MS.txt", parts)
    qp = open(f"{A.work}/txt/{p['id']}_QP.txt").read().split("\f")
    probs = []
    total = sum(x["marks"] or 0 for x in parts)
    mx = re.search(r"total (?:mark|number of marks) for this paper is (\d+)", qp[0])
    target = int(mx.group(1)) if mx else None
    if target is None or total != target: probs.append(f"marks add to {total}, cover says {target}")
    for x in parts:
        if not x["marks"]: probs.append(f"{x['id']} has no mark")
        elif x["marks"] > A.max_part: probs.append(f"{x['id']} has {x['marks']} marks (more than any one part of this qualification)")
        if not page.get(x["id"]): probs.append(f"{x['id']} has no MS page")
    ids = {x["id"] for x in parts}
    for k in sorted(SEEN):
        if k not in ids and not any(i.startswith(k) for i in ids) and not (re.match(r"\d\d\([a-z]\)", k) and k[:5] in MSSPLIT):
            probs.append(f"mark scheme has {k}, question paper split does not")
    if probs:
        keep, dropped = triage(parts, probs)
        if keep is None or not keep:
            failed.append((p["id"], probs[:5])); continue
        partial.append((p["id"], dropped, probs[:5])); p["partial"] = dropped; parts = keep
    for x in parts:
        all_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=page[x["id"]], spec=[],
                              **({"ms_how": "mark scheme splits this part"} if x["id"] in MSSPLIT else {})))
units = [dict(n=u["n"], subs=u["subs"], **{k: u[k] for k in ("num", "part", "lesson") if k in u}) for u in spec["units"]]
data = dict(course=A.course, level=spec["levelDisplay"], subject=spec["subjectDisplay"], board=spec["boardDisplay"],
            spec=spec["specCode"], unit_prefix="", source=A.url, tagging="", built=A.built, units=units, papers=papers, parts=all_parts)
json.dump(data, open(A.out, "w"), separators=(",", ":"))
print(f"{len(all_parts)} parts from {len({x['paper'] for x in all_parts})} papers")
for f in failed: print("LEFT OUT of topic index:", f)
for f in partial: print("PARTIAL (parts dropped):", f[0], f[1], f[2])
