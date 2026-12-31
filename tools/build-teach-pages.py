#!/usr/bin/env python3
"""Build the teacher course pages and the course directory on teachers.html.

Reads classcraft/quizzes/lesson-next/<course>.json (run tools/build-lesson-next.py
first) and classcraft/topic-slugs.js, and writes:
  teach/<course>.html   one page per subject-level-board, lessons in the order of
                        the specification's topic list (extras listed separately)
  teachers.html         the block between <!-- COURSES-START --> and
                        <!-- COURSES-END --> is regenerated
Run from anywhere:  python3 tools/build-teach-pages.py
"""
import json, os, re, html, collections, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CC = os.path.join(ROOT, 'classcraft')
DATA = os.path.join(CC, 'quizzes', 'lesson-next')
OUT = os.path.join(ROOT, 'teach')
SITE = 'https://aistudymethod.com'
V = '20261008b'
CSS_V = '20261130c'   # teach.css only (bumping V would touch every revise/ page)
# Teacher tagline, shown in the hero of course pages that have class slides (inline style: no CSS_V bump).
TAGLINE = ('<p class="tc-tagline" style="font-size:clamp(1.15rem,2.2vw,1.4rem);font-weight:700;color:var(--accent);'
           'line-height:1.35;margin:-.35rem 0 .9rem;max-width:700px">Teach it. Catch them up. Go over it again. Revise it.</p>')

def load_js_object(path, name):
    s = open(path, encoding='utf8').read()
    i = s.index(name); i = s.index('{', i)
    return json.JSONDecoder().raw_decode(s[i:])[0]

BOARD_TOPICS = load_js_object(os.path.join(CC, 'topic-slugs.js'), 'window.BOARD_TOPICS')
SPECS = {e['key']: e for e in json.load(open(os.path.join(CC, 'specs-manifest.json'), encoding='utf8'))}
e = lambda s: html.escape(str(s), quote=True)

# Class slides (teacher PowerPoint decks, one per mission), hosted on Bunny.
# classcraft/_data/class-slides.json: lesson stem -> {topic, spec, dir, missions: [{n, q, obj, slides, bytes}]}
SLIDES_CDN = 'https://aistudymethodpullzone.b-cdn.net/class-slides'
try: SLIDES = json.load(open(os.path.join(CC, '_data', 'class-slides.json'), encoding='utf8'))
except (OSError, ValueError): SLIDES = {}

LEVELS = [('ks3', 'Key Stage 3'), ('gcse', 'GCSE and IGCSE'), ('a-level', 'A-Level'), ('ibdp', 'IB Diploma'), ('ap', 'AP (Advanced Placement)')]
LEVEL_SHORT = {'ks3': 'KS3', 'gcse': 'GCSE', 'a-level': 'A-Level', 'ibdp': 'IB Diploma', 'ap': 'AP'}
BOARD_ORDER = ['general', 'aqa', 'edexcel', 'ocr', 'eduqas', 'wjec', 'ccea', 'cambridge-igcse', 'edexcel-igcse', 'hl', 'sl', 'ib',
               'physics-1', 'physics-2', 'physics-c-mechanics', 'physics-c-em', 'collegeboard']   # AP courses last
DOC = {'ks3': 'National Curriculum programme of study', 'ibdp': 'IB subject guide', 'ap': 'College Board course framework'}

NAV = '''<nav>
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
 <li><a href="/gcse-revision-games.html">Games</a></li>
 <li><a href="/subjects.html">Velvet Revision</a></li>
 <li><a href="/teachers.html" class="active">Teachers</a></li>
 </ul>
 <div class="nav-right">
 <a href="/classcraft/arcade.html#log-in" class="btn-primary">Log in</a>
 </div>
 </div>
</nav>'''

FOOTER = '''<footer>
 <div class="footer-inner">
 <div class="footer-top">
 <div class="footer-brand">
 <a href="/" class="logo">
 <div class="logo-mark">V</div>
 <div class="logo-text">
 <span class="logo-primary">Velvet Study</span>
 <span class="logo-secondary">The Velvet Method®</span>
 </div>
 </a>
 <p>Free mini-lessons, quizzes and games for every course, built around the Velvet Method — a six-step study system designed by teachers.</p>
 </div>
 <div class="footer-col">
 <h5>Subjects</h5>
 <ul>
 <li><a href="/subjects.html#sciences">Sciences</a></li>
 <li><a href="/subjects.html#maths">Mathematics</a></li>
 <li><a href="/subjects.html#humanities">Humanities</a></li>
 <li><a href="/revise/index.html">Free Revision Guides</a></li>
 <li><a href="/subjects.html">All Subjects →</a></li>
 </ul>
 </div>
 <div class="footer-col">
 <h5>Learn</h5>
 <ul>
 <li><a href="/lessons.html">Mini-lessons</a></li>
 <li><a href="/velvet-method.html">The Velvet Method</a></li>
 <li><a href="/guides/">Guides</a></li>
 <li><a href="/subjects.html">Free Resources</a></li>
 </ul>
 </div>
 <div class="footer-col">
 <h5>Info</h5>
 <ul>
 <li><a href="/teachers.html">For Teachers</a></li>
 <li><a href="/parents.html">For Parents</a></li>
 <li><a href="/teachers.html#contact">Contact</a></li>
 <li><a href="/privacy.html">Privacy Policy</a></li>
 <li><a href="/terms.html">Terms of Service</a></li>
 </ul>
 </div>
 </div>
 <div class="footer-bottom">
 <p>© 2026 Velvet Study · aistudymethod.com · All rights reserved · <a href="/privacy.html" style="color:inherit;text-decoration:underline;">Privacy</a> · <a href="/terms.html" style="color:inherit;text-decoration:underline;">Terms</a></p>
 <div class="footer-velvet">Powered by <span>The Velvet Method®</span></div>
 <div class="footer-legal"><p>The Velvet Method<sup>®</sup> is a UK registered trade mark (UK00004394182).</p></div>
 </div>
 </div>
</footer>'''

PLAUSIBLE = '''<!-- Privacy-friendly analytics by Plausible -->
<script async src="https://plausible.io/js/pa-y_3K19wHddzHShFk02JEm.js"></script>
<script>
  window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init()
</script>'''

PAGE_JS = '''<script src="/classcraft/quizzes/progress.js?v=%s" defer></script>
<script src="/classcraft/quizzes/assign.js?v=%s"></script>
<script>
(function () {
  var A = window.AismAssign, C = document.body.getAttribute("data-course");
  if (!A || !C) return;
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-assign]");
    if (!b) return;
    A.openFor(C, b.getAttribute("data-assign"), { noCourseLink: true });
  });
})();
</script>''' % (V, V)


RX_NOINDEX = re.compile(r'<meta\s[^>]*name=["\']robots["\'][^>]*content=["\'][^"\']*noindex', re.I)
RX_CANON = re.compile(r'<link\s[^>]*rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']', re.I)

def lesson_stem(course, r):
    """File stem of a lesson row: the 5th field when the file is shared by two boards."""
    return r[4] if len(r) > 4 and r[4] else f'{course}-{r[0]}'


def indexable(course, slug, stem=None):
    """Teacher pages list only lessons the site itself publishes for search:
    no noindex, canonical pointing at itself. This keeps out held-back lessons
    and duplicates (e.g. phantom qualifications delisted by delist-phantoms.py)."""
    f = f'{stem or course + "-" + slug}-mini-lesson.html'
    try:
        h = head_of(open(os.path.join(CC, 'adventures', f), encoding='utf8', errors='ignore').read())
    except OSError:
        return False
    if RX_NOINDEX.search(h):
        return False
    m = RX_CANON.search(h)
    return bool(m) and m.group(1).endswith('/' + f)


def board_label(level, board, spec, subject=None):
    bd = spec['boardDisplay'] if spec else board.upper()
    if level == 'ibdp':
        return bd.replace('IB ', '')
    if level == 'ks3':
        return 'National Curriculum'
    if level == 'ap':   # the course name ("AP Physics 1"), from lesson-next data when the spec says "College Board"
        return AP_LABEL.get((subject, board)) or bd   # keyed by subject too: AP Biology and AP Chemistry share the board "collegeboard"
    return bd


from head_snippet import PREFS   # reading-settings <script>, straight after <meta charset>


def head_of(s):
    """The <head> of a page. Robots and canonical tags are looked for here, not in a fixed number
    of characters: long descriptions and JSON-LD push them past any fixed cut-off (a 6000-character
    cut-off silently dropped AP Chemistry: Equilibrium from its teacher page)."""
    i = s.find('</head>')
    return s if i < 0 else s[:i]


def head(title, desc, canon, extra=''):
    return f'''<!DOCTYPE html>
<html lang="en" class="sl">
<head>
<meta charset="UTF-8">
{PREFS}
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canon}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Velvet Study">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}/og-share.png?v=20261203">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/fonts/lesson-fonts.css?v=20261116">
<link rel="stylesheet" href="/site-lesson.css?v=20261118">
<link rel="stylesheet" href="/teach/teach.css?v={CSS_V}">
{PLAUSIBLE}
{extra}<script src="/site-account.js?v=20261118" defer></script>
</head>
'''


AP_LABEL = {}
try: AP_TOPICS = json.load(open(os.path.join(ROOT, 'classcraft', '_data', 'ap-topics.json'), encoding='utf8'))
except (OSError, ValueError): AP_TOPICS = {}
AP_TM = '<p class="ap-tm" style="max-width:860px;margin:1.2rem auto 0;font-size:12px;line-height:1.5;color:var(--text-muted);text-align:center">AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this website.</p>'



def main():
    courses = {}
    for f in sorted(os.listdir(DATA)):
        if f.endswith('.json') and f != 'index.json':   # index.json = lesson-finder list, not a course
            d = json.load(open(os.path.join(DATA, f), encoding='utf8'))
            k = f[:-5]
            kept = [r for r in d['t'] if indexable(k, r[0], lesson_stem(k, r))]
            if len(kept) < len(d['t']):
                print(f'{k}: {len(d["t"]) - len(kept)} held-back lesson(s) left out')
            if not kept:
                print(f'{k}: no indexable lessons, no page'); continue
            d['t'] = kept
            courses[k] = d
            if d['l'] == 'ap': AP_LABEL[(d['s'], d['b'])] = d['d']
    by_sl = collections.defaultdict(list)   # (subject, level) -> [course keys]
    for k, d in courses.items():
        by_sl[(d['s'], d['l'])].append(k)
    for v in by_sl.values():
        v.sort(key=lambda k: BOARD_ORDER.index(courses[k]['b']) if courses[k]['b'] in BOARD_ORDER else 99)

    os.makedirs(OUT, exist_ok=True)
    stats = collections.Counter()
    for k, d in courses.items():
        spec = SPECS.get(k)
        spec_slugs = set(d['o']) if d.get('o') else {s for _, s in BOARD_TOPICS.get(k, [])}
        rows = d['t']
        main_rows = [r for r in rows if r[0] in spec_slugs]
        extra_rows = [r for r in rows if r[0] not in spec_slugs]
        n = len(rows)
        doc = DOC.get(d['l'], 'specification')
        name = d['d']
        title = f'{name} teaching resources: free lessons to set your class'
        if d['l'] == 'ap':
            short = name.replace('Electricity and Magnetism', 'E&M')
            title = f'Free {short} Lessons to Assign: Unit Review'
            if len(title) > 60: title = f'Free {short} Lessons to Assign'
        has_slides = any(lesson_stem(k, r) in SLIDES for r in rows)
        desc = (f'Free {name} teaching resources: {n} interactive lesson{"s" if n != 1 else ""}'
                + (f' in {doc} order' if main_rows else '')
                + (', plus PowerPoint class slides' if has_slides else '')
                + ', to set as class work, homework or cover. Assign through Teams, Google Classroom, a link or a QR code. No student login needed.')
        if d['l'] == 'ap':
            desc = next(x for x in [
                f'Free {short} lessons to assign: {n} short, curiosity-driven lessons by College Board unit and topic. Use alongside AP Classroom. No student login needed.',
                f'Free {short} lessons to assign: {n} short, curiosity-driven lessons by College Board unit and topic, to use alongside AP Classroom.',
                f'Free {short} lessons to assign: {n} short lessons by College Board unit and topic, alongside AP Classroom practice.'] if len(x) <= 155)
        canon = f'{SITE}/teach/{k}.html'
        slide_rows = []

        def item(i, r):
            slug, t, games, quiz = r[0], r[1], r[2], (r[3] if len(r) > 3 else 0)
            lesson = f'/classcraft/adventures/{lesson_stem(k, r)}-mini-lesson.html'
            has_session = (quiz or (games and d['a']))
            tags = ''
            if quiz: tags += '<span class="tc-tag q">Quiz</span>'
            tags += '<span class="tc-tag l">Mini-lesson</span>'
            if d['l'] == 'ap':
                tp = AP_TOPICS.get(lesson_stem(k, r) + '-mini-lesson.html', {})
                tags += f'<span class="tc-tag">{e(("Topics " + (tp.get("cover") or tp["range"])) if tp.get("range") else "Science practices")}</span>'
            if games and d['a']: tags += '<span class="tc-tag g">Games</span>'
            stem = lesson_stem(k, r)
            act = f'<a class="tc-btn" href="{e(lesson)}">Online lesson</a>'
            if stem in SLIDES:
                tags += '<span class="tc-tag s">Class slides</span>'
                act += f'<a class="tc-btn" href="/teach/slides/{e(stem)}.html">Class slides</a>'
                slide_rows.append(r)
            if has_session:
                act += f'<a class="tc-btn" href="/teach/session.html?c={k}&amp;t={e(slug)}">Class session</a>'
                stats['session'] += 1
            act += f'<button type="button" class="tc-btn tc-pri" data-assign="{e(slug)}">Assign</button>'
            stats['lessons'] += 1
            return (f'<li class="tc-item"><span class="tc-n">{i}</span><div class="tc-main">'
                    f'<a class="tc-title" href="{e(lesson)}">{e(t)}</a><div class="tc-has">{tags}</div></div>'
                    f'<div class="tc-act">{act}</div></li>')

        body = ''
        if main_rows:
            # group by the section named before " — " in the title (KS3: Biology / Chemistry / Physics)
            secs = []
            for r in main_rows:
                sec = r[1].split(' — ', 1)[0] if ' — ' in r[1] else ''
                if secs and secs[-1][0] == sec: secs[-1][1].append(r)
                else: secs.append((sec, [r]))
            if len(secs) > 1 and all(sec for sec, _ in secs) and len(secs) < len(main_rows):
                pos = 0
                for sec, rs in secs:
                    body += (f'<h2 class="tc-h2">{e(name)}: {e(sec)}</h2><ol class="tc-list" start="{pos + 1}">'
                             + ''.join(item(pos + j + 1, r) for j, r in enumerate(rs)) + '</ol>')
                    pos += len(rs)
            else:
                body += (f'<h2 class="tc-h2">{e(name)} lessons, in {e(doc)} order</h2>'
                         '<ol class="tc-list">' + ''.join(item(i + 1, r) for i, r in enumerate(main_rows)) + '</ol>')
        if extra_rows and main_rows:
            body += ('<h2 class="tc-h2">Additional lessons</h2><p class="tc-note" style="margin:-.4rem 0 .9rem">'
                     f"These lessons aren't matched to a topic in the {doc} list above.</p>"
                     '<ol class="tc-list">' + ''.join(item(i + 1, r) for i, r in enumerate(extra_rows)) + '</ol>')
        elif extra_rows:
            body += '<ol class="tc-list">' + ''.join(item(i + 1, r) for i, r in enumerate(extra_rows)) + '</ol>'
        order_txt = f', in the order of the {doc}' if main_rows else ''
        order_note = (f"<p class=\"tc-note\">The order follows the {doc}'s topic list. Teach them in whatever order suits your {'course plan' if d['l'] == 'ap' else 'scheme of work'}.</p>"
                      if main_rows else '')

        sibs = by_sl[(d['s'], d['l'])]
        boards = ''
        if len(sibs) > 1:
            chips = ''.join(
                f'<span>{e(board_label(courses[s]["l"], courses[s]["b"], SPECS.get(s), courses[s]["s"]))}</span>' if s == k else
                f'<a href="/teach/{s}.html">{e(board_label(courses[s]["l"], courses[s]["b"], SPECS.get(s), courses[s]["s"]))}</a>'
                for s in sibs)
            boards = f'<h2 class="tc-h2">{"Other AP courses" if d["l"] == "ap" else "Other exam boards"}</h2><div class="tc-boards">{chips}</div>'

        # What the course actually has (teacher audit, 17 Dec 2026): the intro and this list used to offer
        # "quiz, lesson, games or any mix" on every course, including the 66 with lessons only.
        has_q = any((r[3] if len(r) > 3 else 0) for r in main_rows + extra_rows)
        has_g = bool(d['a']) and any(r[2] for r in main_rows + extra_rows)
        if has_q and has_g:
            set_txt, hw_txt, retr_txt = 'to choose what to set (quiz, lesson, games or any mix)', 'set a lesson, quiz or game.', 'a short quiz or game on an earlier topic.'
            test_li = '<li><b>Before a test:</b> a class session takes students through the quiz, the lesson and the games in order.</li>'
        elif has_q:
            set_txt, hw_txt, retr_txt = 'to choose what to set (quiz, lesson or both)', 'set a lesson or quiz.', 'a quiz on an earlier topic.'
            test_li = '<li><b>Before a test:</b> a class session takes students through the quiz and the lesson in order.</li>'
        elif has_g:
            set_txt, hw_txt, retr_txt = 'to choose what to set (lesson, games or both)', 'set a lesson or game.', 'a game on an earlier topic.'
            test_li = '<li><b>Before a test:</b> a class session takes students through the lesson and the games in order.</li>'
        else:
            set_txt, hw_txt, retr_txt, test_li = 'to set a lesson, or one mission of it,', 'set a lesson, or one mission of it.', 'one mission from an earlier topic.', ''
            if not d.get('m'):   # older lessons with no missions
                set_txt, hw_txt, retr_txt = 'to set a lesson', 'set a lesson.', 'a lesson on an earlier topic.'
        uses = (('<h2 class="tc-h2">How teachers use these resources</h2><ul class="tc-uses">'
                 '<li><b>Teaching in class:</b> each lesson has free <b>class slides</b>: a ready-to-teach, 60-minute PowerPoint lesson for every mission, '
                 'with the hook video built in, worked examples, practice and an exam question. A <b>unit plan</b> for each topic sets out the lesson sequence, '
                 'the practicals and a requisition list for your technician.</li>'
                 '<li><b>Catching up after absence:</b> send the link to the online lesson. A student who missed the topic works through it on their own, one mission at a time.</li>'
                 '<li><b>Going over it again:</b> set the online lesson for students who didn\'t get it the first time. Each mission opens with a question and checks every step.</li>')
                if has_slides else '<h2 class="tc-h2">How teachers use these lessons</h2><ul class="tc-uses">') + (
                f'<li><b>Homework:</b> {hw_txt} Students get instant feedback on every question.</li>'
                '<li><b>Cover lessons:</b> students work through a lesson on their own. No login or account needed.</li>'
                f'<li><b>Retrieval practice and starters:</b> {retr_txt}</li>'
                f'{test_li}'
                '</ul>')
        ld = {'@context': 'https://schema.org', '@type': 'ItemList', 'name': f'{name} mini-lessons',
              'numberOfItems': n,
              'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': r[1],
                                   'url': f'{SITE}/classcraft/adventures/{lesson_stem(k, r)}-mini-lesson.html'}
                                  for i, r in enumerate(main_rows + extra_rows)]}
        page_ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'description': desc,
                   'url': canon, 'inLanguage': 'en-US' if d['l'] == 'ap' else 'en-GB', 'isAccessibleForFree': True,
                   'audience': {'@type': 'EducationalAudience', 'educationalRole': 'teacher'},
                   'educationalLevel': LEVEL_SHORT[d['l']],
                   'isPartOf': {'@type': 'WebSite', 'name': 'Velvet Study', 'url': SITE + '/'},
                   'breadcrumb': {'@type': 'BreadcrumbList', 'itemListElement': [
                       {'@type': 'ListItem', 'position': 1, 'name': 'For teachers', 'item': SITE + '/teachers.html'},
                       {'@type': 'ListItem', 'position': 2, 'name': f'{name} teaching resources', 'item': canon}]},
                   'mainEntity': {k2: v2 for k2, v2 in ld.items() if k2 != '@context'}}
        extra = '<script type="application/ld+json">' + json.dumps(page_ld, ensure_ascii=False) + '</script>\n'

        if d['l'] == 'ap':
            hero_h1 = e(name.replace('AP ', 'AP\u00ae ', 1)) + ': short lessons to assign, unit by unit'
            hero_p = (f'{n} short, curiosity-driven {e(name)} lessons in {e(doc)} order, each labeled with its College Board unit and topic numbers. '
                      'Use them alongside AP Classroom practice: they build the understanding behind the questions, one mission (about 10 minutes) at a time. '
                      f'No student login needed. Press <b>Assign</b> {set_txt} and share it through Google Classroom, Teams, a link or a QR code.')
        else:
            hero_h1 = f'{e(name)}: free lessons to set your class'
            hero_p = (f'{n} free interactive {e(name)} lesson{"s" if n != 1 else ""}{order_txt}, for class work, homework, cover or retrieval practice. No student login needed. '
                      f'Press <b>Assign</b> {set_txt} and share it through Teams, Google Classroom, a link or a QR code.')
            if slide_rows:
                hero_p += (' Every lesson also has free <b>class slides</b>: a ready-to-teach PowerPoint lesson for each mission.'
                           if len(slide_rows) == n else ' Lessons marked <b>Class slides</b> also have a ready-to-teach PowerPoint lesson for each mission.')
        hero_tag = '\n  ' + TAGLINE if (slide_rows and d['l'] != 'ap') else ''
        if d['l'] == 'ap':
            uses = ('<h2 class="tc-h2">How AP teachers use these lessons</h2><ul class="tc-uses">'
                    '<li><b>Before a new topic:</b> assign the mission that opens it, so students arrive with a question to answer.</li>'
                    '<li><b>Alongside AP Classroom:</b> when a progress check shows a misconception, assign the lesson for that topic number.</li>'
                    '<li><b>Homework:</b> students get instant feedback on every question. No login or account needed.</li>'
                    '<li><b>Absent students and sub plans:</b> students work through a lesson on their own.</li>'
                    '</ul>')
        page = head(title, desc, canon, extra) + f'''<body data-course="{k}">{NAV}
<div class="page-hero">
 <div class="page-hero-inner">
  <div class="tc-crumb"><a href="/teachers.html">For teachers</a> · <a href="/teachers.html#courses">All courses</a> · {e(LEVEL_SHORT[d['l']])}</div>
  <h1>{hero_h1}</h1>{hero_tag}
  <p>{hero_p}</p>
 </div>
</div>
<section class="section">
 <div class="tc-wrap">
 {body}
 {order_note}
 {uses}
 {boards}
 <p class="tc-note"><a href="/teachers.html#contact" style="color:var(--accent);font-weight:600;text-decoration:none">Teaching {e(name)}? Tell us what you need →</a></p>{AP_TM if d['l'] == 'ap' else ''}
 </div>
</section>
{FOOTER}
<script src="/script.js"></script>
{PAGE_JS}
</body>
</html>
'''
        open(os.path.join(OUT, k + '.html'), 'w', encoding='utf8').write(page)
        stats['pages'] += 1
        for r in slide_rows:
            write_slides_page(k, d, r, name)
            stats['slides_pages'] += 1

    # Course directory on teachers.html
    blocks = []
    for lv, lvname in LEVELS:
        subjects = sorted({(courses[k]['s']) for k in courses if courses[k]['l'] == lv},
                          key=lambda s: (SPECS.get(next(k for k in courses if courses[k]['s'] == s and courses[k]['l'] == lv)) or {}).get('subjectDisplay', s))
        if not subjects: continue
        nlv = sum(len(courses[k]['t']) for k in courses if courses[k]['l'] == lv)
        rows = ''
        for s in subjects:
            ks = by_sl[(s, lv)]
            sd = (SPECS.get(ks[0]) or {}).get('subjectDisplay', s.replace('-', ' ').title())
            chips = ''.join(f'<a href="/teach/{k}.html">{e(board_label(lv, courses[k]["b"], SPECS.get(k), courses[k]["s"]) if lv != "ks3" else "All topics")}'
                            f' <small style="opacity:.7">({len(courses[k]["t"])})</small></a>' for k in ks)
            rows += f'<div class="tc-subj"><b>{e(sd)}</b><div class="tc-boards">{chips}</div></div>'
        if lv == 'ap':   # AP: unit/topic-labeled lessons to assign alongside AP Classroom, plus the College Board notice
            rows = ('<p style="font-size:14px;color:var(--text-secondary);margin:.2rem 0 .6rem">Short, curiosity-driven lessons labeled with College Board unit and topic numbers, to assign alongside AP Classroom practice.</p>'
                    + rows + AP_TM)
        blocks.append(f'<details class="tc-lv"{" open" if lv == "ks3" else ""}><summary>{e(lvname)}<small>{nlv} lessons</small></summary>{rows}</details>')
    dir_html = '<div class="tc-dir">' + ''.join(blocks) + '</div>'
    tp = os.path.join(ROOT, 'teachers.html')
    t = open(tp, encoding='utf8').read()
    t2 = re.sub(r'(<!-- COURSES-START -->).*?(<!-- COURSES-END -->)', lambda m: m.group(1) + dir_html + m.group(2), t, flags=re.S)
    t2 = re.sub(r'<!-- N-LESSONS -->[\d,]*<!-- /N-LESSONS -->', f'<!-- N-LESSONS -->{round(stats["lessons"] / 500) * 500:,}<!-- /N-LESSONS -->', t2)   # shown as "about 3,000"
    t2 = re.sub(r'<!-- N-COURSES -->[\d,]*<!-- /N-COURSES -->', f'<!-- N-COURSES -->{stats["pages"]}<!-- /N-COURSES -->', t2)
    if t2 != t:
        open(tp, 'w', encoding='utf8').write(t2)
    stale = sorted(f for f in os.listdir(OUT) if f.endswith('.html') and f not in ('session.html',) and f[:-5] not in courses)
    if stale:
        print('STALE course pages (delete these):', ' '.join('teach/' + f for f in stale))
    stats['revise_linked'] = link_revise_pages(courses)
    print(dict(stats))


TL_START, TL_END = '<!-- TEACH-LINK-START -->', '<!-- TEACH-LINK-END -->'


SLIDES_JS = """<script>
document.addEventListener("click", function (ev) {
  var a = ev.target.closest && ev.target.closest("a[data-dl]");
  if (a && window.plausible) window.plausible("Class slides download", { props: { deck: a.getAttribute("data-dl") } });
});
</script>"""


def write_slides_page(k, d, r, name):
    """teach/slides/<lesson stem>.html: one download per mission deck, for one lesson."""
    stem = lesson_stem(k, r)
    info = SLIDES[stem]
    if info['dir'].startswith('dp-'):   # owner's choice, Dec 2026: new pages say DP, not IB
        name = re.sub(r'\bIB (Diploma )?', 'DP ', name)
    up = info.get('unit_plan')
    topic = r[1]
    ms = info['missions']
    n = len(ms)
    lesson = f'/classcraft/adventures/{stem}-mini-lesson.html'
    canon = f'{SITE}/teach/slides/{stem}.html'
    if '-biology' in info['dir']:   # A-level and DP lesson names repeat the course ("AQA A-level Biology 3.2 Cells")
        topic = re.sub(r'^(?:AQA|OCR|Edexcel|Eduqas|CCEA|IB)(?: A-level)? Bio(?:logy)?(?: [SH]L)?\s*:?\s*', '', topic)
        topic = topic[:1].upper() + topic[1:]
    ref = info.get('ref', '')                         # "Topic 4.1", "Section 3", "P1", "" (CCEA)
    short_ref = ref.replace('Topic ', '') if d['b'] == 'aqa' else ref   # AQA topics read as "4.1"
    for pre in (ref, short_ref):                      # advanced topics already start with the ref ("A.1 Kinematics", "Unit 9: Electric Potential")
        if pre and topic.startswith(pre + ' ') or (pre and topic.startswith(pre + ':')):
            topic = topic[len(pre):].lstrip(' :'); break
    code = ((SPECS.get(k) or {}).get('specCode') or '').split(' (')[0]
    if 'chemistry' in k and 'eduqas' in k: code = code.replace('A410QS', 'A410')
    doc_word = 'syllabus' if 'cambridge' in k else 'subject guide' if info['dir'].startswith('dp-') else 'specification'
    spec_name = f'{name}{" (" + code + ")" if code else ""} {doc_word}'
    lead = f'{name} {short_ref} {topic}'.replace('  ', ' ')
    sname = name.replace('International GCSE', 'IGCSE').replace('Eduqas/WJEC', 'Eduqas')   # titles only
    slead = f'{sname} {short_ref} {topic}'.replace('  ', ' ')
    title = next((t for t in [f'{lead}: free PowerPoint lessons', f'{lead}: PowerPoint lessons',
                              f'{slead}: PowerPoint lessons', f'{slead} PowerPoint lessons',
                              f'{sname} {topic}: PowerPoint lessons', f'{sname} {topic} PowerPoint lessons'] if len(t) <= 60),
                 f'{sname} {topic} PowerPoint lessons')
    desc = next((x for x in ([f'Free {lead} PowerPoint lessons and unit plan: {n} ready-to-teach 60-minute lessons, practicals and a technician requisition list.', f'Free {lead} PowerPoint lessons and unit plan: {n} ready-to-teach lessons with practicals.'] if up else []) + [
        f'Free {lead} PowerPoint lessons: {n} ready-to-teach 60-minute lesson{"s" if n != 1 else ""} with hook videos, worked examples, practice, exam questions and homework.',
        f'Free {lead} PowerPoint lessons: {n} ready-to-teach 60-minute lesson{"s" if n != 1 else ""} with hook videos, practice, exam questions and homework.',
        f'Free {lead} PowerPoint lessons: {n} ready-to-teach 60-minute lesson{"s" if n != 1 else ""} with videos and homework.'] if len(x) <= 160),
        f'Free {lead} PowerPoint lessons: {n} ready-to-teach lessons.')
    unit_html = ''
    if up:
        up_url = f'{SLIDES_CDN}/{info["dir"]}/unit-plans/{up["file"]}'
        prac = up.get('practicals') or []
        seq = ''.join(
            f'<li><span class="cs-ln">Lesson {n}</span> {e(q)}'
            + ('' if kind == 'mission' else f' <span class="tc-tag{" s" if kind == "practical" else ""}">{"Practical" if kind == "practical" else "Assessment"}</span>')
            + '</li>' for n, q, kind in up['seq'])
        unit_html = (f'<h2 class="tc-h2">Unit plan</h2><div class="cs-unit"><div><p>An editable Word unit plan for the whole topic: '
                     f'{len(up["seq"])} lessons of 60 minutes in teaching order, '
                     + (f'with the {e(up.get("prac_word", "required practicals"))} placed after the lessons that teach them ({e("; ".join(prac))}), ' if prac else 'with suggested practicals and demonstrations, ')
                     + 'prior knowledge, key vocabulary, equations, common misconceptions, assessment points, support and stretch ideas, '
                     'and a practical requisition list for your technician.</p>'
                     f'<ol class="cs-seq">{seq}</ol></div>'
                     f'<div class="tc-act"><a class="tc-btn tc-pri" href="{e(up_url)}" data-dl="{e(stem)}/unit-plan" download>Download unit plan</a>'
                     f'<span class="cs-size">Word · {max(1, round(up["bytes"] / 1000))} KB</span></div></div>')
    covers = (f'Covers {e(ref)} ({e(topic)}) of the {e(spec_name)}' if ref else f'Covers the {e(topic)} topic of the {e(spec_name)}')
    url = lambda m: f'{SLIDES_CDN}/{info["dir"]}/{stem}/{m.get("file") or "mission%d.pptx" % m["n"]}'
    items = ''
    for m in ms:
        obj = ''.join(f'<li>{e(o)}</li>' for o in m.get('obj', []))
        items += (f'<li class="tc-item cs-item"><span class="tc-n">{m["n"]}</span><div class="tc-main">'
                  f'<span class="tc-title">Mission {m["n"]}: {e(m["q"])}</span>'
                  + (f'<div class="cs-spec">{"Syllabus" if "cambridge" in k else "Spec"}: {e(code + " " if code else "")}{e(m["spec"])}</div>' if m.get('spec') else '')
                  + (f'<ul class="cs-obj">{obj}</ul>' if obj else '')
                  + f'<div class="tc-has"><span class="tc-tag">60 min</span><span class="tc-tag">{m["slides"]} slides</span>'
                  f'<span class="tc-tag">PowerPoint · {m["bytes"] / 1e6:.1f} MB</span></div></div>'
                  f'<div class="tc-act"><a class="tc-btn tc-pri" href="{e(url(m))}" data-dl="{e(stem)}/mission{m["n"]}" download>Download</a></div></li>')
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'description': desc, 'url': canon,
          'inLanguage': 'en-GB', 'isAccessibleForFree': True,
          'audience': {'@type': 'EducationalAudience', 'educationalRole': 'teacher'},
          'isPartOf': {'@type': 'WebSite', 'name': 'Velvet Study', 'url': SITE + '/'},
          'breadcrumb': {'@type': 'BreadcrumbList', 'itemListElement': [
              {'@type': 'ListItem', 'position': 1, 'name': 'For teachers', 'item': SITE + '/teachers.html'},
              {'@type': 'ListItem', 'position': 2, 'name': f'{name} teaching resources', 'item': f'{SITE}/teach/{k}.html'},
              {'@type': 'ListItem', 'position': 3, 'name': f'{topic} class slides', 'item': canon}]},
          'mainEntity': {'@type': 'ItemList', 'numberOfItems': n, 'itemListElement': [
              {'@type': 'ListItem', 'position': i + 1, 'item': {
                  '@type': 'LearningResource', 'name': f'{name} {topic}, Mission {m["n"]}: {m["q"]}', 'url': url(m),
                  'learningResourceType': 'Presentation', 'encodingFormat': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                  'timeRequired': 'PT60M', 'educationalLevel': 'Diploma Programme' if info['dir'].startswith('dp-') else LEVEL_SHORT[d['l']], 'isAccessibleForFree': True,
                  'teaches': m.get('obj', []),
                  **({'educationalAlignment': {'@type': 'AlignmentObject', 'alignmentType': 'teaches',
                                               'educationalFramework': spec_name, 'targetName': m['spec']}} if m.get('spec') else {})}}
              for i, m in enumerate(ms)]}}
    extra = '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n'
    page = head(title, desc, canon, extra) + f'''<body data-course="{k}">{NAV}
<div class="page-hero">
 <div class="page-hero-inner">
  <div class="tc-crumb"><a href="/teachers.html">For teachers</a> · <a href="/teach/{k}.html">{e(name)}</a> · Class slides</div>
  <h1>{e(lead)}: class slides</h1>
  <p>{n} free PowerPoint lesson{"s" if n != 1 else ""}, one for each mission of the <a href="{e(lesson)}" style="color:var(--accent)">online {e(topic)} lesson</a>. Each one is a complete 60-minute lesson that builds click by click: a retrieval starter, the mission\'s hook video, worked examples, a hinge question, practice at three levels, an exam question and homework. Download, edit and teach. {covers}, in the same order as the online lesson.</p>
  <div class="tc-act" style="justify-content:flex-start;margin-top:14px"><a class="tc-btn" href="{e(lesson)}">Online lesson</a><button type="button" class="tc-btn" data-assign="{e(r[0])}">Assign the online lesson</button></div>
 </div>
</div>
<section class="section">
 <div class="tc-wrap">
 <h2 class="tc-h2">Download the lessons</h2>
 <ol class="tc-list">{items}</ol>
 {unit_html}
 <h2 class="tc-h2">What\'s in each lesson</h2>
 <ul class="tc-uses">
  <li><b>Do now:</b> three questions on the last mission (the homework check) and two on earlier topics, with answers on the next slide.</li>
  <li><b>Hook:</b> the mission\'s short video and a prediction for students to make. You come back to it at the end.</li>
  <li><b>Teach:</b> small steps with the online lesson\'s diagrams, a worked example (I do, then we do), a hinge question and a spot-the-mistake.</li>
  <li><b>Practise:</b> bronze, silver and gold questions with answers.</li>
  <li><b>Check:</b> an exam-style question with a mark scheme, and an exit ticket.</li>
  <li><b>Homework:</b> the matching mission of the online lesson (QR code on the slide), or four printable questions. The next lesson\'s Do now checks it.</li>
 </ul>
 <h2 class="tc-h2">Before you teach</h2>
 <ul class="tc-uses">
  <li><b>Made for PowerPoint.</b> The fonts are Arial Rounded MT Bold and Calibri, which come with Microsoft Office. Keynote and Google Slides will open the files but may lose the click-by-click builds or the video.</li>
  <li><b>The video is inside the file,</b> so it plays without an internet connection or YouTube.</li>
  <li><b>Speaker notes</b> give timings, answers, common misconceptions, and support and stretch ideas.</li>
  <li><b>Everything is editable:</b> change questions, cut slides or add your own.</li>
 </ul>
 <p class="tc-note">Written for the {e(spec_name)} and checked against it, claim by claim, by frontier AI models. Spotted a mistake or want something changed? <a href="/teachers.html#contact" style="color:var(--accent);font-weight:600;text-decoration:none">Tell us →</a></p>
 <p class="tc-note"><a href="/teach/{k}.html" style="color:var(--accent);font-weight:600;text-decoration:none">← All {e(name)} lessons and class slides</a></p>
 </div>
</section>
{FOOTER}
<script src="/script.js"></script>
{PAGE_JS}
{SLIDES_JS}
</body>
</html>
'''
    os.makedirs(os.path.join(OUT, 'slides'), exist_ok=True)
    open(os.path.join(OUT, 'slides', stem + '.html'), 'w', encoding='utf8').write(page)


def link_revise_pages(courses):
    """Add a static 'Teaching this course?' link to every revise/ page that links to
    mini-lessons, pointing at the matching teach/<course>.html page(s). The course is
    read from the mini-lessons the page already links to. Idempotent (markers)."""
    keys = sorted(courses, key=len, reverse=True)
    rd = os.path.join(ROOT, 'revise')
    changed = 0
    pages, plan = {}, {}
    for f in sorted(os.listdir(rd)):
        if not f.endswith('.html'):
            continue
        s = open(os.path.join(rd, f), encoding='utf8').read()
        if RX_NOINDEX.search(head_of(s)):
            continue
        pages[f] = s
        cnt = collections.Counter()
        for m in re.finditer(r'classcraft/adventures/([a-z0-9-]+)-mini-lesson\.html', s):
            stem = m.group(1)
            k = next((k for k in keys if stem.startswith(k + '-')), None)
            if k: cnt[k] += 1
        if cnt:
            top = cnt.most_common(1)[0][0]
            plan[f] = (top, [k for k in by_sl_keys(courses, courses[top]['s'], courses[top]['l']) if k in cnt] or [top])
    # topic guides (alevel-biology-cells-transport.html) inherit their hub's courses (alevel-biology.html)
    hubs = sorted((f[:-5] for f in plan), key=len, reverse=True)
    for f in pages:
        if f not in plan:
            h = next((h for h in hubs if f.startswith(h + '-')), None)
            if h: plan[f] = plan[h + '.html']
    for f, s in pages.items():
        p = os.path.join(rd, f)
        old = re.search(re.escape(TL_START) + r'.*?' + re.escape(TL_END), s, re.S)
        if f not in plan:
            if old:
                open(p, 'w', encoding='utf8').write(s[:old.start()] + s[old.end():]); changed += 1
            continue
        top, ks = plan[f]
        lv = courses[top]['l']
        sd = (SPECS.get(top) or {}).get('subjectDisplay', courses[top]['s'].replace('-', ' ').title())
        who = courses[top]['d'] if lv == 'ks3' else f'{LEVEL_SHORT[lv]} {sd}'
        if len(ks) == 1:
            links = f'<a href="/teach/{ks[0]}.html" style="font-weight:600">{e(courses[ks[0]]["d"])} teaching resources →</a>'
        else:
            links = ' · '.join(f'<a href="/teach/{k}.html" style="font-weight:600">{e(board_label(lv, courses[k]["b"], SPECS.get(k), courses[k]["s"]))}</a>' for k in ks)
        block = (f'{TL_START}<div class="teach-link" style="max-width:860px;margin:2rem auto;padding:14px 18px;border:1px solid rgba(124,92,191,.25);'
                 f'border-radius:12px;background:rgba(124,92,191,.05);font-size:15px;line-height:1.6">'
                 f'<b>Teaching {e(who)}?</b> Free interactive lessons to set as class work, homework or cover. No student login needed. {links}</div>'
                 f'<script src="/classcraft/quizzes/progress.js?v={V}" defer></script>{TL_END}')
        if old:
            s2 = s[:old.start()] + block + s[old.end():]
        else:
            i = s.rfind('<footer')
            if i < 0:
                i = s.rfind('</body>')
            if i < 0:
                continue
            s2 = s[:i] + block + '\n' + s[i:]
        if s2 != s:
            open(p, 'w', encoding='utf8').write(s2); changed += 1
    return changed


def by_sl_keys(courses, subj, level):
    ks = [k for k in courses if courses[k]['s'] == subj and courses[k]['l'] == level]
    return sorted(ks, key=lambda k: BOARD_ORDER.index(courses[k]['b']) if courses[k]['b'] in BOARD_ORDER else 99)


if __name__ == '__main__':
    main()
