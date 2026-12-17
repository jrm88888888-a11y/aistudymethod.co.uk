#!/usr/bin/env python3
"""busg_ocr.py — OCR GCSE Business (J204), copied from eco_ocr.py; one fix: a roman part whose letter is missing ("(i)" with no "(a)")
no longer crashes the MS matcher (it is reported instead, see the "no letter" check). J204 text fixes: Section B numbers and
letters indented (June 2025), the answer key centred in the MS page, MS rows "16   a", "16 e(ii)", "18e*", bare letters and
roman numerals without brackets. June 2022 Paper 2: OCR's PDF has two image pages with no text layer (the cover and page 4,
Questions 7-9); both were read with tesseract (_tmp/busg-ocr/ocrimg): the cover total from ocrimg/cover_<id>.txt, and page 4's
text was put into txt/June2022_2_QP.txt with the question numbers 7, 8, 9 written in (they sit in the margin the OCR missed;
the order is fixed by Questions 6 and 10 on the pages either side and the three answer boxes).

eco_ocr.py — question parts for OCR A Level Economics (H460), copied from geo_ocr.py (psy_ocr.py splitter and matcher unchanged).
Economics change: "Answer Question 2 or Question 3." makes the two questions alternatives; they must carry equal marks, and the
compulsory questions plus one of each pair must equal the cover total (80). OCR's H460 papers print no SPaG marks.

geo_ocr.py — question parts for OCR GCSE Geography B (J384), with QP and MS pages.

The question splitter and mark-scheme matcher are psy_ocr.py's (OCR numbers questions "5", parts "(a)", "(i)", marks "[n]";
mark-scheme rows "5 (a) (i)"), loaded from that file unchanged. Geography adds:
  - SPaG: "Spelling, punctuation and grammar and the use of specialist terminology [3]" lines are counted separately;
  - totals: parts + SPaG must equal the cover's "The total mark for this paper is N" (every J384 question is compulsory).
A question with a part that has no marks or no mark-scheme row is dropped whole; a paper whose totals fail is By year only.
Usage: geo_ocr.py <catalogue.json> <workdir with txt/> <out m-json>
"""
import json, re, sys, os, collections
here = os.path.dirname(os.path.abspath(__file__))
code = open(os.path.join(here, "psy_ocr.py")).read()
code = code[code.index("ROM = "):code.index("report, allp")]
# J384 mark schemes sometimes print Question 1's rows above the first "Question  Answer" header in the text layer:
# start at whichever comes first, the first header or the first row of Question 1
code = code.replace('''start = next((i for i, (pi, l) in enumerate(lines) if re.match(r"^\\s*Ques(?:tion)?\\s+(?:Answer|Key)", l)), 0)''',
                    '''start = min([i for i, (pi, l) in enumerate(lines) if re.match(r"^\\s*Ques(?:tion)?\\s+(?:Answer|Key)", l) or re.match(r"^\\s{0,10}1\\s+\\(\\s?a\\s?\\)", l) or re.match(r"^\\s{0,4}1\\s{2,}[A-D]\\s", l)][:1] or [0])''')
assert "re.match(r\"^\\s{0,10}1\\s+" in code
code = code.replace('''re.match(r"^\\s{0,10}1\\s+\\(\\s?a\\s?\\)", l)][:1]''', '''re.match(r"^\\s{0,10}1\\s+\\(\\s?a\\s?\\)", l) or re.match(r"^\\s{0,4}1\\s{2,}[A-D]\\s", l)][:1]''')   # H460/03: start at the multiple-choice key
assert "[A-D]" in code
code = code.replace('''rx2 = re.compile(r"^\\s{0,16}(?:\\(\\s*"''', '''rx2 = re.compile(r"^\\s{0,26}(?:\\(\\s*"''')   # J384: "(ii)" rows indented up to ~20 spaces
assert "s{0,26}" in code
code = code.replace('''rx2 = re.compile(r"^\\s{0,10}\\(\\s*" + p["a"]''', '''rx2 = re.compile(r"^\\s{0,16}\\(\\s*" + p["a"]''')
code = code.replace('(?:\\(\\s*" + p["a"] + r', '(?:\\(\\s*" + (p["a"] or "@") + r')
assert '(p["a"] or "@")' in code
g = {"re": re, "collections": collections}; exec(code, g)
split_qp, ms_align = g["split_qp"], g["ms_align"]

src, work, out = sys.argv[1:4]
d = json.load(open(src))
SPG = re.compile(r"Spelling, punctuation and grammar.*?\[(\d)\]|^\s*(?:and )?(?:the )?use of specialist terminology\s*\[(\d)\]", re.I)
report, allp = collections.OrderedDict(), []
for P in d["papers"]:
    if "MS" not in P or "QP" not in P: continue
    pid = P["id"]
    qtxt = open(f"{work}/txt/{pid}_QP.txt").read()
    # "(d*)": the extended-response star printed inside the bracket -> "(d)*", which the splitter reads
    qn = re.sub(r"(?m)^(\s{0,8})\(([a-z])\*\)", r"\1(\2)*", qtxt); qn = re.sub(r"(?m)^(\s{0,20})\((i{1,3}|iv|v|vi)\*\)", r"\1(\2)*", qn)
    qn = re.sub(r"(?m)^(\s{0,4})(\d{1,2})\*?(\s+)(\d\.\s)", r"\1\2\n\1\3\4", qn)   # "4* 1. Examine …": number on its own line
    # "4      650 units of a good …": a question whose text starts with a number (the splitter takes "4  650" for a table row);
    # put the number on its own line; the splitter still accepts it only as the next question in sequence
    qn = re.sub(r"(?m)^(\s{0,4})(\d{1,2})(\s{4,})(\d)", lambda m: m.group(1) + m.group(2) + "\n" + m.group(1) + " " * len(m.group(2)) + m.group(3) + m.group(4), qn)
    # J204 June 2025: Section B question numbers and part letters indented 5-14 spaces; bring them to the margin
    qn = re.sub(r"(?m)^\s{5,14}(1[6-9]|2[0-4])\s*$", r"\1", qn)
    qn = re.sub(r"(?m)^\s{5,14}(\((?:[a-h]|i{1,3}|iv|v|vi)\))", r"\1", qn)
    nocover = not qn.split("\f")[0].strip()   # cover page with no text layer (June 2022 Paper 2: an image)
    open(f"{work}/txt/{pid}_QPN.txt", "w").write(qn)
    parts, qpages = split_qp(f"{work}/txt/{pid}_QPN.txt")
    # mark-scheme rows "5   (ii)": the question number printed with a numeral and no letter -> numeral row alone
    mt = re.sub(r"(?m)^(\s{0,6})(\d{1,2})(\s+)(\((?:i{1,3}|iv|v|vi)\))", lambda m: m.group(1) + " " * len(m.group(2)) + m.group(3) + m.group(4), open(f"{work}/txt/{pid}_MS.txt").read())
    mt = re.sub(r"(?m)^(\s{1,4})([a-h])(\s{4,}\S)", r"\1(\2)\3", mt)   # "   b       Using Fig.1 …" (June 2022 Paper 2): a letter row without brackets
    mt = re.sub(r"(?m)^\s{12,}(\d{1,2})(\s+[A-D](?:/\d)?\s+1\b)", r"  \1\2", mt)
    mt = re.sub(r"(?m)^(\s{0,6})(1[6-9]|2[0-4])\s*([a-h])\s*\*?(?=\s|\()", r"\1\2 (\3)", mt)   # J204 rows "16   a", "16 e(ii)", "18e*"
    mt = re.sub(r"(?m)^(\s{1,8})([a-h])(\*?)(\s{3,})(?=\S)", r"\1(\2)\3\4", mt)   # bare letter rows "     b       Analyse …"
    mt = re.sub(r"(?m)^(\s{0,10}(?:\d{1,2}\s*)?\([a-h]\)\s+)(i{1,3}|iv|v)(?=\s)", r"\1(\2)", mt)   # roman numerals without brackets "(c)   ii"   # J204 Section A answer key, centred in the page
    open(f"{work}/txt/{pid}_MSN.txt", "w").write(mt)
    ms_align(f"{work}/txt/{pid}_MSN.txt", parts)
    cover = re.search(r"total mark for this paper is (\d+)", "\n".join(qpages[:2]))
    target = int(cover.group(1)) if cover else None
    if nocover and target is None and os.path.exists(f"{work}/ocrimg/cover_{pid}.txt"):   # cover page is an image: read by tesseract
        cv = re.search(r"total mark for this paper is (\d+)", open(f"{work}/ocrimg/cover_{pid}.txt").read())
        if cv: target = int(cv.group(1))
    spag = 0
    lines = qtxt.split("\n")
    for i, l in enumerate(lines):
        if re.search(r"Spelling, punctuation and grammar", l) and not re.search(r"assessed|marks? (?:are|is) (?:available|indicated)|questions? marked", l):
            m = re.search(r"\[(\d)\]", " ".join(lines[i:i + 3]))
            if m: spag += int(m.group(1))
    probs, bad = [], set()
    for p in parts:
        if p["r"] and not p["a"] and any(x["q"] == p["q"] and x["a"] for x in parts): probs.append(f"{p['id']} roman part with no letter"); bad.add(p["q"])
        if p["marks"] is None: probs.append(f"{p['id']} no marks"); bad.add(p["q"])
        elif not p.get("ms_page"): probs.append(f"{p['id']} no MS row"); bad.add(p["q"])
    # June 2022 adapted Paper 1: "Choose one option in Section B" — Options A/B/C, one question each, one answered
    optq = {}
    if re.search(r"Choose one option in Section B", qtxt):
        cur_ = None
        for l in qn.split("\n"):
            mo = re.match(r"^\s*Option ([A-C])\s+[–-]", l)
            if mo: cur_ = mo.group(1); continue
            if re.match(r"^\s{20,}SECTION C\b", l): cur_ = None; continue
            mq = re.match(r"^\s{0,4}(\d{1,2})(?:\s|$)", l)
            if mq and cur_ and int(mq.group(1)) in {p["q"] for p in parts}: optq.setdefault(int(mq.group(1)), cur_)
    qtot = collections.Counter()
    for p in parts: qtot[p["q"]] += p["marks"] or 0
    pairs = [(int(a_), int(b_)) for a_, b_ in re.findall(r"Answer\s+(?:EITHER\s+)?Question\s+(\d+)\s+or\s+Question\s+(\d+)", qtxt, re.I)]
    if pairs:
        inpair = {q for pr in pairs for q in pr}
        t = sum(v for q, v in qtot.items() if q not in inpair) + sum(qtot[a_] for a_, b_ in pairs)
        for a_, b_ in pairs:
            if qtot[a_] != qtot[b_]: probs.append(f"Q{a_} {qtot[a_]} vs Q{b_} {qtot[b_]} unequal"); t = -1
    elif optq:
        ot = {qtot[q] for q in optq}
        t = sum(v for q, v in qtot.items() if q not in optq) + (ot.pop() if len(ot) == 1 and len(set(optq.values())) == len(optq) == 3 else 10**6)
        P["note"] = "Section B: one of Options A, B, C (adapted 2022 paper)"
        probs.append(f"options {optq} totals {[qtot[q] for q in optq]}")
    else:
        t = sum(p["marks"] or 0 for p in parts)
    if target is None or t + spag != target:
        probs.append(f"parts {t} + SPaG {spag} = {t + spag}, cover {target}"); bad |= {p["q"] for p in parts}
    keep = [p for p in parts if p["q"] not in bad]
    report[pid] = (len(parts), len(keep), probs[:5])
    if keep and len(keep) < len(parts): P["partial"] = [p["id"] for p in parts if p["q"] in bad]
    elif not keep: P["left_out"] = True
    for p in keep:
        allp.append(dict(paper=pid, id=p["id"], marks=p["marks"], page=p["page"], ms_page=p["ms_page"], spec=[], _new=True,
                         section=p["sec"], topic=("choice of question" if pairs and any(p["q"] in pr for pr in pairs) else "")))
d["parts"] = allp
json.dump(d, open(out, "w"), ensure_ascii=False)
for k, v in report.items(): print(k, v[0], "found,", v[1], "kept", "; ".join(v[2]))
print("total parts", len(allp))
