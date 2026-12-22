#!/usr/bin/env python3
"""Match mini-lessons to Revision Arcade topics and write the result into
classcraft/quizzes/lesson-next/<course>.json as

  g : {lesson slug: [label, wide, topic slug, topic slug, ...]}

    label  the arcade topic's own name (one topic), or "" when several are listed
    wide   1 when the arcade topic covers more than the lesson. The Assign panel then
           names the topic and leaves the games step unticked.

A lesson whose slug IS an arcade topic already works through the 3rd field of its row
(tools/build-lesson-next.py) and is not listed here, except where the arcade topic of
that name is only one sub-section of the lesson (AQA GCSE Physics Electricity).

Only four kinds of match are made, and a lesson that fits none of them stays unmatched:
  UNITS    AQA GCSE sciences: a whole-unit lesson -> the unit's arcade topics, by spec section
  MODULES  A-Level sciences: a numbered lesson -> the arcade topic for the module it sits in
  THEMES   Edexcel A-Level Business and Economics: "1.3 ..." -> "Theme 1: ..."
  NAMES    the same topic under a slightly different name
Arcade topics that bundle alternatives a class does not all take ("Gender / Relationships /
Cognition") are never matched, and neither are English Literature papers (set texts differ).

Run from anywhere:  python3 tools/build-lesson-games.py [--check]
Run it again after tools/build-lesson-next.py, which rebuilds the files without "g".
Added 22 Dec 2026.
"""
import glob, json, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
CHECK = "--check" in sys.argv

ARC = {}
for f in glob.glob("classcraft/arcade/subjects/*.json"):
    j = json.load(open(f, encoding="utf-8"))
    for l in j["levels"]:
        for b in l["boards"]:
            ARC["%s-%s-%s" % (j["id"], l["id"], b["id"])] = b["topics"]

UNITS = {
 "biology-gcse-aqa": {
  "cell-biology": "cell-structure cell-division transport-cells",
  "organisation": "org-principles animal-tissues plant-tissues",
  "infection--response": "communicable-disease monoclonal-antibodies plant-disease",
  "bioenergetics": "photosynthesis respiration",
  "homeostasis--response": "homeostasis-principles nervous-system hormonal-coordination plant-hormones",
  "inheritance-variation-evolution": "reproduction variation-evolution genetics-understanding classification",
  "ecology": "adaptations-competition ecosystem-organisation biodiversity-impact trophic-levels food-production"},
 "chemistry-gcse-aqa": {
  "atomic-structure-the-periodic-table": "a-simple-model-of-the-atom-symbols-relative-atomic-mass-elec the-periodic-table properties-of-transition-metals",
  "bonding-structure-properties": "chemical-bonds-ionic-covalent-and-metallic how-bonding-and-structure-are-related-to-the-properties-of-s structure-and-bonding-of-carbon bulk-and-surface-properties-of-matter-including-nanoparticle",
  "quantitative-chemistry": "chemical-measurements-conservation-of-mass-and-the-quantitat use-of-amount-of-substance-in-relation-to-masses-of-pure-sub yield-and-atom-economy-of-chemical-reactions using-concentrations-of-solutions-in-mol-dm3 use-of-amount-of-substance-in-relation-to-volumes-of-gases",
  "chemical-changes": "reactivity-of-metals reactions-of-acids electrolysis",
  "energy-changes": "exothermic-and-endothermic-reactions chemical-cells-and-fuel-cells",
  "rate-extent-of-change": "rate-of-reaction reversible-reactions-and-dynamic-equilibrium",
  "organic-chemistry": "carbon-compounds-as-fuels-and-feedstock reactions-of-alkenes-and-alcohols synthetic-and-naturally-occurring-polymers",
  "chemical-analysis": "purity-formulations-and-chromatography identification-of-common-gases identification-of-ions-by-chemical-and-spectroscopic-means",
  "chemistry-of-the-atmosphere": "the-composition-and-evolution-of-the-earth-s-atmosphere carbon-dioxide-and-methane-as-greenhouse-gases common-atmospheric-pollutants-and-their-sources",
  "using-resources": "using-the-earths-resources-and-obtaining-potable-water life-cycle-assessment-and-recycling using-materials the-haber-process-and-the-use-of-npk-fertilisers"},
 "physics-gcse-aqa": {
  "energy": "energy-stores-and-systems changes-in-energy energy-changes-in-systems power conservation-and-dissipation-of-energy national-and-global-energy-resources",
  "electricity": "current-potential-difference-and-resistance series-and-parallel-circuits electricity energy-transfers static-electricity-physics-only",
  "particle-model-of-matter": "changes-of-state-and-the-particle-model internal-energy-and-energy-transfers particle-model-and-pressure",
  "atomic-structure": "atomic-structure atoms-and-nuclear-radiation hazards-and-uses-of-radioactive-emissions-and-of-background nuclear-fission-and-fusion",
  "forces": "forces-and-their-interactions work-done-and-energy-transfer forces-and-elasticity moments-levers-and-gears pressure-and-pressure-differences-in-fluids describing-motion-along-a-line forces-accelerations-and-newton-s-laws-of-motion forces-and-braking momentum",
  "waves": "transverse-and-longitudinal-waves properties-of-waves reflection-of-waves-physics-only sound-waves-physics-only-ht-only waves-for-detection-and-exploration-physics-only-ht-only types-of-electromagnetic-waves properties-of-electromagnetic-waves-1 properties-of-electromagnetic-waves-2 uses-and-applications-of-electromagnetic-waves lenses-physics-only visible-light-physics-only black-body-radiation",
  "magnetism-electromagnetism": "permanent-and-induced-magnetism-magnetic-forces-and-fields the-motor-effect induced-potential-transformers-and-the-national-grid",
  "space-physics": "solar-system-stability-of-orbital-motions-satellites red-shift"},
}

# (course, pattern on the lesson title, arcade topic name, wide)
MODULES = [
 ("biology-a-level-aqa", r"genetic information and variation", "Genetic Information & Variation", 0),
 ("biology-a-level-aqa", r"responding to change", "Organisms Respond to Changes", 0),
 ("biology-a-level-aqa", r"\b3\.2 cells", "Cells", 0),
 ("biology-a-level-aqa", r"\b3\.5 energy transfers", "Energy Transfers", 0),
 ("biology-a-level-aqa", r"\b3\.3 exchange of substances", "Organisms Exchange Substances", 0),
 ("biology-a-level-aqa", r"genetics, populations and ecosystems", "Genetics, Populations & Ecosystems", 0),
 ("biology-a-level-aqa", r"control of gene expression", "Control of Gene Expression", 0),
 ("biology-a-level-ocr", r"\b2\.\d\.\d|cell division and organisation|nucleotides and nucleic", "Foundations in Biology", 1),
 ("biology-a-level-ocr", r"\b3\.\d\.\d", "Exchange & Transport", 1),
 ("biology-a-level-ocr", r"\b4\.\d\.\d|classification and evolution|disease and the immune", "Biodiversity, Evolution & Disease", 1),
 ("biology-a-level-ocr", r"\b5\.\d\.\d", "Communication, Homeostasis & Energy", 1),
 ("biology-a-level-ocr", r"\b6\.\d\.\d", "Genetics, Evolution & Ecosystems", 1),
 ("biology-a-level-ocr", r"development of practical skills", "Development of Practical Skills", 0),
 ("biology-a-level-ccea", r"\b1\.\d", "Molecules & Cells", 1),
 ("biology-a-level-ccea", r"\b2\.\d", "Organisms & Biodiversity", 1),
 ("biology-a-level-ccea", r"\b4\.\d|^physiology, co-ordination", "Physiology, Coordination & Control", 1),
 ("biology-a-level-ccea", r"\b5\.\d|^biochemistry, genetics", "Biochemistry, Genetics & Evolution", 1),
 ("biology-a-level-ccea", r"^practical skills in as biology", "Practical Skills in Biology", 0),
 ("chemistry-a-level-aqa", r"^3\.1\.[34]\b", "Bonding & Energetics", 1),
 ("chemistry-a-level-aqa", r"^3\.1\.(5|6|10)\b", "Kinetics & Equilibria", 1),
 ("chemistry-a-level-aqa", r"^3\.1\.9\b", "Rate Equations", 0),
 ("chemistry-a-level-aqa", r"^3\.2\.\d", "Inorganic Chemistry", 1),
 ("chemistry-a-level-aqa", r"^3\.3\.(12|14)\b", "Polymers & Synthesis", 1),
 ("chemistry-a-level-edexcel", r"^topic (3|14):", "Redox", 0),
 ("chemistry-a-level-edexcel", r"^topic (8|13):", "Energetics", 0),
 ("chemistry-a-level-edexcel", r"^topic 4:", "Inorganic Chemistry", 1),
 ("chemistry-a-level-ocr", r"^module 2\b", "Foundations in Chemistry", 1),
 ("chemistry-a-level-ocr", r"^module 3\b", "Periodic Table & Energy", 1),
 ("chemistry-a-level-ocr", r"^module 4\b", "Core Organic Chemistry", 1),
 ("chemistry-a-level-ocr", r"^module 5\b", "Physical Chemistry & Transition Elements", 1),
 ("chemistry-a-level-ocr", r"^module 6\b", "Organic Chemistry & Analysis", 1),
 ("physics-a-level-ocr", r"^module 3\b", "Forces & Motion", 1),
 ("physics-a-level-ocr", r"^module 4\b", "Electrons, Waves & Photons", 1),
 ("physics-a-level-ocr", r"^module 5\b", "Newtonian World & Astrophysics", 1),
 ("physics-a-level-ocr", r"^module 6\b", "Particles & Medical Physics", 1),
 ("physics-a-level-aqa", r"^3\.6\b", "Further Mechanics & Thermal Physics", 1),
 ("physics-a-level-aqa", r"^3\.7\b", "Fields & Their Consequences", 1),
 ("geography-gcse-aqa", r"physical landscapes in the uk", "Physical Landscapes in the UK", 1),
 ("geography-gcse-aqa", r"challenge of natural hazards", "The Challenge of Natural Hazards", 1),
 ("geography-gcse-aqa", r"challenge of resource management", "The Challenge of Resource Management", 1),
 ("geography-gcse-aqa", r"changing economic world", "The Changing Economic World", 1),
 ("geography-gcse-edexcel", r"changing landscapes of the uk", "The Changing Landscapes of the UK", 1),
 ("geography-a-level-aqa", r"ecosystems under stress", "Ecosystems Under Stress", 0),
 ("geography-a-level-aqa", r"population and the environment", "Population & the Environment", 0),
 ("geography-a-level-aqa", r"resource security", "Resource Security", 0),
 ("geography-a-level-edexcel", r"globalisation", "Globalisation", 0),
]
THEMES = {"economics-a-level-edexcel", "business-studies-a-level-edexcel"}

STOP = set("a an the of and in to for on with from by or as its their at".split())
def toks(s):
    s = s.lower().replace("&", " and ").replace("’", "'").replace("'s", "").replace("'", "")
    s = re.sub(r"\(part \d+\)|\(as\)|\(a2\)|\(option[^)]*\)", " ", s)
    s = re.sub(r"^(aqa|ocr|ccea|edexcel)\b[^:]*?\b(biology|chemistry|physics|geography)\b( topic \d+)?:?", " ", s)
    s = re.sub(r"^(topic|as|a2|unit|theme|paper) ?\d*( \d)?( option [a-g])?:", " ", s)
    s = re.sub(r"\b\d+\.\d+(\.\d+)?\b", " ", s)
    s = re.sub(r"^(philosophy of religion|philosophy|religion and ethics|ethics|human geography|physical geography|contemporary issues|religion and ethics|religion philosophy and ethics):", " ", s.strip())
    w = re.findall(r"[a-z0-9]+", s)
    return frozenset(re.sub(r"(?<=[a-z]{3})s$", "", re.sub(r"ies$", "y", x)) for x in w if x not in STOP)

def named(course, title):
    """The arcade topic with the same words in its name, and only that one."""
    L = toks(title)
    if len(L) < 1 or course.startswith("english-literature"): return None
    hits = [t for t in ARC[course] if toks(t["d"]) == L]
    return hits[0] if len(hits) == 1 else None

def topic(course, name):
    hits = [t for t in ARC[course] if t["d"] == name]
    if len(hits) != 1: sys.exit("arcade topic not found: %s / %s" % (course, name))
    return hits[0]

n = {"units": 0, "modules": 0, "themes": 0, "names": 0}; exact = total = 0
for f in sorted(glob.glob("classcraft/quizzes/lesson-next/*.json")):
    raw = open(f, encoding="utf-8").read(); j = json.loads(raw)
    if not isinstance(j, dict) or "t" not in j: continue
    total += len(j["t"])
    course = "%s-%s-%s" % (j["s"], j["l"], j["b"])
    g = {}
    for r in j["t"]:
        slug, title = r[0], r[1]
        u = UNITS.get(course, {}).get(slug)
        if u:
            ids = u.split(); known = {t["slug"] for t in ARC[course]}
            miss = [x for x in ids if x not in known]
            if miss: sys.exit("not in the arcade: %s %s" % (course, miss))
            g[slug] = ["", 0] + ids; n["units"] += 1; continue
        if r[2]: exact += 1; continue
        if course not in ARC: continue
        hit = None
        for c, pat, nm, wide in MODULES:
            if c == course and re.search(pat, title, re.I): hit = (topic(course, nm), wide, "modules"); break
        if not hit and course in THEMES:
            m = re.match(r"(\d)\.\d+", title)
            t = [x for x in ARC[course] if m and x["d"].startswith("Theme %s:" % m.group(1))]
            if len(t) == 1: hit = (t[0], 1, "themes")
        if not hit:
            t = named(course, title)
            if t: hit = (t, 0, "names"); print("  name   %-34s %s => %s" % (course, title, t["d"]))
        if hit and re.search(r"\bpart \d|\d[–-]\d", title, re.I): hit = (hit[0], 1, hit[2])   # one part of a longer topic
        if hit:
            g[slug] = [hit[0]["d"], hit[1], hit[0]["slug"]]; n[hit[2]] += 1
    out = {k: v for k, v in j.items() if k != "g"}
    if g: out["g"] = g
    new = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    if new != raw and not CHECK: open(f, "w", encoding="utf-8").write(new)
print("lessons %d · already an arcade topic %d · matched here %d %s" % (total, exact, sum(n.values()), n))
