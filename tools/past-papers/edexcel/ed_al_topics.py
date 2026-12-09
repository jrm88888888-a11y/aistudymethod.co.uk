import re,json,sys
# Pearson A level science specs: "Topic 6: Organic Chemistry I", sub-topics "Topic 6A: Alkanes"; statements "1.  know ..." under each
spec_txt,subj,code,url,title,course=sys.argv[1:7]
L=open(spec_txt).read().replace('\f','').split('\n')
heads=[]
for i,l in enumerate(L):
    m=re.match(r'^Topic (\d{1,2})([A-Z]?)[:\s–-]+\s*(\S.+?)\s*$',l)
    if m and i>300: heads.append((i,m.group(1),m.group(2),m.group(3)))
# keep first run only (stop when numbering restarts)
seen=set(); H=[]
for h in heads:
    k=h[1]+h[2]
    if k in seen: break
    seen.add(k); H.append(h)
end=next((i for i,l in enumerate(L) if i>H[-1][0] and re.match(r'^\s*(Appendi|Assessment|Command words)',l)),len(L))
units=[];text={}
for j,(i,n,a,name) in enumerate(H):
    nxt=H[j+1][0] if j+1<len(H) else end
    body=' '.join(x.strip() for x in L[i+1:nxt] if x.strip() and 'Pearson Edexcel Level 3' not in x and not x.strip().startswith('Specification –'))
    if not a: units.append(dict(num=n,n=name.replace(' - ',' – '),subs=[])); text[n]=body
    else: units[-1]['subs'].append(dict(num=n+a,n=name.replace(' - ',' – '))); text[n+a]=body
spec=dict(subject=subj,level='a-level',board='edexcel',subjectDisplay=title,levelDisplay='A-level',boardDisplay='Pearson Edexcel',specCode=code,
          sourceName=f'Pearson Edexcel A level {title} ({code}) specification',sourceUrl=url,accessed='9 December 2026',units=units)
json.dump(spec,open(f'/home/claude/w/spec-{course}.json','w'),ensure_ascii=False,indent=1)
S=[f"Pearson Edexcel A level {title} ({code}) specification content. ALLOWED TAGS are the codes marked TAG (a topic, or a lettered sub-topic such as 6B where the topic is divided). The text under each TAG is that section's specification content."]
for u in units:
    if u['subs']:
        S.append(f"## Topic {u['num']}: {u['n']} (heading — not a tag; use its lettered sub-topics)")
        for s in u['subs']: S.append(f"TAG {s['num']} {s['n']}"); S.append('   '+re.sub(r'\s+',' ',text[s['num']])[:9000])
    else:
        S.append(f"TAG {u['num']} {u['n']}"); S.append('   '+re.sub(r'\s+',' ',text[u['num']])[:9000])
open(f'/tmp/speclist-{course}.txt','w').write('\n'.join(S))
print(course,len(units),'topics',sum(max(1,len(u['subs'])) for u in units),'tags',[ (u['num'],len(u['subs'])) for u in units])
