#!/usr/bin/env python3
"""Build the options a student sees on V · Verify: the topic's Revision Arcade link and a short, hand-picked
set of past exam questions. (The Verify quiz is found by the page itself from classcraft/verify/quizzes/.)

  python3 tools/past-papers/build-verify-options.py        (from the site root; builds every picks file)

In:   tools/past-papers/verify-picks/<course>.json   the chosen questions: paper id, question number, our own words
      classcraft/_data/past-papers/<course>.json     marks, pages and the exam board's PDF addresses
      past-papers/lesson-links.json                  the topic's place on its past papers page
      tools/past-papers/verify-arcade-map.json       topics the arcade splits into smaller ones
      classcraft/arcade/subjects/<subject>.json      whether the arcade has the topic
      classcraft/verify-manifest.json                which topics have a Verify quiz
A GCSE or A-level topic with a quiz and an arcade section gets both, with or without a picks file.
Out:  classcraft/verify/options/<course>.json
      classcraft/verify-options-manifest.json        {course: {topic: "ae"}}   a = arcade, e = exam questions

Before a question goes in a picks file, open its page: boards take some figures out of the published PDF for
copyright, a figure can sit on the page before, and a question can lean on an earlier answer or a booklet.
"""
import json, os, re, glob, sys
LEVELS = ("a-level", "gcse", "ks3", "ibdp", "ap")
load = lambda p: json.load(open(p, encoding="utf-8"))

def split(course):
    for l in LEVELS:
        m = re.match(rf"(.+?)-{l}-(.+)$", course)
        if m: return m.group(1), l, m.group(2)
    raise SystemExit("cannot read the course name " + course)

def arcade_topics(subject, level, board):
    p = f"classcraft/arcade/subjects/{subject}.json"
    if not os.path.exists(p): return {}
    lv = next((x for x in load(p)["levels"] if x["id"] == level), None)
    bd = next((x for x in lv["boards"] if x["id"] == board), None) if lv else None
    return {t["slug"]: t["d"] for t in bd["topics"]} if bd else {}

def arcade_link(course, slug, arc):
    """(link, words on the button): the topic itself, the parts the arcade splits it into, or, for a "part 2"
    topic, the whole topic it belongs to."""
    subject, level, board = split(course); base = f"../arcade.html?subject={subject}&level={level}&board={board}"
    if slug in arc: return f"{base}&topic={slug}&at=games", "Games already set to this topic"
    parts = ARCMAP.get(course, {}).get(slug)
    if parts:
        gone = [x for x in parts if x not in arc]
        if gone: sys.exit(f"{course}/{slug}: the arcade no longer has {gone}")
        return f"{base}&topics={','.join(parts)}&at=games", f"Games on the {len(parts)} parts of this topic"
    whole = re.sub(r"-part-\d+$", "", slug)
    if whole != slug and whole in arc: return f"{base}&topic={whole}&at=games", "Games on the whole of " + arc[whole]
    return None, None

links, manifest = load("past-papers/lesson-links.json"), {}
slugs = open("classcraft/topic-slugs.js", encoding="utf-8").read()
TOPICS, _ = json.JSONDecoder().raw_decode(slugs[slugs.index("{", slugs.index("BOARD_TOPICS")):])
QUIZ = set(load("classcraft/verify-manifest.json"))
SPECS = {e["key"]: e for e in load("classcraft/specs-manifest.json")}
PICKS = {load(f)["course"]: load(f) for f in sorted(glob.glob("tools/past-papers/verify-picks/*.json"))}
ARCMAP = load("tools/past-papers/verify-arcade-map.json")
TIER = {"Foundation": "F", "Higher": "H"}

def course_title(k):
    e = SPECS[k]; b, l = e["boardDisplay"], e["levelDisplay"]
    return f'{b} {e["subjectDisplay"]}' if "GCSE" in b else f'{b} {l} {e["subjectDisplay"]}'

def exam_row(d, papers, parts, names, pick):
    paper, q, focus, *x = pick; x = x[0] if x else {}
    p, pp = parts[(paper, q)], papers[paper]
    label = pp.get("label") or pp["paper"]
    if pp.get("tier"): label = re.sub(r"(?<=\d)[FH]$", "", label)      # "1H" with "Higher" beside it
    r = {"g": x.get("g") or " / ".join(dict.fromkeys(names.get(s, "") for s in p["spec"])), "f": focus, "m": x.get("m") or p["marks"],
         "s": pp["series"], "p": ("" if re.search("[A-Za-z]{3}", label) and not re.match(r"\d", label) else "Paper ") + label + (" " + pp["tier"] if pp.get("tier") and pp["tier"] not in label else ""),
         "n": x.get("n") or q, "q": f'{pp["QP"]}#page={p["page"]}', "a": f'{pp["MS"]}#page={p["ms_page"]}'}
    if pp.get("tier") in TIER: r["t"] = TIER[pp["tier"]]
    for k in ("spag", "fig"):
        if x.get(k): r[k] = x[k]
    return r

os.makedirs("classcraft/verify/options", exist_ok=True)
for course in sorted(SPECS):
    picks = PICKS.pop(course, None); subject, level, board = split(course)
    if level not in ("gcse", "a-level") and not picks: continue      # the IB and KS3 quizzes carry their own arcade links
    title, arc, out = dict((t[1], t[0]) for t in TOPICS.get(course, [])), arcade_topics(subject, level, board), {}
    if picks:
        unknown = set(picks["topics"]) - set(title)
        if unknown: sys.exit(f"{course}: not on the topic list: {sorted(unknown)}")
        d = load(f"classcraft/_data/past-papers/{course}.json")
        papers = {p["id"]: p for p in d["papers"]}; parts = {(p["paper"], p["id"]): p for p in d["parts"]}
        names = {}
        for ui, u in enumerate(d["units"], 1):
            unum = u.get("num", f'{d.get("unit_prefix", "4")}.{ui}'); names[unum] = u["n"]
            for si, sb in enumerate(u["subs"], 1):
                names.update({sb["num"]: sb["n"]} if isinstance(sb, dict) else {f"{unum}.{si}": sb})
    for slug in title:
        t, o = (picks["topics"].get(slug, {}) if picks else {}), {"name": title[slug]}
        rows = [exam_row(d, papers, parts, names, x) for x in t.get("picks", [])]
        href, words = arcade_link(course, slug, arc)
        if href: o["arcade"], o["arcadeText"] = href, words
        if rows:
            o["exam"] = rows
            if t.get("note"): o["note"] = t["note"]
            if links.get(course, {}).get(slug): o["all"] = links[course][slug]
        quiz = f"{course}-{slug}.json" in QUIZ
        if quiz + ("arcade" in o) + bool(rows) < 2 and not rows: continue   # one thing only: V goes straight to it
        out[slug] = o; manifest.setdefault(course, {})[slug] = ("a" if "arcade" in o else "") + ("e" if rows else "")
    if not out: continue
    json.dump({"course": course, "board": d["board"] if picks else SPECS[course]["boardDisplay"], "title": course_title(course), "topics": out},
              open(f"classcraft/verify/options/{course}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if PICKS: sys.exit(f"picks for courses that are not on the map: {sorted(PICKS)}")
json.dump(manifest, open("classcraft/verify-options-manifest.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
v = [x for c in manifest.values() for x in c.values()]
print(len(manifest), "courses,", len(v), "topics with a choice;", sum("a" in x for x in v), "with the arcade,", sum("e" in x for x in v), "with exam questions")
