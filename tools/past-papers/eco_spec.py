#!/usr/bin/env python3
"""eco_spec.py — speclists (tagging input) and units (page structure) for A-level Economics: AQA 7136, Pearson 9EC0, OCR H460.
Each TAG's text is the specification's own text between its heading and the next heading (pdftotext -layout, whitespace collapsed).
Codes are the boards' own numbers: AQA 4.1.1.1 … (units 4.1.1 …), Pearson 1.1.1 … (units 1.1 …), OCR 1.1.1 … (units 1.1 …).
Usage: eco_spec.py <dir with aqa-7136.txt, ed-9EC0.txt[, ocr-H460.txt]> <outdir> [aqa|edexcel|ocr …]
"""
import json, re, sys, os
sd, od = sys.argv[1:3]; which = sys.argv[3:] or ["aqa", "edexcel", "ocr"]
NOISE = re.compile(r"Visit aqa\.org\.uk|AQA AS and A-level Economics \.|Pearson Edexcel Level 3|Specification – Issue|© Pearson|© OCR|Version \d|A Level in Economics|^\s*\d{1,3}\s*$")
LPRE = {"aqa": "economics-a-level-aqa", "edexcel": "economics-a-level-edexcel", "ocr": "economics-a-level-ocr"}

def write(name, head, rows, units, lessons):
    for u in units:
        slug = lessons.get(u["num"])
        if slug:
            path = f"classcraft/adventures/{LPRE[name]}-{slug}-mini-lesson.html"
            if not os.path.exists(path): raise SystemExit("missing lesson " + path)
            u["lesson"] = "/" + path
    with open(f"{od}/speclist-economics-a-level-{name}.txt", "w") as f:
        f.write(head + "\n\n")
        for code, unit, title, body in rows: f.write(f"TAG {code}  [{unit}] {title}: {body[:2400]}\n")
    json.dump(units, open(f"{od}/units-economics-a-level-{name}.json", "w"), indent=1, ensure_ascii=False)
    print(name, len(rows), "tags,", len(units), "units,", sum(1 for u in units if u.get("lesson")), "with lessons")

# ---------- AQA 7136 (A-level content only: 4.1 and 4.2) ----------
if "aqa" in which:
    L = open(f"{sd}/aqa-7136.txt").read().replace("\f", "\n").split("\n")
    start = next(i for i, l in enumerate(L) if l.startswith("4.1.1 Economic methodology"))
    end = next(i for i, l in enumerate(L) if i > start and re.match(r"^5\s+Scheme of assessment|^5 Scheme", l))
    H = re.compile(r"^(4\.[12]\.\d+(?:\.\d+)?) (\S.*)$")
    heads = []
    for i in range(start, end):
        m = H.match(L[i])
        if m:
            t = m.group(2).strip(); nx = L[i + 1]
            if nx.strip() and not nx.startswith((" ", "Content", "4.")): t += " " + nx.strip()
            heads.append((i, m.group(1), t))
    units, rows, U = [], [], {}
    for n, (i, code, t) in enumerate(heads):
        if code.count(".") == 2:
            U[code] = t; units.append(dict(num=code, n=t, subs=[])); continue
        b = heads[n + 1][0] if n + 1 < len(heads) else end
        body = re.sub(r"\s+", " ", " ".join(l for l in L[i + 1:b] if not NOISE.search(l))).strip()
        unit = ".".join(code.split(".")[:3]); units[-1]["subs"].append(dict(num=code, n=t)); rows.append((code, U[unit], t, body))
    lessons = {"4.1.1": "economic-methodology-and-the-economic-problem", "4.1.2": "individual-economic-decision-making",
               "4.1.3": "price-determination-in-a-competitive-market", "4.1.4": "production-costs-and-revenue",
               "4.1.5": "perfect-competition-imperfectly-competitive-markets-and-monopoly", "4.1.6": "the-labour-market",
               "4.1.7": "the-distribution-of-income-and-wealth-poverty-and-inequality", "4.1.8": "the-market-mechanism-market-failure-and-government-intervention",
               "4.2.1": "the-measurement-of-macroeconomic-performance", "4.2.2": "how-the-macroeconomy-works-circular-flow-and-ad-as-analysis",
               "4.2.3": "economic-performance", "4.2.4": "financial-markets-and-monetary-policy", "4.2.5": "fiscal-policy-and-supply-side-policies",
               "4.2.6": "the-international-economy"}
    write("aqa", "AQA A-level Economics (7136) specification content, A-level sections 4.1 (Individuals, firms, markets and market failure) and 4.2 (The national and international economy), Version 1.3. ALLOWED TAGS are the codes marked TAG (AQA's own numbering, e.g. 4.1.5.7). Each TAG line gives the subsection's full wording (Content and Additional information).",
          rows, units, lessons)

# ---------- Pearson 9EC0 (Themes 1-4) ----------
if "edexcel" in which:
    L = open(f"{sd}/ed-9EC0.txt").read().replace("\f", "\n").split("\n")
    SEC = re.compile(r"^([1-4]\.[1-6]) (\S.*)$"); SUB = re.compile(r"^([1-4]\.[1-6]\.\d{1,2})(\s+)(\S.*)?$")
    start = next(i for i, l in enumerate(L) if l.startswith("1.1 Nature of economics") and i > 300)
    end = next(i for i, l in enumerate(L) if i > start + 500 and re.match(r"^Assessment\s*$|^\s*Assessment information", l))
    THEME = {"1": "Theme 1: Introduction to markets and market failure", "2": "Theme 2: The UK economy – performance and policies",
             "3": "Theme 3: Business behaviour and the labour market", "4": "Theme 4: A global perspective"}
    units, rows, cur, col = [], [], None, None
    def close():
        if cur:
            t = re.sub(r"\s+", " ", " ".join(cur["left"])).strip(); body = re.sub(r"\s+", " ", " ".join(cur["right"])).strip()
            cur["unit"]["subs"].append(dict(num=cur["code"], n=t)); rows.append((cur["code"], cur["unit"]["n"], t, body))
    for i in range(start, end):
        l = L[i]
        if NOISE.search(l) or l.strip() in ("Subject content", "") or re.match(r"^Subject content\s+What students", l): continue
        if re.match(r"^\s*Theme [1-4]\b", l): close(); cur = None; continue
        m = SEC.match(l)
        if m and not SUB.match(l):
            close(); cur = None; units.append(dict(num=m.group(1), n=m.group(2).strip(), subs=[])); continue
        m = SUB.match(l)
        if m:
            close(); col = len(m.group(1)) + len(m.group(2)); cur = dict(code=m.group(1), unit=units[-1], left=[], right=[m.group(3) or ""]); continue
        if cur:
            cur["left"].append(l[:col].strip()); cur["right"].append(l[col:].strip())
    close()
    lessons = {"1.1": "nature-of-economics", "1.2": "how-markets-work", "1.3": "market-failure", "1.4": "government-intervention",
               "2.1": "measures-of-economic-performance", "2.2": "aggregate-demand", "2.3": "aggregate-supply", "2.4": "national-income",
               "2.5": "economic-growth", "2.6": "macroeconomic-objectives-and-policies", "3.1": "business-growth", "3.2": "business-objectives",
               "3.3": "revenues-costs-and-profits", "3.4": "market-structures", "3.5": "labour-market", "3.6": "government-intervention-in-markets",
               "4.1": "international-economics", "4.2": "poverty-and-inequality", "4.3": "emerging-and-developing-economies",
               "4.4": "the-financial-sector", "4.5": "role-of-the-state-in-the-macroeconomy"}
    write("edexcel", "Pearson Edexcel A level Economics A (9EC0) specification content, Issue 2. Themes: 1 Introduction to markets and market failure; 2 The UK economy – performance and policies; 3 Business behaviour and the labour market; 4 A global perspective. ALLOWED TAGS are the codes marked TAG (Pearson's own numbering, e.g. 3.4.5). Each TAG line gives the subsection's full wording.",
          rows, units, lessons)

# ---------- OCR H460 (Component 1 Microeconomics, Component 2 Macroeconomics; Component 3 is synoptic, no own content) ----------
if "ocr" in which:
    L = open(f"{sd}/ocr-H460.txt").read().replace("\f", "\n").split("\n")
    c1 = next(i for i, l in enumerate(L) if re.match(r"^\s*2c\. Content of Component 1", l) and i > 200)
    c2 = next(i for i, l in enumerate(L) if re.match(r"^\s*2d\. Content of Component 2", l) and i > c1)
    c3 = next(i for i, l in enumerate(L) if re.match(r"^\s*2e\. Content of Component 3", l) and i > c2)
    TOP = re.compile(r"^\s*([1-5])\. ([A-Z].*?)\s*$"); SUB = re.compile(r"^(\s*)([1-5]\.\d{1,2})(\s+)(\S.*)$")
    units, rows = [], []
    for comp, a, b in (("Micro", c1, c2), ("Macro", c2, c3)):
        cur, col = None, None
        def close():
            if cur:
                t = re.sub(r"(?: \d{1,2})+$", "", re.sub(r"\s+", " ", " ".join(cur["left"])).strip()); body = re.sub(r"\s+", " ", " ".join(cur["right"])).strip()
                cur["unit"]["subs"].append(dict(num=cur["code"], n=t)); rows.append((cur["code"], cur["unit"]["n"], t, body))
        for i in range(a + 1, b):
            l = L[i]
            if NOISE.search(l) or re.match(r"^\s*(Topic\s+Students should be able to:|Please note:|Cambridge OCR Level 3)", l) or not l.strip(): continue
            m = TOP.match(l)
            if m:
                close(); cur = None
                units.append(dict(num=f"{comp}-{m.group(1)}", n=f"{comp}economics {m.group(1)}: {m.group(2)}", subs=[])); continue
            m = SUB.match(l)
            if m and units:
                close(); col = len(m.group(1)) + len(m.group(2)) + len(m.group(3))
                cur = dict(code=f"{comp}-{m.group(2)}", unit=units[-1], left=[], right=[m.group(4)]); continue
            if cur:
                cur["left"].append(l[:col].strip()); cur["right"].append(l[col:].strip())
        close()
    lessons = {"Micro-1": "introduction-to-microeconomics", "Micro-2": "demand-supply-and-the-price-mechanism", "Micro-3": "business-objectives",
               "Micro-4": "market-structures", "Micro-5": "the-labour-market", "Macro-1": "aggregate-demand-and-aggregate-supply",
               "Macro-2": "economic-policy-objectives", "Macro-3": "implementing-policy-fiscal-monetary-and-supply-side",
               "Macro-4": "the-global-context-trade-exchange-rates-and-globalisation", "Macro-5": "the-financial-sector"}
    write("ocr", "OCR A Level Economics (H460) specification content, Version 3.0 (June 2026). OCR numbers the content of each component separately, so codes carry the component: Micro-1.1 … Micro-5.3 = Component 1 Microeconomics topic 1.1 …; Macro-1.1 … Macro-5.3 = Component 2 Macroeconomics. Component 3 Themes in economics is synoptic and draws on both. ALLOWED TAGS are the codes marked TAG. Each TAG line gives the topic's full wording (Explain / Evaluate / Analyse statements).",
          rows, units, lessons)
