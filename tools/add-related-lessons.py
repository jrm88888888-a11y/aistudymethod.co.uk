#!/usr/bin/env python3
"""Add / refresh a static "More <course> mini-lessons" block on every sitemapped
mini-lesson so each one has several inbound internal links instead of one.

Usage (repo root):  python3 tools/add-related-lessons.py [--check]

How siblings are chosen: pages are grouped by the course named in their
<title> ("Topic — <Board> <Level> <Subject> Revision") within the same hub; ordered as their revise/ hub lists them; each page links to
the 4 before and 4 after it in that order (wrapping), so every page in a group
of 9+ receives exactly 8 inbound links. Smaller groups link to all siblings.
Idempotent: the block sits between REL-START / REL-END markers and is replaced
on re-run. Run again after adding or retiring lessons, then rebuild the sitemap.
"""
import re, sys, os, html, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
CHECK = "--check" in sys.argv
START, END = "<!-- REL-START -->", "<!-- REL-END -->"
try: SLIDES_EARLY = json.load(open("classcraft/_data/class-slides.json", encoding="utf-8"))
except (OSError, ValueError): SLIDES_EARLY = {}
sm = open("sitemaps/adventures.xml", encoding="utf-8").read()
files = [u.split("aistudymethod.com/")[1] for u in re.findall(r"<loc>([^<]+)</loc>", sm)]

pages, groups = {}, {}
for f in files:
    s = open(f, encoding="utf-8", errors="ignore").read()
    hub = re.search(r'href="\.\./\.\./(revise/[a-z0-9-]+\.html)"', s)
    t = re.search(r"<title>(.*?)</title>", s, re.S)
    stem = os.path.basename(f)[:-len("-mini-lesson.html")] if f.endswith("-mini-lesson.html") else None
    if t and not hub and stem in SLIDES_EARLY:
        hub = re.match(r"(.*)", "slides:" + SLIDES_EARLY[stem]["course"])   # no revise/ hub (e.g. AP): group by class-slides course
    if not (hub and t):
        print("SKIP (no hub/title):", f); continue
    tt = html.unescape(t.group(1)).split(" | ")[0]
    if " — " not in tt and stem in SLIDES_EARLY:
        # Advanced (A-level/IB/AP) lesson titles have no " — Course" part: take the course and topic from the class-slides manifest.
        sl = SLIDES_EARLY[stem]
        course = re.sub(r"\s*\([^)]*\)\s*$", "", sl["spec"].split("·")[0].strip())
        title = (sl.get("ref", "") + " " + sl["topic"]).strip()
    elif " — " not in tt:
        print("SKIP (title has no course part):", f); continue
    else:
        title, course = tt.rsplit(" — ", 1)
        course = re.sub(r"\s+Revision$", "", course.strip())
    # group = the course named in the title (e.g. "Eduqas A-Level Biology"), within the same hub
    key = (hub.group(1), course)
    pages[f] = dict(key=key, hub=hub.group(1), title=title.strip(), course=course)
    groups.setdefault(key, []).append(f)

# order each group as its hub lists it
for key, fs in groups.items():
    hubfile = pages[fs[0]]["hub"]
    if hubfile.startswith("slides:"):
        fs.sort(key=lambda p: (SLIDES_EARLY[os.path.basename(p)[:-len("-mini-lesson.html")]].get("order", 0), p)); continue
    order = re.findall(r'href="\.\./(classcraft/adventures/[^"]+)"', open(hubfile, encoding="utf-8").read()) if os.path.exists(hubfile) else []
    rank = {p: i for i, p in enumerate(order)}
    fs.sort(key=lambda p: (rank.get(p, 10**6), p))

TEACH = sorted((f[:-5] for f in os.listdir("teach") if f.endswith(".html") and f != "session.html"), key=len, reverse=True) if os.path.isdir("teach") else []

try: SLIDES = json.load(open("classcraft/_data/class-slides.json", encoding="utf-8"))   # lesson stem -> class slides (PowerPoint decks)
except (OSError, ValueError): SLIDES = {}

def slides_link(f):
    stem = os.path.basename(f)[:-len("-mini-lesson.html")] if f.endswith("-mini-lesson.html") else None
    if stem not in SLIDES: return ""
    return (f'<p style="margin:6px 0 0"><a href="../../teach/slides/{stem}.html" style="font-weight:700">'
            f'Teachers: free class slides (PowerPoint) for this lesson →</a></p>')

def teach_key(f):
    b = os.path.basename(f)
    k = next((k for k in TEACH if b.startswith(k + "-")), None)
    if k is None and b[:-len("-mini-lesson.html")] in SLIDES:   # e.g. AP: stems are physics-ap-1-…, course pages teach/physics-ap-physics-1.html
        c = SLIDES[b[:-len("-mini-lesson.html")]]["course"]
        k = c if c in TEACH else None
    return k

changed = 0
inbound = {}
for f, info in pages.items():
    fs = groups[info["key"]]
    n = len(fs)
    if n <= 1:
        sib = []
    elif n <= 9:
        sib = [p for p in fs if p != f]
    else:
        i = fs.index(f)
        sib = [fs[(i + d) % n] for d in (-4, -3, -2, -1, 1, 2, 3, 4)]
    for p in sib: inbound[p] = inbound.get(p, 0) + 1
    if not sib:
        continue
    items = "".join(f'<li><a href="{os.path.basename(p)}">{html.escape(pages[p]["title"])}</a></li>' for p in sib)
    label = html.escape(info["course"] or "this course")
    block = (f'{START}\n      <nav class="related" aria-label="More {label} mini-lessons" style="margin-top:22px;text-align:left;font-size:.95rem">'
             f'<p style="margin:0 0 6px;color:var(--soft)"><b>More {label} mini-lessons</b></p>'
             f'<ul style="margin:0;padding-left:1.2em;columns:2;column-gap:1.5em">{items}</ul>'
             + (f'<p style="margin:10px 0 0"><a href="../../teach/{teach_key(f)}.html" style="font-weight:700">Teaching {label}? Set these lessons for your class →</a></p>' if teach_key(f) else '')
             + slides_link(f)
             + f'</nav>\n      {END}')
    s = open(f, encoding="utf-8").read()
    if START in s:
        new = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda _: block, s, flags=re.S)
    else:
        am = list(re.finditer(r'<p style="margin-top:14px"><a href="[^"]*"[^>]*>(?:→|&rarr;|&#8594;) Back to[^<]*</a></p>', s))
        if am:
            e = am[-1].end()
        elif "</section>" in s:
            e = s.rfind("</section>")   # fallback: end of the final screen
        else:
            print("SKIP (no anchor):", f); continue
        new = s[:e] + "\n      " + block + s[e:]
    if new != s:
        changed += 1
        if not CHECK:
            open(f, "w", encoding="utf-8").write(new)

singles = [f for f, i in pages.items() if len(groups[i["key"]]) == 1]
print(f"pages {len(pages)}, groups {len(groups)}, {'would change' if CHECK else 'changed'} {changed}")
print(f"singletons (no siblings to link): {len(singles)}")
if inbound:
    vals = sorted(inbound.values())
    print(f"inbound sibling links per page: min {vals[0]} median {vals[len(vals)//2]} max {vals[-1]}")
