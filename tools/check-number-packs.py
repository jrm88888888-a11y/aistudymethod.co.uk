#!/usr/bin/env python3
"""Check the Higher or Lower number cards (site audit V08, 16 Dec 2026).

Reads every card in classcraft/arcade/numbers/*.json and every `numericals`
entry in classcraft/adventures/_specs/*.json and fails on a stem that asks for
a name while the stored answer is a number (the "Which hormone…? = 1" fault:
an option position saved as the answer).

  python3 tools/check-number-packs.py            fail on name-style stems
  python3 tools/check-number-packs.py --review   also list every card whose answer is a
                                                 whole number of 10 or less with no unit,
                                                 for a person to read

The pattern only catches stems that open like a naming question. It does not
prove the other cards are right; use --review after adding cards.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = re.compile(r"^\s*(which|who|whose|where|name the|what is the name|what term|what type|what kind)\b", re.I)
# a naming opener that still asks for a number ("Which group number…", "Which article…")
NUMERIC = re.compile(r"how (many|much)|number|value|year|century|decade|month|day|date|article|amendment|"
                     r"percent|percentile|group|period|line|side|book|chapter|verse|beatitude|street", re.I)
ALSO = re.compile(r"which two\b|likely cause\?|\btitled\b.*\bwhat\?\s*$", re.I)   # other wordings found by hand


def cards():
    for f in sorted(glob.glob(os.path.join(ROOT, "classcraft/arcade/numbers/*.json"))):
        for c in json.load(open(f, encoding="utf-8")).get("cards", []):
            yield os.path.relpath(f, ROOT), c
    for f in sorted(glob.glob(os.path.join(ROOT, "classcraft/adventures/_specs/*.json"))):
        try:
            s = json.load(open(f, encoding="utf-8"))
        except ValueError:
            continue
        for c in s.get("numericals") or []:
            yield os.path.relpath(f, ROOT), c


def main():
    review = "--review" in sys.argv
    bad, small, n = [], [], 0
    for f, c in cards():
        q = str(c.get("q", ""))
        try:
            v = float(c.get("answer"))
        except (TypeError, ValueError):
            continue
        n += 1
        if (NAME.search(q) and not NUMERIC.search(q)) or ALSO.search(q):
            bad.append((f, q, c.get("answer")))
        if v == int(v) and 0 < v <= 10 and not str(c.get("unit") or "").strip():
            small.append((f, q, c.get("answer")))
    if review:
        for f, q, a in small:
            print("REVIEW  %s | %s => %s" % (f, q, a))
        print("%d cards with a whole-number answer of 10 or less and no unit" % len(small))
    for f, q, a in bad:
        print("FAIL  %s | %s => %s" % (f, q, a))
    print("%d cards checked, %d name-style stems" % (n, len(bad)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
