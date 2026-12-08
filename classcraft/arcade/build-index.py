#!/usr/bin/env python3
"""Split arcade/index.js into lazy-loaded parts.

Reads   : arcade/index.js            (the existing 356 kB blob - source of truth)
Writes  : arcade/boot.js             subject list + precomputed TODAY table
          arcade/subjects/<id>.json  one per subject, fetched when picked
          arcade/legacy/<s>__<l>.json  fetched after a level is picked
          arcade/flat.json           Quick Play pool, fetched on click

Re-run this whenever index.js changes, or when the TODAY table runs out.
The TODAY table is precomputed because Arcade.seededShuffle(flat, dayNumber())
is deterministic - there is no reason to ship 356 kB so every browser can
compute the same answer. mulberry32 + Fisher-Yates are reproduced below and
are verified against the real JS by arcade/verify-index.js.
"""
import json, os, re, time

M32 = 0xFFFFFFFF
def mulberry32(seed):
    t = seed & M32
    def rnd():
        nonlocal t
        t = (t + 0x6D2B79F5) & M32
        r = ((t ^ (t >> 15)) * (1 | t)) & M32
        r = (r ^ ((r + (((r ^ (r >> 7)) * (61 | r)) & M32)) & M32)) & M32
        return ((r ^ (r >> 14)) & M32) / 4294967296.0
    return rnd

def seeded_shuffle(arr, seed):
    rnd = mulberry32(seed); a = list(arr)
    for i in range(len(a) - 1, 0, -1):
        j = int(rnd() * (i + 1)); a[i], a[j] = a[j], a[i]
    return a

DAYS = 180          # 6 months; the client falls back to flat.json if it runs out
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)

src = open('index.js').read()
d = json.loads(src[src.index('{'):].rstrip().rstrip(';'))
subs, legacy = d['subjects'], d.get('legacy', {})

# Two Truths depth flag (Oct 2026): t.tt = 1 when the topic's misconception
# bank has >= 12 usable distinct questions — the same rule as ttPool in
# quizzes/two-truths.html (keep the two in step). Thinner topics don't get
# the Two Truths cabinet in the lobby or in Quick Play; the game page itself
# shows "needs a deeper bank" for them. Derived here, not stored in index.js.
TT_MIN = 12
OPT_RE = re.compile(r"\b(all|none|both|neither) of (the|these)\b|\b(above|below)\b|^(both|neither|all three)\b", re.I)
YN_RE = re.compile(r"^\s*(no|yes)\b\s*[.,:;!]?\s*[-–—]?\s*", re.I)
def tt_deep(stem):
    p = os.path.join('..', 'evaluate', 'misconception-banks', stem + '.json')
    try: b = json.load(open(p))
    except Exception: return False
    if b.get('quality') == 'low': return False
    seen, n = set(), 0
    for it in b.get('items') or []:
        if not (it and it.get('q') and it.get('misconception') and it.get('correct')) or it.get('working'): continue
        c, m = str(it['correct']), str(it['misconception'])
        if len(YN_RE.sub('', c, count=1)) < 12: continue
        if OPT_RE.search(c) or OPT_RE.search(m): continue
        if c.strip().lower() == m.strip().lower(): continue
        k = str(it['q']).strip().lower()
        if k in seen: continue
        seen.add(k); n += 1
    return n >= TT_MIN
tt_count = 0
for sx in subs:
    for l in sx.get('levels', []):
        for b in l.get('boards', []):
            for t in b.get('topics', []):
                t.pop('tt', None)
                if t.get('s') and tt_deep(t['s']):
                    t['tt'] = 1; tt_count += 1

# Higher or Lower flag (Dec 2026): t.hl = 1 when the topic's own spec has at
# least one numerical the game can use — the same test as toCard0 in
# quizzes/higher-lower.html (keep the two in step). Without one the game page
# shows "Numbers in production"; a random sample of 80 topics found that on
# 26 of them, while the lobby still showed the cabinet as playable.
def js_number(a):
    if isinstance(a, bool): return 1.0 if a else 0.0
    if a is None: return 0.0
    if isinstance(a, (int, float)): return float(a)
    t = str(a).strip()
    if t == '': return 0.0
    try:
        if re.fullmatch(r'[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?', t): return float(t)
        if re.fullmatch(r'0[xX][0-9a-fA-F]+', t): return float(int(t, 16))
    except Exception: pass
    return float('nan')
def hl_ready(stem):
    try: sp = json.load(open(os.path.join('..', 'adventures', '_specs', stem + '.json')))
    except Exception: return False
    for n in sp.get('numericals') or []:
        if not isinstance(n, dict) or not isinstance(n.get('q'), str) or not n['q'].strip(): continue
        v = js_number(n.get('answer'))
        if v != v or v in (float('inf'), float('-inf')): continue
        if 0.01 <= abs(v) <= 1e9: return True
    return False
hl_count = 0
for sx in subs:
    for l in sx.get('levels', []):
        for b in l.get('boards', []):
            for t in b.get('topics', []):
                t.pop('hl', None)
                if t.get('s') and hl_ready(t['s']):
                    t['hl'] = 1; hl_count += 1

os.makedirs('subjects', exist_ok=True)
os.makedirs('legacy', exist_ok=True)
W = lambda p, o: open(p, 'w').write(json.dumps(o, separators=(',', ':')))

for sx in subs:
    W('subjects/%s.json' % sx['id'], sx)
for k, v in legacy.items():
    W('legacy/%s.json' % k.replace('|', '__'), v)
# Page -> legacy-list index, read by the end card's "Next cabinet" on the six
# legacy templates (Arcade.nextCabinet in quizzes/arcade.js), Oct 2026.
pages = {}
lkeys = [k.replace('|', '__') for k in legacy]
for i, (k, v) in enumerate(legacy.items()):
    for g in v:
        pages[os.path.basename(g['f'])[:-5]] = i
W('legacy/_pages.json', {"k": lkeys, "p": pages})

# Flat list in the SAME order arcade.html built it - the order defines the daily pick.
flat_full, quick = [], []
for sx in subs:
    for l in sx.get('levels', []):
        for b in l.get('boards', []):
            for t in b.get('topics', []):
                flat_full.append({"subject": sx["id"], "subjectLabel": sx["d"], "level": l["id"],
                                  "board": b["id"], "topic": t["slug"], "topicLabel": t["d"]})
                if t.get('s'):
                    quick.append([sx["id"], l["id"], b["id"], t["slug"]])   # arrays: half the bytes
W('flat.json', quick)

day0 = int(time.time() // 86400) - 2      # start 2 days back to survive clock skew / timezones
daily = {}
for day in range(day0, day0 + DAYS):
    p = seeded_shuffle(flat_full, day)[0]
    daily[str(day)] = [p["subject"], p["level"], p["board"], p["topic"], p["topicLabel"]]  # subjectLabel comes from boot.subjects

open('boot.js', 'w').write('window.ARCADE_BOOT=' + json.dumps(
    {"subjects": [{"id": x["id"], "d": x["d"],
                   "lv": [l["d"] for l in x.get("levels", [])]} for x in subs],
     "daily": daily, "dailyFrom": day0, "dailyTo": day0 + DAYS - 1},
    separators=(',', ':')) + ';')

kb = lambda p: os.path.getsize(p) / 1024
print("boot.js      %7.1f kB   subject list + %d days of TODAY (%d..%d)" % (kb('boot.js'), DAYS, day0, day0 + DAYS - 1))
print("flat.json    %7.1f kB   %d playable topics" % (kb('flat.json'), len(quick)))
print("two truths   %d topics deep enough (tt=1)" % tt_count)
print("higher/lower %d topics with usable numbers (hl=1)" % hl_count)
print("subjects/    %3d files  median %.1f kB" % (len(subs), sorted(kb('subjects/%s.json' % x['id']) for x in subs)[len(subs)//2]))
print("legacy/      %3d files  median %.1f kB" % (len(legacy), sorted(kb('legacy/%s.json' % k.replace('|','__')) for k in legacy)[len(legacy)//2]))
print()
print("first paint  %.1f kB  (index.js was %.1f kB)  -> %.1f%% smaller" % (kb('boot.js'), kb('index.js'), 100*(1-kb('boot.js')/kb('index.js'))))
