#!/usr/bin/env python3
"""Student catch-up line on the lesson welcome screen, under the topic heading.

  Missed it? Zoned out? Didn't get it? Catch up 10 minutes at a time.

The number is the page's own typical mission length (the upper median of the
mission minutes in classcraft/quizzes/lesson-next/<course>.json, the same
figures the welcome chips show), so it never contradicts the times on the page:
  several missions   -> "Catch up N minutes at a time."
  one mission        -> "Catch up in about N minutes."
  no minutes on file -> "Catch up one mission at a time."

Only the welcome screen changes: one <p> between CATCHUP markers straight after
the first <h1>. Titles, H1s and meta descriptions are untouched. Safe to re-run
(it replaces its own block); --remove takes the line out again.

AP lessons carry an older line under it, "Short, curiosity-driven missions (about
20 minutes each) that teachers can assign." No AP mission is estimated at 20
minutes (they run 5 to 15), so on pages that get the catch-up line the bracket is
dropped: the catch-up line now gives the time. --remove does not put it back.

  python3 tools/add-catchup-line.py physics             # one or more subjects
  python3 tools/add-catchup-line.py physics --dry-run
  python3 tools/add-catchup-line.py physics --remove
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADV = os.path.join(ROOT, 'classcraft', 'adventures')
NEXT = os.path.join(ROOT, 'classcraft', 'quizzes', 'lesson-next')
SUF = '-mini-lesson.html'
LEAD = "Missed it? Zoned out? Didn't get it?"
AP_OLD = 'missions (about 20 minutes each) that teachers can assign'
AP_NEW = 'missions that teachers can assign'
STYLE = "margin:0 0 8px;font-family:'Fredoka';font-weight:600;font-size:1.12rem;line-height:1.3"
BLOCK = re.compile(r'\s*<!-- CATCHUP-START -->.*?<!-- CATCHUP-END -->', re.S)
H1 = re.compile(r'(\n?)([ \t]*)(<h1>.*?</h1>)', re.S)


def line_for(mins):
    if not mins:
        return LEAD + ' Catch up one mission at a time.'
    s = sorted(mins)
    n = s[len(s) // 2]
    if len(mins) == 1:
        return f'{LEAD} Catch up in about {n} minutes.'
    return f'{LEAD} Catch up {n} minutes at a time.'


def pages(subjects):
    out = {}
    for f in sorted(glob.glob(os.path.join(NEXT, '*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        if not isinstance(d, dict) or d.get('s') not in subjects:
            continue
        g = os.path.basename(f)[:-5]
        for row in d.get('t', []):
            stem = row[4] if len(row) > 4 and row[4] else g + '-' + row[0]
            mins = [r[2] for r in d.get('m', {}).get(row[0], []) if isinstance(r[2], (int, float))]
            out.setdefault(stem + SUF, mins)
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry, remove = '--dry-run' in sys.argv, '--remove' in sys.argv
    if not args:
        sys.exit(__doc__)
    changed = same = skipped = 0
    for fn, mins in sorted(pages(set(args)).items()):
        path = os.path.join(ADV, fn)
        if not os.path.exists(path):
            print('missing', fn); skipped += 1; continue
        src = open(path, encoding='utf-8').read()
        new = BLOCK.sub('', src, count=1)
        if not remove:
            m = H1.search(new)
            if not m:
                print('no h1', fn); skipped += 1; continue
            ind = m.group(2)
            block = (f'\n{ind}<!-- CATCHUP-START --><p class="catchup" style="{STYLE}">'
                     f'{line_for(mins)}</p><!-- CATCHUP-END -->')
            new = new[:m.end()] + block + new[m.end():]
            new = new.replace(AP_OLD, AP_NEW)
        if new == src:
            same += 1; continue
        changed += 1
        if not dry:
            open(path, 'w', encoding='utf-8').write(new)
    print(f'{"would change" if dry else "changed"} {changed}, unchanged {same}, skipped {skipped}')


if __name__ == '__main__':
    main()
