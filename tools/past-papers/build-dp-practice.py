#!/usr/bin/env python3
"""build-dp-practice.py — the IB (DP) practice questions inside the Past Papers section.

  python3 tools/past-papers/build-dp-practice.py          (from the site root)

These are ORIGINAL questions, not past papers, and every page says so. The IB does not allow its papers to be
posted, so this section holds Velvet Study's own questions instead, as text on the page with the mark scheme
under each one (the GCSE and A-level pages link out to the boards' files).

Reads   classcraft/_data/dp-practice/<course>.json   (questions and mark schemes as approved by Billy, 2 Jan 2027)
Writes  past-papers/ib-practice-questions/<course>/index.html            by topic, and the mock papers
        past-papers/ib-practice-questions/<course>/<topic>/index.html    the questions
        past-papers/ib-practice-questions/<course>/mock-papers/<paper>/index.html
        past-papers/ib-practice-questions/links.json                     mini-lesson -> topic page (lesson-next.js)
and adds the section to past-papers/index.html and past-papers/menu.json. build-past-papers.py calls add_to_hub()
at the end of its own run, so rebuilding the past papers keeps the section.

Names (Billy, 2 Jan 2027): the questions are called "DP Chemistry practice questions"; "IB" only describes who they
are for ("for IB students"), because the IB's rules (ibo.org/terms-and-conditions/copyright/) keep its name out of the
titles of other people's materials but allow it in descriptive text. Search titles carry both, since students search
for IB. Addresses say ib-; the first ones (past-papers/dp-practice-questions/) forward here.

Search engines: course pages and every topic page are open and go in the sitemap (Billy, 2 Jan 2027). Mock papers
stay out of search (MOCKS_INDEXED) so that students can meet them fresh.

Also writes past-papers/menu-topics.json, the topic lists in the header's Past Papers menu, for every course in
menu.json. GCSE and A-level lists are read from the built course pages, so their links always match the pages.
"""
import json, os, re, sys, html, glob
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
DATA = "classcraft/_data/dp-practice"
BASE = "past-papers/ib-practice-questions"
OLD = "past-papers/dp-practice-questions"      # first address of the section, forwarded
SITE = "https://aistudymethod.com"
ORDER = ["biology", "business-management", "chemistry", "english-a-language-and-literature", "english-b", "geography", "history", "maths-aa", "physics", "psychology"]
MOCKS_INDEXED = False
SHORT = {"maths-aa": "DP Maths AA", "english-a-language-and-literature": "DP English A Language and Literature"}   # for search titles
CSS_V = "20270102b"
def esc(s): return html.escape(str(s), quote=True)
def read(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()
def put(p, s):
    f = os.path.join(ROOT, p); os.makedirs(os.path.dirname(f), exist_ok=True)
    if os.path.exists(f) and open(f, encoding="utf-8").read() == s: return 0
    open(f, "w", encoding="utf-8").write(s); return 1

def shell():
    """head links, nav and scripts come from build-past-papers.py, so both halves of the section stay the same"""
    src = read("tools/past-papers/build-past-papers.py"); t = src[src.index('TEMPLATE = """'):]
    un = lambda x: x.replace("{{", "{").replace("}}", "}")
    prefs = un(t[t.index("<script>/* aism-prefs"):t.index("</script>") + 9])
    head = un(t[t.index('<link rel="icon"'):t.index("<style>")])
    head = "\n".join(l for l in head.split("\n") if not l.startswith('<meta property="og:'))
    nav = t[t.index("<body><nav>") + 6:t.index("</nav>") + 6]
    foot = t[t.index('<script src="/site-account.js'):t.index("</body>")]
    return prefs, head, nav, foot

PAGE = """<!DOCTYPE html>
<html lang="en" class="sl">
<head>
<meta charset="UTF-8">
%(prefs)s
<meta name="viewport" content="width=device-width, initial-scale=1.0">
%(robots)s<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(canon)s">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Velvet Study">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(canon)s">
<meta property="og:image" content="https://aistudymethod.com/og-share.png?v=20261203">
%(head)s<link rel="stylesheet" href="/past-papers/dp-practice.css?v=%(v)s">
%(css)s</head>
<body>%(nav)s
<main class="dp-wrap" data-course="%(course)s"%(data)s>
%(body)s
<p class="dp-foot">Independent practice by Velvet Study. Not past papers, and not written, checked or endorsed by the International Baccalaureate Organization. International Baccalaureate, Baccalauréat International, Bachillerato Internacional and IB are registered trademarks owned by the International Baccalaureate Organization. %(extra)s</p>
</main>
<script src="/past-papers/dp-practice.js?v=%(v)s" defer></script>
%(foot)s</body>
</html>
"""
BADGE = '<span class="dp-badge">Practice questions · not past papers</span>'

STUB = """<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>%(title)s</title>
<link rel="canonical" href="%(canon)s">
<meta http-equiv="refresh" content="0; url=%(to)s">
<script>location.replace("%(to)s"+location.search+location.hash)</script>
</head><body><p>This page has moved: <a href="%(to)s">%(title)s</a></p></body></html>
"""

def page(path, course, title, desc, body, indexed, sh, data="", extra="", css="", trail=()):
    prefs, head, nav, foot = sh
    put(f"{path.replace(BASE, OLD, 1)}/index.html", STUB % dict(title=esc(title), canon=esc(f"{SITE}/{path}/"), to=f"/{path}/"))
    tr = [("Past Papers", "/past-papers/")] + list(trail)
    head += '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": k, "name": t, "item": SITE + u} for k, (t, u) in enumerate(tr, 1)]}, ensure_ascii=False) + "</script>\n"
    return put(f"{path}/index.html", PAGE % dict(prefs=prefs, head=head, css=f'<link rel="stylesheet" href="/past-papers/{css}?v={CSS_V}">\n' if css else "", nav=nav, foot=foot, v=CSS_V, course=esc(course), title=esc(title), desc=esc(desc),
        canon=esc(f"{SITE}/{path}/"), robots="" if indexed else '<meta name="robots" content="noindex">\n', body=body, data=data, extra=extra))

def crumb(*parts):
    out = ['<a href="/past-papers/">Past Papers</a>', '<a href="/past-papers/#ib">DP practice questions</a>']
    for t, u in parts: out.append(f'<a href="{esc(u)}">{esc(t)}</a>' if u else esc(t))
    return '<div class="dp-crumb">' + " › ".join(out) + "</div>"

LEVELBAR = '<div class="dp-level" role="group" aria-label="Level"><span>Level:</span><button type="button" data-lv="SL" aria-pressed="false">SL</button><button type="button" data-lv="HL" aria-pressed="true">HL</button></div>'

def full(t):     # "S1.1 Particle model", but "IA skills", not "IA IA skills"
    return f'{t["code"]} {t["name"]}' if t.get("code") and not t["name"].startswith(t["code"] + " ") else t["name"]

def counts(t):
    its = [i for s in t["sections"] for i in s["items"]]
    def c(x): return len(x), (sum(i["marks"] for i in x) if all(i.get("unit", "mark") == "mark" for i in x) else 0)   # no total where marks and practice points are mixed
    return c([i for i in its if i["level"] != "HL"]), c([i for i in its if i["level"] != "SL"])

NOUN = ["question"]        # English B calls its pages of work tasks, because one reading set holds 13 or 14 questions
def nq(n): return f"{n:,} {NOUN[0]}{'' if n == 1 else 's'}"
def qm(n, m): return nq(n) + (f" · {m:,} mark{'' if m == 1 else 's'}" if m else "")

def card(i, num, unit="mark"):
    hl = f'<span class="dq-hl">{i["level"]} only</span>' if i["level"] != "Both" and not i.get("hide_level") else ""
    u = i.get("unit", unit); mk = f'{i["marks"]} {u}{"" if i["marks"] == 1 else "s"}' if i["marks"] else ""
    mins = f' · {i["minutes"]:g} min' if i.get("minutes") else ""
    ref = f'<span class="dq-ref">{esc(i["ref"])}</span>' if i.get("ref") else ""
    return (f'<article class="dq" id="{esc(i["id"])}" data-level="{i["level"]}"><header><b class="dq-n">{num}</b>'
            f'<span class="dq-type">{esc(i["type"])}</span>{hl}{ref}<span class="dq-mk">{mk}{mins}</span></header>'
            + (f'<h3>{esc(i["title"])}</h3>' if i.get("title") else "") + (f'<p class="dq-lead">{esc(i["lead"])}</p>' if i.get("lead") else "")
            + f'<div class="dq-body">{i["body"]}</div>'
            f'<details class="dq-ms"><summary>{esc(i.get("ms_label", "Mark scheme"))}</summary><div class="dq-msb">{i["ms"]}</div></details></article>')

def sections(secs):
    out, n = [], 0
    for s in secs:
        cards = []
        for i in s["items"]:
            n += 1; cards.append(card(i, i.get("num") or n))
        h = f'<h2>{esc(s["title"])}</h2>' if s["title"] else ""
        note = f'<p class="dp-note">{esc(s["note"])}</p>' if s.get("note") else ""
        msn = f'<p class="dp-msnote"><b>Marking:</b> {esc(s["msnote"])}</p>' if s.get("msnote") else ""
        src = f'<div class="dp-src">{s["source"]}</div>' if s.get("source") else ""
        out.append(f'<section class="dp-sec">{h}{note}{src}{msn}{"".join(cards)}</section>')
    return "".join(out)

def guide(g, label="How to mark longer answers"):
    return f'<details class="dp-guide"><summary>{esc(label)}</summary><div class="dq-msb">{g}</div></details>' if g else ""

TOOLS = '<div class="dp-tools"><button type="button" data-do="all">Show all mark schemes</button><button type="button" data-do="print">Print questions</button><button type="button" data-do="printms">Print with mark schemes</button></div>'

def build(path, sh):
    c = json.load(open(path, encoding="utf-8")); NOUN[0] = c.get("noun", "question"); css = c.get("css"); slug = c["slug"]
    short = SHORT.get(slug, c["title"]); top = (f"{short} practice {NOUN[0]}s", f"/{BASE}/{slug}/"); base = f"{BASE}/{slug}"; changed = 0
    title = f'{c["title"]} practice questions'
    groups = []
    for t in c["topics"]:
        if not groups or groups[-1][0] != t["group"]: groups.append((t["group"], []))
        groups[-1][1].append(t)
    # ---- course page
    side, main = [], []
    for gi, (g, ts) in enumerate(groups, 1):
        sl = sum(counts(t)[0][0] for t in ts); hl = sum(counts(t)[1][0] for t in ts)
        side.append(f'<a href="#g{gi}"><span>{esc(g)}</span><small data-sl="{sl}" data-hl="{hl}">{hl}</small></a>')
        cards = []
        for t in ts:
            (sn, sm), (hn, hm) = counts(t)
            only = '' if sn else ' data-only="HL"'
            code = f'<small>{esc(t["code"])}</small>' if t.get("code") else ""
            cards.append(f'<a class="dp-topic" href="/{base}/{t["slug"]}/"{only}><span class="dp-t">{code}<b>{esc(t["name"])}</b></span>'
                         f'<span class="dp-c" data-sl="{esc(qm(sn, sm))}" data-hl="{esc(qm(hn, hm))}">{qm(hn, hm)}</span>'
                         + (f'<span class="dp-k">{esc(t["blurb"])}</span>' if t.get("blurb") else "") + ("" if sn else "<i>HL only</i>") + "</a>")
        main.append(f'<section class="dp-group" id="g{gi}"><h2>{esc(g)}</h2><div class="dp-grid">{"".join(cards)}</div></section>')
    mocks = ""
    if c["mocks"]:
        sets = list(dict.fromkeys(m["set"] for m in c["mocks"])); rows = []
        for st in sets:
            ms = [m for m in c["mocks"] if m["set"] == st]
            rows.append(f'<div class="dp-mock"><h3>{esc(st)}</h3>' + "".join(
                f'<a href="/{base}/mock-papers/{m["slug"]}/"><b>{esc(m["paper"])}</b><small>{esc(" · ".join(x for x in [m["level_label"] if m.get("level_label") else m["level"], str(m["minutes"]) + " min" if m.get("minutes") else "", str(m["marks"]) + " marks" if m.get("marks") else ""] if x))}</small><i>→</i></a>' for m in ms) + "</div>")
        mocks = f'<div data-view="mocks" hidden><p class="dp-note">Made-up papers in the style of the exam, for timed practice. The mark scheme is under each question, so keep it closed until you have finished.</p><div class="dp-mocks">{"".join(rows)}</div></div>'
    nall = sum(len(s["items"]) for t in c["topics"] for s in t["sections"])
    tabs = ('<div class="dp-tabs" role="group" aria-label="View"><button type="button" data-show="topics" aria-pressed="true">By topic</button><button type="button" data-show="mocks" aria-pressed="false">Mock papers</button></div>' if mocks else "")
    body = (crumb((c["subject"], None)) + f'<div class="dp-head"><div>{BADGE}<h1>{esc(title)}</h1><p>For IB Diploma students, SL and HL · {nq(nall)} by topic, with mark schemes · {esc(c["syllabus"].replace(", SL and HL", ""))}</p></div>{tabs}</div>'
            + '<p class="dp-what">These are made-up questions, written by Velvet Study to practise with. They are <b>not</b> past papers: IB past papers can’t be shared here.</p>'
            + (c.get("intro") or "") + f'<div data-view="topics">{LEVELBAR}<div class="dp-cols"><aside class="dp-side"><b>TOPICS</b>{"".join(side)}</aside><div class="dp-main">{"".join(main)}</div></div></div>{mocks}')
    desc = f'{nall} original {c["title"]} practice {NOUN[0]}s for IB Diploma students, SL and HL, sorted by topic, each with a mark scheme{", plus " + str(len(c["mocks"])) + " mock papers" if c["mocks"] else ""}. Made-up questions from Velvet Study, not past papers.'
    changed += page(base, slug, f"{top[0]} for IB students | Velvet Study", desc, body, True, sh, trail=[top], extra=esc(c.get("credit", "")))
    # ---- topic pages
    flat = c["topics"]
    for k, t in enumerate(flat):
        (sn, sm), (hn, hm) = counts(t); tt = full(t)
        tp = tt + (f" {NOUN[0]}s" if tt.lower().endswith("practice") else f": practice {NOUN[0]}s")
        ls = t.get("lessons") or []
        learn = ('<div class="dp-learn"><span>New to this? Learn it first.</span>' + "".join(f'<a href="{esc(l["url"])}">{esc(l.get("label") or (l["level"] + " mini-lesson"))}</a>' for l in ls) + "</div>") if ls else ""
        mixed = len({i["level"] for s in t["sections"] for i in s["items"]}) > 1
        pv = flat[k - 1] if k else None; nx = flat[k + 1] if k + 1 < len(flat) else None
        nav = '<div role="navigation" class="dp-next" aria-label="Topics">' + (f'<a href="/{base}/{pv["slug"]}/">← {esc(pv["name"])}</a>' if pv else "<span></span>") + (f'<a href="/{base}/{nx["slug"]}/">{esc(nx["name"])} →</a>' if nx else "") + "</div>"
        body = (crumb((c["subject"], f"/{base}/"), (tt, None)) + f'<div class="dp-head"><div>{BADGE}<h1>{esc(tt)}</h1><p>{esc(title)} for IB Diploma students · <span class="dp-c" data-sl="{esc(qm(sn, sm))}" data-hl="{esc(qm(hn, hm))}">{qm(hn, hm)}</span></p></div></div>'
                + learn + f'<div class="dp-bar">{LEVELBAR if mixed else ""}{TOOLS}</div>' + (t.get("intro") or "") + guide(t.get("guide"), t.get("guide_label", "How to mark longer answers")) + sections(t["sections"]) + nav)
        desc = f'{nq(len([i for s in t["sections"] for i in s["items"]]))} on {t["name"]} in {c["title"]}, for IB Diploma students, SL and HL, with mark schemes. Original practice questions from Velvet Study, not past papers.'
        if not sn: desc = desc.replace("SL and HL", "HL")
        changed += page(f"{base}/{t['slug']}", slug, f"{short} {tp} for IB students | Velvet Study", desc, body, True, sh, trail=[top, (tt, f"/{base}/{t['slug']}/")], data=f' data-topic="{esc(t["slug"])}"', extra=esc(t.get("credit") or c.get("credit", "")), css=css)
    # ---- mock papers
    for m in c["mocks"]:
        bits = [m.get("level_label") or m["level"], f'{m["minutes"]} min' if m.get("minutes") else "", f'{m["marks"]} marks' if m.get("marks") else ""]
        body = (crumb((c["subject"], f"/{base}/"), (f'{m["set"]}, {m["paper"]}', None)) + f'<div class="dp-head"><div>{BADGE.replace("Practice questions", "Made-up mock paper").replace("not past papers", "not a past paper")}<h1>{esc(c["title"])} {esc(m["set"][0].lower() + m["set"][1:] if m["set"].startswith("Mock") else m["set"])}: {esc(m["paper"])}</h1><p>{esc(" · ".join(b for b in bits if b))}</p></div></div>'
                + (f'<p class="dp-what">{esc(m["instructions"])}</p>' if m.get("instructions") else "") + f'<div class="dp-bar">{TOOLS}</div>' + (m.get("intro") or "") + guide(m.get("guide")) + sections(m["sections"])
                + f'<div role="navigation" class="dp-next" aria-label="Mock papers"><a href="/{base}/?view=mocks">← All {esc(c["title"])} mock papers</a></div>')
        changed += page(f"{base}/mock-papers/{m['slug']}", slug, f'{short} {m["set"]} {m["paper"]} (made-up mock) | Velvet Study', f'A made-up {c["title"]} mock paper with mark scheme, for IB Diploma students to practise against the clock. Written by Velvet Study. Not a past paper.', body, MOCKS_INDEXED, sh, trail=[top, (f'{m["set"]}, {m["paper"]}', f"/{base}/mock-papers/{m['slug']}/")], data=f' data-topic="{esc(m["slug"])}"', extra=esc(c.get("credit", "")), css=css)
    info = dict(slug=slug, subject=c["subject"], title=c["title"], url=f"/{base}/", questions=nall, noun=NOUN[0], mocks=len(c["mocks"]), sets=len({m["set"] for m in c["mocks"]}), syllabus=c["syllabus"],
                topics=[[g, [[full(t), t["slug"] + "/", sum(len(s["items"]) for s in t["sections"])] for t in ts]] for g, ts in groups])
    links = {}
    for t in flat:
        for l in t.get("lessons") or []:
            m = re.match(r"/classcraft/adventures/(.+?)-mini-lesson\.html", l["url"])
            if not m: continue
            for ck in c["lesson_courses"]:          # some lessons are shared by SL and HL and have no level in their address
                fam = re.sub(r"-(sl|hl)$", "", ck)
                sg = m.group(1)[len(ck) + 1:] if m.group(1).startswith(ck + "-") else m.group(1)[len(fam) + 1:] if m.group(1).startswith(fam + "-") and not re.match(fam + r"-(sl|hl)-", m.group(1)) else None
                if sg: links.setdefault(ck, {}).setdefault(sg, []).append(f"/{base}/{t['slug']}/")
    links = {ck: {s: u[0] for s, u in v.items()} for ck, v in links.items()}
    return info, links, changed, len(flat) + len(c["mocks"]) + 1

def add_to_hub():
    """puts the DP section into the hub page and the header menu's list (safe to run again)"""
    f = os.path.join(ROOT, BASE, "courses.json")
    if not os.path.exists(f): return
    infos = json.load(open(f, encoding="utf-8"))
    hub = read("past-papers/index.html")
    hub = re.sub(r"<!-- (?:DP|IB)-START -->.*?<!-- (?:DP|IB)-END -->\n?", "", hub, flags=re.S)
    hub = re.sub(r'<div role="navigation" class="ph-jump".*?</div>\n?', "", hub, flags=re.S)
    cards = "".join(f'<a class="ph-board ph-dp" href="{esc(i["url"])}" data-k="{esc(i["slug"])}-dp"><b>{esc(i["subject"])}</b>'
                    f'<span>{i["questions"]:,} practice {i["noun"]}s' + (f' · {i["mocks"]} mock papers' if i["mocks"] else "") + "</span><i>→</i></a>" for i in infos)
    sec = ('<!-- IB-START --><section class="ph-level" id="ib"><span id="dp"></span><style>.ph-level{scroll-margin-top:90px}.ph-dpbox{background:#efe1ff;border:2px solid var(--ink);border-radius:22px;padding:20px}'
           '.ph-dpbox p{margin:0 0 14px;font-size:16px;line-height:1.5;max-width:760px}.ph-tag{display:inline-block;background:#6a30b8;color:#fff;font-family:var(--fd);font-weight:600;font-size:14px;border-radius:999px;padding:4px 14px;margin:0 0 10px}'
           '.ph-jump{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}.ph-jump a{font-family:var(--fd);font-weight:600;font-size:15px;color:var(--ink);text-decoration:none;border:2px solid var(--ink);border-radius:12px;padding:6px 16px;background:#fff}.ph-jump a:hover{background:#fff1c2}.ph-jump a.dp{background:#efe1ff}</style>'
           '<h2>DP (IB Diploma)</h2><div class="ph-dpbox"><span class="ph-tag">Practice questions · not past papers</span>'
           '<p>IB past papers can’t be shared here, so these are made-up DP practice questions for IB Diploma students, written by Velvet Study, with mark schemes. Sorted by topic, for SL and HL.</p>'
           f'<div class="ph-grid">{cards}</div>'
           '<p style="font-size:13.5px;margin:14px 0 0">Written independently by Velvet Study and not endorsed by the International Baccalaureate Organization, which owns the registered trademark IB.</p></div></section><!-- IB-END -->\n')
    hub = hub.replace('<section class="ph-level"><h2>GCSE</h2>', '<section class="ph-level" id="gcse"><h2>GCSE</h2>').replace('<section class="ph-level"><h2>A-level</h2>', '<section class="ph-level" id="a-level"><h2>A-level</h2>')
    i = hub.index('<section class="ph-level" id="gcse">')
    hub = hub[:i] + '<div role="navigation" class="ph-jump" aria-label="Level"><a href="#gcse">GCSE</a><a href="#a-level">A-level</a><a class="dp" href="#ib">DP practice questions</a></div>\n' + hub[i:]
    j = hub.index('<p class="ph-note">'); hub = hub[:j] + sec + hub[j:]
    name = "GCSE and A-level past papers by topic, and DP practice questions for IB students"
    hub = re.sub(r"<title>[^<]*</title>", f"<title>{name} | Velvet Study</title>", hub, count=1)
    hub = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + name, hub, count=1)
    hub = re.sub(r'(<meta name="description" content="[^"]*?mark schemes\.)[^"]*', r"\1 Plus original DP practice questions for IB Diploma students.", hub, count=1)
    hub = hub.replace('<p class="ph-note">Every link opens', '<p class="ph-note">Every GCSE and A-level link opens')
    put("past-papers/index.html", hub)
    menu = [m for m in json.loads(read("past-papers/menu.json")) if m.get("l") not in ("DP", "IB")]
    menu += [dict(l="IB", s=i["subject"], b="IB", spec="", u=i["url"], q=i["questions"], p=i["mocks"]) for i in infos]
    put("past-papers/menu.json", json.dumps(menu, separators=(",", ":"), ensure_ascii=False))
    put("past-papers/menu-topics.json", json.dumps(menu_topics(menu, infos), separators=(",", ":"), ensure_ascii=False))

def menu_topics(menu, infos):
    """course address -> [[topic, anchor or folder, questions, [the same for each part]], ...] for nav-menu.js.
    A course with only a few big units (A-level Chemistry has three) lists the parts of each unit too."""
    out = {i["url"]: [[g, "", sum(x[2] for x in ts), ts] for g, ts in i["topics"]] for i in infos}
    num = lambda x: int(re.sub(r"\D", "", x) or 0)
    for m in menu:
        if m["u"] in out: continue
        s = read(m["u"].strip("/") + "/index.html")
        units = re.findall(r'<a href="#([^"]+)" data-u="[^"]*"><span>(.*?)</span><small>(.*?)</small>', s)
        secs = {k: b for k, b in re.findall(r'<section class="pp-unit" id="([^"]+)">(.*?)</section>', s, flags=re.S)}
        cards = {}
        for a, _, _ in units:       # each part's own number of questions; parts with none are left out
            for c in secs.get(a, "").split('<div class="pp-card" id="')[1:]:
                x = re.match(r'([^"]+)".*?<h3>(.*?)</h3>.*?data-total="(\d+)"', c, flags=re.S)
                if x and int(x[3]): cards.setdefault(a, []).append([html.unescape(re.sub(r"<[^>]+>", "", x[2])), x[1], int(x[3])])
        deep = len(units) <= 5 and sum(map(len, cards.values())) <= 60 and all(a in cards for a, _, q in units if num(q))
        out[m["u"]] = [[html.unescape(t), a, num(q)] + ([cards[a]] if deep else []) for a, t, q in units if num(q)]
        if not units: print("no topic list found:", m["u"])
    return out

def main():
    sh = shell(); infos, links, ch, n = [], {}, 0, 0
    files = sorted(glob.glob(os.path.join(ROOT, DATA, "*.json")), key=lambda f: ORDER.index(os.path.basename(f)[:-5]))
    for f in files:
        i, l, c, k = build(f, sh); infos.append(i); links.update(l); ch += c; n += k
        print(i["slug"], i["questions"], "practice questions;", i["mocks"], "mock papers;", k, "pages")
    put(f"{BASE}/courses.json", json.dumps(infos, ensure_ascii=False, separators=(",", ":")))
    put(f"{BASE}/links.json", json.dumps(links, ensure_ascii=False, separators=(",", ":")))
    add_to_hub()
    print(n, "pages,", ch, "changed;", sum(len(v) for v in links.values()), "mini-lessons linked")

if __name__ == "__main__": main()
