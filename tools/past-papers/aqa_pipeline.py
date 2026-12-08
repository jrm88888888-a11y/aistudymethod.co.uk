#!/usr/bin/env python3
"""aqa_pipeline.py — builds a Past Papers data file for one AQA qualification.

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
code = A.code
for i in items.values():
    if "odified" in i["title"]: continue
    f = i["file"].upper()
    # paper codes: 1F/1H (tiers), B1F (Combined Science component), 3A / 3BA–3BE (A-level paper 3 and its options)
    m = re.match(r"AQA-" + code + r"([A-Z]?)(\d)([FH]|A|B[A-E])?-(W-)?(QP|MS|WRE|INS)-(JUN|NOV)(\d\d)(?:-CR)?\.PDF", f)
    if m:
        suf = m.group(3) or ""; tier = suf if suf in ("F", "H") else ""; var = "" if tier else suf
        cat[(f"{'June' if m.group(6) == 'JUN' else 'November'} 20{m.group(7)}", m.group(1) + m.group(2) + var, tier)][m.group(5)] = i["url"]; continue
    m = re.match(r"AQA-" + code + r"([A-Z]?)(\d)([FH]|A|B[A-E])?-(SQP|SMS)", f)
    if m:
        suf = m.group(3) or ""; tier = suf if suf in ("F", "H") else ""; var = "" if tier else suf
        cat[("Sample set 1", m.group(1) + m.group(2) + var, tier)]["QP" if m.group(4) == "SQP" else "MS"] = i["url"]
TIER = {"F": "Foundation", "H": "Higher", "": ""}
# AQA A-level Physics paper 3 section B options (3BA–3BE); other subjects get the raw code
OPTIONS = {"A": "Astrophysics", "B": "Medical physics", "C": "Engineering physics", "D": "Turning points", "E": "Electronics"} if A.code == "7408" else {}
papers = []
for (series, num, tier), v in sorted(cat.items()):
    if "QP" not in v: continue
    pid = f"{series.replace(' ', '')}_{num}{tier}"
    mm = re.match(r"([A-Z]?)(\d)(A|B[A-E])?$", num)
    comp = {"B": "Biology ", "C": "Chemistry ", "P": "Physics "}.get(mm.group(1), "")
    var = mm.group(3) or ""
    opt = OPTIONS.get(var[1:], "") if var.startswith("B") and len(var) == 2 else ""
    label = f"{comp}{mm.group(2)}{tier}" if not var else (f"3B {opt}" if opt else f"{mm.group(2)}{var}")
    papers.append(dict(id=pid, series=series, paper=mm.group(2) + var, comp=comp.strip(), label=label, tier=TIER[tier], **v))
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
QH = re.compile(r"^\s{0,4}(\d)\s{1,6}(\d)(?:\s{1,6}\.\s{1,4}(\d{1,2}))?(?=\s{2,}|\s*$)(.*)$")
MK = re.compile(r"\[(\d+) marks?\]")
# Marks AQA's printed paper leaves off (checked by eye on the rendered page; the MS key confirms 1 mark)
MANUAL_MARKS = {("7408", "June2023_2", "25"): 1}

def split_qp(path):
    pages = open(path).read().split("\f"); parts = []; cur = None
    for pi, pg in enumerate(pages, 1):
        for line in pg.split("\n"):
            m = QH.match(line)
            if m and pi > 1:
                q = m.group(1) + m.group(2); pt = m.group(3)
                cur = dict(id=f"{q}.{pt}" if pt else q, q=q, page=pi, marks=None, solo=pt is None)
                parts.append(cur); continue
            if cur is not None and cur["marks"] is None:
                mk = MK.search(line)
                if mk: cur["marks"] = int(mk.group(1))
    out = []
    for i, p in enumerate(parts):   # a question header followed by its parts is only an intro
        if p["solo"] and i + 1 < len(parts) and parts[i + 1]["q"] == p["q"] and not parts[i + 1]["solo"]: continue
        out.append(p)
    return out

# 4. mark schemes ---------------------------------------------------------------------------
# AQA mark schemes are ruled tables: Question | Answers | Extra information | Mark | AO / Spec. Ref.
# Reading them as tables ties each spec reference to its own row. (Reading the page as text does not:
# in tall rows the reference sits at the top while the question number is centred lower down.)
import pdfplumber
def ms_refs_tables(pdf_path, parts, unit_prefix):
    valid = {p["id"] for p in parts}
    REF = re.compile(r"(?<![\d.])(" + unit_prefix + r")\.(\d{1,2})\.(\d{1,2})(?:\.\d{1,2}){0,3}(?!\d)")
    refs, page, cur, rows_seen = {}, {}, None, 0
    first_table_page = None
    with pdfplumber.open(pdf_path) as pdf:
        for pi, pg in enumerate(pdf.pages, 1):
            for t in pg.extract_tables():
                if first_table_page is None and t and t[0] and (t[0][0] or "").strip().lower().startswith("question"):
                    first_table_page = pi
                for row in t:
                    cells = [(c or "").strip() for c in row]
                    if not cells: continue
                    first = re.sub(r"\s+", "", cells[0].split("\n")[0])
                    m = re.fullmatch(r"(\d{1,2})(?:\.(\d{1,2}))?", first)
                    if m:
                        k = f"{int(m.group(1)):02d}" + (f".{int(m.group(2))}" if m.group(2) else "")
                        if k in valid: cur = k; page.setdefault(k, pi); rows_seen += 1
                        else: continue
                    elif first.lower().startswith(("question", "total")): cur = None if first.lower().startswith("total") else cur; continue
                    if cur is None: continue
                    last = re.sub(r"(?<=\d)\s*\.\s*(?=\d)", ".", next((c for c in reversed(cells) if re.search(r"\bAO\s*\d", c)), next((c for c in reversed(cells) if c), "")))
                    for r in REF.finditer(last):
                        ref = f"{r.group(1)}.{r.group(2)}.{r.group(3)}"
                        refs.setdefault(cur, [])
                        if ref not in refs[cur]: refs[cur].append(ref)
    return refs, page, first_table_page or 1

def ms_refs(path, parts, unit_prefix):
    valid = {p["id"] for p in parts}
    REF = re.compile(r"(?<![\d.])(" + unit_prefix + r")\.(\d{1,2})\.(\d{1,2})(?:\.\d{1,2}){0,3}(?!\d)")
    ID = re.compile(r"^\s{0,10}(\d{2})(?:\.(\d{1,2}))?(?=\s|$)")
    pages = open(path).read().split("\f"); cur = None; refs = {}; page = {}
    for pi, pg in enumerate(pages, 1):
        for line in pg.split("\n"):
            m = ID.match(line)
            if m:
                k = f"{int(m.group(1)):02d}" + (f".{int(m.group(2))}" if m.group(2) else "")
                if k in valid and k != cur: cur = k; page.setdefault(k, pi)
            if cur:
                for r in REF.finditer(line):
                    ref = f"{r.group(1)}.{r.group(2)}.{r.group(3)}"
                    refs.setdefault(cur, [])
                    if ref not in refs[cur]: refs[cur].append(ref)
    # looser second pass, used only where the strict pass found nothing: a stray letter before the
    # number ("G 08.3"), or a one-part question the mark scheme numbers as "06.1"
    LOOSE = re.compile(r"^\s{0,10}(?:[A-Za-z]{1,4}\s{1,8})?(\d{2})(?:\.(\d{1,2}))?(?=\s|$)")
    page2 = {}
    for pi, pg in enumerate(pages, 1):
        for line in pg.split("\n"):
            m = LOOSE.match(line)
            if m:
                k = f"{int(m.group(1)):02d}" + (f".{int(m.group(2))}" if m.group(2) else "")
                page2.setdefault(k, pi)
    text = open(path).read()
    keypage = next((i for i, pg in enumerate(open(path).read().split("\f"), 1) if "Keys to Objective Test Questions" in pg), None)
    trefs, tpage, first_tp = ms_refs_tables(path.replace("/txt/", "/pdf/").replace(".txt", ".pdf"), parts, unit_prefix)
    for p in parts:
        if p["id"] in tpage:
            p["ms_page"] = tpage[p["id"]]; p["spec"] = trefs.get(p["id"], []); p["how"] = "table"
        else:
            tp = page.get(p["id"])
            p["ms_page"] = tp if tp and tp >= first_tp else None
            p["spec"] = refs.get(p["id"], []) if p["ms_page"] else []; p["how"] = "text"
            if not p["ms_page"]:
                alt = page2.get(p["id"]) or (page2.get(p["id"] + ".1") if "." not in p["id"] and p["id"] + ".2" not in page2 else None)
                if alt and alt >= first_tp and not (keypage and "." not in p["id"] and p["marks"] == 1):
                    p["ms_page"] = alt; p["how"] = "loose"
            if not p["ms_page"] and keypage and "." not in p["id"] and p["marks"] == 1:
                p["ms_page"] = keypage; p["how"] = "mcq-key"
        if p["spec"]: continue
        short = p["id"][1:] if p["id"].startswith("0") else p["id"]
        m = re.search(r"(?m)^\s{0,10}(?:" + re.escape(p["id"]) + "|" + re.escape(short) + r")\b(.{0,900})", text, re.S)
        blk = (m.group(1) if m else "")[:400]
        if "Regrettably" in blk: p["void"] = True
        elif "key ideas" in blk.lower(): p["spec"] = ["key-ideas"]
        else:
            u = re.search(r"\b(" + unit_prefix + r")\.(\d{1,2})\b(?!\.\d)", blk)
            if u: p["spec"] = [f"{u.group(1)}.{u.group(2)}"]

spec = json.load(open(A.spec))
# AQA numbers subject content from the spec's section number (e.g. 4.x.y for 8463); find it from the MSs
sample_ms = "".join(open(f"{A.work}/txt/{p['id']}_MS.txt").read() for p in papers if "MS" in p and not p["series"].startswith("Sample"))
if all("num" in u for u in spec["units"]):      # spec file with AQA's own numbers (e.g. Combined Science 4.x/5.x/6.x)
    unit_prefix = "[" + "".join(sorted({u["num"].split(".")[0] for u in spec["units"]})) + "]"
else:
    unit_prefix = re.escape(collections.Counter(re.findall(r"\b(\d)\.\d{1,2}\.\d{1,2}\b", sample_ms)).most_common(1)[0][0])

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
for p in papers:
    if p["series"].startswith("Sample") or "MS" not in p:
        continue
    parts = split_qp(f"{A.work}/txt/{p['id']}_QP.txt")
    for x in parts:   # checked by eye against the printed paper: AQA left the mark off this part
        if (A.code, p["id"], x["id"]) in MANUAL_MARKS and x["marks"] is None: x["marks"] = MANUAL_MARKS[(A.code, p["id"], x["id"])]
    ms_refs(f"{A.work}/txt/{p['id']}_MS.txt", parts, unit_prefix)
    qp = open(f"{A.work}/txt/{p['id']}_QP.txt").read().split("\f")
    ms = open(f"{A.work}/txt/{p['id']}_MS.txt").read().split("\f")
    probs = []
    total = sum(x["marks"] or 0 for x in parts)
    mx = re.search(r"maximum mark for this paper is (\d+)", qp[0])
    target = int(mx.group(1)) if mx else A.total
    wd = re.search(r"decided to withdraw the question.*?Question\s+(\d+)\s+[\d.]+\s+\((\d+)\)", "\f".join(qp), re.S)
    if wd:   # AQA withdrew a question after the exam and says so in the paper; its marks no longer count
        target -= int(wd.group(2)); p["withdrawn_note"] = f"Question {int(wd.group(1))} was withdrawn by AQA"
    if total != target:
        # an optional question (e.g. "Write an essay on ONE of the following") counts once in the paper total
        alt = [x for x in parts if (x["marks"] or 0) == total - target]
        choice = re.search(r"\bone of the following\b|\bEITHER\b", "\f".join(qp), re.I)
        if alt and choice: p["choice_note"] = f"includes a choice of questions worth {total - target} marks"
        else: probs.append(f"marks add to {total}, cover says {target}")
    for x in parts:
        q, pt = x["id"][:2], x["id"][3:]
        if not re.search(r"(?m)^\s{0,4}" + q[0] + r"\s{1,6}" + q[1] + (r"\s{1,6}\.\s{1,4}" + pt if pt else ""), qp[x["page"] - 1]):
            probs.append(f"{x['id']} not on QP p{x['page']}")
        if not x["ms_page"]:
            probs.append(f"{x['id']} has no MS page")
        elif x.get("how") == "mcq-key":
            if "Keys to Objective Test Questions" not in ms[x["ms_page"] - 1]: probs.append(f"{x['id']} key page wrong")
        elif x.get("how") == "loose":
            if not re.search(r"(?m)^\s{0,10}(?:[A-Za-z]{1,4}\s{1,8})?" + re.escape(x["id"]) + r"(?:\.1)?\b", ms[x["ms_page"] - 1]): probs.append(f"{x['id']} not on MS p{x['ms_page']}")
        elif x.get("how") != "table" and not re.search(r"(?m)^\s{0,10}" + re.escape(x["id"]) + r"\b", ms[x["ms_page"] - 1]):
            probs.append(f"{x['id']} not on MS p{x['ms_page']}")
    if probs:
        keep, dropped = triage(parts, probs)
        if keep is None or not keep:
            failed.append((p["id"], probs[:5])); continue
        partial.append((p["id"], dropped, probs[:5])); p["partial"] = dropped; parts = keep
    for x in parts:
        o = dict(paper=p["id"], id=x["id"], marks=x["marks"], page=x["page"], ms_page=x["ms_page"], spec=x["spec"])
        how[x.get("how", "?")] += 1
        if x.get("void"): o["void"] = True
        all_parts.append(o)

lesson_slugs = []
if A.lessons:
    lesson_slugs = [t[0] for t in json.load(open(A.lessons))["t"]]
units = []
for i, u in enumerate(spec["units"]):
    n = re.sub(r"^\d+\.\s*", "", u["n"])
    e = dict(n=n, subs=u["subs"])
    for k in ("num", "part"):
        if k in u: e[k] = u[k]
    if i < len(lesson_slugs) and len(lesson_slugs) == len(spec["units"]):
        e["lesson"] = f"/classcraft/adventures/{A.course}-{lesson_slugs[i]}-mini-lesson.html"
        print(f"  lesson for unit {i+1} {n!r} -> {lesson_slugs[i]}")
    units.append(e)
data = dict(course=A.course, level=spec["levelDisplay"], subject=spec["subjectDisplay"], board=spec["boardDisplay"],
            spec=spec["specCode"], unit_prefix=unit_prefix.strip("[]\\")[:1], source=A.url,
            tagging="Specification references printed in each AQA mark scheme", built=A.built,
            units=units, papers=papers, parts=all_parts)
os.makedirs(os.path.dirname(os.path.abspath(A.out)), exist_ok=True)
json.dump(data, open(A.out, "w"), separators=(",", ":"))
untagged = [(x["paper"], x["id"]) for x in all_parts if not x["spec"] and not x.get("void")]
print(f"{len(all_parts)} parts from {len({x['paper'] for x in all_parts})} papers; "
      f"void {sum(1 for x in all_parts if x.get('void'))}; untagged {untagged}")
for f in failed: print("LEFT OUT of topic index:", f)
for f in partial: print("PARTIAL (parts dropped):", f[0], f[1], f[2])
print("MS rows read as tables:", dict(how))
