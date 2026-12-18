#!/usr/bin/env python3
"""build-past-papers.py — builds one Past Papers course page from its data file.

  python3 tools/past-papers/build-past-papers.py classcraft/_data/past-papers/physics-gcse-aqa.json

Writes past-papers/<level>/<subject>/<board>/index.html (e.g. /past-papers/gcse/physics/aqa/).

Data file (made by tools/past-papers/aqa_pipeline.py):
  units  : spec units in specification order, each with its subsections and mini-lesson URL
  papers : one entry per paper and tier: series, paper number, tier, and the board's own
           URLs for QP / MS / WRE (examiner report) / INS (insert)
  parts  : every question part: paper, id ("03.2"), marks, QP page, MS page, and the
           spec references the board prints in its mark scheme ("4.2.1", a unit "4.6",
           or "key-ideas"). void = the board withdrew the part.

Every link points at the board's own file. Question links add #page=N (PDF page index).
Nothing is copied from the papers: the page lists question numbers, marks and pages only.

Set NOINDEX = True while a page is a pilot; set it False when the page goes live.
"""
import json, os, sys, html, re
from collections import OrderedDict

NOINDEX = True
SITE = "https://aistudymethod.com"

def esc(s): return html.escape(str(s), quote=True)

SERIES_ORDER = lambda s: (0, 0) if s.startswith("Sample") else (int(s.split()[-1]), 1 if s.startswith("November") else -1 if "Reserve" in s else 0)   # CCEA's 2022 reserve papers list after that summer's   # November is later than June in the same year, so it lists first

def build(path, root="."):
    d = json.load(open(path))
    papers = {p["id"]: p for p in d["papers"]}
    title = f'{d["board"]} {d["level"]} {d["subject"]} past papers'
    slugify = lambda t: re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    slug = f'/past-papers/{slugify(d["level"])}/{slugify(d["subject"])}/{slugify(d["board"])}/'
    nunits = len(d["units"])
    U = d.get("unit_prefix", "4")
    SETTEXT = d.get("index") == "set text"   # English Literature: cards per set text, one row per part, Focus column
    OPTIONIDX = d.get("index") == "option"   # History: cards per option and key topic, one row per part (EITHER/OR parts never added together)
    has_focus = any(p.get("focus") for p in d["parts"])

    # ---- group parts into question rows per spec subsection -------------------------
    # consecutive parts of one question that share a subsection become one row
    groups = OrderedDict()  # key: spec id -> list of rows
    # spec numbers: AQA's own when the spec file gives them, else prefix.unit.sub in order
    UNITS, NAMES, SUBLESSON = [], {}, {}
    for ui, u in enumerate(d["units"], 1):
        unum = u.get("num", f"{U}.{ui}")
        subs = []
        for si, sb in enumerate(u["subs"], 1):
            snum, sname = (sb["num"], sb["n"]) if isinstance(sb, dict) else (f"{unum}.{si}", sb)
            subs.append(snum); NAMES[snum] = sname
            if isinstance(sb, dict) and sb.get("lesson"): SUBLESSON[snum] = sb["lesson"]
        NAMES[unum] = u["n"]; UNITS.append((ui, unum, u, subs))
    def canon(k):
        if k == "key-ideas" or k in NAMES: return k
        unit = ".".join(k.split(".")[:2])
        if unit in NAMES and not next(x for x in UNITS if x[1] == unit)[3]: return unit   # unit with no subsections (Key ideas)
        raise SystemExit(f"spec reference {k} is not in the spec file: check the spec file")
    def key_name(k):
        if k == "key-ideas": return "Key ideas (models, theories and working scientifically)"
        if any(x[1] == k for x in UNITS):
            has_subs = next(x for x in UNITS if x[1] == k)[3]
            return (f"{k} " if not re.match(r"[a-z]", k) else "") + NAMES[k] + ((" (across the option)" if OPTIONIDX else " (whole topic)") if has_subs else "")
        return (f"{k} " if not re.match(r"[a-z]", k) else "") + NAMES[k]   # our own lowercase keys (not the board's codes) show as names only
    rows = {}
    byp = OrderedDict()
    for p in d["parts"]:
        byp.setdefault(p["paper"], []).append(p)
    for pid, plist in byp.items():
        last = {}
        for p in plist:
            if p.get("void"): continue
            for k in dict.fromkeys(canon(k) for k in p["spec"]):
                r = last.get(k)
                if r and not SETTEXT and not OPTIONIDX and r["q"] == p["id"][:2] and r["end_idx"] == plist.index(p) - 1:
                    r["parts"].append(p["id"]); r["marks"] += p["marks"] or 0; r["end_idx"] = plist.index(p)
                else:
                    r = dict(paper=pid, q=p["id"][:2], parts=[p["id"]], marks=p["marks"] or 0, focus=p.get("focus", ""),
                             page=p["page"], ms_page=p["ms_page"], end_idx=plist.index(p))
                    rows.setdefault(k, []).append(r); last[k] = r
    for k in rows:
        rows[k].sort(key=lambda r: (tuple(-x for x in SERIES_ORDER(papers[r["paper"]]["series"])), papers[r["paper"]].get("comp", ""), papers[r["paper"]]["paper"], papers[r["paper"]]["tier"], r["q"], r["parts"][0]))

    def part_label(r):
        # only AQA science papers print a leading zero ("0 3"); AQA maths, Edexcel and OCR print "3"
        ps = [re.sub(r"^0(?=\d)", "", x) for x in r["parts"]] if d["subject"] in ("Mathematics", "Maths", "Further Maths") or d["board"] != "AQA" else r["parts"]
        if len(ps) == 1: return ps[0]
        return f"{ps[0]}–{ps[-1]}"

    def row_html(r):
        pp = papers[r["paper"]]
        tier = pp["tier"][:1]
        qurl = f'{pp["QP"]}#page={r["page"]}'
        murl = f'{pp["MS"]}#page={r["ms_page"]}' if pp.get("MS") else ""
        ms = (f'<a class="pp-btn pp-ms" href="{esc(murl)}" target="_blank" rel="noopener" data-ev="ms">Mark scheme</a>' if murl else "")
        return (f'<tr data-tier="{tier}" data-m="{r["marks"]}"><td>{esc(pp["series"])}</td><td>{esc(pp.get("label", pp["paper"] + tier))}</td>'
                f'<td>Q{esc(part_label(r))}</td>' + (f'<td class="pp-focus">{esc(r["focus"])}</td>' if has_focus else "") + ('<td class="pp-mk" style="white-space:nowrap">' if has_focus else '<td class="pp-mk">') + f'{r["marks"]} mark{"s" if r["marks"]!=1 else ""}</td>'
                f'<td class="pp-open"><a class="pp-btn pp-q" href="{esc(qurl)}" target="_blank" rel="noopener" data-ev="q">Question · p.{r["page"]}</a>{ms}</td></tr>')

    def card(k):
        rs = rows.get(k, [])
        if not rs: return ""
        tm = sum(r["marks"] for r in rs)
        anchor = "s-" + re.sub(r"[^a-z0-9]+", "-", k)
        body = "".join(row_html(r) for r in rs)
        more = f'<button type="button" class="pp-more" hidden>Show all {len(rs)} questions</button>' if len(rs) > 6 else ""
        return (f'<div class="pp-card" id="{anchor}"><div class="pp-card-h"><h3>{esc(key_name(k))}</h3>' +
                (f'<a href="{esc(SUBLESSON[k])}" style="font-weight:700;font-size:14px;white-space:nowrap;margin-right:auto">Mini-lesson →</a>' if k in SUBLESSON else "") +
                f'<span class="pp-meta" data-total="{len(rs)}">{len(rs)} question{"s" if len(rs)!=1 else ""} · {tm} mark{"s" if tm!=1 else ""}</span></div>'
                f'<div class="pp-scroll"><table><thead><tr><th>Series</th><th>Paper</th><th>Question</th>' + ('<th>Focus</th>' if has_focus else '') + f'<th>Marks</th>'
                f'<th class="pp-open">Open</th></tr></thead><tbody>{body}</tbody></table></div>{more}</div>')

    # ---- by topic ----------------------------------------------------------------------
    side, main = [], []
    part = None
    for ui, unum, u, subs in UNITS:
        ukeys = [unum] + subs
        n = sum(len(rows.get(k, [])) for k in ukeys)
        if not n and not subs: continue
        if u.get("part") and u["part"] != part:
            part = u["part"]; side.append(f'<b class="pp-part">{esc(part.upper())}</b>')
        side.append(f'<a href="#u{ui}" data-u="u{ui}"><span>{"" if unum.isalpha() else unum + " "}{esc(u["n"])}</span><small>{n} Qs</small></a>')
        cards = "".join(card(k) for k in ukeys[1:]) + card(ukeys[0])
        main.append(f'<section class="pp-unit" id="u{ui}"><h2>{"" if unum.isalpha() else unum + " "}{esc(u["n"])}</h2>' +
                    (f'<div class="pp-learn"><span>New to this {"section" if SETTEXT else "option" if OPTIONIDX else "topic"}? Learn it first, then prove it on real exam questions.</span>'
                    f'<a href="{esc(u["lesson"])}">{esc(re.sub(r" [(].*[)]$", "", u["n"]))} mini-lesson</a></div>' if u.get("lesson") else "") + f'{cards}</section>')
    if rows.get("key-ideas"):
        side.append(f'<a href="#u-key" data-u="u-key"><span>Key ideas</span><small>{len(rows["key-ideas"])} Qs</small></a>')
        main.append(f'<section class="pp-unit" id="u-key"><h2>Key ideas</h2>{card("key-ideas")}</section>')

    # ---- by year ----------------------------------------------------------------------
    series = sorted({p["series"] for p in d["papers"]}, key=SERIES_ORDER, reverse=True)
    cols = sorted({(p.get("comp", ""), p["paper"], p["tier"]) for p in d["papers"]}, key=lambda x: (x[0], x[1], x[2] != "Foundation"))
    def cell(p, t):
        if not p: return f'<td class="pp-none" data-tier="{t}">Not on {esc(d["board"])}’s site</td>'
        bits = [f'<a href="{esc(p["QP"])}" target="_blank" rel="noopener" data-ev="paper">Paper</a>']
        if p.get("MS"): bits.append(f'<a href="{esc(p["MS"])}" target="_blank" rel="noopener" data-ev="paper-ms">Mark scheme</a>')
        if p.get("WRE"): bits.append(f'<a href="{esc(p["WRE"])}" target="_blank" rel="noopener" data-ev="report">Report</a>')
        if p.get("INS"): bits.append(f'<a href="{esc(p["INS"])}" target="_blank" rel="noopener" data-ev="insert">Insert</a>')
        return f'<td data-tier="{t}">' + " · ".join(bits) + "</td>"
    idx = {(p["series"], p.get("comp", ""), p["paper"], p["tier"]): p for p in d["papers"]}
    yrows = "".join(f'<tr><th scope="row">{esc(s)}</th>' + "".join(cell(idx.get((s, c[0], c[1], c[2])), c[2][:1]) for c in cols) + "</tr>" for s in series)
    lab = {(p.get("comp", ""), p["paper"], p["tier"]): p.get("label", "") for p in d["papers"]}
    yhead = "".join(f'<th data-tier="{c[2][:1]}">' + (f"Paper {lab[c]}" if len(c[1]) > 1 else f'{(c[0] + " ") if c[0] else "Paper "}{c[1]} {c[2]}') + "</th>" for c in cols)
    has_tiers = any(p["tier"] for p in d["papers"])

    total_rows = sum(len(v) for v in rows.values())
    desc = (f'Every {d["board"]} {d["level"]} {d["subject"]} ({d["spec"]}) past paper question sorted by {"set text" if SETTEXT else "option and key topic" if OPTIONIDX else "specification topic"}, '
            f'with links to the official question papers, mark schemes and examiner reports.')
    robots = '<meta name="robots" content="noindex">\n' if NOINDEX else ""
    page = TEMPLATE.format(title=esc(title), desc=esc(desc), canon=esc(SITE + slug), robots=robots,
        level=esc(d["level"]), subject=esc(d["subject"]), board=esc(d["board"]), spec=esc(d["spec"]),
        side="".join(side), main="".join(main), yhead=yhead, yrows=yrows, course=esc(d["course"]),
        source=esc(d["source"]), nseries=len([s for s in series if not s.startswith("Sample")]),
        total_rows=total_rows, built=esc(d["built"]), tierbar=TIERBAR if has_tiers else "",
        bynoun=("set text" if SETTEXT else "option" if OPTIONIDX else "topic"), byname=("By set text" if SETTEXT else "By option" if OPTIONIDX else "By topic"),
        sidehead=("SET TEXTS" if SETTEXT else "OPTIONS" if OPTIONIDX else "SPECIFICATION ORDER"),
        tagnote=esc(d["tag_note"]) if d.get("tag_note") else ("Topics were assigned by Velvet Study from each question, using " + esc(d.get("tag_basis") or (d["board"] + "’s specification numbering")) + ", because " + esc(d["board"]) + "’s mark schemes for this course do not list them."
                 + (" Every tag was then checked by a second, independent tagging, and disagreements were settled against the specification." if "checked" in d.get("tagging", "") else "")
                 if "Velvet Study" in d.get("tagging", "") else "Topics come from the specification references printed in " + esc(d["board"]) + "’s own mark schemes."))
    if SETTEXT: page = page.replace(f'content="{esc(title)} by topic"', f'content="{esc(title)} by set text"')
    if OPTIONIDX: page = page.replace(f'content="{esc(title)} by topic"', f'content="{esc(title)} by option"')
    out = os.path.join(root, slug.strip("/"), "index.html")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w").write(page)
    # what the hub, the header menu and the mini-lesson links need to know about this page
    anchors = {}
    for ui, unum, u, subs in UNITS:
        if sum(len(rows.get(k, [])) for k in [unum] + subs): anchors[unum] = f"u{ui}"
        for k in subs:
            if rows.get(k): anchors[k] = "s-" + re.sub(r"[^a-z0-9]+", "-", k)
    info = dict(course=d["course"], level=d["level"], subject=d["subject"], board=d["board"], spec=d["spec"], url=slug,
                questions=total_rows, papers=len({r["paper"] for v in rows.values() for r in v}),
                series=[s for s in series if not s.startswith("Sample")], anchors=anchors,
                units=[(unum, u.get("lesson"), [(sb.get("num"), sb.get("lesson")) for sb in u["subs"] if isinstance(sb, dict)]) for ui, unum, u, subs in UNITS])
    return out, total_rows, info

TIERBAR = """<div class="pp-tier" role="group" aria-label="Tier"><span>Tier:</span>
 <button type="button" data-tier="all" aria-pressed="true">Both</button>
 <button type="button" data-tier="F" aria-pressed="false">Foundation</button>
 <button type="button" data-tier="H" aria-pressed="false">Higher</button>
</div>"""

TEMPLATE = """<!DOCTYPE html>
<html lang="en" class="sl">
<head>
<meta charset="UTF-8">
<script>/* aism-prefs: saved colour and text size, see /site-prefs.js */try{{(function(){{var L=localStorage,p=JSON.parse(L.getItem("aism-prefs")||"null");if(!p)return;var d=document.documentElement,a;if(p.s==="l"||p.s==="xl")d.setAttribute("data-vsize",p.s);if(p.sp)d.setAttribute("data-vspace","1");if(p.c)d.setAttribute("data-vcard","1");if(p.t&&/^[a-z]{{2,12}}$/.test(p.t)){{a=JSON.parse(L.getItem("aism-auth")||"null");if(a&&a.userId&&a.userId===p.u)d.setAttribute("data-vt",p.t)}}}})()}}catch(e){{}}</script>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
{robots}<title>{title} by {bynoun} | Velvet Study</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canon}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Velvet Study">
<meta property="og:title" content="{title} by topic">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="https://aistudymethod.com/og-share.png?v=20261203">
<link rel="stylesheet" href="/style.css">
<link rel="preload" href="/fonts/Fredoka.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/Nunito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/lesson-fonts.css?v=20261116">
<link rel="stylesheet" href="/site-lesson.css?v=20261118">
<script async src="https://plausible.io/js/pa-y_3K19wHddzHShFk02JEm.js"></script>
<script>window.plausible=window.plausible||function(){{(plausible.q=plausible.q||[]).push(arguments)}},plausible.init=plausible.init||function(i){{plausible.o=i||{{}}}};plausible.init()</script>
<style>
.pp-wrap{{max-width:1160px;margin:0 auto;padding:104px 24px 64px}}
.pp-crumb{{font-size:14px;color:var(--text-muted)}}
.pp-head{{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 24px;margin:14px 0 18px}}
.pp-head>div{{flex:1 1 480px}}
.pp-head>.pp-tabs{{flex:0 0 auto}}
.pp-head h1{{font-family:var(--fd);font-weight:700;font-size:clamp(30px,4vw,40px);line-height:1.1;margin:0 0 6px}}
.pp-head p{{margin:0;font-size:16px;color:var(--text-secondary)}}
.pp-tabs{{display:flex;gap:6px;padding:5px;border:2px solid var(--ink);border-radius:14px;background:#fff}}
.pp-tabs button,.pp-tier button{{font:inherit;font-family:var(--fd);font-weight:600;cursor:pointer;border:0;border-radius:10px;background:transparent;color:var(--ink)}}
.pp-tabs button{{font-size:15.5px;padding:8px 18px}}
.pp-tabs button[aria-pressed=true]{{background:var(--sun);box-shadow:0 2px 0 var(--ink)}}
.pp-tier{{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 20px;font-size:14px;font-weight:700;color:var(--text-secondary)}}
.pp-tier button{{font-size:14px;padding:5px 14px;border:1.5px solid var(--ink);border-radius:999px;background:#fff}}
.pp-tier button[aria-pressed=true]{{background:var(--ink);color:#fff}}
.pp-topic{{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}}
.pp-side{{flex:1 1 250px;max-width:300px;background:#fff;border:2px solid var(--ink);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:2px;position:sticky;top:90px;max-height:calc(100vh - 110px);overflow-y:auto;overscroll-behavior:contain}}
.pp-side b{{font-size:12.5px;font-weight:800;color:var(--text-muted);padding:6px 10px 8px;letter-spacing:.3px}}
.pp-side b.pp-part{{color:var(--ink);padding-top:12px}}
.pp-side a{{display:flex;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;text-decoration:none;color:var(--ink);font-weight:700;font-size:14.5px;line-height:1.3}}
.pp-side a:hover{{background:#fff1c2}}
.pp-side small{{font-size:12.5px;color:var(--text-muted);white-space:nowrap}}
.pp-main{{flex:999 1 560px;min-width:0;display:flex;flex-direction:column;gap:16px}}
.pp-unit{{display:flex;flex-direction:column;gap:14px;scroll-margin-top:90px}}
.pp-unit h2{{font-family:var(--fd);font-weight:600;font-size:26px;margin:10px 0 0}}
.pp-learn{{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;background:var(--ink);color:#fff;border-radius:16px;padding:14px 18px}}
.pp-learn span{{flex:1 1 280px;font-size:15px;line-height:1.45}}
.pp-learn a{{padding:9px 16px;border-radius:11px;background:var(--sun);color:var(--ink);text-decoration:none;font-family:var(--fd);font-weight:600}}
.pp-card{{background:#fff;border:2px solid var(--ink);border-radius:18px;overflow:hidden;scroll-margin-top:90px}}
.pp-card-h{{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 16px;padding:14px 18px;border-bottom:1px solid var(--border);background:#fff1c2}}
.pp-card-h h3{{font-family:var(--fd);font-weight:600;font-size:18px;margin:0}}
.pp-meta{{font-size:13.5px;color:var(--text-secondary)}}
.pp-scroll{{overflow-x:auto}}
.pp-card table,.pp-year table{{width:100%;border-collapse:collapse;font-size:15px}}
.pp-card table{{min-width:560px}}
.pp-card th{{text-align:left;color:var(--text-muted);font-size:12.5px;letter-spacing:.3px;font-weight:800;padding:10px 8px;text-transform:uppercase}}
.pp-card th:first-child,.pp-card td:first-child{{padding-left:18px}}
.pp-card td{{padding:9px 8px;border-top:1px solid rgba(44,40,64,.12)}}
.pp-open{{text-align:right;white-space:nowrap;padding-right:18px!important}}
.pp-btn{{display:inline-block;font-size:13.5px;font-weight:800;padding:6px 12px;border:1.5px solid var(--ink);border-radius:999px;text-decoration:none}}
.pp-q{{background:var(--ink);color:#fff!important}}
.pp-ms{{background:#fff;color:var(--ink)!important;margin-left:6px}}
.pp-more{{font:inherit;font-weight:800;font-size:14px;color:var(--accent);background:none;border:0;border-top:1px solid rgba(44,40,64,.12);width:100%;padding:11px;cursor:pointer}}
tr.pp-hide,.pp-card.pp-empty,[data-view][hidden]{{display:none}}
.pp-year{{background:#fff;border:2px solid var(--ink);border-radius:18px;overflow-x:auto}}
.pp-year table{{min-width:860px}}
.pp-year th,.pp-year td{{padding:13px 12px;text-align:left;border-top:1px solid rgba(44,40,64,.12);font-size:14.5px}}
.pp-year thead th{{background:#fff1c2;border-top:0;color:var(--text-muted);font-size:12.5px;letter-spacing:.3px;text-transform:uppercase;font-weight:800}}
.pp-year tbody th{{font-family:var(--fd);font-weight:600;font-size:16.5px;white-space:nowrap}}
.pp-none{{color:var(--text-muted);font-size:13.5px}}
.pp-note{{margin:16px 0 0;font-size:13.5px;line-height:1.6;color:var(--text-muted)}}
@media (max-width:820px){{.pp-wrap{{padding-top:92px}}.pp-side{{position:static;max-width:none;max-height:none}}}}
@media (max-width:640px){{.pp-card table{{min-width:0}}.pp-card thead{{display:none}}.pp-card tbody tr{{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;padding:11px 16px;border-top:1px solid rgba(44,40,64,.12)}}.pp-card td{{border:0;padding:0!important;font-size:15px}}.pp-card td:first-child{{font-weight:800}}.pp-card td.pp-open{{width:100%;text-align:left;padding-top:8px!important}}.pp-tabs{{width:100%}}.pp-tabs button{{flex:1}}}}
</style>
</head>
<body><nav>
 <div class="nav-inner">
 <a href="/" class="logo">
 <div class="logo-mark">V</div>
 <div class="logo-text">
 <span class="logo-primary">Velvet Study</span>
 <span class="logo-secondary">The Velvet Method®</span>
 </div>
 </a>
 <ul class="nav-links">
 <li><a href="/lessons.html">Mini-lessons</a></li>
 <li><a href="/past-papers/">Past Papers</a></li>
 <li><a href="/gcse-revision-games.html">Games</a></li>
 <li><a href="/subjects.html">Velvet Revision</a></li>
 <li><a href="/teachers.html">Teachers</a></li>
 </ul>
 <div class="nav-right">
 <a href="/classcraft/arcade.html#log-in" class="btn-primary">Log in</a>
 </div>
 </div>
</nav>
<main class="pp-wrap" data-course="{course}">
<div class="pp-crumb">Past Papers › {level} › {subject} › {board}</div>
<div class="pp-head">
 <div><h1>{title}</h1><p>Specification {spec} · Official question papers, mark schemes and examiner reports</p></div>
 <div class="pp-tabs" role="group" aria-label="View">
  <button type="button" data-show="year" aria-pressed="false">By year</button>
  <button type="button" data-show="topic" aria-pressed="true">{byname}</button>
 </div>
</div>
{tierbar}

<div data-view="topic" class="pp-topic">
 <aside class="pp-side"><b>{sidehead}</b>{side}</aside>
 <div class="pp-main">{main}</div>
</div>

<div data-view="year" hidden>
 <div class="pp-year"><table><thead><tr><th>Series</th>{yhead}</tr></thead><tbody>{yrows}</tbody></table></div>
 <p class="pp-note">These are all the {board} papers for this specification on <a href="{source}" target="_blank" rel="noopener">{board}’s website</a>: {nseries} exam series plus the sample set. Each link opens the official file.</p>
</div>

<p class="pp-note">Every link opens the official file on {board}’s website, and question links open at the page shown. {tagnote} Papers and mark schemes are {board}’s copyright. Velvet Study is not affiliated with {board}. Checked {built}.</p>
</main>
<script>
(function(){{
 var root=document.querySelector('.pp-wrap'), course=root.getAttribute('data-course');
 function track(n,p){{try{{window.plausible&&window.plausible(n,{{props:p}})}}catch(e){{}}}}
 var tier='all'; try{{if(root.querySelector('.pp-tier'))tier=localStorage.getItem('pp-tier')||'all'}}catch(e){{}}
 // ?tier=F|H in the link wins over the remembered choice, so a shared link opens the same view (site audit V14)
 try{{var qt=(new URLSearchParams(location.search).get('tier')||'').toUpperCase();if(root.querySelector('.pp-tier')&&(qt==='F'||qt==='H'))tier=qt}}catch(e){{}}
 function viewUrl(id){{return location.origin+location.pathname+(tier==='all'?'':'?tier='+tier)+(id?'#'+id:'')}}
 function apply(){{
  root.querySelectorAll('.pp-tier button').forEach(function(b){{b.setAttribute('aria-pressed',b.getAttribute('data-tier')===tier?'true':'false')}});
  root.querySelectorAll('.pp-card').forEach(function(c){{
   var rows=c.querySelectorAll('tbody tr'),shown=0,open=c.classList.contains('pp-all');
   rows.forEach(function(r){{var ok=tier==='all'||r.getAttribute('data-tier')===tier;if(ok)shown++;r.classList.toggle('pp-hide',!ok||(!open&&shown>6))}});
   var m=c.querySelector('.pp-more'); if(m){{m.hidden=open||shown<=6;m.textContent='Show all '+shown+' questions'}}
   c.classList.toggle('pp-empty',shown===0);
   var mk=0;rows.forEach(function(r){{if(tier==='all'||r.getAttribute('data-tier')===tier)mk+=+r.getAttribute('data-m')}});
   var me=c.querySelector('.pp-meta');if(me)me.textContent=shown+' question'+(shown===1?'':'s')+' · '+mk+' mark'+(mk===1?'':'s');
  }});
  root.querySelectorAll('.pp-side a[data-u]').forEach(function(a){{
   var u=document.getElementById(a.getAttribute('data-u')),n=0;
   u.querySelectorAll('tbody tr').forEach(function(r){{if(tier==='all'||r.getAttribute('data-tier')===tier)n++}});
   a.querySelector('small').textContent=n+' Qs';
  }});
  root.querySelectorAll('.pp-year [data-tier]').forEach(function(x){{x.hidden=!(tier==='all'||x.getAttribute('data-tier')===tier)}});
 }}
 root.querySelectorAll('.pp-tier button').forEach(function(b){{b.addEventListener('click',function(){{tier=b.getAttribute('data-tier');try{{localStorage.setItem('pp-tier',tier)}}catch(e){{}};apply();try{{history.replaceState(null,'',viewUrl()+location.hash)}}catch(e){{}};track('Past papers: tier',{{course:course,tier:tier}})}})}});
 root.querySelectorAll('.pp-more').forEach(function(b){{b.addEventListener('click',function(){{b.closest('.pp-card').classList.add('pp-all');apply()}})}});
 root.querySelectorAll('.pp-tabs button').forEach(function(b){{b.addEventListener('click',function(){{
  var v=b.getAttribute('data-show');
  root.querySelectorAll('.pp-tabs button').forEach(function(x){{x.setAttribute('aria-pressed',x===b?'true':'false')}});
  root.querySelectorAll('[data-view]').forEach(function(x){{x.hidden=x.getAttribute('data-view')!==v}});
  track('Past papers: view',{{course:course,view:v}});
 }})}});
 root.addEventListener('click',function(e){{var a=e.target.closest('a[data-ev]');if(a)track('Past papers: open',{{course:course,kind:a.getAttribute('data-ev')}})}});
 // "Copy link" on each topic card: the link carries the tier and the card, for setting work
 root.querySelectorAll('.pp-card[id]').forEach(function(c){{
  var h=c.querySelector('.pp-card-h'); if(!h)return;
  var b=document.createElement('button'); b.type='button'; b.className='pp-copy'; b.textContent='Copy link';
  b.setAttribute('style','font:inherit;font-size:13px;font-weight:700;cursor:pointer;border:1.5px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);padding:2px 10px');
  b.addEventListener('click',function(){{
   var u=viewUrl(c.id);
   function done(){{b.textContent='Copied';setTimeout(function(){{b.textContent='Copy link'}},1800)}}
   function old(){{try{{var t=document.createElement('textarea');t.value=u;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);done()}}catch(e){{}}}}
   try{{navigator.clipboard.writeText(u).then(done,old)}}catch(e){{old()}}
   track('Past papers: copy link',{{course:course,tier:tier}});
  }});
  h.appendChild(b);
 }});
 apply();
}})();
</script>
<script src="/site-account.js?v=20261118" defer></script>
<script src="/script.js"></script>
<!-- NAV-MENU-START --><script src="/nav-menu.js?v=20261203" defer></script><!-- NAV-MENU-END --></body>
</html>
"""

LEVEL_ORDER = ["GCSE", "A-level"]
BOARD_ORDER = ["AQA", "Edexcel", "OCR", "Eduqas", "WJEC", "CCEA"]

def lesson_links(info, lesson_dir):
    """Map each mini-lesson of the course to the place on the past papers page that covers its topic.
    A lesson is matched, in this order, by: being the lesson named for a unit or subsection in the data
    file; a specification number at the start of its title ("3.6.1 …", "AQA A-level Biology 3.3 …");
    or its file name without "-part-N" and small words matching a unit lesson's (genetics-populations-
    and-ecosystems-part-2 → genetics-populations-ecosystems). Lessons matching none (e.g. Practical
    skills) get no link. Links only go to a unit or subsection that has questions."""
    f = os.path.join(lesson_dir, info["course"] + ".json")
    if not os.path.exists(f): return {}
    rows = json.load(open(f))["t"]
    pre = "/classcraft/adventures/" + info["course"] + "-"
    slug_of = lambda path: path[len(pre):-len("-mini-lesson.html")] if path and path.startswith(pre) else None
    A = info["anchors"]
    by_slug = {}
    for unum, ul, subs in info["units"]:
        for num, sl in subs:
            if slug_of(sl) and num in A: by_slug.setdefault(slug_of(sl), num)
        if slug_of(ul) and unum in A: by_slug.setdefault(slug_of(ul), unum)
    norm = lambda x: "-".join(w for w in re.sub(r"-part-\d+$", "", x).split("-") if w not in ("and", "the", "of", ""))
    by_norm = {norm(k): v for k, v in by_slug.items()}
    out = {}
    for r in rows:
        slug, title = r[0], r[1]
        key = by_slug.get(slug)
        if not key:
            m = re.search(r"(?:^|\s)(\d+\.\d+(?:\.\d+)*)\s", title + " ")
            if m:
                num = m.group(1)
                while num and num not in A: num = num.rsplit(".", 1)[0] if num.count(".") > 1 else ""
                key = num or None
        if not key: key = by_norm.get(norm(slug))
        if key: out[slug] = info["url"] + "#" + A[key]
    return out

def build_hub(infos, root=".", lesson_dir="classcraft/quizzes/lesson-next"):
    """Writes past-papers/index.html (the hub), past-papers/menu.json (the header menu's course list)
    and past-papers/lesson-links.json (mini-lesson → its topic on the course page, for lesson-next.js)."""
    infos = sorted(infos, key=lambda i: (LEVEL_ORDER.index(i["level"]) if i["level"] in LEVEL_ORDER else 9, i["subject"],
                                         BOARD_ORDER.index(i["board"]) if i["board"] in BOARD_ORDER else 9))
    menu = [dict(l=i["level"], s=i["subject"], b=i["board"], spec=i["spec"], u=i["url"], q=i["questions"], p=i["papers"]) for i in infos]
    links = {i["course"]: lesson_links(i, os.path.join(root, lesson_dir)) for i in infos}
    links = {k: v for k, v in links.items() if v}
    os.makedirs(os.path.join(root, "past-papers"), exist_ok=True)
    json.dump(menu, open(os.path.join(root, "past-papers", "menu.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    json.dump(links, open(os.path.join(root, "past-papers", "lesson-links.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    body = []
    for lv in [l for l in LEVEL_ORDER if any(i["level"] == l for i in infos)]:
        cards = []
        for subj in sorted({i["subject"] for i in infos if i["level"] == lv}):
            bs = [i for i in infos if i["level"] == lv and i["subject"] == subj]
            cards.append(f'<div class="ph-card"><h3>{esc(subj)}</h3>' + "".join(
                f'<a class="ph-board" href="{esc(i["url"])}" data-k="{esc(i["course"])}"><b>{esc(i["board"])}</b><small>{esc(i["spec"])} · {esc(i["series"][-1].split()[-1])}–{esc(i["series"][0].split()[-1])}</small>'
                f'<span>{i["questions"]:,} questions from {i["papers"]} papers</span><i>→</i></a>'
                for i in bs) + "</div>")
        body.append(f'<section class="ph-level"><h2>{esc(lv)}</h2><div class="ph-grid">{"".join(cards)}</div></section>')
    total = sum(i["questions"] for i in infos)
    page = HUB.format(robots='<meta name="robots" content="noindex">\n' if NOINDEX else "", body="".join(body),
                      nav=TEMPLATE[TEMPLATE.index("<body><nav>") + 6:TEMPLATE.index("</nav>") + 6], total=f"{total:,}",
                      head=TEMPLATE[TEMPLATE.index("<link rel=\"icon\""):TEMPLATE.index("<style>")].replace("{{", "{").replace("}}", "}"))
    out = os.path.join(root, "past-papers", "index.html")
    open(out, "w").write(page)
    return out, links

HUB = """<!DOCTYPE html>
<html lang="en" class="sl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
{robots}<title>GCSE and A-level past papers by topic | Velvet Study</title>
<meta name="description" content="GCSE and A-level past paper questions sorted by specification topic, with links to the official question papers and mark schemes.">
<link rel="canonical" href="https://aistudymethod.com/past-papers/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Velvet Study">
<meta property="og:title" content="GCSE and A-level past papers by topic">
<meta property="og:url" content="https://aistudymethod.com/past-papers/">
{head}<style>
.ph-wrap{{max-width:1160px;margin:0 auto;padding:104px 24px 64px}}
.ph-wrap h1{{font-family:var(--fd);font-weight:700;font-size:clamp(30px,4vw,42px);line-height:1.1;margin:10px 0 8px}}
.ph-lead{{font-size:17px;line-height:1.55;color:var(--text-secondary);max-width:720px;margin:0 0 8px}}
.ph-level h2{{font-family:var(--fd);font-weight:600;font-size:26px;margin:34px 0 14px}}
.ph-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}}
.ph-card{{background:#fff;border:2px solid var(--ink);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}}
.ph-card h3{{font-family:var(--fd);font-weight:600;font-size:21px;margin:0 2px}}
a.ph-board{{position:relative;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;padding:12px 44px 12px 14px;border:2px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);text-decoration:none;transition:transform .12s,box-shadow .12s}}
a.ph-board:hover,a.ph-board:focus-visible{{background:#fff1c2;transform:translateY(-2px);box-shadow:0 4px 0 var(--ink)}}
a.ph-board b{{font-family:var(--fd);font-weight:600;font-size:18px}}
a.ph-board small{{font-size:13px;font-weight:700;color:var(--text-muted)}}
a.ph-board span{{flex-basis:100%;font-size:14px;color:var(--text-secondary)}}
a.ph-board i{{position:absolute;right:16px;top:50%;transform:translateY(-50%);font-style:normal;font-size:20px;font-weight:800}}
.ph-note{{margin:34px 0 0;font-size:13.5px;line-height:1.6;color:var(--text-muted);max-width:820px}}
@media (max-width:820px){{.ph-wrap{{padding-top:92px}}}}
</style>
</head>
<body>{nav}
<main class="ph-wrap">
<div class="pp-crumb" style="font-size:14px;color:var(--text-muted)">Past Papers</div>
<h1>Past papers by topic</h1>
<p class="ph-lead">{total} questions from the official GCSE and A-level papers, sorted into specification topics. Pick a topic, open the question at the right page, then check it against the mark scheme.</p>
{body}
<p class="ph-note">Every link opens the official file on the exam board’s own website. Papers and mark schemes are the exam boards’ copyright; Velvet Study is not affiliated with any exam board.</p>
</main>
<script>document.querySelector('.ph-wrap').addEventListener('click',function(e){{var a=e.target.closest('a.ph-board');if(a)try{{window.plausible&&window.plausible('Past papers: hub open',{{props:{{course:a.getAttribute('data-k')}}}})}}catch(x){{}}}});</script>
<script src="/site-account.js?v=20261118" defer></script>
<script src="/script.js"></script>
<!-- NAV-MENU-START --><script src="/nav-menu.js?v=20261203" defer></script><!-- NAV-MENU-END --></body>
</html>
"""

if __name__ == "__main__":
    # python3 tools/past-papers/build-past-papers.py classcraft/_data/past-papers/*.json   (from the site root)
    # builds every course page given, then the hub, the menu list and the mini-lesson links from all of them
    infos = []
    for f in sys.argv[1:]:
        out, n, info = build(f)
        infos.append(info)
        print(out, n, "question rows")
    out, links = build_hub(infos)
    print(out, len(infos), "courses;", sum(len(v) for v in links.values()), "mini-lessons linked")
