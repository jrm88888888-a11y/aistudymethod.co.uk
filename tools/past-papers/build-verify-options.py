#!/usr/bin/env python3
"""Build the options a student sees on V · Verify: the topic's Revision Arcade link and a short, hand-picked
set of past exam questions. (The Verify quiz is found by the page itself from classcraft/verify/quizzes/.)

  python3 tools/past-papers/build-verify-options.py        (from the site root; builds every picks file)

In:   tools/past-papers/verify-picks/<course>.json   the chosen questions: paper id, question number, our own words
      classcraft/_data/past-papers/<course>.json     marks, pages and the exam board's PDF addresses
      past-papers/lesson-links.json                  the topic's place on its past papers page
      classcraft/arcade/subjects/<subject>.json      whether the arcade has the topic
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
    if not os.path.exists(p): return set()
    lv = next((x for x in load(p)["levels"] if x["id"] == level), None)
    bd = next((x for x in lv["boards"] if x["id"] == board), None) if lv else None
    return {t["slug"] for t in bd["topics"]} if bd else set()

links, manifest = load("past-papers/lesson-links.json"), {}
slugs = open("classcraft/topic-slugs.js", encoding="utf-8").read()
TOPICS, _ = json.JSONDecoder().raw_decode(slugs[slugs.index("{", slugs.index("BOARD_TOPICS")):])
for f in sorted(glob.glob("tools/past-papers/verify-picks/*.json")):
    picks = load(f); course = picks["course"]; subject, level, board = split(course)
    d = load(f"classcraft/_data/past-papers/{course}.json")
    papers = {p["id"]: p for p in d["papers"]}; parts = {(p["paper"], p["id"]): p for p in d["parts"]}
    names = {s["num"]: s["n"] for u in d["units"] for s in u["subs"] if isinstance(s, dict)}
    names.update({u["num"]: u["n"] for u in d["units"] if u.get("num")})
    arc, title, out = arcade_topics(subject, level, board), dict((t[1], t[0]) for t in TOPICS[course]), {}
    unknown = set(picks["topics"]) - set(title)
    if unknown: sys.exit(f"{course}: not on the topic list: {sorted(unknown)}")
    for slug in title:
        t, o, rows = picks["topics"].get(slug, {}), {"name": title[slug]}, []
        for paper, q, focus, *x in t.get("picks", []):
            x = x[0] if x else {}; p, pp = parts[(paper, q)], papers[paper]
            r = {"g": x.get("g") or " / ".join(names[s] for s in p["spec"]), "f": focus, "m": p["marks"],
                 "s": pp["series"], "p": "Paper " + pp["paper"] + (" " + pp["tier"] if pp.get("tier") else ""), "n": q,
                 "q": f'{pp["QP"]}#page={p["page"]}', "a": f'{pp["MS"]}#page={p["ms_page"]}'}
            for k in ("spag", "fig"):
                if x.get(k): r[k] = x[k]
            rows.append(r)
        if slug in arc: o["arcade"] = f"../arcade.html?subject={subject}&level={level}&board={board}&topic={slug}&at=games"
        if rows:
            o["exam"] = rows
            if t.get("note"): o["note"] = t["note"]
            if links.get(course, {}).get(slug): o["all"] = links[course][slug]
        if len(o) > 1:
            out[slug] = o; manifest.setdefault(course, {})[slug] = ("a" if "arcade" in o else "") + ("e" if rows else "")
    os.makedirs("classcraft/verify/options", exist_ok=True)
    json.dump({"course": course, "board": d["board"], "title": f'{d["board"]} {d["level"]} {d["subject"]}', "topics": out},
              open(f"classcraft/verify/options/{course}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(course, {k: (v, len(out[k].get("exam", []))) for k, v in manifest[course].items()})
json.dump(manifest, open("classcraft/verify-options-manifest.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
