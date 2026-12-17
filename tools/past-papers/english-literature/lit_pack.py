#!/usr/bin/env python3
"""lit_pack.py — packets for the Focus pass: each question row with the text of its pages (from its start page up to the next
question's start page), for the tagger to write a short focus label. Usage (from _tmp): lit_pack.py <n packets>"""
import json, re, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))
from lit_texts import UNITS
rows = []
for w, board in [("lit-aqa", "aqa"), ("lit-ed", "edexcel")]:
    NM = {k: n for u in UNITS[board] for k, n in u[2]}; NM["unseen"] = "Unseen poetry"
    d = json.load(open(w + "/out.json"))
    items = json.load(open(w + "/items.json")) if board == "aqa" else None
    files = {}
    for p in d["papers"]:
        f = ([k for k, v in items.items() if v["url"] == p["QP"]][0].rsplit(".", 1)[0] + ".txt") if items else p["QP"].split("/")[-1][:-4] + ".txt"
        files[p["id"]] = open(f"{w}/txt/{f}").read().split("\f")
    ps = d["parts"]
    for i, p in enumerate(ps):
        qp = files[p["paper"]]
        nxt = [x for x in ps[i + 1:] if x["paper"] == p["paper"] and x["page"] > p["page"]]
        endpg = nxt[0]["page"] if nxt else min(len(qp), p["page"] + 2)
        seg = "\n".join(qp[p["page"] - 1: endpg])
        seg = re.sub(r"[ \t]{2,}", " ", seg); seg = re.sub(r"\n\s*\n+", "\n", seg)
        txt = seg if len(seg) < 6000 else seg[:1500] + "\n[...]\n" + seg[-4500:]
        rows.append(dict(course=board, paper=p["paper"], part=p["id"], set_text=NM[p["spec"][0]], marks=p["marks"], text=txt))
n = int(sys.argv[1]); os.makedirs("lit-pack/packets", exist_ok=True)
json.dump(rows, open("lit-pack/all.json", "w"))
for k in range(n):
    json.dump(rows[k::n], open(f"lit-pack/packets/p{k:02d}.json", "w"), indent=0)
print(len(rows), "rows,", n, "packets, max chars", max(len(r["text"]) for r in rows))
