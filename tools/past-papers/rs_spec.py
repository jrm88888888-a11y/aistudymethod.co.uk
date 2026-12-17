#!/usr/bin/env python3
"""rs_spec.py — speclist (tagging input) and units (page structure) for AQA GCSE Religious Studies A (8062), Version 1.3 (1 Sept 2025).
AQA numbers the content to section level: 3.1.1.1 Buddhism Key beliefs … 3.1.7.2 Sikhism Practices, 3.2.1.1 Theme A … 3.2.2.2 Theme H.
Inside each section the content is headed groups ("Key Beliefs", "Authority" …) of unnumbered bullet points. Our codes add a letter per
top-level bullet in AQA's order across the whole section (3.1.5.1a, 3.1.5.1b …); sub-bullets belong to their bullet. The bullets a
Theme section lists before its first heading ("must be able to explain contrasting beliefs on the following three issues") repeat
issues listed again under the headings and are not tags. Card titles = AQA's bullet wording cut at "including", ":" or " (" (and at about 105 characters).
Note AQA's spec order: 3.1.2 Christianity, 3.1.3 Catholic Christianity (the paper components are 12 Catholic Christianity, 13 Christianity).
Usage: rs_spec.py <aqa-8062.txt> <outdir>"""
import json, re, sys, os
src, od = sys.argv[1:3]
L = open(src).read().replace("\f", "\n").split("\n")
start = next(i for i, l in enumerate(L) if l.startswith("3.1.1.1 Key Beliefs"))
end = next(i for i, l in enumerate(L) if i > start and re.match(r"^4\s+Scheme of assessment", l))
NOISE = re.compile(r"Visit aqa\.org\.uk/8062|AQA GCSE Religious Studies A 8062\.|^\s*\d{1,3}\s*$")
SEC = re.compile(r"^(3\.[12]\.\d\.\d) (\S.*)$"); TOPS = re.compile(r"^(3\.[12]\.\d) (\S.*)$")
REL = {}
for l in L[start - 40:end]:
    m = TOPS.match(l)
    if m: REL[m.group(1)] = m.group(2).strip()
for l in L[200:start]:
    m = TOPS.match(l)
    if m: REL.setdefault(m.group(1), m.group(2).strip())
heads = [(i, SEC.match(L[i]).group(1), SEC.match(L[i]).group(2).strip()) for i in range(start, end) if SEC.match(L[i])]
LES = {"3.1.1.1": "buddhism-key-beliefs", "3.1.1.2": "buddhism-practices", "3.1.2.1": "christianity-beliefs-teachings", "3.1.2.2": "christianity-practices",
       "3.1.3.1": "catholic-christianity-beliefs", "3.1.3.2": "catholic-christianity-practices", "3.1.4.1": "hinduism-beliefs", "3.1.4.2": "hinduism-practices",
       "3.1.5.1": "islam-beliefs-teachings", "3.1.5.2": "islam-practices", "3.1.6.1": "judaism-beliefs", "3.1.6.2": "judaism-practices",
       "3.1.7.1": "sikhism-beliefs", "3.1.7.2": "sikhism-practices", "3.2.1.1": "theme-a-relationships-families", "3.2.1.2": "theme-b-religion-life",
       "3.2.1.3": "theme-c-the-existence-of-god-revelation", "3.2.1.4": "theme-d-religion-peace-conflict", "3.2.1.5": "theme-e-religion-crime-punishment",
       "3.2.1.6": "theme-f-religion-human-rights-social-justice", "3.2.2.1": "theme-g-marks-gospel-life-jesus", "3.2.2.2": "theme-h-marks-gospel-as-source-truth"}
units, rows = [], []
for n, (i, code, t) in enumerate(heads):
    b = heads[n + 1][0] if n + 1 < len(heads) else end
    body = [l for l in L[i + 1:b] if l.strip() and not NOISE.search(l) and not TOPS.match(l)]
    buls, cur, group, seen_head = [], None, "", False
    ishead = lambda l: (len(l) - len(l.lstrip())) == 0 and len(l.strip()) < 70 and not l.strip().endswith((".", ",", ":")) and not l[0].islower() and not l.lstrip().startswith("•")
    # A bullet is a sub-bullet when it is indented further than the current top-level bullet AND that bullet introduces a list
    # (its text so far ends with ":") or the bullet starts in lower case; a capitalised bullet that itself ends with ":" is a new
    # top-level bullet. Indents change across page breaks, so indent alone does not decide.
    buls, cur, group, seen_head, open_ = [], None, "", False, False
    for l in body:
        ind = len(l) - len(l.lstrip())
        if l.lstrip().startswith("•"):
            tx = l.strip()[1:].strip()
            if cur is not None and ind > cur["ind"] and (open_ or tx[:1].islower()) and not (tx[:1].isupper() and tx.endswith(":")):
                cur["t"].append(l.strip()[1:].strip()); continue
            if not seen_head and code.startswith("3.2"): cur = None; open_ = False; continue   # Theme intro list
            cur = dict(g=group, t=[l.strip()[1:].strip()], ind=ind); buls.append(cur); open_ = cur["t"][0].endswith(":")
        elif ishead(l):
            group = l.strip(); seen_head = True; cur = None; open_ = False
        elif cur and ind >= 2:
            cur["t"].append(l.strip())
            if len(cur["t"]) and not open_: open_ = l.strip().endswith(":")
        else: cur = None; open_ = False
    rel = REL.get(code[:5], "")
    name = f"{rel}: {t}" if code.startswith("3.1") else re.sub(r"^Theme ([A-H]): ", r"Theme \1: ", t)
    path = f"classcraft/adventures/religious-studies-gcse-aqa-{LES[code]}-mini-lesson.html"
    if not os.path.exists(path): raise SystemExit("missing " + path)
    u = dict(num=code, n=name, subs=[], lesson="/" + path)
    for k, bl in enumerate(buls):
        txt = re.sub(r"\s+", " ", " ".join(bl["t"])).rstrip(".")
        c = f"{code}{chr(97 + k) if k < 26 else 'a' + chr(97 + k - 26)}"
        title = re.split(r",? including\b:?\s*| \(|: ", txt)[0].rstrip(",").strip()
        title = re.sub(r"\s+including:?$", "", title)
        if re.search(r"\b(?:about|of):?$|^Beliefs and teachings$", title):   # "Beliefs and teachings about" + sub-bullets: show the first of them
            rest = txt[len(title):].lstrip(" :")
            title = title.rstrip(":") + ": " + (rest[:80].rsplit(" ", 1)[0] + " …" if len(rest) > 80 else rest)
        if len(title) > 110: title = title[:105].rsplit(" ", 1)[0] + " …"
        u["subs"].append(dict(num=c, n=title[0].upper() + title[1:])); rows.append((c, name, bl["g"], txt))
    units.append(u)
json.dump(units, open(f"{od}/units-religious-studies-gcse-aqa.json", "w"), indent=1, ensure_ascii=False)
with open(f"{od}/speclist-religious-studies-gcse-aqa.txt", "w") as f:
    f.write("AQA GCSE Religious Studies A (8062) specification content, Version 1.3 (1 September 2025). AQA numbers the content to section level "
            "(e.g. 3.1.5.1 Islam: Beliefs and teachings; 3.2.1.4 Theme D: Religion, peace and conflict). Each TAG code adds a letter for one of AQA's "
            "bullet points in that section, in AQA's order (e.g. 3.1.5.1d = the fourth bullet of 3.1.5.1). The words in brackets after the section give "
            "AQA's heading for that group of bullets. ALLOWED TAGS are the codes marked TAG.\n\n")
    for c, name, g, txt in rows: f.write(f"TAG {c}  [{name} | {g}] {txt}\n")
print(len(rows), "tags;", [(u["num"], len(u["subs"])) for u in units])
