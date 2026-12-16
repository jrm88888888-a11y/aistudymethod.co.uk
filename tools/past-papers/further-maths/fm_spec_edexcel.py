"""Pearson Edexcel A level Further Mathematics (9FM0) specification, Issue 4 (June 2023): content statements for Core Pure
(Papers 1 and 2) and the eight options (Papers 3A-3D, 4A-4D), from pdftotext -layout. Pearson numbers content 1.1, 1.2 …
within each paper's topics; our codes put the paper in front: CP-2.1 (Core Pure 2.1), FP1-1.1 (Further Pure 1, 1.1),
FS1-, FM1-, D1-, FP2-, FS2-, FM2-, D2-. Adapted from edexcel/ed_ma_spec.py (9MA0)."""
import re, json, sys
src, outdir = sys.argv[1], sys.argv[2]
L = open(src).read().replace("\f", "\n").split("\n")
def find(pat, after=0): return next(i for i, l in enumerate(L) if i > after and re.match(pat, l))
cp = find(r"^Paper 1 and Paper 2: Core Pure Mathematics\s*$", 400)
heads = [("CP", "Core Pure (Papers 1 and 2)", cp)]
for code, name, pat in [("FP1", "Further Pure 1 (Paper 3A)", r"^Paper 3A:"), ("FP2", "Further Pure 2 (Paper 4A)", r"^Paper 4A:"),
                        ("FS1", "Further Statistics 1 (Paper 3B)", r"^Paper 3B:"), ("FS2", "Further Statistics 2 (Paper 4B)", r"^Paper 4B:"),
                        ("FM1", "Further Mechanics 1 (Paper 3C)", r"^Paper 3C:"), ("FM2", "Further Mechanics 2 (Paper 4C)", r"^Paper 4C:"),
                        ("D1", "Decision Mathematics 1 (Paper 3D)", r"^Paper 3D:"), ("D2", "Decision Mathematics 2 (Paper 4D)", r"^Paper 4D:")]:
    heads.append((code, name, find(pat, cp)))
ends = {}
srt = sorted(heads, key=lambda h: h[2])
for i, h in enumerate(srt):
    nxt = srt[i + 1][2] if i + 1 < len(srt) else find(r"^Assessment information", srt[-1][2])
    a1 = next((j for j in range(h[2], nxt) if re.match(r"^Assessment information", L[j])), nxt)
    ends[h[0]] = min(nxt, a1)
units, text = [], {}
for pre, part, a in heads:
    b = ends[pre]; cur = None; st = None; col = None
    for i in range(a, b):
        l = L[i]
        if re.match(r"^\s*(Paper \d|Pearson Edexcel|Specification|Topics?\s*$|\s*Content\s+Guidance|\s*What students)", l) or "Pearson Edexcel Level 3" in l: continue
        m = re.match(r"^(\s*(\d{1,2}))?((?:\s*[A-Za-z][\w’'&\- ]{0,22}?)?\s{2,}|\s+)(\d{1,2})\.(\d{1,2})(\s+)(\S.*)$", l)   # topic words may share the line
        if m and (not cur or m.group(4) == cur["t"] or (m.group(2) and m.group(2) == m.group(4))) and len(m.group(1) or "") + len(m.group(3)) >= 6:
            t = m.group(4); k = f"{pre}-{t}.{m.group(5)}"
            if cur is None or cur["t"] != t:
                ex = next((u for u in units if u["num"] == f"{pre}-{t}"), None)
                if ex: cur = ex
                else: cur = dict(num=f"{pre}-{t}", t=t, n="", part=part, subs=[], left=[]); units.append(cur)
            col = m.start(7); body = re.split(r"\s{3,}", m.group(7))[0]
            if k in text: st = None; continue
            st = k; text[k] = body; cur["subs"].append(dict(num=k))
            left = l[:m.start(4)].strip()
            if left and not left.isdigit(): cur["left"].append(re.sub(r"^\d+\s*", "", left))
            continue
        if cur is None: continue
        if col:
            left = l[:max(col - 10, 0)].strip()
            if left and not re.fullmatch(r"\d{1,2}", left) and len(left) < 30 and not re.search(r"\d\.\d", left): cur["left"].append(left)
        if st and col and len(l) > col - 2:
            mm = re.match(r"^\s*\S", l[max(col - 3, 0):]); start = max(col - 3, 0) + (mm.end() - 1) if mm else None
            if start is not None and abs(start - col) <= 2 and l[max(col - 4, 0):max(col - 3, 0) + 1].strip() == "" and len(text[st]) < 500:
                text[st] += " " + re.split(r"\s{3,}", l[start:])[0]
for u in units:
    u["n"] = " ".join(dict.fromkeys(u.pop("left"))).strip(); del u["t"]
    for s in u["subs"]: s["full"] = re.sub(r"\s+", " ", text[s["num"]]).strip()
json.dump(units, open(f"{outdir}/../../../_tmp/fm-specs/units-raw-further-maths-a-level-edexcel.json", "w"), ensure_ascii=False, indent=1)
for u in units: print(u["num"], "|", u["n"][:50], "|", len(u["subs"]), "|", " / ".join(s["full"][:40] for s in u["subs"][:3]))

# ---- names (Pearson's topic headings, cleaned of text-layer debris) and card titles --------------------------------
UN = {"CP-1": "Proof", "CP-2": "Complex numbers", "CP-3": "Matrices", "CP-4": "Further algebra and functions", "CP-5": "Further calculus",
      "CP-6": "Further vectors", "CP-7": "Polar coordinates", "CP-8": "Hyperbolic functions", "CP-9": "Differential equations",
      "FP1-1": "Further trigonometry", "FP1-2": "Further calculus", "FP1-3": "Further differential equations", "FP1-4": "Coordinate systems",
      "FP1-5": "Further vectors", "FP1-6": "Further numerical methods", "FP1-7": "Inequalities",
      "FP2-1": "Groups", "FP2-2": "Further calculus", "FP2-3": "Further matrix algebra", "FP2-4": "Further complex numbers", "FP2-5": "Number theory",
      "FP2-6": "Further sequences and series",
      "FS1-1": "Discrete probability distributions", "FS1-2": "Poisson and binomial distributions", "FS1-3": "Geometric and negative binomial distributions",
      "FS1-4": "Hypothesis testing", "FS1-5": "Central Limit Theorem", "FS1-6": "Chi squared tests", "FS1-7": "Probability generating functions", "FS1-8": "Quality of tests",
      "FS2-1": "Linear regression", "FS2-2": "Continuous probability distributions", "FS2-3": "Correlation", "FS2-4": "Combinations of random variables",
      "FS2-5": "Estimation, confidence intervals and tests using a normal distribution", "FS2-6": "Other hypothesis tests and confidence intervals",
      "FS2-7": "Confidence intervals and tests using the t-distribution",
      "FM1-1": "Momentum and impulse", "FM1-2": "Work, energy and power", "FM1-3": "Elastic strings and springs and elastic energy",
      "FM1-4": "Elastic collisions in one dimension", "FM1-5": "Elastic collisions in two dimensions",
      "FM2-1": "Motion in a circle", "FM2-2": "Centres of mass of plane figures", "FM2-3": "Further centres of mass", "FM2-4": "Further dynamics", "FM2-5": "Further kinematics",
      "D1-1": "Algorithms and graph theory", "D1-2": "Algorithms on graphs", "D1-3": "Algorithms on graphs II", "D1-4": "Critical path analysis", "D1-5": "Linear programming",
      "D2-1": "Transportation problems", "D2-2": "Allocation (assignment) problems", "D2-3": "Flows in networks", "D2-4": "Dynamic programming", "D2-5": "Game theory",
      "D2-6": "Recurrence relations", "D2-7": "Decision analysis"}
assert set(UN) == {u["num"] for u in units}, set(UN) ^ {u["num"] for u in units}
TITLE = {"CP-2.9": "The definition e^iθ = cos θ + i sin θ and the form z = re^iθ", "CP-2.10": "The n distinct nth roots of re^iθ as the vertices of a regular n-gon",
 "CP-4.6": "Maclaurin series for e^x, ln(1 + x), sin x, cos x and (1 + x)^n", "CP-5.6": "Integrating (a² − x²)^(−1/2) and (a² + x²)^(−1); trigonometric substitutions",
 "CP-8.5": "Integrating (x² + a²)^(−1/2) and (x² − a²)^(−1/2); choosing substitutions", "CP-9.1": "Integrating factors for dy/dx + P(x)y = Q(x)",
 "CP-9.7": "Solving the simple harmonic motion equation ẍ = −ω²x", "FS1-2.1": "The Poisson distribution; the additive property of Poisson distributions",
 "FS1-3.3": "Mean and variance of the negative binomial distribution", "FS1-6.1": "Goodness of fit tests and contingency tables (χ²)",
 "D1-5.4": "The two-stage Simplex and big-M methods"}
def short(t):
    t = re.sub(r"\s+", " ", t).strip()
    t = re.split(r"(?<=[a-z\)])\. ", t)[0].rstrip(".")
    if len(t) > 80: t = t[:80].rsplit(" ", 1)[0] + " …"
    return t
out = []
for u in units:
    out.append(dict(num=u["num"], n=UN[u["num"]], part=u["part"], subs=[dict(num=s["num"], n=TITLE.get(s["num"]) or short(s["full"])) for s in u["subs"]]))
json.dump(out, open(f"{outdir}/units-further-maths-a-level-edexcel.json", "w"), ensure_ascii=False, indent=1)
S = ["Pearson Edexcel A level Further Mathematics (9FM0) specification content, Issue 4 (June 2023). ALLOWED TAGS are the codes marked TAG. Pearson numbers content 1.1, 1.2 … within each paper; the letters in front say which paper: CP = Core Pure (Papers 1 and 2), FP1 = Further Pure 1 (3A), FS1 = Further Statistics 1 (3B), FM1 = Further Mechanics 1 (3C), D1 = Decision 1 (3D), FP2 / FS2 / FM2 / D2 = Papers 4A-4D. A question on an option paper should normally be tagged with that option's codes; use Core Pure codes only where the part's main mathematics is Core Pure content. The text after each TAG is Pearson's content statement (symbols may be garbled); headings are not tags."]
for u, o in zip(units, out):
    S.append(f"## {o['num']} {o['n']} ({o['part']}; heading - not a tag)")
    for s in u["subs"]: S.append(f"TAG {s['num']}  " + (f"[{TITLE[s['num']]}] " if s["num"] in TITLE else "") + s["full"])
open(f"{outdir}/speclist-further-maths-a-level-edexcel.txt", "w").write("\n".join(S) + "\n")
print(len(out), sum(len(u["subs"]) for u in out))
