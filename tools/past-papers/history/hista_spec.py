#!/usr/bin/env python3
"""hista_spec.py — units (options, key topics) and tagging speclists for A-level History.
AQA 7042 (Version 1.6, 14 October 2021): options 1A-1L, 2A-2T; subs = AQA's own dated sub-periods inside Part one / Part two.
Pearson 9HI0 (Issue 4, June 2026): 1A-1H themes 1-4 + historical interpretations; 2A.1-2H.2 key topics; 30-39.2 aspects in breadth
(themes) + aspects in depth (key topics). Names are the boards' headings; the lower-case keys (opt1c-1, opt2c1-3, opt341-b1, -d1) are ours.
Usage (site root): hista_spec.py"""
import re, json, os, sys
H = "tools/past-papers/history"
def squash(s):
    s = re.sub(r"\s+", " ", s).strip()
    for a, b in (("Industrialis- ation", "Industrialisation"), ("Industrial- isation", "Industrialisation"), ("Klein- deutschland", "Kleindeutschland")): s = s.replace(a, b)
    return re.sub(r"([–-]) (?=[\dA-Zcm])", r"\1", s)
les = os.listdir("classcraft/adventures")
# ---------- AQA ----------
t = open("_tmp/hista-aqa/spec.txt").read().replace("\f", "\n")
t = re.sub(r"(?m)^.*(Visit for the most up-to-date|Visit aqa\.org\.uk|AQA AS and A-level History \.).*$", "", t)
names = {e["code"]: e["name"] for e in json.load(open("_tmp/hista-aqa/catalogue.json"))["papers"]}
s0 = [m.start() for m in re.finditer(r"(?m)^1A The Age of the Crusades, c1071–1204\s*$", t)][-1]
e0 = t.index("Historical investigation (non-exam assessment)", s0) if "Historical investigation (non-exam assessment)" in t[s0:] else len(t)
body = t[s0:e0]
heads = [m for m in re.finditer(r"(?m)^([12][A-T]) (\S.*)$", body)]
ua, sa = [], []
for i, h in enumerate(heads):
    code = h.group(1); ob = body[h.end(): heads[i + 1].start() if i + 1 < len(heads) else len(body)]
    title = h.group(2)
    for l in ob.split("\n")[1:3]:
        if l.strip() and not l.startswith("This option"): title += " " + l.strip()
        else: break
    title = squash(re.sub(r"\(A-level only\)", "", title)); p1 = ob.index("Part one:")
    subs, txt, cur, part = [], [f"## OPTION {code}  {title}"], None, ""
    ls = ob[p1:].split("\n"); k = 0
    while k < len(ls):
        l = ls[k]
        if re.match(r"^Part (one|two):", l):
            part = l
            while "(A-" in part and "only)" not in part or (k + 1 < len(ls) and ls[k + 1].strip() and not ls[k + 1].lstrip().startswith("•") and re.search(r"(–|,|and|\(A-|\(A-level)\s*$", ls[k])): k += 1; part += " " + ls[k].strip()
        elif l.strip() and l[0] != " " and not l.startswith("•") and not l[0].isdigit() and re.search(r"\d{4}", l + (ls[k + 1] if k + 1 < len(ls) else "")):
            nm = l
            while k + 1 < len(ls) and ls[k + 1].strip() and not ls[k + 1].lstrip().startswith("•"): k += 1; nm += " " + ls[k].strip()
            nm = squash(re.sub(r"\(A-\s*level only\)", "", nm))
            cur = dict(num=f"opt{code.lower()}-{len(subs) + 1}", n=nm); subs.append(cur); txt.append(f"{cur['num']} | {nm}")
        elif cur and l.strip(): txt.append(l.strip())
        k += 1
    u = dict(part="Component 1: Breadth studies" if code[0] == "1" else "Component 2: Depth studies", num=code, n=title, subs=subs)
    subs[:] = subs[:6]                      # 2T is followed by the NEA pages
    for x in subs:                          # second line of a "Part two" heading run into the next heading
        n0 = x["n"]
        for a in ("Second World War, 1917–1941 ", "transformation of the state, 1962–1997 "): x["n"] = x["n"].replace(a, "") if x["n"].startswith(a) else x["n"]
        if x["num"] == "opt1c-1": x["n"] = "Henry VII, 1485–1509"     # AQA prints "Henry VIII, 1485–1509" (its bullets are Henry VII's reign)
        txt[:] = [t_.replace(n0, x["n"]) if t_.startswith(x["num"] + " |") else t_ for t_ in txt]
    cut = next((q for q, t_ in enumerate(txt) if t_.startswith(f"opt{code.lower()}-7 |")), len(txt)); txt = txt[:cut]
    if code == "2T": txt = txt[:next((q for q, t_ in enumerate(txt) if "Historical investigation" in t_), len(txt))]
    ua.append(u); sa.append("\n".join(txt))
# ---------- Pearson ----------
T = open("_tmp/hista-ed/spec.txt").read().replace("\f", "\n")
def fix(a, b, after=""):       # headings printed on the page but broken in the text layer (checked on the page images, 22 Dec 2026)
    global T
    i = T.index(a, T.rindex(after) if after else 0); T = T[:i] + b + T[i + len(a):]
fix("                   Content\n1 The growth ", "Themes             Content\n1 The growth ", "Paper 1, Option 1D:")
fix("                          ●    Austrian strengths", "3 Austro-Prussian         ●    Austrian strengths")
fix("                               Germany; economic and financial", "rivalry, 1852–66               Germany; economic and financial")
fix("\n Social and     ", "\n4 Social and    ", "Paper 2, Option 2E.1:")
fix("\n Society and    ", "\n3 Society and   ", "Paper 1, Option 1F:")
L = T.split("\n")
st = [i for i, l in enumerate(L) if i > 1060 and re.match(r"^\s*Paper [123], Option [\dA-H.]+:\s*$", l)]
end = next(i for i, l in enumerate(L) if i > st[-1] and re.match(r"^\s*(Assessment information|Coursework|3 Non-examined|Non-examined assessment)", l.strip()) )
PN = {"1": "Paper 1: Breadth study with interpretations", "2": "Paper 2: Depth study", "3": "Paper 3: Themes in breadth with aspects in depth"}
ue, se = [], []
JUNK = re.compile(r"Pearson Edexcel Level 3 Advanced GCE in History|Specification – Issue 4")
for n, i in enumerate(st):
    code = re.search(r"Option ([\dA-H.]+):", L[i]).group(1); ob = [l for l in L[i + 1: st[n + 1] if n + 1 < len(st) else end] if not JUNK.search(l)]
    title = squash(" ".join(ob[: next(k for k, l in enumerate(ob) if l.strip() == "Overview")]))
    kbase = "opt" + code.lower().replace(".", ""); subs, txt = [], [f"## OPTION {code}  {title}"]
    mode, tab, cur, col = None, None, None, 26
    for l in ob:
        s = l.strip()
        if re.match(r"^\s*(Route [A-H]:|Knowledge, skills and unde)", l): tab = None; cur = None; continue
        if re.match(r"^Aspects in breadth", l): mode = "b"; tab = None; continue
        if re.match(r"^Aspects in depth", l): mode = "d"; tab = None; continue
        if re.match(r"^\s*(Themes?|Key topics?)\s+Content", l): tab = "t"; continue
        if re.match(r"^\s*Historical\s+Content", l): tab = "hi"; cur = dict(num=f"{kbase}-hi", n="", _raw=[]); subs.append(cur); txt.append(f"{cur['num']} | Historical interpretations"); continue
        if not tab or not s: continue
        b = l.find("●")
        m = re.match(r"^\s{0,3}(\d)\s+(\S.*)$", l)
        if tab == "t" and m and int(m.group(1)) <= 7:
            left = re.split(r"\s{3,}|\s*●", m.group(2))[0]
            pre = {"b": "-b", "d": "-d"}.get(mode, "-") if code[0] == "3" else "-"
            cur = dict(num=f"{kbase}{pre}{m.group(1)}", n=left); subs.append(cur); txt.append(f"{cur['num']} | @@{len(subs) - 1}")
            if b >= 0: col = b; txt.append(l[b:].strip())
            else: txt.append(l[len(m.group(0)):].strip() if False else re.split(r"\s{3,}", m.group(2), maxsplit=1)[1].strip() if re.search(r"\s{3,}", m.group(2)) else "")
            continue
        if not cur: continue
        if b >= 0: col = b; left, right = l[:b].strip(), l[b:].strip()
        else:
            m = re.match(r"^(\s{0,3}\S.*?)(?:\s{2,}(\S.*))?$", l)
            if m and len(l) - len(l.lstrip()) <= 3 and len(m.group(1)) < col + 2: left, right = m.group(1).strip(), (m.group(2) or "").strip()
            elif len(l) - len(l.lstrip()) <= 3: left, right = l[:col].strip(), l[col:].strip()
            else: left, right = "", s
        if left and left != "interpretations": cur["n"] += (" " if cur["n"] else "") + left
        if right: txt.append(right)
    for x in subs:
        x.pop("_raw", None); x["n"] = squash(x["n"])
        if x["num"].endswith("-hi"): x["n"] = "Historical interpretations: " + x["n"]
        elif code[0] == "3": x["n"] = ("Breadth: " if "-b" in x["num"] else "Depth: ") + x["n"]
    txt = [re.sub(r"@@(\d+)", lambda m: subs[int(m.group(1))]["n"], x) for x in txt if x]
    ue.append(dict(part=PN[code[0]], num=code, n=title, subs=subs)); se.append("\n".join(txt))
ue.sort(key=lambda u: u["num"][0])      # Pearson lists its options by route; the page groups them by paper
json.dump(ua, open(f"{H}/units-history-a-level-aqa.json", "w"), ensure_ascii=False, indent=1); json.dump(ue, open(f"{H}/units-history-a-level-edexcel.json", "w"), ensure_ascii=False, indent=1)
for b, sl in (("aqa", sa), ("edexcel", se)):
    os.makedirs(f"{H}/speclists-alevel-{b}", exist_ok=True)
    for x in sl: open(f"{H}/speclists-alevel-{b}/{x.split()[2]}.txt", "w").write(x + "\n")
for us in (ua, ue):
    for u in us:
        print(u["num"], u["n"], len(u["subs"]))
        for x in u["subs"]: print("    ", x["num"], "|", x["n"])
