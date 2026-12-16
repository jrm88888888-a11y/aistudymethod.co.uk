"""Pearson 9FM0 June 2019 Paper 1: part of the question paper's text layer uses a font whose character codes are shifted
by 29 ("*LYHQ" = "Given", the encoded space is \\x03). Lines holding \\x03 are decoded token by token: a token with no
lower-case letter is shifted back by 29; tokens with lower-case letters (text in the normal font) are kept. A decoded
single letter or roman numeral opening a line is a part label and is written "(a)", "(ii)". The bracket glyph U+0FD8 is
written as alternating "(" and ")". Usage: fix_shifted_text.py <in.txt> <out.txt>"""
import re, sys
def dec_line(l):
    if "\x03" not in l: return l, False
    toks = re.split(r"(\x03| +|\f)", l); out = []   # page breaks (\f) are kept
    for t in toks:
        if t == "\x03": out.append(" "); continue
        if not t or t.isspace() or t == "\f": out.append(t); continue
        if re.search(r"[a-z]", t) or any(ord(c) > 127 for c in t): out.append(t); continue
        out.append("".join(chr(ord(c) + 29) if ord(c) <= 93 else c for c in t))
    s = "".join(out); k = [0]
    def br(m): k[0] += 1; return "(" if k[0] % 2 else ")"
    s = re.sub("࿘", br, s)
    s = re.sub(r"^(\s*)(?:(\d{1,2})\.?\s+)?([a-e]|i{1,3}|iv|v|vi)(\s{2,})(?=\S)", lambda m: f"{m.group(1)}{(m.group(2) + '. ') if m.group(2) else ''}({m.group(3)}){m.group(4)}", s)
    return s, True
src, dst = sys.argv[1], sys.argv[2]
lines = open(src).read().split("\n"); n = 0
res = []
for l in lines:
    d, ch = dec_line(l); n += ch; res.append(d)
open(dst, "w").write("\n".join(res)); print(dst, n, "lines decoded")
