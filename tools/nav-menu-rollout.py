#!/usr/bin/env python3
"""nav-menu-rollout.py — add (or remove) the Mini-lessons header menu on every page with the site header.

Adds one marked block before </body> on each page whose header (.nav-links) links "Mini-lessons" to lessons.html:
    <!-- NAV-MENU-START --><script src="/nav-menu.js?v=..." defer></script><!-- NAV-MENU-END -->
Pages that don't load script.js also get it inside the block: script.js provides the phone hamburger menu, so the
402 revise/ pages that lack it currently have no way to open the header menu on a phone.

Usage (from the site root):
    python3 tools/nav-menu-rollout.py            # dry run: list what would change
    python3 tools/nav-menu-rollout.py --apply    # write the changes
    python3 tools/nav-menu-rollout.py --undo     # remove every NAV-MENU block (dry run unless --apply too)
Re-running --apply refreshes the block (e.g. a new ?v= after editing nav-menu.js).
"""
import os, re, sys

VERSION = "20261203"
SKIP_DIRS = {".git", "_dev", "_to_delete", "_to_delete_locks", "_tmp", "_bunny-upload", "node_modules", "adventures", "Claude outputs"}
BLOCK_RE = re.compile(r"<!-- NAV-MENU-START -->.*?<!-- NAV-MENU-END -->", re.S)
MINI_RE = re.compile(r'<ul class="nav-links">.*?href="(?:/|\.\./)?lessons\.html"[^>]*>Mini-lessons</a>', re.S)
SCRIPT_RE = re.compile(r'<script[^>]+src="(?:/|\.\./)*script\.js[^"]*"')

def block(needs_script):
    s = '<script src="/script.js"></script>' if needs_script else ""
    return '<!-- NAV-MENU-START -->' + s + '<script src="/nav-menu.js?v=' + VERSION + '" defer></script><!-- NAV-MENU-END -->'

def main():
    apply, undo = "--apply" in sys.argv, "--undo" in sys.argv
    root = os.getcwd()
    if not os.path.exists(os.path.join(root, "nav-menu.js")) and not undo:
        sys.exit("Run from the site root (nav-menu.js not found here).")
    changed, with_script, skipped = [], 0, []
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith("_review")]
        for f in files:
            if not f.endswith(".html"):
                continue
            p = os.path.join(d, f)
            with open(p, encoding="utf-8") as fh:
                html = fh.read()
            if undo:
                new = BLOCK_RE.sub("", html)
            else:
                if 'class="nav-links"' not in html or not MINI_RE.search(html):
                    continue
                base = BLOCK_RE.sub("", html)
                if base.count("</body>") != 1:
                    skipped.append(os.path.relpath(p, root)); continue
                needs = not SCRIPT_RE.search(base)
                with_script += needs
                new = base.replace("</body>", block(needs) + "</body>")
            if new != html:
                changed.append(os.path.relpath(p, root))
                if apply:
                    with open(p, "w", encoding="utf-8") as fh:
                        fh.write(new)
    verb = ("Removed from" if undo else "Added to") if apply else ("Would remove from" if undo else "Would add to")
    print(f"{verb} {len(changed)} pages" + ("" if undo else f" ({with_script} also get script.js for the phone menu)"))
    for c in sorted(changed)[:15]:
        print("  ", c)
    if len(changed) > 15:
        print(f"   … and {len(changed) - 15} more")
    if skipped:
        print(f"Skipped {len(skipped)} pages without exactly one </body>:", *skipped[:10], sep="\n   ")

if __name__ == "__main__":
    main()
