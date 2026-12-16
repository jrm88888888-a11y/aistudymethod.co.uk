import json,sys,os,re
from collections import OrderedDict
def make(course_json, work, prefix, per=3, exclude_spec_tagged=True):
    d=json.load(open(course_json)); P={p['id']:p for p in d['papers']}
    byp=OrderedDict()
    for x in d['parts']:
        if x.get('void'): continue
        if exclude_spec_tagged and x['spec']: continue
        byp.setdefault(x['paper'],[]).append(x)
    pids=list(byp); files=[]
    for b in range(0,len(pids),per):
        out=[]
        for pid in pids[b:b+per]:
            pp=P[pid]; pages=open(f"{work}/txt/{pid}_QP.txt").read().split('\f')
            label=f"{pp['series']} Paper {pp.get('label') or pp['paper']}"
            qs=OrderedDict()
            for x in byp[pid]: qs.setdefault(x['id'][:2],[]).append(x)
            for q,xs in qs.items():
                a=min(x['page'] for x in xs); z=max(x['page'] for x in xs)
                # start at the page where the question itself begins (its stem may sit before the first part)
                for pi in range(a,1,-1):
                    if re.search(r'(?m)^\s{0,4}'+q[0]+r'\s{1,4}'+q[1]+r'(?=\s{2,}|\s*$)', pages[pi-1]): a=pi; break
                z=min(z+1,len(pages)) if len(xs)>1 or True else z
                plist=', '.join(f"{pid}|{x['id']} [{x['marks']}]" for x in xs)
                out.append(f"=== PAPER {pid} ({label}) | QUESTION {q} | PARTS TO TAG: {plist} ===\n[Question paper text, pages {a}-{z}; judge only the listed parts]\n" + re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]{3,}','  ','\n'.join(pages[a-1:z]))))
        f=f"{prefix}_{b//per+1}.txt"; open(f,'w').write('\n'.join(out)); files.append((f,sum(len(byp[p]) for p in pids[b:b+per])))
    return files
if __name__=='__main__':
    for f,n in make(sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])): print(f,n,os.path.getsize(f))
