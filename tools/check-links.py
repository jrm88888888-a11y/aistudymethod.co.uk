#!/usr/bin/env python3
"""Static internal-link check for the published pages.

Usage (from anywhere):  python3 tools/check-links.py [--all]

Default scope: every URL in sitemaps/*.xml plus every root-level and
classcraft/*.html page. --all scans every tracked .html file instead.
Checks each relative href/src (and the href of any <link rel=canonical>)
resolves to a file that exists in the repo. Exits 1 if anything is broken,
so it can gate CI.

Also checks back links on mini-lessons and grammar spines: the first link in
the top "backstrip" must lead to where the lesson is opened from: the course's
page of mini-lessons (lessons/<course>.html, the default since Oct 2026), Velvet
Revision with the course selected (subjects.html?subject=...), or the lesson's
grammar spine, never a bare page the student has not seen.
"""
import os, re, sys, glob, subprocess
from urllib.parse import unquote
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SITE = "https://aistudymethod.com/"

def pages():
    if "--all" in sys.argv:
        out = subprocess.run(["git", "ls-files", "*.html"], capture_output=True, text=True).stdout.split()
        return [p for p in out if p.endswith(".html")]
    urls = []
    for f in glob.glob("sitemaps/*.xml"):
        urls += re.findall(r"<loc>([^<]+)</loc>", open(f, encoding="utf-8").read())
    ps = set()
    for u in urls:
        p = u.replace(SITE, "") or "index.html"
        if p.endswith("/"): p += "index.html"
        ps.add(p)
    ps.update(glob.glob("*.html")); ps.update(glob.glob("classcraft/*.html"))
    return sorted(ps)

RX = re.compile(r'(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"')
broken = {}
scanned = 0
for p in pages():
    if not os.path.exists(p): continue
    s = open(p, encoding="utf-8", errors="ignore").read()
    scanned += 1
    for h in set(RX.findall(s)):
        if h.startswith(("http", "mailto:", "tel:", "//", "data:", "javascript:", "hosted:", "youtube:", "render:")) or "'" in h or "$" in h or "{" in h:
            continue
        if h.startswith(SITE): h = "/" + h[len(SITE):]
        h = unquote(h)
        t = h.lstrip("/") if h.startswith("/") else os.path.normpath(os.path.join(os.path.dirname(p), h))
        if t in ("", ".") or os.path.isdir(t) or os.path.exists(t): continue
        broken.setdefault(t, []).append(p)

BACK = re.compile(r'<div class="backstrip"><a href="([^"]*)"')
# Standalone lessons that belong to no course (e.g. seasonal one-offs opened from the
# homepage "Featured lesson" card): their back link goes to the homepage.
STANDALONE = {"classcraft/adventures/halloween-science-glow-sticks-mini-lesson.html"}
# AP lessons are named <file prefix>-<slug> while the course page is lessons/<subject>-ap-<board>.html
# (AP_COURSES in tools/build-lesson-next.py).
AP_PREFIX = {"physics-ap-physics-1": "physics-ap-1", "physics-ap-physics-2": "physics-ap-2",
             "physics-ap-physics-c-mechanics": "physics-ap-c-mechanics", "physics-ap-physics-c-em": "physics-ap-c-em",
             "chemistry-ap-collegeboard": "chemistry-ap",
             "biology-ap-collegeboard": "biology-ap",
             "psychology-ap-collegeboard": "psychology-ap",
             "world-religions-ap-world-history": "religion-ap-world-history",
             "music-ks3-general": "music-ks3"}
def course_prefix(k):
    return AP_PREFIX.get(k, k.replace("-ibdp-sl", "-ibdp"))
bad_back = []
for p in pages():
    if not (p.startswith("classcraft/adventures/") and p.endswith(("-mini-lesson.html", "-grammar-spine.html"))) or not os.path.exists(p):
        continue
    m = BACK.search(open(p, encoding="utf-8", errors="ignore").read())
    if m and p in STANDALONE and m.group(1) == "../../index.html":
        continue
    # Seasonal lessons are opened from a hub page in the same folder (e.g. winter-lessons.html,
    # linked from the homepage card): the back link may lead to that hub if the hub lists the lesson.
    if m and "/" not in m.group(1) and m.group(1).endswith(".html"):
        hub = os.path.join(os.path.dirname(p), m.group(1))
        if os.path.exists(hub) and os.path.basename(p) in open(hub, encoding="utf-8", errors="ignore").read():
            continue
    # Lessons opened from a unit hub in revise/ (e.g. AP US History Period 8 → revise/ap-us-history-unit-8-…html):
    # the back link may lead to that hub if the hub lists the lesson.
    if m and re.fullmatch(r"\.\./\.\./revise/[^/\"]+\.html", m.group(1)):
        hub = os.path.normpath(os.path.join(os.path.dirname(p), m.group(1)))
        if os.path.exists(hub) and os.path.basename(p) in open(hub, encoding="utf-8", errors="ignore").read():
            continue
    if m and not (re.search(r"subjects\.html\?(?:[^\"]*&(?:amp;)?)?subject=", m.group(1)) or m.group(1).endswith("-grammar-spine.html")
                  or (m.group(1).startswith("../../lessons/") and m.group(1).endswith(".html")
                      and os.path.basename(p).startswith(course_prefix(m.group(1)[len("../../lessons/"):-len(".html")]) + "-"))):
        bad_back.append((p, m.group(1)))

print(f"scanned {scanned} pages; broken link targets: {len(broken)}")
for t, ps in sorted(broken.items(), key=lambda x: -len(x[1])):
    print(f"  {len(ps):5d}  {t}   e.g. {ps[0]}")
print(f"lesson back links not pointing at the course: {len(bad_back)}")
for p, h in bad_back[:20]:
    print(f"  {p} -> {h}")
sys.exit(1 if (broken or bad_back) else 0)
