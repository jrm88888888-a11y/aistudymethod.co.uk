import json,sys,re
sys.path.insert(0,'/home/claude/w')
from ocr_alevel_spec import parse
def build(spec_txt, subj, code, url, title):
    t,s,o=parse(spec_txt)
    keep=[k for k in s if not k.startswith('1.2.')]
    units=[]
    for tk in sorted({k.rsplit('.',1)[0] for k in keep}, key=lambda x:[int(n) for n in x.split('.')]):
        subs=[dict(num=k,n=s[k]) for k in sorted([k for k in keep if k.rsplit('.',1)[0]==tk], key=lambda x:[int(n) for n in x.split('.')])]
        units.append(dict(num=tk,n=t.get(tk,tk),subs=subs))
    spec=dict(subject=subj,level='a-level',board='ocr',subjectDisplay=title,levelDisplay='A-level',boardDisplay='OCR',specCode=code,
              sourceName=f'OCR A Level {title} ({code}) specification',sourceUrl=url,accessed='9 December 2026',units=units)
    L=[f"OCR A Level {title} ({code}) specification content. ALLOWED TAGS are the section codes marked TAG (e.g. {units[2]['subs'][0]['num']}). The learning-outcome lines under each show what it covers; they are not tags. Module 1.1 covers practical skills assessed in the written papers (planning, implementing, analysis, evaluation).\n"]
    for u in units:
        L.append(f"## {u['num']} {u['n']} (heading — not a tag)")
        for x in u['subs']:
            L.append(f"TAG {x['num']} {x['n']}")
            txt=re.sub(r'\s+',' ',' '.join(o[x['num']]))
            L.append('   '+txt[:1500])
    return spec,'\n'.join(L)
if __name__=='__main__':
    spec_txt,subj,code,url,title,course=sys.argv[1:7]
    spec,sl=build(spec_txt,subj,code,url,title)
    json.dump(spec,open(f'/home/claude/w/spec-{course}.json','w'),ensure_ascii=False,indent=1)
    open(f'/tmp/speclist-{course}.txt','w').write(sl)
    print(course,len(spec['units']),'topics',sum(len(u['subs']) for u in spec['units']),'tags',len(sl),'chars')
