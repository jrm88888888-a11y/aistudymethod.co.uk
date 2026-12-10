#!/usr/bin/env python3
"""Units file + per-unit speclists for CCEA GCE Mathematics (2018). The specification does not number its topics,
so the keys are our own (lower-case letters, shown on the page as names only); topic names are CCEA's.
usage (from the site root): make_units_gce_maths.py <spec.txt> <units out> <speclist prefix>"""
import json, re, sys, os
spec, out, slp = sys.argv[1:4]
COURSE = "maths-a-level-ccea"
# unit → [(key, CCEA's topic name, first words of the topic's header in the spec's left column, mini-lesson slug)]
U = {
 "AS 1": ("Pure Mathematics", [
   ("asalgebra", "Algebra and functions", "Algebra and", "algebra-functions"),
   ("ascoordinate", "Co-ordinate geometry in the (x, y) plane", "Co-ordinate", "coordinate-geometry"),
   ("assequences", "Sequences and series", "Sequences and", "sequences-series"),
   ("astrigonometry", "Trigonometry", "Trigonometry", "trigonometry"),
   ("asexponentials", "Exponentials and logarithms", "Exponentials and", "exponentials-logarithms"),
   ("asdifferentiation", "Differentiation", "Differentiation", "differentiation"),
   ("asintegration", "Integration", "Integration", "integration"),
   ("asvectors", "Vectors", "Vectors", "vectors")]),
 "AS 2": ("Applied Mathematics", [
   ("asquantities", "Quantities and units in mechanics", "Quantities and", "quantities-units-in-mechanics"),
   ("askinematics", "Kinematics", "Kinematics", "kinematics"),
   ("asforces", "Forces and Newton’s laws", "Forces and", "forces-newtons-laws"),
   ("assampling", "Statistical sampling", "Statistical|sampling", "statistical-sampling"),
   ("asdata", "Data presentation and interpretation", "Data presentation", "data-presentation-interpretation"),
   ("asprobability", "Probability", "Probability", "probability"),
   ("asdistributions", "Statistical distributions", "Statistical|distributions", "statistical-distributions")]),
 "A2 1": ("Pure Mathematics", [
   ("aalgebra", "Algebra and functions", "Algebra and", "algebra-functions"),
   ("acoordinate", "Co-ordinate geometry in the (x, y) plane", "Co-ordinate", "coordinate-geometry"),
   ("asequences", "Sequences and series", "Sequences and", "sequences-series"),
   ("atrigonometry", "Trigonometry", "Trigonometry", "trigonometry"),
   ("adifferentiation", "Differentiation", "Differentiation", "differentiation"),
   ("aintegration", "Integration", "Integration", "integration"),
   ("anumerical", "Numerical methods", "Numerical", "numerical-methods")]),
 "A2 2": ("Applied Mathematics", [
   ("akinematics", "Kinematics", "Kinematics", "kinematics"),
   ("amoments", "Moments", "Moments", "moments"),
   ("aimpulse", "Impulse and momentum", "Impulse and", "impulse-momentum"),
   ("aprobability", "Probability", "Probability", "probability"),
   ("adistributions", "Statistical distributions", "Statistical|distributions", "statistical-distributions"),
   ("ahypothesis", "Statistical hypothesis testing", "Statistical|hypothesis", "hypothesis-testing")]),
}
t = open(spec, encoding="utf-8").read()
heads = {"AS 1": "3.2", "AS 2": "3.3", "A2 1": "3.4", "A2 2": "3.5"}
units, PS = [], {}
for un, (uname, topics) in U.items():
    a = re.search(r"(?m)^" + re.escape(heads[un]) + r"\s+Unit " + re.escape(un), t[3000:]).start() + 3000
    b = re.search(r"(?m)^(3\.\d\s+Unit |4\.1\s+Assessment)", t[a + 10:]).start() + a + 10
    lines = t[a:b].split("\n")
    # topic boundaries: a left-column header line (first ~24 characters) starting the topic's name;
    # "Statistical" headers are told apart by the word on the next line
    idx = []
    for i, l in enumerate(lines):
        left = l[:24].strip()
        for k, name, head, _ in topics:
            h1, _, h2 = head.partition("|")
            if left.startswith(h1) and (not h2 or (i + 1 < len(lines) and lines[i + 1][:24].strip().startswith(h2))):
                if not any(x[1] == k for x in idx) and "(cont.)" not in left: idx.append((i, k))
    if len(idx) != len(topics): raise SystemExit(f"{un}: found {[k for _, k in idx]}")
    idx.sort()
    sl = [f"CCEA GCE Mathematics (2018) specification, Unit {un}: {uname}. TAG codes are topic keys (the specification does "
          "not number its topics); the text under each is the content printed for that topic (two-column layout, flattened).", ""]
    for j, (i, k) in enumerate(idx):
        name = next(n for kk, n, _, _ in topics if kk == k)
        end = idx[j + 1][0] if j + 1 < len(idx) else len(lines)
        body = [re.sub(r"\s{3,}", "   ", x.strip()) for x in lines[i:end] if x.strip() and not re.search(r"CCEA GCE Mathematics from|^\s*\d+\s*$|Content\s+Learning Outcomes", x)]
        sl += ["", f"TAG {k}: {name}"] + ["    " + x for x in body]
    open(f"{slp}{un.replace(' ', '')}.txt", "w").write("\n".join(sl) + "\n")
    for k, name, _, lesson in topics:
        e = dict(num=k, n=name, part=f"Unit {un}", subs=[])
        f = f"classcraft/adventures/{COURSE}-{lesson}-mini-lesson.html"
        if os.path.exists(f): e["lesson"] = "/" + f
        units.append(e)
    PS[un.replace(" ", "")] = [k for k, *_ in topics]
json.dump(dict(subject="Maths", source="CCEA GCE Mathematics (2018) specification, topic names", units=units, paper_topics=PS),
          open(out, "w"), indent=1, ensure_ascii=False)
print(len(units), "topics;", sum(1 for u in units if "lesson" in u), "with a mini-lesson")
