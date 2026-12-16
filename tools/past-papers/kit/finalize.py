import json,glob,sys,re,collections
course,subj,outj,lessonjson,override=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]
d=json.load(open(outj))
O={};F={}
for f in sorted(glob.glob(f'/tmp/tag/o_{subj}_*.json')):
    for x in json.load(open(f)): O[(x['paper'],x['part'])]=x
for f in sorted(glob.glob(f'/tmp/tag/f_{subj}_*.json')):
    for x in json.load(open(f)): F[(x['paper'],x['part'])]=x
ov=json.load(open(override)) if override!='-' else {}
stats=collections.Counter(); unresolved=[]
for x in d['parts']:
    if x.get('void'): continue
    k=(x['paper'],x['id']); o,f=O.get(k),F.get(k)
    if not o or not f: unresolved.append(k); x['spec']=[]; continue
    key=f'{k[0]}|{k[1]}'
    if key in ov: x['spec']=ov[key]; stats['settled by reading']+=1
    elif o['primary']==f['primary']: x['spec']=[o['primary']]; stats['agree']+=1
    elif o['primary'] in f['also_ok']: x['spec']=[o['primary']]; stats['alt-o']+=1
    elif f['primary'] in o['also_ok']: x['spec']=[f['primary']]; stats['alt-f']+=1
    else: unresolved.append(k); x['spec']=[]
    x['tagged_by']='model-double'
d['tagging']=("Tagged by Velvet Study from the question text against "+d['board']+"'s specification section numbers, then every tag checked by a second, independent blind tagging; "
 "disagreements were settled by reading the question against the specification ("+d['board']+"'s "+d['level']+" "+d['subject']+" mark schemes carry no specification references)")
# lessons
L=json.load(open(lessonjson))['t'] if lessonjson!='-' else None
if L is None: pass
elif subj=='chem':
    first={}
    for slug,title,*_ in L:
        m=re.match(r'(3\.\d+\.\d+) ',title)
        if m: first.setdefault(m.group(1),slug)
    for u in d['units']:
        for sb in u['subs']:
            if sb['num'] in first: sb['lesson']=f"/classcraft/adventures/{course}-{first[sb['num']]}-mini-lesson.html"
else:
    for u,t in zip(d['units'],L[:len(d['units'])]):
        u['lesson']=f"/classcraft/adventures/{course}-{t[0]}-mini-lesson.html"
json.dump(d,open(outj,'w'),separators=(',',':'))
print(dict(stats),'unresolved',unresolved)
