import json,sys,re
from collections import OrderedDict
def make(course_json, work, prefix, comp=None, max_parts=140):
    d=json.load(open(course_json)); P={p['id']:p for p in d['papers']}
    byp=OrderedDict()
    for x in d['parts']:
        if not x.get('_new'): continue
        if comp and P[x['paper']].get('comp')!=comp: continue
        byp.setdefault(x['paper'],[]).append(x)
    files=[]; out=[]; n=0
    def flush():
        nonlocal out,n
        if out:
            f=f"{prefix}_{len(files)+1}.txt"; open(f,'w').write('\n'.join(out)); files.append((f,n)); out=[]; n=0
    for pid,xs0 in byp.items():
        pp=P[pid]; pages=open(f"{work}/txt/{pid}_QP.txt").read().split('\f')
        label=f"{pp['series']} Paper {pp.get('label') or pp['paper']}"
        qs=OrderedDict()
        for x in xs0: qs.setdefault(x['id'][:2],[]).append(x)
        for q,xs in qs.items():
            a=min(x['page'] for x in xs); z=min(max(x['page'] for x in xs)+1,len(pages))
            for pi in range(a,1,-1):     # start where the question's own number is printed, so the stem is included
                if re.search(r'(?m)^\s{0,6}'+str(int(q))+r'(?=\s|\()', pages[pi-1]): a=pi; break
            txt='\n'.join(pages[a-1:z])
            txt='\n'.join(l for l in txt.split('\n') if not re.fullmatch(r'[\s.…]*',l) and not re.fullmatch(r'\s*(DO NOT WRITE IN THIS AREA\s*)+',l))
            txt=re.sub(r'[ \t]{3,}','  ',txt)
            ctx=(f" | SECTION {xs[0].get('section')} — heading printed on the paper: {xs[0].get('topic')}" if xs[0].get('section') else ""); plist=', '.join(f"{pid}|{x['id']} [{x['marks']}]" for x in xs)
            out.append(f"=== PAPER {pid} ({label}) | QUESTION {q}{ctx} | PARTS TO TAG: {plist} ===\n[Question paper text, pages {a}-{z}; judge only the listed parts]\n"+txt)
            n+=len(xs)
            if n>=max_parts: flush()
    flush(); return files
if __name__=='__main__':
    comp=sys.argv[4] if len(sys.argv)>4 and sys.argv[4]!='-' else None
    for f,n in make(sys.argv[1],sys.argv[2],sys.argv[3],comp,int(sys.argv[5]) if len(sys.argv)>5 else 140): print(f,n)
