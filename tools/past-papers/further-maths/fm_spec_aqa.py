"""AQA A-level Further Mathematics (7367) specification v1.1: statements A1 … DG12 with AQA's wording, grouped by AQA's
sections (3.2.1 A: Proof … 3.5.7 DG: Binary operations). Writes units-further-maths-a-level-aqa.json and
speclist-further-maths-a-level-aqa.txt. Input: pdftotext -layout of the spec PDF."""
import re, json, sys
src, outdir = sys.argv[1], sys.argv[2]
L = open(src).read().replace("\f", "\n").split("\n")
a = next(i for i, l in enumerate(L) if re.match(r"^3\.2\.1 A: Proof", l)); b = next(i for i, l in enumerate(L) if re.match(r"^4\.1 Aims", l) and i > a)
PART = {"3.2": "Compulsory (Papers 1 and 2)", "3.3": "Mechanics (Paper 3)", "3.4": "Statistics (Paper 3)", "3.5": "Discrete (Paper 3)"}
units, cur, st, col = [], None, None, None
CODE = re.compile(r"^(\s{0,2})([A-J]\d{1,2}|[MSD][A-H]\d{1,2})(\s+)(\S.*)$")
for l in L[a:b]:
    h = re.match(r"^(3\.[2-5])\.\d+ ([A-Z]{1,2}): (.+?)\s*$", l)
    if h:
        cur = dict(num=h.group(2), n=h.group(3).replace(" - ", "-").replace("t - distribution", "t-distribution"), part=PART[h.group(1)], subs=[]); units.append(cur); st = None; continue
    if cur is None: continue
    if re.search(r"Visit aqa\.org\.uk|AQA A-level Further Mathematics 7367|A-level exams June 2019 onwards|^\s*\d{1,2}\s*$|Content\s+Additional information|^\s*Students should|^\s*Content\s*$", l): continue
    m = CODE.match(l)
    if m and m.group(2)[:len(cur["num"])] == cur["num"] and re.fullmatch(cur["num"] + r"\d{1,2}", m.group(2)):
        col = len(m.group(1)) + len(m.group(2)) + len(m.group(3))
        txt = re.split(r"\s{3,}", m.group(4))[0]
        if len(re.findall(r"[A-Za-z]", txt)) < 8: txt = ""; col = None   # a formula line printed above the statement's words
        st = dict(num=m.group(2), full=txt); cur["subs"].append(st); continue
    if st and col is None and l.strip() and not re.match(r"^\s*(Content|Knowledge/skill)\b", l) and re.search(r"[A-Za-z]{3}", l):
        col = len(l) - len(l.lstrip()); st["full"] += " " + re.split(r"\s{3,}", l.strip())[0]; continue
    if st and col and len(l) > col - 2 and l[:col - 2].strip() == "" and l.strip() and not re.match(r"^\s*(Content|Knowledge/skill)\b", l):
        st["full"] += " " + re.split(r"\s{3,}", l[col - 2:].strip())[0].strip()
def short(t):
    t = re.sub(r"\s+", " ", t).strip()
    t = re.split(r"(?<=[a-z\)])\. |; ", t)[0].rstrip(".")
    if len(t) > 80: t = t[:80].rsplit(" ", 1)[0] + " …"
    return t

# Titles written by Velvet Study where the text layer loses AQA's formulae (checked against the rendered spec pages 14-25)
TITLE = {"B9": "The definition e^iθ = cos θ + i sin θ and the form z = re^iθ", "B10": "The n distinct nth roots of re^iθ as the vertices of a regular n-gon",
 "D6": "Maclaurin series for e^x, ln(1 + x), sin x, cos x and (1 + x)^n", "D9": "Solving inequalities such as (ax + b)/(cx + d) < ex + f algebraically",
 "D11": "Graphs of y = |f(x)| and y = 1/f(x) for given y = f(x)", "D12": "Graphs of rational functions of the form (ax + b)/(cx + d)",
 "D13": "Graphs of rational functions of the form (ax² + bx + c)/(dx² + ex + f)", "D15": "Sketching y² = 4ax, x²/a² ± y²/b² = 1 and xy = c²",
 "E6": "Integrating (a² − x²)^(−1/2) and (a² + x²)^(−1); trigonometric substitutions", "E9": "The limits of x^k e^(−x) as x → ∞ and x^k ln x as x → 0",
 "G2": "Sketch curves with r given as a function of θ", "H5": "Integrating (x² + a²)^(−1/2) and (x² − a²)^(−1/2); choosing substitutions",
 "H6": "Hyperbolic identities (tanh x ≡ sinh x/cosh x, cosh² x − sinh² x ≡ 1, …)", "I7": "Solving the simple harmonic motion equation ẍ = −ω²x",
 "SA4": "Expectation: E(X) = Σxp, E(X²) = Σx²p, Var(X) = E(X²) − (E(X))²", "SA5": "Expectation and variance of linear functions of DRVs",
 "SA6": "The discrete uniform distribution on the set 1, 2, …, n", "SD1": "Probability density functions for continuous random variables",
 "SD3": "Median and quartiles for a given probability density function", "SD4": "Mean, variance and standard deviation for a given pdf",
 "SD5": "Expectation and variance of linear functions of CRVs", "SD6": "Cumulative distribution functions F(x) and their link to f(x)",
 "SD7": "The rectangular (continuous uniform) distribution", "SE2": "Σ(O − E)²/E as an approximate χ² statistic", "SF2": "Probabilities for an exponential distribution",
 "SH1": "Confidence intervals for the mean of a normal distribution with known variance"}
for u in units:
    for s in u["subs"]: s["full"] = re.sub(r"\s+", " ", re.sub(r"\bKnowledge/skill\b", "", s["full"])).strip(); s["n"] = TITLE.get(s["num"]) or short(s["full"])
json.dump([dict(num=u["num"], n=u["n"], part=u["part"], subs=[dict(num=s["num"], n=s["n"]) for s in u["subs"]]) for u in units],
          open(f"{outdir}/units-further-maths-a-level-aqa.json", "w"), ensure_ascii=False, indent=1)
S = ["AQA A-level Further Mathematics (7367) specification content, version 1.1. ALLOWED TAGS are the statement codes marked TAG (A1 … J3 compulsory content, Papers 1 and 2; MA1 … ME6 mechanics, SA1 … SH4 statistics, DA1 … DG12 discrete: the Paper 3 options). The text after each TAG is AQA's content statement (symbols may be garbled by text extraction); section headings are not tags."]
for u in units:
    S.append(f"## {u['num']}: {u['n']} ({u['part']}; heading - not a tag)")
    for s in u["subs"]: S.append(f"TAG {s['num']}  " + (f"[{TITLE[s['num']]}] " if s["num"] in TITLE else "") + s["full"])
open(f"{outdir}/speclist-further-maths-a-level-aqa.txt", "w").write("\n".join(S) + "\n")
print(len(units), sum(len(u["subs"]) for u in units))
for u in units: print(u["num"], u["n"], len(u["subs"]), [s["num"] for s in u["subs"]][-1:])
