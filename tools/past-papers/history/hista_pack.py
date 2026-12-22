#!/usr/bin/env python3
"""hista_pack.py — tagging packets for A-level History key topics. Structural (not packed): Pearson Paper 1 Question 5, always the
historical-interpretations question of the option (-> opt<code>-hi). Questions are numbered across the whole job (index.json).
Usage (site root): hista_pack.py <outdir> [questions per packet]"""
import json, sys, os, re, collections
out = sys.argv[1]; mx = int(sys.argv[2]) if len(sys.argv) > 2 else 150; os.makedirs(out, exist_ok=True); H = "tools/past-papers/history"
SEC3 = {5: {1: "A", 2: "B", 3: "B", 4: "C", 5: "C"}, 10: {1: "A", 2: "A", 3: "B", 4: "B", 5: "B", 6: "B", 7: "C", 8: "C", 9: "C", 10: "C"}}
index, packs = [], []
for b, w in (("aqa", "_tmp/hista-aqa"), ("edexcel", "_tmp/hista-ed")):
    by = collections.OrderedDict(); d = json.load(open(f"{w}/out.json")); nq = collections.Counter(p["paper"] for p in d["parts"])
    for p in sorted(d["parts"], key=lambda p: p["opt"]):
        assert p["ok"]
        if b == "edexcel" and p["opt"][0] == "1" and p["id"] == "5": continue
        by.setdefault(p["opt"], []).append(p)
    cur = None
    for o, ps in by.items():
        if cur is None or cur["n"] + len(ps) > mx: cur = dict(b=b, n=0, txt=[]); packs.append(cur)
        cur["txt"].append(open(f"{H}/speclists-alevel-{b}/{o}.txt").read().strip() + "\n\nQUESTIONS (option " + o + ")")
        for p in ps:
            n = len(index) + 1; index.append(dict(n=n, board=b, paper=p["paper"], id=p["id"], opt=o)); cur["n"] += 1
            t = re.sub(r"\s+", " ", p["text"]).strip()
            t = re.split(r" (?:To explain your answer|Explain your answer|own knowledge (?:of|about) the)", t)[0][:420]
            sec = f", section {SEC3[nq[p['paper']]][int(p['id'])]}" if o[0] == "3" else ""
            cur["txt"].append(f"#{n} [{p['marks']}m{sec}] {t}")
        cur["txt"].append("")
json.dump(index, open(f"{out}/index.json", "w"))
for k, pk in enumerate(packs, 1):
    open(f"{out}/H{k:02d}.txt", "w").write(("AQA 7042" if pk["b"] == "aqa" else "Pearson Edexcel 9HI0") + "\n\n" + "\n".join(pk["txt"]) + "\n"); print(f"H{k:02d}", pk["b"], pk["n"], sum(map(len, pk["txt"])))
print(len(index))
