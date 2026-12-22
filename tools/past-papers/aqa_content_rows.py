#!/usr/bin/env python3
"""aqa_content_rows.py — the left-hand "Content" rows of an AQA specification's two-column content tables
("Content | Additional information"), for one numbered subsection block of the spec text (pdftotext -layout).
rows(text) -> [(heading, additional_text)]. The column split is taken from each table's own header line.
A heading may run over two lines (or resume in lower case after a page gap). Where AQA stacks two headings against ONE block of
additional information (no blank line between them, e.g. "Theories of depression" / "Interventions or therapies for depression"),
every heading of that group gets the whole block, marked "(content shared with: ...)"."""
import re
FOOT = re.compile(r"Visit (aqa\.org\.uk|for the most up-to-date)|AQA GCSE .* GCSE exams|AQA A-level .* exams|^\s*\d+\s*$")
def rows(block):
    out, col, cur, prev_left, gap = [], None, None, "", True
    for ln in block.replace("\f", "\n").split("\n"):
        if FOOT.search(ln): continue
        if re.match(r"^\s*Content\s{3,}Additional information", ln): col = ln.index("Additional"); prev_left = ""; gap = True; continue
        if col is None: continue
        left, right = ln[:col].strip(), ln[col:].strip()
        if not left and not right: gap = True; prev_left = ""; continue
        if left and not prev_left and not left.startswith(("•", "o ")) and not (cur is not None and left[0].islower()):
            cur = dict(h=left, a=right, grp=(out[-1]["grp"] if out and not gap else len(out))); out.append(cur)
        elif left and cur is not None and (prev_left or left[0].islower()): cur["h"] += " " + left; cur["a"] += " " + right
        elif cur is not None and right: cur["a"] += " " + right
        prev_left = left; gap = False
    groups = {}
    for r in out: groups.setdefault(r["grp"], []).append(r)
    res = []
    for r in out:
        g = groups[r["grp"]]
        h = re.sub(r"\s+", " ", r["h"]).strip()
        if len(g) > 1:
            a = " ".join(x["a"] for x in g)
            others = [re.sub(r"\s+", " ", x["h"]).strip() for x in g if x is not r]
            a = a + " (content shared with: " + "; ".join(others) + ")"
        else: a = r["a"]
        res.append((h, re.sub(r"\s+", " ", a).strip()))
    return res
