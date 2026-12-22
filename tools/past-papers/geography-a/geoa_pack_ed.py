#!/usr/bin/env python3
"""geoa_pack_ed.py — tagging packets for Pearson 9GE0. The unit is structural: Paper 1 Q1 = Topic 1, Q2 = 2A, Q3 = 2B, Q4 = Topics 5-6;
Paper 2 Q1 = Topic 3, Q2 = Topic 7, Q3 = 4A, Q4 = 4B, Q5 = 8A, Q6 = 8B (checked against the option names printed on each paper);
Paper 3 is synoptic: any topic. Usage (site root): geoa_pack_ed.py <outdir>"""
import json, re, sys, os, collections
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
U = {"1": {1: "1", 2: "2A", 3: "2B", 4: "5 or 6"}, "2": {1: "3", 2: "7", 3: "4A", 4: "4B", 5: "8A", 6: "8B"}}
d = json.load(open("_tmp/geoa-ed/m-raw.json")); by = collections.OrderedDict()
for p in d["parts"]: by.setdefault(p["paper"], []).append(p)
J = re.compile(r"DO NOT WRITE IN THIS AREA|\*P\w+\*|Turn over|cross in the box|marking a cross|put a line through|BLANK PAGE|TOTAL FOR|Total for Question")
def clean(ls):
    o = []
    for l in ls:
        l = re.sub(r"DO NOT WRITE.*", "", l); l = re.sub(r"(\.\s?){6,}", " ", l); l = re.sub(r"\s+", " ", l).strip()
        if l and not J.search(l) and not re.fullmatch(r"[\d .()%$]{1,6}", l): o.append(l)
    return "\n".join(o)
packs = collections.defaultdict(list); n = collections.Counter(); names = []
for pid, ps in by.items():
    pages = open(f"_tmp/geoa-ed/txt/{pid}_QPL.txt").read().split("\f"); flat, idx = [], {}
    for pi, pg in enumerate(pages, 1):
        for li, l in enumerate(pg.split("\n")): idx[(pi, li)] = len(flat); flat.append(l)
    tots = [i for i, l in enumerate(flat) if re.search(r"Total for Question \d", l)]
    st = [idx[tuple(p["at"])] for p in ps]; paper = paper0 = pid[-1]
    for i, p in enumerate(ps):
        if "(" not in p["id"]:      # a question with no parts is registered at its own "Total for Question" line
            t0 = max([t for t in tots if t < st[i]], default=idx[(2, 0)]); p["text"] = clean(flat[t0 + 1:st[i] + 1])[-900:]
            key = "P" + paper0; packs[key].append(f"--- paper={pid} part={p['id']} topic={U.get(paper0, {}).get(int(p['id']), 'any (synoptic paper)')} marks={p['marks']}\n{p['text']}\n"); n[key] += 1
            continue
        q = int(p["id"][:2]); end = min([x for x in st[i + 1:i + 2]] + [t for t in tots if t > st[i]] or [len(flat)])
        qs = max([t for t in tots if t < st[i]], default=idx[(2, 0)]) ; first = min(st[k] for k, x in enumerate(ps) if int(x["id"][:2]) == q)
        stem = clean(flat[qs + 1:first])[-900:] if first > qs else ""
        unit = U.get(paper, {}).get(q, "any (synoptic paper)")
        key = "P3" if paper == "3" else "P1" if paper == "1" else "P2"
        head = f"--- paper={pid} part={p['id']} topic={unit} marks={p['marks']}\n"
        packs[key].append(head + (f"[question stem] {stem}\n" if stem and p is ps[[x['id'][:2] for x in ps].index(p['id'][:2])] else "") + clean(flat[st[i]:end])[:900] + "\n"); n[key] += 1
        p["text"] = clean(flat[st[i]:end])[:900]
json.dump(d, open("_tmp/geoa-ed/m-text.json", "w"), ensure_ascii=False)
for k, v in packs.items(): open(f"{out}/{k}.txt", "w").write("".join(v)); print(k, n[k], sum(map(len, v)))
