#!/usr/bin/env python3
"""hist_pack.py — tagging packets for GCSE History key topics (one Opus pass). The option is structural (from the paper), so each
packet holds parts of ONE board's options with those options' speclists. Parts whose key topic is structural are not packed:
AQA Paper 2 Section B Question 04 (always the historic-environment question on AQA's specified site -> Part four) and
Pearson Paper 1 Section A, Questions 1-2 (the historic environment -> opt<NN>-he). June 2018 Pearson Paper 2 booklets repeat the
same period-study and depth-study questions (checked identical): only the first copy of each is packed and shown
(P from booklets 20/22/24/26/28, B1-B2 from 20, B3-B4 from 21).
Usage (site root): hist_pack.py <outdir> [maxparts]"""
import json, sys, os, re, collections
out = sys.argv[1]; mx = int(sys.argv[2]) if len(sys.argv) > 2 else 60
os.makedirs(out, exist_ok=True)
H = "tools/past-papers/history"
KEEP2018 = {"P1": "June2018_20", "P2": "June2018_22", "P3": "June2018_24", "P4": "June2018_26", "P5": "June2018_28",
            "B1": "June2018_20", "B2": "June2018_20", "B3": "June2018_21", "B4": "June2018_21"}
def structural(board, p):
    if board == "aqa" and p["opt"].startswith("2B") and p["id"] == "04": return f"opt{p['opt'].lower()}-4"
    if board == "edexcel" and p["opt"] in ("10", "11", "12", "13") and re.match(r"^[12](\(|$)", p["id"]): return f"opt{p['opt']}-he"
    return None
allp = []
for board, w in (("aqa", "_tmp/hist-aqa"), ("edexcel", "_tmp/hist-ed")):
    d = json.load(open(f"{w}/out.json"))
    for p in d["parts"]:
        if not p["ok"]: continue
        if board == "edexcel" and p["paper"].startswith("June2018_2") and KEEP2018[p["opt"]] != p["paper"]: p["dup"] = True
        p["board"] = board; p["structural"] = structural(board, p); allp.append(p)
json.dump(allp, open(f"{out}/allparts.json", "w"), ensure_ascii=False, indent=1)
todo = [p for p in allp if not p["structural"] and not p.get("dup")]
print(len(allp), "parts;", sum(1 for p in allp if p["structural"]), "structural;", sum(1 for p in allp if p.get("dup")), "2018 repeats;", len(todo), "to tag")
byopt = collections.OrderedDict()
for p in todo: byopt.setdefault((p["board"], p["opt"].replace("/", "")), []).append(p)
packs, cur, n = [], None, 0
for (b, o), ps in byopt.items():
    for i in range(0, len(ps), mx):
        chunk = ps[i:i + mx]
        if cur and cur["board"] == b and len(cur["parts"]) + len(chunk) <= mx and len(cur["opts"]) < 3:
            cur["parts"] += chunk; cur["opts"].append(o)
        else:
            cur = dict(board=b, opts=[o], parts=list(chunk)); packs.append(cur)
for k, pk in enumerate(packs, 1):
    name = f"P{k:02d}"
    sl = "\n\n".join(open(f"{H}/speclists-{pk['board']}/{o}.txt").read() for o in dict.fromkeys(pk["opts"]))
    lines = [f"BOARD: {'AQA 8145' if pk['board'] == 'aqa' else 'Pearson Edexcel 1HI0'}", "", "=== SPECLISTS (one per option in this packet) ===", sl, "", "=== PARTS ==="]
    for p in pk["parts"]:
        lines.append(f"--- paper={p['paper']} part={p['id']} option={p['opt']} marks={p['marks']}{' (+'+str(p['spag'])+' SPaG)' if p['spag'] else ''}")
        lines.append(re.sub(r"\s+", " ", p["text"]).strip())
    open(f"{out}/{name}.txt", "w").write("\n".join(lines) + "\n")
    print(name, pk["board"], pk["opts"], len(pk["parts"]))
