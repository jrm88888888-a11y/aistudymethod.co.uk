#!/usr/bin/env python3
"""Units file + per-unit speclists for CCEA GCSE Double Award Science (2017).
Statement numbers (1.1.3 …) are read from the specification text (they restart in each subject); our keys put the
unit's subject letter in front: section B1.1 is Biology section 1.1 (Unit B1), statement C2.5.4 is Chemistry 2.5.4.
Section titles and Higher-tier flags come from classcraft/_data/spec-v3/combined-science-gcse-ccea.json (its statements,
in specification order, are matched to the numbered ones section by section; counts must agree).
usage (from the site root): make_units_da.py <spec.txt> <spec-v3 json> <units out> <speclist prefix>"""
import json, re, sys, collections
spec, v3, out, slp = sys.argv[1:5]
t = open(spec, encoding="utf-8").read(); d = json.load(open(v3, encoding="utf-8"))
UNITS = [("B1", "Biology"), ("B2", "Biology"), ("C1", "Chemistry"), ("C2", "Chemistry"), ("P1", "Physics"), ("P2", "Physics")]
heads = [m for m in re.finditer(r"(?m)^3\.(\d)\s+(Biology|Chemistry|Physics) Unit ([BCP][12]):", t)][-6:]   # the contents page lists them too
assert [m.group(3) for m in heads] == ["B1", "B2", "C1", "C2", "P1", "P2"], [m.group(3) for m in heads]
end = re.search(r"(?m)^4\s+Scheme of Assessment|^4\.1\s", t[heads[-1].end():]).start() + heads[-1].end()
NUM = re.compile(r"(?:^|\s)([12]\.\d{1,2}\.\d{1,2})\s+(?=\S)")
SKIP = re.compile(r"CCEA GCSE Double Award Science from|Content\s+Learning Outcomes|Students should be able to:|^\s*\d+\s*$")
stmts = {}
for i, m in enumerate(heads):
    u = m.group(3); a = m.end(); b = heads[i + 1].start() if i + 1 < len(heads) else end
    cur = None; out_ = []
    for l in t[a:b].split("\n"):
        if SKIP.search(l): 
            if "Students should be able" in l:
                l = l.replace("Students should be able to:", "")
                if not l.strip(): continue
            else: continue
        mm = NUM.search(l)
        if mm and mm.group(1).startswith(u[1] + "."):
            cur = [mm.group(1), [l[mm.end():].strip()]]; out_.append(cur); continue
        if cur is None: continue
        if not l.strip(): cur.append(None) if cur[-1] is not None else None; continue
        if re.match(r"^[A-Z][A-Za-z ,]+$", l.strip()) and len(l) - len(l.lstrip()) < 2:   # a section intro heading
            cur = None; continue
        txt = l[22:].strip() if len(l) > 22 and l[:22].strip() and re.search(r"\S\s{2,}", l[:24]) else l.strip()
        cur[1].append(txt)
    # statement text: up to its first blank-line gap after the statement has ended with ";" or "." or "and"
    res = []
    for code, parts in [(c[0], c[1]) for c in out_]:
        words = []
        for x in parts:
            if x is None:
                if words and re.search(r"[;.:]$|\band$", words[-1]): break
                continue
            words.append(x)
        res.append((code, re.sub(r"\s+", " ", " ".join(words)).strip()))
    stmts[u] = res
# check numbering runs 1,2,3… in every section, and match to spec-v3 for tier flags and section titles
V = collections.defaultdict(list)
for s in d["statements"]: V[(s["discipline"], s["section"])].append(s)
units, PS, problems = [], {}, []
for u, subj in UNITS:
    sec = collections.OrderedDict()
    for code, txt in stmts[u]: sec.setdefault(".".join(code.split(".")[:2]), []).append((code, txt))
    sl = [f"CCEA GCSE Double Award Science (2017) specification, {subj} Unit {u} content, as numbered statements. "
          f"TAG codes are CCEA's statement numbers with the unit's subject letter in front ({u[0]}1.1.3 is {subj} statement 1.1.3). "
          "Higher-tier-only statements are marked [Higher only].", ""]
    for s, lst in sec.items():
        nums = [int(c.split(".")[2]) for c, _ in lst]
        if nums != list(range(1, len(nums) + 1)): problems.append(f"{u} {s} numbering {nums}")
        v = V[(subj.lower(), s)]
        if len(v) != len(lst): problems.append(f"{u} {s}: {len(lst)} numbered statements, spec-v3 has {len(v)}")
        title = d["sections"][f"{subj.lower()}|{s}"]["title"]
        units.append(dict(num=u[0] + s, n=title, part=f"{subj} Unit {u}", subs=[]))
        sl += ["", f"=== SECTION {u[0]}{s} {title} ==="]
        for j, (c, txt) in enumerate(lst):
            hi = j < len(v) and len(v) == len(lst) and v[j].get("tier") == "higher"
            sl.append(f"TAG {u[0]}{c}{' [Higher only]' if hi else ''}: {txt}")
    open(f"{slp}{u}.txt", "w", encoding="utf-8").write("\n".join(sl) + "\n")
    PS[u] = u
json.dump(dict(subject="Combined Science", source="CCEA GCSE Double Award Science (2017) specification, section titles",
               units=units, paper_sections=PS), open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(units), "sections;", {u: len(v) for u, v in stmts.items()}, "statements")
for p in problems: print("CHECK", p)
