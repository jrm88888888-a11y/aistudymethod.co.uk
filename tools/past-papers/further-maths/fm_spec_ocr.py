"""OCR A Level Further Mathematics A (H245) specification, Version 2 (October 2025): OCR reference codes 4.01a … 8.06x in tables
"OCR Ref. | Subject Content | Stage 1 | Stage 2 | DfE Ref.". OCR groups its references under a Subject Content label (e.g. 4.02a
"The language of complex numbers"); as for H240 (ocr/ocr_h240_mk.py), one tag covers a label's group of references and is
named by the group's first reference (4.02a covers 4.02a-…). Sections (4.01 Proof …) are the units.
usage: fm_spec_ocr.py <spec.txt (pdftotext -layout)> <outdir>"""
import re, json, sys
src, outdir = sys.argv[1], sys.argv[2]
L = open(src).read().replace("\f", "\n").split("\n")
start = next(i for i, l in enumerate(L) if re.search(r"OCR Ref\.\s+Subject Content", l))
end = next(i for i, l in enumerate(L) if i > start and re.match(r"^\s*3\s+Assessment of", l) or (i > start and re.match(r"^\s*3[a-z]?\.\s+Forms of assessment|^\s*3a\.", l)))
PART = {"4": "Pure Core (Y540, Y541)", "5": "Statistics (Y542)", "6": "Mechanics (Y543)", "7": "Discrete Mathematics (Y544)", "8": "Additional Pure Mathematics (Y545)"}
units, groups, cur_u, cur_g = [], [], None, None
FORCE = {"4.02r": "nth roots", "7.03c": "Working with algorithms"}
FIX = {"4.02q": "De Moivre’s theorem", "7.03b": "Awareness of the uses and practical limitations of algorithms",
       "4.10c": "Integrating factor method for first order differential equations", "7.04e": "Least weight route through all vertices that traverses every arc at least once",
       "5.07d": "Paired-sample and two-sample hypothesis tests"}
lab_col = txt_col = dfe_col = None
for i in range(start, end):
    l = L[i]
    h = re.search(r"OCR Ref\.\s+(Subject Content)\s+(Stage 1)", l)
    if h:
        lab_col = h.start(1); txt_col = h.start(2); d = l.find("DfE Ref"); dfe_col = d if d > 0 else None; continue
    m = re.match(r"^(\s{30,75})([4-8]\.\d\d) ([A-Z][^\s].*?)\s*$", l)
    if m and len(m.group(3)) < 60 and not re.search(r"\s{3,}", m.group(3)):
        cur_u = dict(num=m.group(2), n=m.group(3).strip(), part=PART[m.group(2)[0]], subs=[]); units.append(cur_u); cur_g = None; continue
    if cur_u is None or lab_col is None: continue
    m = re.match(r"^\s{30,75}([4-8]\.\d\d[a-z])\b", l)
    lab = ""
    if len(l) > lab_col:
        seg = l[lab_col - 3:]; c = re.match(r"(\s*)(\S+(?: \S+)*)", seg)
        if c and len(c.group(1)) <= 5 and not (m and False):
            lab = c.group(2)
            if lab_col - 3 + len(c.group(1)) + len(lab) > txt_col + 3: lab = l[lab_col - 3:txt_col - 1].strip()
        if m: lab = re.sub(r"^[4-8]\.\d\d[a-z]\s*", "", l[m.end():].lstrip()); lab = re.match(r"(\S+(?: \S+)*)?", lab).group(1) or ""
        if m and len(l) > txt_col and l.find(lab) > txt_col - 2: lab = ""   # the ref line has no label: its words are content
    lab = lab.strip()
    if re.match(r"^[a-z]\)", lab): lab = ""
    body = l[txt_col - 1:dfe_col] if dfe_col else l[txt_col - 1:]
    if m:
        ref = m.group(1)
        if not ref.startswith(cur_u["num"]): continue
        prev = " ".join(cur_g["label"]) if cur_g else ""
        cont = cur_g is not None and (re.search(r"(\b(of|for|a|an|the|and|in|to|vertical|theoretical|Mathematical|Graphical|LP|\(modular\))|-)$", prev) or (lab and lab[:1].islower()))
        if ref in FORCE:   # label run into the group above in the text layer (checked on the spec page)
            cur_g = dict(num=ref, label=[FORCE[ref]], refs=[ref], text=[body], fixed=True); cur_u["subs"].append(cur_g)
        elif (lab and not cont) or cur_g is None:
            cur_g = dict(num=ref, label=[lab] if lab else [], refs=[ref], text=[body]); cur_u["subs"].append(cur_g)
        else:
            cur_g["refs"].append(ref); cur_g["text"].append(body)
            if lab and cont: cur_g["label"].append(lab)
        cur_g["since"] = 0
        continue
    if cur_g is not None:
        cur_g["since"] = cur_g.get("since", 0) + 1
        if lab and not cur_g.get("fixed") and cur_g["since"] <= 4 and not re.search(r"Cambridge OCR|Version \d|ocr\.org|^e\.g\.", lab) and len(" ".join(cur_g["label"])) < 70: cur_g["label"].append(lab)
        if body.strip(): cur_g["text"].append(body)
out, S = [], ["OCR A Level Further Mathematics A (H245) specification content, Version 2 (October 2025). ALLOWED TAGS are the reference codes marked TAG (e.g. 4.02a, 5.05c, 7.04b). Each TAG covers its own reference and the further references grouped under the same Subject Content heading (listed in brackets). Section numbers: 4.xx Pure Core (Y540, Y541), 5.xx Statistics (Y542), 6.xx Mechanics (Y543), 7.xx Discrete Mathematics (Y544), 8.xx Additional Pure Mathematics (Y545). The text under each TAG is OCR's content (two stage columns run together; symbols may be garbled); headings are not tags."]
def clean(t): return re.sub(r"\s+", " ", t).strip()
for u in units:
    subs = []
    S.append(f"## {u['num']} {u['n']} ({u['part']}; heading - not a tag)")
    for g in u["subs"]:
        name = FIX.get(g["num"]) or re.sub(r"(\w)- (\w)", r"\1-\2", clean(" ".join(g["label"]))) or "(unlabelled)"
        subs.append(dict(num=g["num"], n=name[:1].upper() + name[1:]))
        S.append(f"TAG {g['num']} {name} (covers {', '.join(g['refs'])})"); S.append("   " + clean(" ".join(g["text"]))[:1400])
    out.append(dict(num=u["num"], n=u["n"], part=u["part"], subs=subs))
json.dump(out, open(f"{outdir}/units-further-maths-a-level-ocr.json", "w"), ensure_ascii=False, indent=1)
open(f"{outdir}/speclist-further-maths-a-level-ocr.txt", "w").write("\n".join(S) + "\n")
print(len(out), "sections,", sum(len(u["subs"]) for u in out), "tags,", sum(len(g["refs"]) for u in units for g in u["subs"]), "references")
for u in out: print(u["num"], u["n"], "|", "; ".join(f"{s['num']} {s['n']}" for s in u["subs"]))
