#!/usr/bin/env python3
"""hista_ocr_spec.py — units and speclists from OCR's specifications: History A H505 (Version 3.2, July 2026) and Geography H481
(Version 2.1, June 2026). History: unit = Y1xx/Y2xx/Y3xx; subs = OCR's key topics (enquiry -e, period study -p, thematic -t, depth study
-d; keys are ours). Geography: unit = OCR's topic/option (1.1.1 ... 3.5); subs = its key ideas, OCR's "1.a" written after the topic
number (1.1.1.1a). Names are read from the left column of each table. Usage (site root): hista_ocr_spec.py"""
import re, json, os
H = "tools/past-papers/history"
def sq(s): return re.sub(r"([–-]) (?=[\da-z])", r"\1", re.sub(r"\s+", " ", s).strip())
FOOT = re.compile(r"Version \d\.\d|Cambridge OCR Level 3|^\s*\d{1,3}\s*$")
def table(ls, start):
    """rows of a two-column table: [(name, content)]; a new row starts when the left column fills again after a line where it was empty."""
    rows, col, gap = [], start, True
    for l in ls:
        if FOOT.search(l): gap = gap or False; continue
        l = re.sub(r"^\d(?=\s{3,})", " ", l); l = re.sub(r"\s{8,}\d$", "", l)
        if not l.strip() or "Learners should" in l or re.match(r"^\s*outlined for each", l): continue
        ind = len(l) - len(l.lstrip())
        if ind >= 16: left, right = "", l.strip()
        else:
            m = re.match(r"^\s*(\S.*?)(?:\s{2,}(\S.*))?$", l); left, right = m.group(1), m.group(2) or ""
            if not right and len(l) > start + 12: left, right = l[:start].strip(), l[start:].strip()
        if left:
            if gap or not rows: rows.append([left, []])
            else: rows[-1][0] += " " + left
        gap = not left
        if right and rows: rows[-1][1].append(right)
    return [(sq(a), "\n".join(b)) for a, b in rows]
T = open("_tmp/hista-ocr/spec.txt").read().replace("\f", "\n").split("\n")
have = {e["code"] for e in json.load(open("_tmp/hista-ocr/catalogue.json"))["papers"]}
end = [i for i, l in enumerate(T) if re.search(r"2d\.\s*Non.exam assessment: Topic", l)][-1]
st = [i for i, l in enumerate(T) if i < end and re.match(r"^\s*Unit Y[123]\d\d:", l)]
PN = {"1": "Unit group 1: British period study and enquiry", "2": "Unit group 2: Non-British period study", "3": "Unit group 3: Thematic study and historical interpretations"}
U, S = [], {}
for n, i in enumerate(st):
    code, title = re.match(r"^\s*Unit (Y\d\d\d): (.*)$", T[i]).groups()
    if code not in have: print("no papers:", code, title); continue
    b = T[i + 1: st[n + 1] if n + 1 < len(st) else end]; secs, mode = [], "p"
    for k, l in enumerate(b):
        if re.match(r"^\s*Enquiry Topic:", l): mode, name = "e", sq(l.split(":", 1)[1])
        elif re.match(r"^\s*British Period Study:", l): mode, name = "p", sq(l.split(":", 1)[1])
        elif re.match(r"^\s*(Thematic Study|Theme):", l): mode = "t"
        if re.match(r"^\s*(Key Topics?|Depth Studies)\s+Content", l, re.I):
            m2 = "d" if "depth" in l.lower() else mode
            if secs and secs[-1][0] == m2: secs[-1][2] = secs[-1][2] or k; secs.append([m2, k + 1, None, l.index("Content")]); secs[-2][2] = k
            else:
                if secs: secs[-1][2] = k
                secs.append([m2, k + 1, None, l.index("Content")])
    subs, txt = [], [f"## OPTION {code}  {sq(title)}"]
    for m2, a, z, c in secs:
        chunk = [l for l in b[a:z] if not re.match(r"^\s*(Enquiry Topic|British Period Study|Thematic Study|Theme):", l) and sq(l) != sq(title)]
        pre = {"e": "Enquiry: ", "d": "Depth study: ", "t": "Theme: "}.get(m2, "")
        LIM = {"e": 3, "d": 3}.get(m2, 4)      # OCR prints 3 enquiry topics, 4 period or thematic topics, 3 depth studies; anything after is page furniture
        for nm, ct in table(chunk, c):
            if sum(x["num"].split("-")[1][0] == m2 for x in subs) >= LIM: break
            key = f"opt{code.lower()}-{m2 or 'x'}{sum(x['num'].split('-')[1][0] == (m2 or 'x') for x in subs) + 1}"
            subs.append(dict(num=key, n=pre + nm)); txt.append(f"{key} | {pre}{nm}\n{ct}")
    U.append(dict(part=PN[code[1]], num=code, n=sq(title).replace("The Early-Anglo Saxons", "The Early Anglo-Saxons"), subs=subs)); S[code] = "\n".join(txt)
json.dump(U, open(f"{H}/units-history-a-level-ocr.json", "w"), ensure_ascii=False, indent=1); os.makedirs(f"{H}/speclists-alevel-ocr", exist_ok=True)
for c, t in S.items(): open(f"{H}/speclists-alevel-ocr/{c}.txt", "w").write(t + "\n")
for u in U: print(u["num"], u["n"], "|", " / ".join(x["num"].split("-")[1] + " " + x["n"] for x in u["subs"]))
# ---------- Geography ----------
T = open("_tmp/geoa-ocr/spec.txt").read().replace("\f", "\n").split("\n")
s0 = next(i for i, l in enumerate(T) if l.startswith("Topic 1.1 – Landscape Systems")); units, sl, cur, row = [], [], None, None
TN = {"1": "Paper 1: Physical systems", "2": "Paper 2: Human interactions", "3": "Paper 3: Geographical debates"}
for l in T[s0:]:
    if re.match(r"^\s*2d\.|^\s*Non exam assessment", l) and len(units) > 12: break
    if FOOT.search(l): continue
    m = re.match(r"^\s*(?:Topic )?([123]\.\d(?:\.\d)?)\s+(?:–\s+)?(?:Global (?:Systems|Governance): )?(?:Option [A-D] – )?([A-Z].*)$", l)
    if m and m.group(1) not in ("1.1", "2.2"): cur = dict(part=TN[m.group(1)[0]], num=m.group(1), n=sq(m.group(2)), subs=[]); units.append(cur) if m.group(1) not in [u["num"] for u in units] else None; row = None; continue
    m = re.match(r"^\s*([1-6])\.([a-z])\.\s+(\S.*)$", re.sub(r"^\d(?=\s{3,})", " ", l))
    if m and cur:
        p = re.split(r"\s{2,}•|\s{3,}", m.group(3), maxsplit=1); row = dict(num=f"{cur['num']}.{m.group(1)}{m.group(2)}", n=p[0], c=[p[1]] if len(p) > 1 else []); cur["subs"].append(row); continue
    if re.match(r"^\s*(\d\. |Key Ideas)", l) or "Topic-specific skills" in l: row = None if re.match(r"^\s*\d\. |.*skills", l) else row; continue
    if row is not None and l.strip():
        l = re.sub(r"^\d(?=\s{3,})", " ", l); ind = len(l) - len(l.lstrip())
        if ind < 14:
            p = re.split(r"\s{2,}•|\s{3,}", l.strip(), maxsplit=1); row["n"] += " " + p[0]
            if len(p) > 1: row["c"].append(p[1])
        else: row["c"].append(l.strip())
for u in units:
    for k, x in list(enumerate(u["subs"])):
        x["n"] = x["n"].split(" 2c. ")[0]
        m = re.match(r"(.*?)\.? 3\.b (The food system.*)$", sq(x["n"]))      # 3.4: "3.b" set without its second full stop
        if m: x["n"] = m.group(1); u["subs"].insert(k + 1, dict(num="3.4.3b", n=m.group(2), c=["(shocks to the food system: see 3.4.3a content)"]))
for u in units:
    for x in u["subs"]: x["n"] = sq(x["n"]).rstrip("."); sl.append(f"TAG {x['num']} | {x['n']}\n" + "\n".join(x.pop("c"))[:1500])
json.dump(units, open("tools/past-papers/geography-a/units-geography-a-level-ocr.json", "w"), ensure_ascii=False, indent=1)
open("tools/past-papers/geography-a/speclist-geography-a-level-ocr.txt", "w").write("\n\n".join(sl) + "\n")
print("\nGEOGRAPHY")
for u in units: print(u["num"], u["n"]); [print("    ", x["num"], x["n"]) for x in u["subs"]]
