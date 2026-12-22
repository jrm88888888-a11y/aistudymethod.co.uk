#!/usr/bin/env python3
"""hista_ocr_cat.py — unpack the bundle Chrome saved from ocr.org.uk (ocr-h481-h505-papers.bin + index.json: name, offset, length) and
write the catalogues for A-level Geography H481 and History A H505. A-level rows are the first run of series on each OCR page (the AS
qualification repeats the same titles lower down). Unit codes (Y101 ...) come from each question paper's own text.
Usage (site root): hista_ocr_cat.py <Downloads dir>"""
import json, re, sys, subprocess, collections, os
D = sys.argv[1]; J = json.load(open(f"{D}/ocr-h481-h505-index.json")); ix = {u: (o, n) for u, o, n in J["ix"]}; B = "https://www.ocr.org.uk/Images/"
f = open(f"{D}/ocr-h481-h505-papers.bin", "rb")
def put(u, p):
    if os.path.exists(p): return True
    if u not in ix: return False
    f.seek(ix[u][0]); open(p, "wb").write(f.read(ix[u][1])); return True
def ser(h): y = h[:4]; return ("November " if "Nov" in h else "June ") + y
def norm(t): return re.sub(r"[^a-z0-9]", "", re.sub(r"c\.?\s?(?=\d)", "", t.lower().replace("britain", "")))[:52]    # titles are cut at 90 characters in the index
for g, w in (("geo", "_tmp/geoa-ocr"), ("his", "_tmp/hista-ocr")):
    rows = collections.OrderedDict()
    for x in J[g]:
        m = re.match(r"(Question paper|Mark scheme|Examiners' report) - (.*)$", x["t"].replace("’", "'"))
        if x["g"] or not re.match(r"20\d\d", x["h"]) or not m or re.search(r"resource booklet|\bmap\b", x["t"], re.I): continue
        k = (ser(x["h"]), norm(m.group(2))); rows.setdefault(k, dict(series=k[0], name=m.group(2)))[{"Q": "QP", "M": "MS", "E": "WRE"}[m.group(1)[0]]] = x["u"]
    cat = []
    for n, ((s, k), e) in enumerate(rows.items()):
        if "QP" not in e: print("no QP:", s, e); continue
        t = f"{w}/pdf/tmp{n}"; put(e["QP"], t + "_QP.pdf"); got = "MS" in e and put(e["MS"], t + "_MS.pdf")
        for k2 in ("QP", "MS"):
            if os.path.exists(f"{t}_{k2}.pdf"): subprocess.run(["pdftotext", "-layout", f"{t}_{k2}.pdf", f"{w}/txt/tmp{n}_{k2}.txt"], stderr=subprocess.DEVNULL)
        q = open(f"{w}/txt/tmp{n}_QP.txt", errors="replace").read()
        c = re.findall(r"\b(Y[123]\d\d)\s?/\s?0?\d", q) if g == "his" else re.findall(r"H481\s?/\s?0(\d)", q)
        code = collections.Counter(c).most_common(1)[0][0] if c else "?"
        # misprinted covers, checked against the title and the other four series: June 2025 Y314 cover says Y303, June 2024 Y210 footers say Y201
        fixed = {"thechallengeofgermannationalism17891919": "Y314", "russia16451741": "Y210"}.get(norm(e["name"]))
        if g == "his" and fixed and fixed != code: print("CODE", s, e["name"], "printed", collections.Counter(c)); code = fixed
        pid = f"{s.replace(' ', '')}_{code}"
        for d_, x_ in (("pdf", "pdf"), ("txt", "txt")):
            for k2 in ("QP", "MS"):
                a = f"{w}/{d_}/tmp{n}_{k2}.{x_}"
                if os.path.exists(a): os.rename(a, f"{w}/{d_}/{pid}_{k2}.{x_}")
        if g == "his": code = code
        o = dict(id=pid, series=s, paper=code, code=code, name=e["name"], comp="", label=code, tier="", QP=B + e["QP"])
        if got: o["MS"] = B + e["MS"]
        else: print("no usable MS:", pid, e.get("MS"))
        if "WRE" in e: o["WRE"] = B + e["WRE"]
        cat.append(o)
    json.dump(dict(papers=cat), open(f"{w}/catalogue.json", "w"), indent=1, ensure_ascii=False)
    print(g, len(cat), collections.Counter(x["series"] for x in cat), "ER", sum("WRE" in x for x in cat), "dup", [k for k, v in collections.Counter(x["id"] for x in cat).items() if v > 1], "nocode", [x["id"] for x in cat if "?" in x["id"]])
    nm = collections.defaultdict(set); [nm[x["code"]].add(x["name"]) for x in cat]; print({k: sorted(v) for k, v in sorted(nm.items())})
    for u in J["specs"]:
        if (g == "geo" and "h481" in u) or (g == "his" and "h505" in u): put(u, f"{w}/spec.pdf"); subprocess.run(["pdftotext", "-layout", f"{w}/spec.pdf", f"{w}/spec.txt"])
