#!/usr/bin/env python3
"""hist_spec.py — units (options and key topics) and tagging speclists for GCSE History, from the specification texts.
AQA 8145 Version 1.3 (24 September 2019): options AA-AD (1A period studies), BA-BE (1B wider world depth), AA-AC (2A thematic),
BA-BD (2B British depth) with Part one ... Part four. Pearson 1HI0 Issue 6 (June 2024): Options 10-13 (four periods + the
historic environment), P1-P5 and B1-B4 (Key topics 1-3), 30-33 (Key topics 1-4).
Keys: unit = the board's option code (AQA "1A/A" as printed on AQA's papers; Pearson "10", "P1", "B1", "30");
sub = our own lower-case key (shown as a name only): AQA "opt1aa-1" = Part one; Pearson "opt10-1" = Key topic 1 (c1000-c1500),
"opt10-he" = the historic environment, "optp1-1" = Key topic 1.
Usage (site root): hist_spec.py <aqa-spec.txt> <ed-spec.txt> <outdir>"""
import re, sys, json, os
aq, ed, out = open(sys.argv[1]).read().replace("\f", ""), open(sys.argv[2]).read().replace("\f", ""), sys.argv[3]
os.makedirs(out, exist_ok=True)
def clean(t):
    t = re.sub(r"(?m)^.*(Visit for the most up-to-date|AQA GCSE History 8145\. GCSE exams|Specification – Issue 6|Pearson Edexcel Level 1/Level 2 GCSE).*$", "", t)
    t = re.sub(r"\n\s*\n+", "\n", t)
    return t.strip()
A = "/classcraft/adventures/history-gcse-"
# ---------------- AQA ----------------
PARTNAME = {"1A": "Paper 1 Section A: Period studies", "1B": "Paper 1 Section B: Wider world depth studies",
            "2A": "Paper 2 Section A: Thematic studies", "2B": "Paper 2 Section B: British depth studies"}
LES_A = {"1AA": "aqa-america-1840-1895-expansion-consolidation", "1AB": "aqa-germany-1890-1945-democracy-dictatorship",
         "1BA": "aqa-conflict--tension-1894-1918", "1BB": "aqa-conflict-tension-1918-1939", "1BC": "aqa-conflict-tension-between-east-west-1945-1972",
         "2AA": "aqa-britain-health-the-people-c1000-to-present-day", "2AB": "aqa-power-the-people-c1170-to-present-day",
         "2BA": "aqa-norman-england-c1066-c1100", "2BC": "aqa-elizabethan-england-c1568-1603"}
secs = [("1A", "3.2.1 Section A: Period studies", "3.2.2 Section B"), ("1B", "3.2.2 Section B: Wider world depth studies", "3.3 Shaping the nation"),
        ("2A", "3.3.1 Section A: Thematic studies", "3.3.2 Section B"), ("2B", "3.3.2 Section B: British depth studies", "4 Scheme of assessment")]
units_a, spec_a = [], []
for sp, start, end in secs:
    i = aq.index(start); j = aq.index(end, i + len(start)) if end in aq[i + len(start):] else len(aq)
    body = aq[i:j]
    heads = list(re.finditer(r"(?m)^([AB][A-E]) (\S.*)$", body))
    for hi, h in enumerate(heads):
        code = sp + h.group(1)[1]; title = h.group(2).strip()
        ob = body[h.end(): heads[hi + 1].start() if hi + 1 < len(heads) else len(body)]
        # a title that runs onto a second line ("... c1000 to the present day")
        parts = list(re.finditer(r"(?m)^Part (one|two|three|four): (\S.*)$", ob))
        subs, txt = [], [f"## OPTION {code[:2]}/{code[2]}  {title}"]
        for pi_, p in enumerate(parts):
            n = ["one", "two", "three", "four"].index(p.group(1)) + 1
            key = f"opt{code.lower()}-{n}"
            name = f"Part {p.group(1)}: {p.group(2).strip()}"
            subs.append(dict(num=key, n=name))
            content = clean(ob[p.end(): parts[pi_ + 1].start() if pi_ + 1 < len(parts) else len(ob)])
            if pi_ + 1 == len(parts): content = content[:2500]
            txt.append(f"{key} | {name}\n{content}")
        u = dict(part=PARTNAME[sp], num=f"{code[:2]}/{code[2]}", n=title, subs=subs)
        if code in LES_A: u["lesson"] = A + LES_A[code] + "-mini-lesson.html"
        units_a.append(u); spec_a.append("\n".join(txt))
# ---------------- Pearson ----------------
PN = {"1": "Paper 1: Thematic study and historic environment", "P": "Paper 2: Period study", "B": "Paper 2: British depth study", "3": "Paper 3: Modern depth study"}
LES_E = {"10": "edexcel-crime-punishment-c1000-present-whitechapel-c1870-1900", "11": "edexcel-medicine-in-britain-c1250-present-british-sector-of-the-western-front",
         "12": "edexcel-warfare-british-society-c1250-present", "B1": "edexcel-anglo-saxon-norman-england-c1060-88", "B3": "edexcel-henry-viii-his-ministers-1509-40",
         "B4": "edexcel-early-elizabethan-england-1558-88", "P4": "edexcel-superpower-relations-the-cold-war-1941-91", "P5": "edexcel-conflict-in-the-middle-east-1945-95",
         "30": "edexcel-russia-the-soviet-union-1917-41", "31": "edexcel-weimar--nazi-germany-1918-39"}
e0 = ed.index("Paper 1: Thematic study and historic environment", ed.index("specification Issue 6 changes") + 2000)
eend = ed.index("Paper 1: Thematic study and historic", e0 + 50000) if "Paper 1: Thematic study and historic" in ed[e0 + 50000:] else len(ed)
body = ed[e0:eend]
heads = list(re.finditer(r"(?m)^Option\s+([0-9]{2}|[BP][1-5])\s*:\s*(\S.*)$", body))
units_e, spec_e = [], []
ORDER = ["10", "11", "12", "13", "P1", "P2", "P3", "P4", "P5", "B1", "B2", "B3", "B4", "30", "31", "32", "33"]
found = {}
for hi, h in enumerate(heads):
    code = h.group(1)
    ob = body[h.end(): heads[hi + 1].start() if hi + 1 < len(heads) else len(body)]
    first = h.group(2).strip()
    nxt = ob.lstrip("\n").split("\n")[0].strip()
    if code[0] in "1":
        # "Option 10: Crime and punishment in Britain, c1000–present / and / Whitechapel, ..." -> thematic + historic environment
        m = re.match(r"\s*and\s*\n\s*(.+?)\n\s*\n", ob, re.S)
        he_title = re.sub(r"\s+", " ", m.group(1)).strip() if m else ""
        title = f"{first} and {he_title}" if he_title else first
        per = list(re.finditer(r"(?m)^(c?\d{3,4}–(?:c?\d{3,4}|present)): (\S.*)$", ob))
        subs, txt = [], [f"## OPTION {code}  {title}"]
        for pi_, p in enumerate(per):
            nm = p.group(2).strip()
            if nm.endswith("-") or nm.split()[-1] in ("and", "the"):
                nm = nm + ("" if nm.endswith("-") else " ") + ob[p.end():].lstrip("\n").split("\n")[0].strip()
            key = f"opt{code}-{pi_ + 1}"; name = f"Key topic {pi_ + 1}: {p.group(1)}: {nm}"
            end = per[pi_ + 1].start() if pi_ + 1 < len(per) else ob.index("The historic environment")
            subs.append(dict(num=key, n=name)); txt.append(f"{key} | {name}\n{clean(ob[p.end():end])[:2500]}")
        hpos = ob.index("The historic environment")
        key = f"opt{code}-he"; name = f"Historic environment: {he_title}"
        subs.append(dict(num=key, n=name)); txt.append(f"{key} | {name}\n{clean(ob[hpos:])[:2500]}")
    else:
        title = first if not first.endswith(",") else first + " " + nxt
        kts = list(re.finditer(r"(?m)^Key topic (\d): (\S.*)$", ob))
        subs, txt = [], [f"## OPTION {code}  {title}"]
        for ki, k in enumerate(kts):
            nm = k.group(2).strip()
            if nm.endswith(" in"): nm += " " + ob[k.end():].lstrip("\n").split("\n")[0].strip()
            key = f"opt{code.lower()}-{k.group(1)}"; name = f"Key topic {k.group(1)}: {nm}"
            subs.append(dict(num=key, n=name)); txt.append(f"{key} | {name}\n{clean(ob[k.end(): kts[ki + 1].start() if ki + 1 < len(kts) else len(ob)])[:2500]}")
    u = dict(part=PN[code[0]], num=code, n=title, subs=subs)
    if code in LES_E: u["lesson"] = A + LES_E[code] + "-mini-lesson.html"
    found[code] = (u, "\n".join(txt))
assert sorted(found) == sorted(ORDER), sorted(found)
for c in ORDER: units_e.append(found[c][0]); spec_e.append(found[c][1])
json.dump(units_a, open(f"{out}/units-history-gcse-aqa.json", "w"), ensure_ascii=False, indent=1)
json.dump(units_e, open(f"{out}/units-history-gcse-edexcel.json", "w"), ensure_ascii=False, indent=1)
for b, sl in (("aqa", spec_a), ("edexcel", spec_e)):
    os.makedirs(f"{out}/speclists-{b}", exist_ok=True)
    for t in sl:
        code = t.split("\n")[0].split()[2].replace("/", "")
        open(f"{out}/speclists-{b}/{code}.txt", "w").write(t + "\n")
for us in (units_a, units_e):
    for u in us: print(u["part"][:28].ljust(28), u["num"].ljust(5), u["n"][:70], "|", " / ".join(s["n"][:38] for s in u["subs"]), "|", "L" if "lesson" in u else "")
