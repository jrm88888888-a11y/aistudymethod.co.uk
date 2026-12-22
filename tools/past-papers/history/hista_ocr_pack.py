#!/usr/bin/env python3
"""hista_ocr_pack.py — tagging packets for OCR History A (O01 ...) and Geography (G) with index.json. Usage (site root): hista_ocr_pack.py <outdir> [n]"""
import json, sys, re, os, collections
out = sys.argv[1]; mx = int(sys.argv[2]) if len(sys.argv) > 2 else 160; os.makedirs(out, exist_ok=True); H = "tools/past-papers/history"
idx, packs, cur = [], [], None; by = collections.OrderedDict()
for p in sorted(json.load(open("_tmp/hista-ocr/out.json"))["parts"], key=lambda p: p["opt"]):
    if p["ok"]: by.setdefault(p["opt"], []).append(p)
for o, ps in by.items():
    if cur is None or cur["n"] + len(ps) > mx: cur = dict(n=0, t=[]); packs.append(cur)
    cur["t"].append(open(f"{H}/speclists-alevel-ocr/{o}.txt").read().strip() + f"\n\nQUESTIONS (unit {o})")
    for p in ps:
        idx.append(dict(n=len(idx) + 1, k="H", paper=p["paper"], id=p["id"], opt=o)); cur["n"] += 1
        sec = {"1": "enquiry" if p["id"] == "1" else "period", "2": "period", "3": "depth" if p["id"] == "1" else "thematic"}[o[1]]
        cur["t"].append(f"#{len(idx)} [{p['marks']}m, {sec}] " + re.sub(r"\s*Explain your answer with reference to both.*$", "", p["text"])[:420])
    cur["t"].append("")
for k, c in enumerate(packs, 1): open(f"{out}/O{k:02d}.txt", "w").write("\n".join(c["t"]) + "\n"); print(f"O{k:02d}", c["n"], sum(map(len, c["t"])))
g = json.load(open("_tmp/geoa-ocr/m-raw.json")); txt = collections.defaultdict(list); L3 = ["3.1", "3.2", "3.3", "3.4", "3.5"]
AL = {"1": {1: "1.1.1", 2: "1.1.2", 3: "1.1.3", 4: "1.2"}, "2": {1: "2.1", 2: "2.2.1", 3: "2.2.2", 4: "2.2.3", 5: "2.2.4"}}
lines = [open("tools/past-papers/geography-a/speclist-geography-a-level-ocr.txt").read(), "\nQUESTIONS"]
for pid in dict.fromkeys(p["paper"] for p in g["parts"]):
    ps = [p for p in g["parts"] if p["paper"] == pid]; pg = open(f"_tmp/geoa-ocr/txt/{pid}_QPN.txt").read().split("\f")
    body = [(i, l) for i, x in enumerate(pg, 1) for l in x.split("\n") if i > 1]; k = 0
    for j, p in enumerate(ps):
        q = p["q"]; m = re.match(r"\d\d(?:\((\w)\))?(?:\((\w+)\))?", p["id"]); a, r = m.group(1), m.group(2)
        first = j == 0 or ps[j - 1]["q"] != q
        rx = re.compile(r"^\s{0,4}" + str(q) + r"\*?\s" if first else r"^\s{0,24}(?:\(" + (a or "-") + r"\)\s*\*?\s*)?\(" + r + r"\)" if r and r != "i" else r"^\s{0,12}\(" + (a or "-") + r"\)")
        i = next((i for i in range(k, len(body)) if body[i][0] >= p["page"] and rx.match(body[i][1])), k); t = []
        for pi, l in body[i:]:
            t.append(l)
            if re.search(r"\[\d+\]", l): break
        k = i + len(t); s = re.sub(r"\[\d+\]", "", re.sub(r"\s+", " ", " ".join(x for x in t if "© OCR" not in x))).strip()[:700]; p["text"] = s
        code = pid[-1]
        if code == "3": top = L3[(q - 1) % 5] if q <= 10 else L3[(q - 11) // 2]; tp = f"topics={top}" + (" synoptic: any 1.x/2.x topic as second" if 6 <= q <= 10 else "")
        else: top = AL[code][q]; tp = f"topics={top}"
        idx.append(dict(n=len(idx) + 1, k="G", paper=pid, id=p["id"], opt=top, syn=code == "3" and 6 <= q <= 10)); lines.append(f"#{len(idx)} [{p['marks']}m, {tp}] {s}")
open(f"{out}/G.txt", "w").write("\n".join(lines) + "\n"); json.dump(idx, open(f"{out}/index.json", "w")); json.dump(g, open("_tmp/geoa-ocr/m-text.json", "w"), ensure_ascii=False)
print("G", len(lines) - 2, len(idx))
