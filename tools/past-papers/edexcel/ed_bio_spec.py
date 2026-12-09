import re,json,sys
w,course,title,code,url=sys.argv[1:6]
L=open(f'/tmp/ed-{w}/spec.txt').read().replace('\f','\n').split('\n')
heads=[];seen=set()
for i,l in enumerate(L):
    m=re.match(r'^Topic (\d{1,2}): (.+?)\s*$',l)
    if m and i>300:
        if m.group(1) in seen: break
        seen.add(m.group(1)); heads.append((i,m.group(1),m.group(2)))
end=next(i for i,l in enumerate(L) if i>heads[-1][0] and re.match(r'^\s*(Assessment information\s*$|Appendix 1:|Assessment Objectives\s*$)',l))
units=[];full={}
for j,(i,n,name) in enumerate(heads):
    b=heads[j+1][0] if j+1<len(heads) else end
    u=dict(num=n,n=name,subs=[]); units.append(u); cur=None
    for k in range(i+1,b):
        l=L[k]
        if 'Pearson Edexcel Level 3' in l or l.strip().startswith('Specification –') or re.fullmatch(r'\s*\d{1,3}\s*',l): continue
        m=re.match(r'^\s{0,4}('+n+r'\.\d{1,2})\s+(\S.*)$',l)
        if m:
            cur=m.group(1)
            if cur in full: full[cur]+=' '+re.sub(r'^.*?\bcontinued\b\s*','',m.group(2).strip()); continue
            full[cur]=m.group(2).strip(); u['subs'].append(dict(num=cur,n=None)); continue
        if cur and l.strip() and len(full[cur])<1500: full[cur]+=' '+l.strip()
def short(t):
    t=re.sub(r'\s+',' ',t).strip()
    t=re.split(r'(?<=[a-z\)])\.\s',t)[0].rstrip('.')
    if len(t)<=95: return t
    c=t[:95]; return c[:c.rfind(' ')].rstrip(' ,;:(')+'…'
for u in units:
    for s in u['subs']:
        f=full[s['num']]
        if w=='9BI0':
            s['n']=re.split(r'\s+i\s+',f)[0].strip()   # section title before its roman items
        else: s['n']=short(re.sub(r'^i\)\s*','',f))
spec=dict(subject='biology',level='a-level',board='edexcel',subjectDisplay=title,levelDisplay='A-level',boardDisplay='Pearson Edexcel',specCode=code,
  sourceName=f'Pearson Edexcel A level {title} ({code}) specification',sourceUrl=url,accessed='9 December 2026',units=units)
json.dump(spec,open(f'/home/claude/w/spec-{course}.json','w'),ensure_ascii=False,indent=1)
S=[f"Pearson Edexcel A level {title} ({code}) specification content. ALLOWED TAGS are the codes marked TAG (topic.statement, as Pearson numbers them). The text under each TAG is Pearson's own wording; it is not a tag."]
for u in units:
    S.append(f"## Topic {u['num']}: {u['n']} (heading - not a tag)")
    for s in u['subs']: S.append(f"TAG {s['num']} {s['n']}"); S.append('   '+re.sub(r'\s+',' ',full[s['num']])[:2500])
open(f'/tmp/speclist-{course}.txt','w').write('\n'.join(S))
print(course,[(u['num'],len(u['subs'])) for u in units],len('\n'.join(S)))
for u in units[:2]:
    for s in u['subs'][:6]: print('  ',s['num'],s['n'])
