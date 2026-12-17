#!/usr/bin/env python3
"""patch_builder_settext.py — opt-in "set text" mode for build-past-papers.py (applied once; refuses to run twice).
A course data file with  "index": "set text"  gets: set-text wording (title, tab, side heading, description), its own
"tag_note", one row per question part (no merging), and a Focus column from each part's "focus". Courses without the
field build byte-for-byte as before."""
import sys
p = "tools/past-papers/build-past-papers.py"; s = open(p).read()
if "SETTEXT" in s: sys.exit("already patched")
def rep(old, new, n=1):
    global s
    if s.count(old) != n: sys.exit(f"anchor found {s.count(old)} times, expected {n}: {old[:70]!r}")
    s = s.replace(old, new)
rep('''    U = d.get("unit_prefix", "4")\n''', '''    U = d.get("unit_prefix", "4")\n    SETTEXT = d.get("index") == "set text"   # English Literature: cards per set text, one row per part, Focus column\n    has_focus = any(p.get("focus") for p in d["parts"])\n''')
rep('''                if r and r["q"] == p["id"][:2] and r["end_idx"] == plist.index(p) - 1:''', '''                if r and not SETTEXT and r["q"] == p["id"][:2] and r["end_idx"] == plist.index(p) - 1:''')
rep('''                    r = dict(paper=pid, q=p["id"][:2], parts=[p["id"]], marks=p["marks"] or 0,''', '''                    r = dict(paper=pid, q=p["id"][:2], parts=[p["id"]], marks=p["marks"] or 0, focus=p.get("focus", ""),''')
rep("""                f'<td>Q{esc(part_label(r))}</td><td class="pp-mk">""", """                f'<td>Q{esc(part_label(r))}</td>' + (f'<td class="pp-focus">{esc(r["focus"])}</td>' if has_focus else "") + ('<td class="pp-mk" style="white-space:nowrap">' if has_focus else '<td class="pp-mk">') + f'""")
rep('''<th>Question</th><th>Marks</th>''', '''<th>Question</th>' + ('<th>Focus</th>' if has_focus else '') + f'<th>Marks</th>''')
rep('''(f'<div class="pp-learn"><span>New to this topic? Learn it first, then prove it on real exam questions.</span>\'''',
    '''(f'<div class="pp-learn"><span>New to this {"section" if SETTEXT else "topic"}? Learn it first, then prove it on real exam questions.</span>\'''')
rep('''    desc = (f'Every {d["board"]} {d["level"]} {d["subject"]} ({d["spec"]}) past paper question sorted by specification topic, \'''',
    '''    desc = (f'Every {d["board"]} {d["level"]} {d["subject"]} ({d["spec"]}) past paper question sorted by {"set text" if SETTEXT else "specification topic"}, \'''')
rep('''        tagnote=("Topics were assigned''', '''        bynoun=("set text" if SETTEXT else "topic"), byname=("By set text" if SETTEXT else "By topic"), sidehead=("SET TEXTS" if SETTEXT else "SPECIFICATION ORDER"),
        tagnote=esc(d["tag_note"]) if d.get("tag_note") else ("Topics were assigned''')
rep('''<title>{title} by topic | Velvet Study</title>''', '''<title>{title} by {bynoun} | Velvet Study</title>''')
rep('''aria-pressed="true">By topic</button>''', '''aria-pressed="true">{byname}</button>''')
rep('''<aside class="pp-side"><b>SPECIFICATION ORDER</b>{side}</aside>''', '''<aside class="pp-side"><b>{sidehead}</b>{side}</aside>''')
rep('''    out = os.path.join(root, slug.strip("/"), "index.html")\n''', '''    if SETTEXT: page = page.replace(f'content="{esc(title)} by topic"', f'content="{esc(title)} by set text"')\n    out = os.path.join(root, slug.strip("/"), "index.html")\n''')
open(p, "w").write(s); print("patched")
