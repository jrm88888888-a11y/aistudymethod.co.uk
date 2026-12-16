#!/usr/bin/env python3
"""geo_spec.py — speclists (tagging input) and units (page structure) for GCSE Geography: AQA 8035, Pearson 1GB0, OCR J384.
Each TAG's text is the specification's own text between its heading and the next heading (pdftotext -layout, whitespace collapsed).
Codes are the boards' own numbers, except where the board numbers nothing: Pearson Topic 6 investigations (invcoast, invriver,
invurban, invrural) and OCR fieldwork (fw) — those keys are ours and are shown as names only.
Usage: geo_spec.py <dir with aqa-8035-spec.txt, edexcel-1gb0-spec.txt, ocr-j384-spec.txt> <outdir>
"""
import json, re, sys
sd, od = sys.argv[1:3]

def grab(txt, specs, start_at=0):
    lines = txt.replace("\f", "\n").replace("\x07", "").split("\n"); pos = []
    for code, unit, title, rx in specs:
        i = next((k for k in range(start_at, len(lines)) if re.search(rx, lines[k])), None)
        if i is None: raise SystemExit(f"heading not found: {code} {rx}")
        pos.append(i); start_at = i + 1
    out = []
    for n, (code, unit, title, rx) in enumerate(specs):
        a = pos[n]; b = pos[n + 1] if n + 1 < len(pos) else min(a + 120, len(lines))
        body = re.sub(r"\s+", " ", " ".join(l for l in lines[a:b] if not re.search(r"Version 2\.0|Cambridge OCR Level|Visit aqa\.org\.uk|Pearson Edexcel Level|© Pearson|Specification – Issue", l))).strip()
        out.append((code, unit, title, body[:2200]))
    return out

LESSONS = {   # unit -> mini-lesson (Pearson 1GB0: none; the site's Edexcel geography lessons are for Spec A, 1GA0)
    "aqa": {"3.1.1": "the-challenge-of-natural-hazards", "3.1.2": "the-living-world", "3.1.3": "physical-landscapes-in-the-uk",
            "3.2.1": "urban-issues-challenges", "3.2.2": "the-changing-economic-world", "3.2.3": "the-challenge-of-resource-management",
            "3.3": "geographical-applications-issue-evaluation-fieldwork", "3.4": "geographical-skills"},
    "ocr-b": {"1": "global-hazards", "2": "changing-climate", "3": "distinctive-landscapes", "4": "sustaining-ecosystems", "5": "urban-futures",
              "6": "dynamic-development", "7": "uk-in-the-21st-century", "8": "resource-reliance", "S": "geographical-skills-fieldwork"}}
LPRE = {"aqa": "geography-gcse-aqa", "ocr-b": "geography-gcse-ocr"}
import os
def write(name, head, rows, units):
    for u in units:
        slug = LESSONS.get(name, {}).get(u["num"])
        if slug:
            path = f"classcraft/adventures/{LPRE[name]}-{slug}-mini-lesson.html"
            if not os.path.exists(path): raise SystemExit("missing lesson " + path)
            u["lesson"] = "/" + path
    with open(f"{od}/speclist-geography-gcse-{name}.txt", "w") as f:
        f.write(head + "\n\n")
        for code, unit, title, body in rows: f.write(f"TAG {code}  [{unit}] {title}: {body}\n")
    json.dump(units, open(f"{od}/units-geography-gcse-{name}.json", "w"), indent=1, ensure_ascii=False)
    print(name, len(rows), "tags")

# ---------- AQA 8035 ----------
A = open(f"{sd}/aqa-8035-spec.txt").read()
au = {"3.1.1": "The challenge of natural hazards", "3.1.2": "The living world", "3.1.3": "Physical landscapes in the UK",
      "3.2.1": "Urban issues and challenges", "3.2.2": "The changing economic world", "3.2.3": "The challenge of resource management",
      "3.3": "Geographical applications", "3.4": "Geographical skills"}
asp = [("3.1.1.1", "3.1.1", "Natural hazards", r"^3\.1\.1\.1 Natural hazards"), ("3.1.1.2", "3.1.1", "Tectonic hazards", r"^3\.1\.1\.2 Tectonic"),
       ("3.1.1.3", "3.1.1", "Weather hazards", r"^3\.1\.1\.3 Weather"), ("3.1.1.4", "3.1.1", "Climate change", r"^3\.1\.1\.4 Climate"),
       ("3.1.2.1", "3.1.2", "Ecosystems", r"^3\.1\.2\.1 Ecosystems"), ("3.1.2.2", "3.1.2", "Tropical rainforests", r"^3\.1\.2\.2 Tropical"),
       ("3.1.2.3", "3.1.2", "Hot deserts", r"^3\.1\.2\.3 Hot"), ("3.1.2.4", "3.1.2", "Cold environments", r"^3\.1\.2\.4 Cold"),
       ("3.1.3.1", "3.1.3", "UK physical landscapes", r"^3\.1\.3\.1 UK"), ("3.1.3.2", "3.1.3", "Coastal landscapes in the UK", r"^3\.1\.3\.2 Coastal"),
       ("3.1.3.3", "3.1.3", "River landscapes in the UK", r"^3\.1\.3\.3 River"), ("3.1.3.4", "3.1.3", "Glacial landscapes in the UK", r"^3\.1\.3\.4 Glacial"),
       ("3.2.1", "3.2.1", "Urban issues and challenges", r"^3\.2\.1 Section A: Urban"), ("3.2.2", "3.2.2", "The changing economic world", r"^3\.2\.2 Section B: The changing"),
       ("3.2.3.1", "3.2.3", "Resource management", r"^3\.2\.3\.1 Resource"), ("3.2.3.2", "3.2.3", "Food", r"^3\.2\.3\.2 Food"),
       ("3.2.3.3", "3.2.3", "Water", r"^3\.2\.3\.3 Water"), ("3.2.3.4", "3.2.3", "Energy", r"^3\.2\.3\.4 Energy"),
       ("3.3.1", "3.3", "Issue evaluation", r"^3\.3\.1 Section A: Issue"), ("3.3.2", "3.3", "Fieldwork", r"^3\.3\.2 Section B: Fieldwork"),
       ("3.4.1", "3.4", "Cartographic skills", r"^3\.4\.1 Cartographic"), ("3.4.2", "3.4", "Graphical skills", r"^3\.4\.2 Graphical"),
       ("3.4.3", "3.4", "Numerical skills", r"^3\.4\.3 Numerical"), ("3.4.4", "3.4", "Statistical skills", r"^3\.4\.4 Statistical"),
       ("3.4.5", "3.4", "Use of qualitative and quantitative data", r"^3\.4\.5 Use of"), ("3.4.6", "3.4", "Formulate enquiry and argument", r"^3\.4\.6 Formulate"),
       ("END", "", "", r"^3\.4\.7 Literacy")]
rows = grab(A, asp, start_at=250)[:-1]
units = []
for u, n in au.items(): units.append(dict(num=u, n=n, subs=[dict(num=c, n=t) for c, uu, t, b in rows if uu == u and c != u]))   # 3.2.1, 3.2.2: tags on the unit itself
write("aqa", "AQA GCSE Geography (8035) specification, version 1.0 (first teaching 2016). ALLOWED TAGS are the codes marked TAG, AQA's own section numbers. AQA numbers no subsections inside 3.2.1 and 3.2.2, so those are tags on their own.", [(c, f"{uu} {au[uu]}", t, b) for c, uu, t, b in rows], units)

# ---------- Pearson 1GB0 ----------
E_ = open(f"{sd}/edexcel-1gb0-spec.txt").read()
et = {1: "Hazardous Earth", 2: "Development dynamics", 3: "Challenges of an urbanising world", 4: "The UK’s evolving physical landscape",
      5: "The UK’s evolving human landscape", 6: "Geographical investigations", 7: "People and the biosphere", 8: "Forests under threat", 9: "Consuming energy resources"}
nk = {1: 9, 2: 7, 3: 7, 4: 8, 5: 8, 7: 2, 8: 6, 9: 6}
esp = []
for t in range(1, 10):
    if t == 6:
        esp += [("invcoast", "6", "Investigating coastal change and conflict", r"^\s*Investigating coastal change and conflict\s*$"),
                ("invriver", "6", "Investigating river processes and pressures", r"^\s*Investigating river processes and pressures\s*$"),
                ("invurban", "6", "Investigating dynamic urban areas", r"^\s*Investigating dynamic urban areas\s*$"),
                ("invrural", "6", "Investigating changing rural areas", r"^\s*Investigating changing rural areas\s*$")]
        continue
    for k in range(1, nk[t] + 1): esp.append((f"{t}.{k}", str(t), None, r"^\s{0,4}" + rf"{t}\.{k}\s{{2,}}\S"))
esp.append(("END", "", "", r"^\s*Assessment Objectives|^\s*Geographical skills\s*$|Appendix"))
rows = grab(E_, esp, start_at=390)[:-1]
fixed = []
EL = E_.replace("\f", "\n").split("\n")
for c, u, t, b in rows:
    if t is None:   # title: the key-idea wording, read down the left column (left of the "a." column) until the next key idea
        i = next(k for k in range(390, len(EL)) if re.match(r"^\s{0,4}" + re.escape(c) + r"\s{2,}\S", EL[k]))
        col = EL[i].index(" a.") if " a." in EL[i] else 26
        frag = [EL[i][:col].strip()[len(c):].strip()]
        for k in range(i + 1, min(i + 25, len(EL))):
            l = EL[k]
            if re.match(r"^\s{0,4}\d\.\d\s", l) or re.match(r"^\s*(Key idea|Topic \d|Pearson|Visit|©)", l): break
            left = l[:col].strip()
            if left and not re.match(r"^[a-z]\.$|^\d+$", left): frag.append(left)
        t = re.sub(r"\s+", " ", " ".join(frag)).strip()
        t = re.split(r"\s*Integrated skills|\s*Enquiry question|\s*Assessment information", t)[0]
        t = re.sub(r"\s*\(\d+\)\s*$", "", t).replace("*", "").replace("life- support", "life-support").replace("over- exploitation", "over-exploitation").strip().rstrip(",")
    fixed.append((c, u, t, b))
units = [dict(num=str(t), n=n, subs=[dict(num=c, n=tt) for c, uu, tt, b in fixed if uu == str(t)]) for t, n in et.items()]
write("edexcel-b", "Pearson Edexcel GCSE (9–1) Geography B (1GB0) specification, Issue 4. ALLOWED TAGS are the codes marked TAG: Pearson's key-idea numbers (e.g. 4.5). Topic 6 (Geographical investigations) numbers nothing, so its four investigations have keys of ours (invcoast, invriver, invurban, invrural).", [(c, f"Topic {u} {et[int(u)]}", t, b) for c, u, t, b in fixed], units)

# ---------- OCR J384 ----------
O = open(f"{sd}/ocr-j384-spec.txt").read()
ot = {1: "Global Hazards", 2: "Changing Climate", 3: "Distinctive Landscapes", 4: "Sustaining Ecosystems", 5: "Urban Futures",
      6: "Dynamic Development", 7: "UK in the 21st Century", 8: "Resource Reliance"}
kq = [("1.1", "How can weather be hazardous?"), ("1.2", "How do plate tectonics shape our world?"), ("2.1", "What evidence is there to suggest climate change is a natural process?"),
      ("3.1", "What makes a landscape distinctive?"), ("3.2", "What influences the landscapes of the UK?"), ("4.1", "Why are natural ecosystems important?"),
      ("4.2", "Why should tropical rainforests matter to us?"), ("4.3", "Is there more to polar environments than ice?"),
      ("5.1", "Why do more than half the world’s population live in urban areas?"), ("5.2", "What are the challenges and opportunities for cities today?"),
      ("6.1", "Why are some countries richer than others?"), ("6.2", "Are LIDCs likely to stay poor?"), ("7.1", "How is the UK changing in the 21st century?"),
      ("7.2", "Is the UK losing its global significance?"), ("8.1", "Will we run out of natural resources?"), ("8.2", "Can we feed nine billion people by 2050?")]
osp = [(c, c[0], t, r"^\s{0,8}" + re.escape(c) + r"\.?\s{1,8}" + re.escape(t[:12])) for c, t in kq]
osp += [("9.1", "S", "Cartographic skills", r"9\.1\s+With respect to cartographic"), ("9.3", "S", "Numerical and statistical skills", r"9\.3\s+With respect to numerical"),
        ("9.4", "S", "Formulating enquiry and argument", r"9\.4\s+With respect to formulating"), ("fw", "S", "Fieldwork", r"^Fieldwork skills\s*$"),
        ("END", "", "", r"^\s*3\s+Assessment of|Assessment objectives|^\s*2e\s")]
rows = grab(O, osp, start_at=440)[:-1]
# 9.2 graphical skills shares a two-column block with 9.1: give it the same text
r91 = next(r for r in rows if r[0] == "9.1")
rows.insert(rows.index(r91) + 1, ("9.2", "S", "Graphical skills", r91[3]))
units = [dict(num=str(t), n=n, subs=[dict(num=c, n=tt) for c, uu, tt, b in rows if uu == str(t)]) for t, n in ot.items()]
units.append(dict(num="S", n="Geographical skills and fieldwork", subs=[dict(num=c, n=tt) for c, uu, tt, b in rows if uu == "S"]))
write("ocr-b", "OCR GCSE (9–1) Geography B (J384) specification, Version 2.0 (June 2026; content wording unchanged since the 2022–2025 papers apart from minor rewording in 1.2a, 5.2a, 6.2a, 6.2b). ALLOWED TAGS are the codes marked TAG: OCR's key-question numbers (1.1 … 8.2) and skills numbers (9.1–9.4). OCR numbers no fieldwork section, so fieldwork has a key of ours (fw). 9.1 and 9.2 share one text block.", [(c, ("Geographical skills and fieldwork" if u == "S" else f"Topic {u} {ot[int(u)]}"), t, b) for c, u, t, b in rows], units)
