#!/usr/bin/env python3
"""fm_aqa.py — AQA A-level Further Mathematics (7367): maths_pipeline.py with a catalogue for papers 1, 2 and the Paper 3
options (3M Mechanics, 3S Statistics, 3D Discrete; sample sets 736731-33). Everything else is maths_pipeline.py unchanged.

maths_pipeline.py — AQA Mathematics (8300, 7357) variant of aqa_pipeline.py.

Maths papers number questions "4 (b) (ii)" rather than "0 4 . 2", and the mark schemes carry no
specification references, so every part is left untagged here (topics are added afterwards).


  python3 aqa_pipeline.py --course physics-gcse-aqa --code 8463 \
      --url https://www.aqa.org.uk/subjects/physics/gcse/physics-8463/assessment-resources \
      --spec classcraft/spec-list/specs/physics-gcse-aqa.json \
      --lessons classcraft/quizzes/lesson-next/physics-gcse-aqa.json \
      --work /tmp/pp-8463 --out classcraft/_data/past-papers/physics-gcse-aqa.json

Steps (needs curl, pdftotext; run where cdn.sanity.io and aqa.org.uk are reachable):
 1. Read AQA's assessment-resources page; list every standard-format QP / MS / WRE / INS
    (modified-format papers are skipped) with AQA's own file URL.
 2. Download QPs and MSs; pdftotext -layout.
 3. Split each QP into question parts ("0 3 . 2"), with marks ("[n marks]") and PDF page.
 4. Read each MS: the page each part starts on, and the spec references AQA prints in the
    "AO / Spec. Ref." column. Parts AQA withdrew ("Regrettably…") are marked void.
 5. Checks, which must all pass before the file is written:
      - every exam paper's part marks add up to the paper total (--total, default 100);
      - every part's QP page shows its number, and its MS page shows its number.
    Papers that fail are left out of the topic index (they still appear By year) and listed.
Topic tags are AQA's, not ours: nothing is classified by a model.
"""
import argparse, json, os, re, subprocess, collections, sys

ap = argparse.ArgumentParser()
ap.add_argument("--course", required=True); ap.add_argument("--code", required=True)
ap.add_argument("--url", required=True); ap.add_argument("--spec", required=True)
ap.add_argument("--lessons"); ap.add_argument("--work", required=True); ap.add_argument("--out", required=True)
ap.add_argument("--total", type=int, default=100); ap.add_argument("--built", default="")
A = ap.parse_args()
os.makedirs(f"{A.work}/pdf", exist_ok=True); os.makedirs(f"{A.work}/txt", exist_ok=True)
UA = ["-A", "Mozilla/5.0"]

def curl(url, path):
    subprocess.run(["curl", "-sL", "--retry", "3", "-m", "170", *UA, "-o", path, url], check=True)

# 1. catalogue ------------------------------------------------------------------------
curl(A.url, f"{A.work}/resources.html")
s = open(f"{A.work}/resources.html").read().replace('\\"', '"')
items = {}
for m in re.finditer(r'"originalFilename":"([^"]+)".{0,400}?"url":"(https://cdn\.sanity\.io/files/[^"]+)".{0,200}?"publicationDate":"([^"]*)".{0,120}?"title":"([^"]+)"', s):
    items.setdefault(m.group(1), dict(file=m.group(1), url=m.group(2), title=m.group(4)))
cat = collections.defaultdict(dict)
OPT = {"M": "Mechanics", "S": "Statistics", "D": "Discrete"}
for i in items.values():
    if "odified" in i["title"]: continue
    f = i["file"].upper().replace("%20", "").replace(" ", "")
    m = re.match(r"AQA-7367(\d)([MSD])?-(W-)?(QP|MS|WRE|INS)-(JUN|NOV)(\d\d)(?:-CR)?\.PDF$", f)
    if m:
        cat[(f"{'June' if m.group(5) == 'JUN' else 'November'} 20{m.group(6)}", m.group(1) + (m.group(2) or ""))][m.group(4)] = i["url"]; continue
    m = re.match(r"AQA-7367(\d)(\d)?-(SQP|SMS)\.PDF$", f)
    if m:
        num = m.group(1) + ({"1": "M", "2": "S", "3": "D"}[m.group(2)] if m.group(2) else "")
        cat[("Sample set 1", num)]["QP" if m.group(3) == "SQP" else "MS"] = i["url"]; continue
    if "7367" in f and re.search(r"-(QP|MS|SQP|SMS)", f): print("UNMATCHED", f)
papers = []
for (series, num), v in sorted(cat.items()):
    if "QP" not in v: continue
    pid = f"{series.replace(' ', '')}_{num}"
    label = num if len(num) == 1 else f"3 {OPT[num[1]]}"
    papers.append(dict(id=pid, series=series, paper=num, comp="", label=label, tier="", **v))
print(len(papers), "papers on AQA's page")

# 2. download + text ---------------------------------------------------------------------
for p in papers:
    for t in ("QP", "MS"):
        if t not in p: continue
        pdf, txt = f"{A.work}/pdf/{p['id']}_{t}.pdf", f"{A.work}/txt/{p['id']}_{t}.txt"
        if not os.path.exists(pdf) or subprocess.run(["pdfinfo", pdf], capture_output=True).returncode:
            curl(p[t], pdf)
        subprocess.run(["pdftotext", "-layout", pdf, txt], check=True)

# 3. split QPs ------------------------------------------------------------------------------
QH = re.compile(r"^\s{0,4}(\d{1,2})(?:\s{0,6}\(([a-z])\))?(?:\s{0,6}\(([ivx]{1,4})\))?(?=(?<=\))\s+\S|\s{2,}\S|\s*$)")
MK = re.compile(r"\[(\d+) marks?\]")
def cid(q, a=None, r=None):
    return f"{int(q):02d}" + (f"({a})" if a else "") + (f"({r})" if r else "")
def split_qp(path):
    pages = open(path).read().split("\f"); parts = []; cur = None; lastq = 0
    for pi, pg in enumerate(pages, 1):
        if pi == 1: continue
        for line in pg.split("\n"):
            m = QH.match(line)
            if m:
                q = int(m.group(1))
                if q in (lastq, lastq + 1) and not (q == lastq and not m.group(2)):
                    i = cid(q, m.group(2), m.group(3))
                    if not any(p["id"] == i for p in parts):
                        cur = dict(id=i, q=f"{q:02d}", page=pi, marks=None, solo=m.group(2) is None, a=m.group(2))
                        mk = MK.search(line)   # FM: "[1 mark]" printed on the label's own line
                        if mk: cur["marks"] = int(mk.group(1))
                        parts.append(cur); lastq = q; continue
            if cur is not None and cur["marks"] is None:
                mk = MK.search(line)
                if mk: cur["marks"] = int(mk.group(1))
    out = []
    for i, p in enumerate(parts):   # a header followed by its own sub-parts is only an intro
        nxt = parts[i + 1] if i + 1 < len(parts) else None
        if nxt and nxt["q"] == p["q"] and nxt["id"].startswith(p["id"]) and nxt["id"] != p["id"] and p["marks"] is None: continue
        if nxt and nxt["q"] == p["q"] and nxt["id"].startswith(p["id"]) and nxt["id"] != p["id"] and p["marks"] is not None and nxt["page"] >= p["page"]:
            # intro line picked up the first sub-part's marks only if no sub-part has its own: keep the finer parts
            if all(x["marks"] is not None for x in parts if x["id"].startswith(p["id"]) and x["id"] != p["id"]): continue
        out.append(p)
    return out

# 4. mark schemes: ruled tables whose first cell is the question number ("4(a)", "6b", "7b(ii)")
import pdfplumber
MSID = re.compile(r"(\d{1,2})\(?([a-z])?\)?\(?([ivx]{1,4})?\)?")
def ms_pages(pdf_path, parts):
    valid = {p["id"] for p in parts}; page = {}; lastq = ""; lasta = ""
    with pdfplumber.open(pdf_path) as pdf:
        for pi, pg in enumerate(pdf.pages, 1):
            for t in pg.extract_tables():
                for row in t:
                    c = re.sub(r"\s+", "", (row[0] or "").split("\n")[0]) if row else ""
                    c = re.sub(r"^Q(?=\d)", "", c)
                    if re.fullmatch(r"\([a-z]\)(\([ivx]{1,4}\))?|\([ivx]{1,4}\)", c) and lastq:
                        # continuation row: "(b)", "(d)(ii)" under the previous question number
                        c = (lastq + lasta + c) if re.fullmatch(r"\([ivx]{1,4}\)", c) else (lastq + c)
                    m = MSID.fullmatch(c)
                    if not m: continue
                    lastq = m.group(1); lasta = f"({m.group(2)})" if m.group(2) else ""
                    k = cid(m.group(1), m.group(2), m.group(3))
                    if k in valid: page.setdefault(k, pi)
                    elif m.group(2) and cid(m.group(1), m.group(2)) in valid: page.setdefault(cid(m.group(1), m.group(2)), pi)
                    elif cid(m.group(1)) in valid: page.setdefault(cid(m.group(1)), pi)
    # a part whose own row was not found: the page of the part before it in the same question
    # (mark schemes run in question order), moved on one page if that next page carries the part label
    texts = None
    for i, p in enumerate(parts):
        if p["id"] in page: continue
        prev = [page[x["id"]] for x in parts[:i] if x["q"] == p["q"] and x["id"] in page]
        if not prev:
            # FM: the question-number cell is empty in the extracted table (merged cell): the first page, from the
            # previous question's page on, whose text has a line opening with this question's number and label
            if texts is None:
                with pdfplumber.open(pdf_path) as pdf: texts = [x.extract_text() or "" for x in pdf.pages]
            before = [page[x["id"]] for x in parts[:i] if x["id"] in page]
            lab = str(int(p["q"])) + (r"\s*" + re.escape(p["id"][2:]) if len(p["id"]) > 2 else "")
            hit = next((k for k in range(max(before or [1]), len(texts) + 1) if re.search(r"(?m)^" + lab + r"\s+[A-Z]", texts[k - 1])), None)
            if hit: page[p["id"]] = hit; p["ms_how"] = "text line"
            continue
        pg = prev[-1]
        if texts is None:
            with pdfplumber.open(pdf_path) as pdf: texts = [x.extract_text() or "" for x in pdf.pages]
        lab = re.escape(p["id"][2:]) if len(p["id"]) > 2 else None
        if lab and pg < len(texts) and re.search(r"(?m)^\s*" + lab, texts[pg]) and not re.search(r"(?m)^\s*" + lab, texts[pg - 1]): pg += 1
        page[p["id"]] = pg; p["ms_how"] = "previous-part"
    return page

spec = json.load(open(A.spec))

# 5. checks ----------------------------------------------------------------------------------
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
    keep = [x for x in parts if x["id"] not in bad and x["id"][:2] not in badq]
    dropped = sorted({x["id"] for x in parts} - {x["id"] for x in keep})
    return keep, dropped
all_parts, failed = [], []
partial = []
how = collections.Counter()
def qp_pat(i):
    m = re.match(r"(\d\d)(?:\(([a-z])\))?(?:\(([ivx]+)\))?", i)
    q = str(int(m.group(1)))
    return r"(?m)^\s{0,4}" + q + (r"\s{0,6}\(" + m.group(2) + r"\)" if m.group(2) else r"(?!\d)") + (r"\s{0,6}\(" + m.group(3) + r"\)" if m.group(3) else "")
for p in papers:
    if p["series"].startswith("Sample") or "MS" not in p:
        continue
    parts = split_qp(f"{A.work}/txt/{p['id']}_QP.txt")
    page = ms_pages(f"{A.work}/pdf/{p['id']}_MS.pdf", parts)
    qp = open(f"{A.work}/txt/{p['id']}_QP.txt").read().split("\f")
    probs = []
    total = sum(x["marks"] or 0 for x in parts)
    mx = re.search(r"maximum mark for this paper is (\d+)", qp[0])
    target = int(mx.group(1)) if mx else A.total
    if total != target: probs.append(f"marks add to {total}, cover says {target}")
    for x in parts:
        if x["marks"] is None: probs.append(f"{x['id']} has no mark")
        if not re.search(qp_pat(x["id"]), qp[x["page"] - 1]): probs.append(f"{x['id']} not on QP p{x['page']}")
        if not page.get(x["id"]): probs.append(f"{x['id']} has no MS page")
    if probs:
        keep, dropped = triage(parts, probs)
        if keep is None or not keep:
            failed.append((p["id"], probs[:5])); continue
        partial.append((p["id"], dropped, probs[:5])); p["partial"] = dropped; parts = keep
    for x in parts:
        all_parts.append(dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=page[x["id"]], spec=[], **({"ms_how": x["ms_how"]} if x.get("ms_how") else {})))
        how[x.get("ms_how", "row")] += 1

units = [dict(n=u["n"], subs=u["subs"], **{k: u[k] for k in ("num", "part", "lesson") if k in u}) for u in spec["units"]]
data = dict(course=A.course, level=spec["levelDisplay"], subject=spec["subjectDisplay"], board=spec["boardDisplay"],
            spec=spec["specCode"], unit_prefix="", source=A.url, tagging="", built=A.built,
            units=units, papers=papers, parts=all_parts)
os.makedirs(os.path.dirname(os.path.abspath(A.out)), exist_ok=True)
json.dump(data, open(A.out, "w"), separators=(",", ":"))
print(f"{len(all_parts)} parts from {len({x['paper'] for x in all_parts})} papers")
for f in failed: print("LEFT OUT of topic index:", f)
for f in partial: print("PARTIAL (parts dropped):", f[0], f[1], f[2])
print("MS page found by:", dict(how))
