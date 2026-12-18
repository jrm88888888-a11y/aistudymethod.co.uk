#!/usr/bin/env python3
"""patch_builder_option.py — opt-in "option" mode for build-past-papers.py (GCSE History; refuses to run twice).
A course data file with  "index": "option"  gets: option wording (title "... by option", tab "By option", side heading
"OPTIONS", description "sorted by option and key topic", "New to this option?", whole-option card "(across the option)") and one row per question part (no merging,
as for "set text": History papers print EITHER/OR alternatives inside one question, e.g. 1(c)(i) / 1(c)(ii), which must not be
added together). Units = options (with "part" = the paper/section heading in the side list), subs = the spec's key topics / Parts.
Courses without the field build byte-for-byte as before."""
import sys
p = "tools/past-papers/build-past-papers.py"; s = open(p).read()
if "OPTIONIDX" in s: sys.exit("already patched")
def rep(old, new, n=1):
    global s
    if s.count(old) != n: sys.exit(f"anchor found {s.count(old)} times, expected {n}: {old[:70]!r}")
    s = s.replace(old, new)
rep('''    SETTEXT = d.get("index") == "set text"   # English Literature: cards per set text, one row per part, Focus column\n''',
    '''    SETTEXT = d.get("index") == "set text"   # English Literature: cards per set text, one row per part, Focus column\n    OPTIONIDX = d.get("index") == "option"   # History: cards per option and key topic, one row per part (EITHER/OR parts never added together)\n''')
rep('''if r and not SETTEXT and r["q"]''', '''if r and not SETTEXT and not OPTIONIDX and r["q"]''')
rep('''New to this {"section" if SETTEXT else "topic"}?''', '''New to this {"section" if SETTEXT else "option" if OPTIONIDX else "topic"}?''')
rep('''past paper question sorted by {"set text" if SETTEXT else "specification topic"}, ''', '''past paper question sorted by {"set text" if SETTEXT else "option and key topic" if OPTIONIDX else "specification topic"}, ''')
rep('''        bynoun=("set text" if SETTEXT else "topic"), byname=("By set text" if SETTEXT else "By topic"), sidehead=("SET TEXTS" if SETTEXT else "SPECIFICATION ORDER"),''',
    '''        bynoun=("set text" if SETTEXT else "option" if OPTIONIDX else "topic"), byname=("By set text" if SETTEXT else "By option" if OPTIONIDX else "By topic"),
        sidehead=("SET TEXTS" if SETTEXT else "OPTIONS" if OPTIONIDX else "SPECIFICATION ORDER"),''')
rep('''    if SETTEXT: page = page.replace(f'content="{esc(title)} by topic"', f'content="{esc(title)} by set text"')\n''',
    '''    if SETTEXT: page = page.replace(f'content="{esc(title)} by topic"', f'content="{esc(title)} by set text"')\n    if OPTIONIDX: page = page.replace(f'content="{esc(title)} by topic"', f'content="{esc(title)} by option"')\n''')
rep('''NAMES[k] + (" (whole topic)" if has_subs else "")''', '''NAMES[k] + ((" (across the option)" if OPTIONIDX else " (whole topic)") if has_subs else "")''')
open(p, "w").write(s); print("patched")
