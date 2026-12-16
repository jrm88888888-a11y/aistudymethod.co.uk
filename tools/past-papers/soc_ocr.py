#!/usr/bin/env python3
"""soc_ocr.py — question parts for OCR A Level Sociology (H580), with QP and MS pages.
Catalogue: built from the manifest saved in Chrome (sococr-manifest-all.txt: series, link text, link) and the local PDFs
sococr-NN-<file>.pdf; each paper's series and component were checked on its cover (H580/0n and the exam date / MS title).
Papers: H580/01 Socialisation, culture and identity (Section A compulsory; Section B: Option 1-3, one answered; total 90),
H580/02 Researching and understanding social inequalities (all compulsory; 105), H580/03 Debates in contemporary society
(Section A compulsory; Section B: Option 1-3, one answered; 105). Questions are numbered 1 … 12 with "*" for extended
responses; no sub-parts.
  - headers ("4*      Outline …") are accepted only in sequence; marks are the first "[n]" after the header;
  - the MS row is the next line starting with the question number (optionally " *") and must show the same mark as a
    separate number on that line or the two lines after it; where the Marks column is empty in the text layer, the row
    must repeat the question's first five words instead (reported);
  - totals: compulsory questions + one option must equal the cover total; every option must carry equal marks.
The sample assessment materials are one PDF (question paper, then the mark scheme from the page "Sample Mark Scheme").
Usage: soc_ocr.py <workdir with pdf/ (manifest) and txt/> <out m-json>"""
import json, re, sys, glob, os, collections
work, out = sys.argv[1:3]
man = [l.rstrip("\n").split("\t") for l in open(f"{work}/pdf/sococr-manifest-all.txt") if l.strip()]
COMP = {"socialisation": "1", "researching": "2", "debates": "3"}
SER = lambda s: "Sample set 1" if s.startswith("Sample") else re.sub(r"^(\d{4}) - (\w+) series$", r"\2 \1", s)
loc = {os.path.basename(f).split("-", 2)[2]: f for f in glob.glob(f"{work}/txt/sococr-[0-9][0-9]-*.txt")}
cat = collections.OrderedDict()
for series, text, url in man:
    comp = next(v for k, v in COMP.items() if k in text.lower())
    kind = "QP" if text.startswith("Question paper") else "MS" if text.startswith("Mark scheme") else "WRE" if text.startswith("Examiner") else "SAM"
    s = SER(series); pid = f"{s.replace(' ', '')}_{comp}"
    p = cat.setdefault(pid, dict(id=pid, series=s, paper=comp, comp="", label=comp, tier=""))
    txt = loc.get(url.split("/")[-1].replace(".pdf", ".txt"))
    if kind == "SAM": p["QP"] = p["MS"] = url; p["_qp"] = p["_ms"] = txt
    else:
        p[kind] = url
        if kind in ("QP", "MS"): p["_" + kind.lower()] = txt
H = re.compile(r"^\s{0,4}(\d{1,2})(\*?)\s+([A-Z(].*)$")
MK = re.compile(r"\[(\d+)\]")


def pages_of(path, ms):
    pg = open(path).read().split("\f")
    if path.endswith("sample-assessment-materials.txt"):
        cut = next(i for i, p in enumerate(pg) if "Sample Mark Scheme" in p)
        return [(i + 1, p) for i, p in enumerate(pg) if (i >= cut) == ms]
    return list(enumerate(pg, 1))


def heads(pages):
    res, sec, opt, last = [], "", "", None
    for pi, pg in pages:
        if pi == pages[0][0]: continue
        L = pg.split("\n")
        for li, line in enumerate(L):
            ms = re.match(r"^\s*Section ([AB])\s*$", line)
            if ms: sec = ms.group(1); opt = ""; continue
            mo = re.match(r"^\s*OPTION (\d)\s*$", line)
            if mo:
                name = next((x.strip() for x in L[li + 1:li + 4] if x.strip()), "")
                opt = f"Option {mo.group(1)}: {name}"; continue
            m = H.match(line)
            if m:
                q = int(m.group(1))
                if (last is None and q == 1) or (last is not None and q == last["q"] + 1):
                    last = dict(q=q, id=str(q), page=pi, text=m.group(3).strip(), section=sec, topic=opt, marks=None); res.append(last)
                    mk = MK.search(line)
                    if mk: last["marks"] = int(mk.group(1))
                    continue
            if last is not None and last["marks"] is None:
                mk = MK.search(line)
                if mk: last["marks"] = int(mk.group(1))
    return res


parts, report = [], collections.OrderedDict()
for pid, P in cat.items():
    if not P.get("_qp") or not P.get("_ms"): report[pid] = (0, 0, ["no QP/MS text"], 0); continue
    qpages = pages_of(P["_qp"], False); mpages = pages_of(P["_ms"], True)
    qp = heads(qpages)
    cover = re.search(r"total mark for this paper is (\d+)", " ".join(p for _, p in qpages))
    target = int(cover.group(1)) if cover else None
    ml = [(pi, l) for pi, pg in mpages for l in pg.split("\n")]
    k, probs, bad = 0, [], set()
    for h in qp:
        if h["marks"] is None: probs.append(f"{h['id']} no marks"); bad.add(h["q"]); continue
        rx = re.compile(rf"^\s{{0,4}}{h['q']}\s*\*?\s{{2,}}\S")
        j = next((i for i in range(k, len(ml)) if rx.match(ml[i][1])
                  and any(re.search(rf"(?<![\d–-])\s{h['marks']}(?:\s|$)(?![–-])", ml[x][1][8:]) for x in range(i, min(i + 3, len(ml))))), None)
        if j is None:   # mark column empty in the text layer: the row must repeat the question's own wording instead
            w = " ".join(re.findall(r"[a-z]+", h["text"].lower())[:5])
            j = next((i for i in range(k, len(ml)) if rx.match(ml[i][1])
                      and w in " ".join(re.findall(r"[a-z]+", " ".join(ml[x][1][:95] for x in range(i, min(i + 5, len(ml)))).lower()))), None)
            if j is not None: h["ms_how"] = "wording"; probs.append(f"{h['id']} MS row by wording (no mark printed)")
        if j is None: probs.append(f"{h['id']} [{h['marks']}] not in MS"); bad.add(h["q"]); continue
        h["ms_page"] = ml[j][0]; k = j + 1
    qt = {h["q"]: h["marks"] or 0 for h in qp}
    comp = {h["q"] for h in qp if not h["topic"]}
    opts = collections.OrderedDict()
    for h in qp:
        if h["topic"]: opts.setdefault(h["topic"], []).append(h["q"])
    otot = {o: sum(qt[q] for q in qs) for o, qs in opts.items()}
    need = sum(qt[q] for q in comp) + (next(iter(otot.values())) if otot else 0)
    if len(set(otot.values())) > 1: probs.append(f"options unequal {otot}"); bad |= set(qt)
    if P["paper"] in ("1", "3") and len(opts) != 3: probs.append(f"{len(opts)} options found"); bad |= set(qt)
    if need != target or not qp: probs.append(f"compulsory {sorted(comp)} + one option = {need}, cover {target}"); bad |= set(qt)
    keep = [h for h in qp if h["q"] not in bad]
    report[pid] = (len(qp), len(keep), probs, 0)
    if keep and len(keep) < len(qp): P["partial"] = sorted(str(q) for q in bad)
    elif not keep: P["left_out"] = True
    for h in keep:
        parts.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"], spec=[], _new=True,
                          section=h["section"], topic=h["topic"]))
papers = [{k: v for k, v in p.items() if not k.startswith("_")} for p in cat.values()]
json.dump(dict(papers=papers, parts=parts), open(out, "w"), ensure_ascii=False)
for k_, v in report.items(): print(k_, v[0], "found,", v[1], "kept;", "; ".join(v[2][:6]))
print("total parts", len(parts))
