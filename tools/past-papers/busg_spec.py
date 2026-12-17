#!/usr/bin/env python3
"""busg_spec.py — speclists (tagging input) and units (page structure) for GCSE Business: AQA 8132 (Version 1.0), Pearson 1BS0 (Issue 2),
OCR J204 (added separately below). Each TAG's text is the specification's own text for that subsection (whitespace collapsed).
Codes are the boards' own numbers: AQA 3.1.1 … 3.6.4 (units 3.1 …), Pearson 1.1.1 … 2.5.4 (units = Topics 1.1 …).
Usage: busg_spec.py <dir with aqa-8132.txt, ed-1BS0.txt[, ocr-J204.txt]> <outdir> [aqa|edexcel|ocr …]"""
import json, re, sys, os
sd, od = sys.argv[1:3]; which = sys.argv[3:] or ["aqa", "edexcel"]
NOISE = re.compile(r"Visit aqa\.org\.uk|AQA GCSE Business 8132\.|Pearson Edexcel Level 1/Level 2|Issue 2 – July 2022|© Pearson|^\s*\d{1,3}\s*$|Subject content\s+What students need to learn")
PRE = "business-studies-gcse-"

def write(name, head, rows, units, lessons):
    for u in units:
        slug = lessons.get(u["num"]) or lessons.get(u["num"][:1])
        if slug:
            path = f"classcraft/adventures/{PRE}{name}-{slug}-mini-lesson.html"
            if not os.path.exists(path): raise SystemExit("missing lesson " + path)
            u["lesson"] = "/" + path
    with open(f"{od}/speclist-business-gcse-{name}.txt", "w") as f:
        f.write(head + "\n\n")
        for code, unit, title, body in rows: f.write(f"TAG {code}  [{unit}] {title}: {body[:2400]}\n")
    json.dump(units, open(f"{od}/units-business-gcse-{name}.json", "w"), indent=1, ensure_ascii=False)
    print(name, len(rows), "tags,", len(units), "units,", sum(1 for u in units if u.get("lesson")), "with lessons")

if "aqa" in which:
    L = open(f"{sd}/aqa-8132.txt").read().replace("\f", "\n").split("\n")
    start = next(i for i, l in enumerate(L) if l.startswith("3.1 Business in the real world") and i > 200)
    end = next(i for i, l in enumerate(L) if i > start and re.match(r"^4\s+Scheme of assessment", l))
    SEC = re.compile(r"^(3\.[1-6]) (\S.*)$"); SUB = re.compile(r"^\s{0,6}(3\.[1-6]\.\d) (\S.*)$")
    heads = [(i, (SUB.match(L[i]) or SEC.match(L[i])).group(1), (SUB.match(L[i]) or SEC.match(L[i])).group(2).strip()) for i in range(start, end) if SUB.match(L[i]) or SEC.match(L[i])]
    units, rows, U = [], [], {}
    for n, (i, code, t) in enumerate(heads):
        if code.count(".") == 1: U[code] = t; units.append(dict(num=code, n=t, subs=[])); continue
        b = heads[n + 1][0] if n + 1 < len(heads) else end
        body = re.sub(r"\s+", " ", " ".join(l for l in L[i + 1:b] if not NOISE.search(l))).strip()
        if re.match(r"^[a-z(]", L[i + 1]) or (t.endswith(",") and L[i + 1].strip() and not L[i + 1].startswith(" ")): t += " " + L[i + 1].strip()   # 3.5.4 heading runs onto a second line
        units[-1]["subs"].append(dict(num=code, n=t)); rows.append((code, U[code[:3]], t, body))
    write("aqa", "AQA GCSE Business (8132) specification content, Version 1.0 (19 August 2016): sections 3.1-3.6. ALLOWED TAGS are the codes marked TAG (AQA's own numbering, e.g. 3.5.2). Each TAG line gives the subsection's full wording.",
          rows, units, {"3.1": "business-in-the-real-world", "3.2": "influences-on-business", "3.3": "business-operations", "3.4": "human-resources", "3.5": "marketing", "3.6": "finance"})

if "edexcel" in which:
    L = open(f"{sd}/ed-1BS0.txt").read().replace("\f", "\n").split("\n")
    TOP = re.compile(r"^Topic ([12]\.[1-5]) (\S.*)$"); SUB = re.compile(r"^([12]\.[1-5]\.\d)(\s+)(\S.*)?$")
    units, rows, cur, col, on = [], [], None, None, False
    def close():
        if cur:
            t = re.sub(r"\s+", " ", " ".join(cur["left"])).strip(); body = re.sub(r"\s+", " ", " ".join(cur["right"])).strip()
            cur["unit"]["subs"].append(dict(num=cur["code"], n=t)); rows.append((cur["code"], cur["unit"]["n"], t, body))
    start = next(i for i, l in enumerate(L) if l.startswith("Topic 1.1 Enterprise") and i > 300)
    for i in range(start, len(L)):
        l = L[i]
        if re.match(r"^Assessment information", l): close(); cur = None; on = False
        m = TOP.match(l)
        if m: close(); cur = None; on = True; units.append(dict(num=m.group(1), n=m.group(2).strip(), subs=[])); continue
        if not on or NOISE.search(l) or not l.strip(): continue
        m = SUB.match(l)
        if m: close(); col = len(m.group(1)) + len(m.group(2)); cur = dict(code=m.group(1), unit=units[-1], left=[], right=[m.group(3) or ""]); continue
        if cur: cur["left"].append(l[:col].strip()); cur["right"].append(l[col:].strip())
    close()
    write("edexcel", "Pearson Edexcel GCSE (9-1) Business (1BS0) specification content, Issue 2 (July 2022). Theme 1 Investigating small business (Topics 1.1-1.5, Paper 1); Theme 2 Building a business (Topics 2.1-2.5, Paper 2). ALLOWED TAGS are the codes marked TAG (Pearson's own numbering, e.g. 2.3.1). Each TAG line gives the subsection's title and what students need to learn.",
          rows, units, {"1": "investigating-small-business", "2": "building-a-business"})

if "ocr" in which:
    # OCR J204 Version 2.0 (January 2026): Topics 1-6 with subtopics 1.1 … 6.3 in a two-column table (Content | Points to include);
    # Topic 7 (the interdependent nature of business) is synoptic and has no subtopics, so it is not a tag.
    L = open(f"{sd}/ocr-J204.txt").read().replace("\f", "\n").split("\n")
    start = next(i for i, l in enumerate(L) if re.match(r"^\s{30,}1\.1 The role of business\s+•", l))
    end = next(i for i, l in enumerate(L) if re.match(r"^\s{30,}7\. The interdependent nature of business", l))
    TOPN = {"1": "Business activity", "2": "Marketing", "3": "People", "4": "Operations", "5": "Finance", "6": "Influences on business"}
    SUB = re.compile(r"^(\s{30,})([1-6]\.\d) (\S.*?)\s{2,}•")
    ONOISE = re.compile(r"in Business\s*$|© OCR|^\s*Topic\s+Content\s+Points to include|^\s*\d{1,2}\s*$|^\s*[1-6]\. [A-Z][a-z]+(?: on business)?\s*$")
    units, rows, cur = [], [], None
    def oclose():
        if cur:
            t = re.sub(r"\s+", " ", " ".join(cur["left"])).strip(); body = re.sub(r"\s+", " ", " ".join(cur["right"])).strip()
            cur["unit"]["subs"].append(dict(num=cur["code"], n=t)); rows.append((cur["code"], cur["unit"]["n"], t, body))
    for i in range(start, end):
        l = L[i]
        if re.match(r"^\s{12,}[2-7]\. [A-Z]", l) or re.match(r"^\s*2c\.\s+Content", l): oclose(); cur = None; continue   # next topic's introduction
        if ONOISE.search(l) or not l.strip(): continue
        m = SUB.match(l)
        if m:
            oclose(); code = m.group(2); tn = code.split(".")[0]
            if not units or units[-1]["num"] != tn: units.append(dict(num=tn, n=TOPN[tn], subs=[]))
            c0 = len(m.group(1)); b0 = l.index("•")
            cur = dict(code=code, unit=units[-1], left=[m.group(3)], right=[l[b0:]], c0=c0, b0=b0); continue
        if cur:
            cur["left"].append(l[cur["c0"]:cur["b0"]].strip()); cur["right"].append(l[cur["b0"]:].strip())
    oclose()
    write("ocr", "OCR GCSE (9-1) Business (J204) specification content, Version 2.0 (January 2026). Topics: 1 Business activity, 2 Marketing, 3 People (Component 01); 4 Operations, 5 Finance, 6 Influences on business (Component 02); Topic 7 (the interdependent nature of business) is synoptic and has no subtopics: file such parts under the subtopic they centre on. ALLOWED TAGS are the codes marked TAG (OCR's own numbering, e.g. 4.2). Each TAG line gives the subtopic's title, Content bullets and Points to include.",
          rows, units, {"1": "business-activity-marketing-and-people", "2": "business-activity-marketing-and-people", "3": "business-activity-marketing-and-people",
                        "4": "operations-finance-and-influences-on-business", "5": "operations-finance-and-influences-on-business", "6": "operations-finance-and-influences-on-business"})
