#!/usr/bin/env python3
"""soc_spec.py — speclist (tagging input) and units (page structure) for AQA A-level Sociology 7192 (Version 1.2).
AQA numbers the A-level content to subsection level (4.1.1 Education … 4.3.2 Theory and Methods); the content under each
subsection is unnumbered bullet points. Our codes add a letter per bullet in AQA's order (4.1.1a, 4.1.1b …); 4.1.2 Methods in
Context has one line of content (code 4.1.2a). Theory and Methods is printed twice with identical bullets (4.1.3 for Paper 1,
4.3.2 for Paper 3): taggers see 4.1.3 only, and Paper 3 tags are moved to the 4.3.2 code with the same letter afterwards.
Card titles are AQA's bullet wording cut at ", including" / ", with particular reference" (and at the first ";" if still long).
Usage: soc_spec.py <aqa-7192.txt> <outdir>"""
import json, re, sys, os
src, od = sys.argv[1:3]
L = open(src).read().replace("\f", "\n").split("\n")
start = next(i for i, l in enumerate(L) if l.startswith("4.1.1 Education"))
end = next(i for i, l in enumerate(L) if i > start and re.match(r"^5\s+Scheme of assessment", l))
NOISE = re.compile(r"Visit for the most up-to-date|AQA AS and A-level Sociology \.|^\d{1,2} Visit")
H = re.compile(r"^(4\.[123](?:\.\d)?) (\S.*)$")
heads = [(i, H.match(L[i]).group(1), H.match(L[i]).group(2).strip()) for i in range(start, end) if H.match(L[i])]
UNIT = {"4.1": "Education with Theory and Methods", "4.2": "Topics in Sociology", "4.3": "Crime and Deviance with Theory and Methods"}
LES = {"4.1": "education-with-theory-methods", "4.2.1": "culture-identity", "4.2.2": "families-households", "4.2.3": "health",
       "4.2.4": "work-poverty-welfare", "4.2.5": "beliefs-in-society", "4.2.6": "global-development", "4.2.7": "the-media",
       "4.2.8": "stratification-differentiation", "4.3": "crime-deviance-with-theory-methods"}
units, rows = [], []
for n, (i, code, t) in enumerate(heads):
    if code.count(".") != 2: continue
    b = heads[n + 1][0] if n + 1 < len(heads) else end
    body = [l for l in L[i + 1:b] if l.strip() and not NOISE.search(l)]
    buls, cur = [], None
    for l in body:
        if l.strip().startswith("•"): cur = [l.strip()[1:].strip()]; buls.append(cur)
        elif cur is not None and re.match(r"^\s{4,}\S", l): cur.append(l.strip())
        elif cur is not None: cur = None
    buls = [re.sub(r"\s+", " ", " ".join(x)).rstrip(".") for x in buls]
    if not buls:
        buls = [re.sub(r"\s+", " ", " ".join(x.strip() for x in body)).rstrip(".")]
    lesson = LES.get(code[:5]) or LES.get(code[:3])
    path = f"classcraft/adventures/sociology-a-level-aqa-{lesson}-mini-lesson.html"
    if not os.path.exists(path): raise SystemExit("missing " + path)
    u = dict(num=code, n=t, subs=[], lesson="/" + path)
    for k, txt in enumerate(buls):
        c = f"{code}{chr(97 + k)}"
        txt = re.sub(r"^Students must be able to (\w)", lambda m: m.group(1).upper(), txt)
        title = re.split(r", including |, with particular reference ", txt)[0]
        if len(title) > 120: title = title.split("; ")[0]
        title = title[0].upper() + title[1:]
        u["subs"].append(dict(num=c, n=title))
        if code != "4.3.2": rows.append((c, f"{UNIT[code[:3]]} > {t}", txt))
    units.append(u)
json.dump(units, open(f"{od}/units-sociology-a-level-aqa.json", "w"), indent=1, ensure_ascii=False)
with open(f"{od}/speclist-sociology-a-level-aqa.txt", "w") as f:
    f.write("AQA A-level Sociology (7192) specification content, A-level sections 4.1-4.3, Version 1.2 (14 October 2021). "
            "AQA numbers the content to subsection level (e.g. 4.2.2 Families and Households); each TAG code adds a letter for one of "
            "AQA's bullet points in order (e.g. 4.2.2c = the third bullet of 4.2.2). ALLOWED TAGS are the codes marked TAG. "
            "Theory and Methods is listed once, as 4.1.3a-4.1.3k: use these codes for Theory and Methods questions on ANY paper "
            "(Paper 3's identical subsection 4.3.2 is mapped afterwards).\n\n")
    for c, u, txt in rows: f.write(f"TAG {c}  [{u}] {txt}\n")
print(len(rows), "tags;", [(u["num"], len(u["subs"])) for u in units])
