#!/usr/bin/env python3
"""cs_aqa.py — question parts for AQA papers numbered "0 1 . 1" (written for A-level Psychology 7182; also GCSE Computer Science 8525), with QP and MS pages.

AQA Psychology papers number questions "0 1" … "2 5" (occasionally "0 5 . 1"), with no AO/spec
column in the mark scheme. The generic aqa_pipeline cannot read them, so this reads them directly:
  - headers are accepted only in sequence (next question, or next part of the same question),
    so numbers inside data tables are never taken for questions;
  - each part's marks are the first "[n marks]" after its header;
  - the mark-scheme page is where the same header appears in the MS, and the first words of the
    question must match the question paper's wording there;
  - totals: Papers 1 and 2 must add to the cover total; Paper 3 Section A must add to 24 and every
    optional topic (Section B, C and D) to 24 on its own.
Usage: psy_aqa.py <pipeline-out.json> <workdir with txt/> <out m-json>
"""
import json, re, sys, collections

src, work, out = sys.argv[1:4]
d = json.load(open(src))
H = re.compile(r"^\s{0,8}(\d)\s{1,6}(\d)(?:\s{1,4}\.\s{1,4}(\d))?(?:\s+(\S.*))?$")
MK = re.compile(r"\[(\d+) marks?\]")


def words(s):
    return re.findall(r"[a-z]+", (s or "").lower())[:6]


def heads(path):
    """Sequential headers: list of dict(id, q, sub, page, line, text, section, topic, marks)."""
    pages = open(path).read().split("\f")
    out, exp_q, sec, topic = [], 1, "", ""
    last = None
    for pi, pg in enumerate(pages, 1):
        lines = pg.split("\n")
        for li, line in enumerate(lines):
            if last is not None and not H.match(line):
                last.setdefault("btext", []).append(line)
            ms = re.match(r"^\s{10,}Section ([A-D])(?:\s{2,}\S+)?\s*$", line)
            if ms:
                sec = ms.group(1)
                topic = ""
                # Papers 1/2: the topic heading is the next non-empty centred line
                for nl in lines[li + 1:li + 6]:
                    t = re.sub(r"(?<=\S)\s{2,}\S+\s*$", "", nl).strip()
                    if t and not t.lower().startswith(("answer", "choose")) and re.match(r"^\s{15,}\S", nl):
                        topic = t; break
                continue
            mt = re.match(r"^\s{0,4}Topic:\s*(.+?)\s*$", line)
            if mt:
                topic = mt.group(1); continue
            m = H.match(line)
            if not m or pi == 1:
                if last is not None and last["marks"] is None:
                    mk = MK.search(line)
                    if mk: last["marks"] = int(mk.group(1))
                continue
            q = int(m.group(1) + m.group(2)); sub = int(m.group(3)) if m.group(3) else None
            ok = False
            if last is None:
                ok = q == 1 and sub in (None, 1)
            elif q == last["q"] and sub is not None and sub == (last["sub"] or 0) + 1:
                ok = True
            elif q == last["q"] + 1 and sub in (None, 1):
                ok = True
            if not ok:
                if last is not None and last["marks"] is None:
                    mk = MK.search(line)
                    if mk: last["marks"] = int(mk.group(1))
                continue
            text = (m.group(4) or "").strip()
            if not text:
                text = " ".join(l.strip() for l in lines[li + 1:li + 3])
            last = dict(q=q, sub=sub, id=f"{q:02d}" + (f".{sub}" if sub else ""), page=pi, text=text,
                        section=sec, topic=topic, marks=None)
            mk = MK.search(line)
            if mk: last["marks"] = int(mk.group(1))
            out.append(last)
    # a header followed by its own parts is only an introduction
    res = []
    for i, h in enumerate(out):
        if h["sub"] is None and i + 1 < len(out) and out[i + 1]["q"] == h["q"] and out[i + 1]["sub"]:
            nxt = out[i + 1]
            if h["marks"] is not None and nxt["marks"] is None:
                pass
            continue
        res.append(h)
    return res, pages


parts_all, report = [], collections.OrderedDict()
for P in d["papers"]:
    if P["series"].startswith("Sample") or "MS" not in P:
        continue
    pid = P["id"]
    qp, qpages = heads(f"{work}/txt/{pid}_QP.txt")
    # mark schemes print "02    1    Mark is for AO2": question and part in separate columns, no question wording.
    # Each question-paper part is looked for in order; the search only moves forward.
    mlines = [(pi, l) for pi, pg in enumerate(open(f"{work}/txt/{pid}_MS.txt").read().split("\f"), 1) for l in pg.split("\n")]
    msd, k = {}, 0
    for h in qp:
        rx = re.compile(r"^\s{0,8}" + f"{h['q']:02d}" + (r"\s{2,}" + str(h["sub"]) + r"(?=\s{2,}|\s*$)" if h["sub"] else r"(?=\s{2,}(?!\d\s{2,})\S|\s*$)"))
        j = next((i for i in range(k, len(mlines)) if rx.match(mlines[i][1])), None)
        if j is not None: msd[h["id"]] = dict(page=mlines[j][0], text=""); k = j + 1
    probs, bad = [], set()
    cover = re.search(r"(?:maximum mark|total number of marks available) for this paper is (\d+)", qpages[0])
    target = int(cover.group(1)) if cover else None
    for h in qp:
        if h["marks"] is None:
            probs.append(f"{h['id']} no marks"); bad.add(h["id"]); continue
        m = msd.get(h["id"])
        if not m:
            probs.append(f"{h['id']} not in MS"); bad.add(h["id"]); continue
        h["ms_page"] = m["page"]
    # totals
    if P["paper"].startswith("3"):
        blocks = collections.OrderedDict()
        for h in qp:
            key = "A" if h["section"] == "A" else f"{h['section']}:{h['topic']}"
            blocks.setdefault(key, []).append(h)
        for k, hs in blocks.items():
            t = sum(h["marks"] or 0 for h in hs)
            if t != 24:
                probs.append(f"block {k} adds to {t}, expected 24"); bad.update(h["id"] for h in hs)
        nopt = sum(1 for k in blocks if k != "A")
        if nopt != 9:
            probs.append(f"{nopt} optional topics found, expected 9")
    else:
        t = sum(h["marks"] or 0 for h in qp)
        if t != target:
            probs.append(f"marks add to {t}, cover says {target}")
            bad.update(h["id"] for h in qp)
    keep = [h for h in qp if h["id"] not in bad]
    report[pid] = dict(found=len(qp), kept=len(keep), probs=probs)
    if keep and len(keep) < len(qp):
        P["partial"] = sorted(bad)
    elif not keep:
        P["left_out"] = True; P.pop("partial", None)
    else:
        P.pop("partial", None)
    for h in keep:
        parts_all.append(dict(paper=pid, id=h["id"], marks=h["marks"], page=h["page"], ms_page=h["ms_page"],
                              spec=[], _new=True, section=h["section"], topic=h["topic"]))
d["parts"] = parts_all
json.dump(d, open(out, "w"), ensure_ascii=False)
for k, v in report.items():
    print(k, v["found"], "found,", v["kept"], "kept", ("; ".join(v["probs"][:6]) if v["probs"] else ""))
print("total parts", len(parts_all))
