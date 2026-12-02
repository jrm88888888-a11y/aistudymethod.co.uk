"""The "Colours and text" head snippet, shared by every page builder.

On 30 Nov 2026 _dev/site-prefs-2026-11-30/insert_head_snippet.py put this one inline <script>
straight after <meta charset> in every restyled page and mini-lesson. It applies a saved colour
or text size before first paint (the panel is /site-prefs.js, the colours /fonts/lesson-fonts.css).

A builder that writes a page <head> must put PREFS on its own line straight after <meta charset>,
or a rebuild strips the snippet from every page it writes. Keep it byte for byte the same as the
SNIPPET in insert_head_snippet.py.
"""

PREFS = ('<script>/* aism-prefs: saved colour and text size, see /site-prefs.js */'
         'try{(function(){var L=localStorage,p=JSON.parse(L.getItem("aism-prefs")||"null");if(!p)return;'
         'var d=document.documentElement,a;'
         'if(p.s==="l"||p.s==="xl")d.setAttribute("data-vsize",p.s);'
         'if(p.sp)d.setAttribute("data-vspace","1");'
         'if(p.c)d.setAttribute("data-vcard","1");'
         'if(p.t&&/^[a-z]{2,12}$/.test(p.t)){a=JSON.parse(L.getItem("aism-auth")||"null");'
         'if(a&&a.userId&&a.userId===p.u)d.setAttribute("data-vt",p.t)}'
         '})()}catch(e){}</script>')
