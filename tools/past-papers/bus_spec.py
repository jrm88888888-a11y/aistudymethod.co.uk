#!/usr/bin/env python3
"""bus_spec.py — speclists (tagging input) and units (page structure) for A-level Business: AQA 7132, Pearson 9BS0.
Each TAG's text is the specification's own text between its heading and the next heading (pdftotext -layout, whitespace collapsed).
Codes are the boards' own numbers: AQA 3.1.1 … 3.10.4 (units 3.1 …), Pearson 1.1.1 … 4.3.x (units 1.1 …).
Usage: bus_spec.py <dir with aqa-7132.txt, ed-9BS0.txt> <outdir>
"""
import json, re, sys, os
sd, od = sys.argv[1:3]
NOISE = re.compile(r"Visit aqa\.org\.uk|AQA AS and A-level Business \.|Pearson Edexcel Level 3|Specification – Issue|© Pearson|^\s*\d{1,3}\s*$")
PRE = "business-studies-a-level-"

def write(name, head, rows, units, lessons):
    for u in units:
        slug = lessons.get(u["num"])
        if slug:
            path = f"classcraft/adventures/{PRE}{name}-{slug}-mini-lesson.html"
            if not os.path.exists(path): raise SystemExit("missing lesson " + path)
            u["lesson"] = "/" + path
    with open(f"{od}/speclist-business-a-level-{name}.txt", "w") as f:
        f.write(head + "\n\n")
        for code, unit, title, body in rows: f.write(f"TAG {code}  [{unit}] {title}: {body[:2400]}\n")
    json.dump(units, open(f"{od}/units-business-a-level-{name}.json", "w"), indent=1, ensure_ascii=False)
    print(name, len(rows), "tags,", len(units), "units,", sum(1 for u in units if u.get("lesson")), "with lessons")

# ---------- AQA 7132 ----------
L = open(f"{sd}/aqa-7132.txt").read().replace("\f", "\n").split("\n")
start = next(i for i, l in enumerate(L) if l.startswith("3.1 What is business?") and i > 200)
end = next(i for i, l in enumerate(L) if i > start and re.match(r"^4\s+Scheme of assessment", l))
SEC = re.compile(r"^(3\.\d{1,2}) (\S.*)$"); SUB = re.compile(r"^\s{0,6}(3\.\d{1,2}\.\d) (\S.*)$")
heads = []
for i in range(start, end):
    m = SUB.match(L[i]) or SEC.match(L[i])
    if m:
        t = m.group(2).strip(); nx = L[i + 1]
        if nx.strip() and not nx.startswith((" ", "Content", "3.")): t += " " + nx.strip()
        heads.append((i, m.group(1), re.sub(r"\s*Students should consider.*$", "", re.sub(r"\s*\((?:A-level|AS and A-level) only\)|\s*\(A-level$", "", t)).strip()))
units, rows, U = [], [], {}
for n, (i, code, t) in enumerate(heads):
    if code.count(".") == 1: U[code] = t; units.append(dict(num=code, n=t, subs=[])); continue
    b = heads[n + 1][0] if n + 1 < len(heads) else end
    body = re.sub(r"\s+", " ", " ".join(l for l in L[i + 1:b] if not NOISE.search(l))).strip()
    unit = ".".join(code.split(".")[:2]); units[-1]["subs"].append(dict(num=code, n=t)); rows.append((code, U[unit], t, body))
write("aqa", "AQA A-level Business (7132) specification content, Version 2.0 (June 2023): sections 3.1-3.10. ALLOWED TAGS are the codes marked TAG (AQA's own numbering, e.g. 3.5.2). Each TAG line gives the subsection's full wording.",
      rows, units, {"3.1": "what-is-business", "3.2": "managers-leadership-and-decision-making", "3.3": "setting-marketing-objectives-and-understanding-markets",
                    "3.4": "decision-making-to-improve-operational-performance", "3.5": "decision-making-to-improve-financial-performance",
                    "3.6": "decision-making-to-improve-human-resource-performance", "3.7": "mission-corporate-objectives-and-strategy",
                    "3.8": "choosing-strategic-direction", "3.9": "strategic-methods-scale-and-innovation", "3.10": "managing-change-and-organisational-culture"})

# ---------- Pearson 9BS0 ----------
L = open(f"{sd}/ed-9BS0.txt").read().replace("\f", "\n").split("\n")
SEC = re.compile(r"^([1-4]\.[1-6]) (\S.*)$"); SUB = re.compile(r"^([1-4]\.[1-6]\.\d{1,2})(\s+)(\S.*)?$")
start = next(i for i, l in enumerate(L) if l.startswith("1.1 Meeting customer needs") and i > 300)
end = next(i for i, l in enumerate(L) if i > start + 300 and re.match(r"^\s*Assessment information|^Assessment\s*$", l))
units, rows, cur, col = [], [], None, None
def close():
    if cur:
        t = re.sub(r"\s+", " ", " ".join(cur["left"])).strip(); body = re.sub(r"\s+", " ", " ".join(cur["right"])).strip()
        cur["unit"]["subs"].append(dict(num=cur["code"], n=t)); rows.append((cur["code"], cur["unit"]["n"], t, body))
for i in range(start, end):
    l = L[i]
    if NOISE.search(l) or not l.strip() or re.match(r"^\s*Subject content", l): continue
    if re.match(r"^\s*Theme [1-4]\b", l): close(); cur = None; continue
    m = SEC.match(l)
    if m and not SUB.match(l): close(); cur = None; units.append(dict(num=m.group(1), n=m.group(2).strip(), subs=[])); continue
    m = SUB.match(l)
    if m: close(); col = len(m.group(1)) + len(m.group(2)); cur = dict(code=m.group(1), unit=units[-1], left=[], right=[m.group(3) or ""]); continue
    if cur: cur["left"].append(l[:col].strip()); cur["right"].append(l[col:].strip())
close()
write("edexcel", "Pearson Edexcel A level Business (9BS0) specification content, Issue 1. Themes: 1 Marketing and people; 2 Managing business activities; 3 Business decisions and strategy; 4 Global business. ALLOWED TAGS are the codes marked TAG (Pearson's own numbering, e.g. 2.3.1). Each TAG line gives the subsection's full wording.",
      rows, units, {"1.1": "meeting-customer-needs", "1.2": "the-market", "1.3": "marketing-mix-and-strategy", "1.4": "managing-people",
                    "1.5": "entrepreneurs-and-leaders", "2.1": "raising-finance", "2.2": "financial-planning", "2.3": "managing-finance",
                    "2.4": "resource-management", "2.5": "external-influences", "3.1": "business-objectives-and-strategy", "3.2": "business-growth",
                    "3.3": "decision-making-techniques", "3.4": "influences-on-business-decisions", "3.5": "assessing-competitiveness",
                    "3.6": "managing-change", "4.1": "globalisation", "4.2": "global-markets-and-business-expansion", "4.3": "global-marketing",
                    "4.4": "global-industries-and-companies-multinationals"})
