#!/usr/bin/env python3
"""soc_spec_ocr.py — speclist (tagging input) and units (page structure) for OCR A Level Sociology H580 (Version 2.2, December 2026).
OCR's content tables are organised by component, section/option and numbered Key questions (1-4). Our codes:
<component><section>[<option>].<key question>, e.g. 1A.2 = Component 01 Section A Key question 2, 3B2.4 = Component 03 Section B
Option 2 (Education) Key question 4. Unit = OCR's section or option heading; card title = OCR's Key question wording (written in
here from the spec tables, each checked against the start of its row in the text layer). Each TAG's text is the row block
(Key question, Content, Learners should) up to the next Key question, whitespace collapsed (three columns run together).
Usage: soc_spec_ocr.py <ocr-H580.txt> <outdir>"""
import json, re, sys, os
src, od = sys.argv[1:3]
L = open(src).read().replace("\f", "\n").split("\n")
U = [("1A", "Section A: Introducing socialisation, culture and identity", "Socialisation, culture and identity (Component 01) Section A", "socialisation-culture-identity",
      ["What is culture?", "What is socialisation?", "What is identity?"]),
     ("1B1", "Section B Option 1: Families and relationships", "Families and relationships (Component 01 Option 1)", "families-relationships",
      ["How diverse are modern families?", "To what extent are roles and relationships within families and households changing?"]),
     ("1B2", "Section B Option 2: Youth subcultures", "Youth subcultures (Component 01 Option 2)", "youth-subcultures",
      ["How and why are youth culture and subcultures formed?", "Why do young people participate in deviant subcultures?"]),
     ("1B3", "Section B Option 3: Media", "Media (Component 01 Option 3)", "media-c1",
      ["How are different social groups represented in the media?", "What effect do the media have on audiences?"]),
     ("2A", "Section A: Research methods and researching social inequalities", "Research methods and researching social inequalities (Component 02) Section A", "researching-understanding-social-inequalities",
      ["What is the relationship between theory and methods?", "What are the main stages of the research process?", "Which methods are used in sociological research?"]),
     ("2B", "Section B: Understanding social inequalities", "Understanding social inequalities (Component 02) Section B", "understanding-social-inequalities",
      ["What are the main patterns and trends in social inequality and difference?", "How can patterns and trends in social inequality and difference be explained?"]),
     ("3A", "Section A: Globalisation and the digital social world", "Globalisation and the digital social world (Component 03) Section A", "globalisation-the-digital-social-world",
      ["What is the relationship between globalisation and digital forms of communication?", "What is the impact of digital forms of communication in a global context?"]),
     ("3B1", "Section B Option 1: Crime and deviance", "Crime and deviance (Component 03 Option 1)", "crime-deviance",
      ["How are crime and deviance defined and measured?", "What are the patterns and trends in crime?", "How can crime and deviance be explained?", "How can crime and deviance be reduced?"]),
     ("3B2", "Section B Option 2: Education", "Education (Component 03 Option 2)", "education",
      ["What is the role of education in society?", "What are the patterns and trends of educational inequalities?", "How can differential educational achievement be explained?", "How has the UK education system changed?"]),
     ("3B3", "Section B Option 3: Religion, belief and faith", "Religion, belief and faith (Component 03 Option 3)", "religion-belief-faith",
      ["How are religion, belief and faith defined and measured?", "What is the role of religion, belief and faith?", "What are the patterns and trends of religion, belief and faith?", "Is secularisation occurring?"])]
NOISE = re.compile(r"Version 2\.2 ©|Cambridge OCR Level 3 Advanced|^\s*Key questions\s+Content|^\s*\d{1,2}\s*$|^\s*cont\.\s")
start0 = next(i for i, l in enumerate(L) if l.startswith("2c. Content of Socialisation") and i > 300)
heads = []
for code, h, name, les, kqs in U:
    i = next(i for i in range(start0, len(L)) if L[i].strip() == h)
    heads.append(i)
end = next(i for i in range(heads[-1], len(L)) if re.match(r"^2d\. ", L[i]))
heads.append(end)
units, rows = [], []
for n, (code, h, name, les, kqs) in enumerate(U):
    a, b = heads[n], heads[n + 1]
    b = next((i for i in range(a + 1, b) if re.match(r"^\s*2[cd]\. ", L[i])), b)   # stop before the next component's introduction
    st = []
    for k, kq in enumerate(kqs, 1):
        rx = re.compile(rf"^\s{{0,10}}(?:2\s+)?{k}\. " + re.escape(" ".join(kq.split()[:2])))
        j = next((i for i in range(st[-1] + 1 if st else a, b) if rx.match(L[i])), None)
        if j is None: raise SystemExit(f"{code} key question {k} not found: {kq}")
        st.append(j)
    st.append(b)
    path = f"classcraft/adventures/sociology-a-level-ocr-{les}-mini-lesson.html"
    if not os.path.exists(path): raise SystemExit("missing " + path)
    u = dict(num=code, n=name, subs=[], lesson="/" + path)
    for k, kq in enumerate(kqs):
        body = re.sub(r"\s+", " ", " ".join(l for l in L[st[k]:st[k + 1]] if not NOISE.search(l))).strip()
        c = f"{code}.{k + 1}"; u["subs"].append(dict(num=c, n=kq)); rows.append((c, name, kq, body))
    units.append(u)
json.dump(units, open(f"{od}/units-sociology-a-level-ocr.json", "w"), indent=1, ensure_ascii=False)
with open(f"{od}/speclist-sociology-a-level-ocr.txt", "w") as f:
    f.write("OCR A Level Sociology (H580) specification content, Version 2.2 (December 2026). OCR organises the content by component, "
            "section/option and numbered Key questions. ALLOWED TAGS are the codes marked TAG: <component><section>[<option>].<key question>, "
            "e.g. 1A.2 = Component 01 Section A Key question 2; 3B2.4 = Component 03 Section B Option 2 (Education) Key question 4. "
            "Each TAG line gives the Key question, then OCR's Content and 'Learners should' columns (run together by text extraction).\n\n")
    for c, name, kq, body in rows: f.write(f"TAG {c}  [{name}] Key question: {kq} || {body[:2400]}\n")
print(len(rows), "tags;", [(u["num"], len(u["subs"])) for u in units])
