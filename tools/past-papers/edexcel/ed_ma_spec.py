import re,json
L=open('/tmp/ed-9MA0/spec.txt').read().replace('\f','\n').split('\n')
secs=[('P','Pure',528,1624),('S','Statistics',1630,1980),('M','Mechanics',1980,2260)]
units=[];text={}
for pre,part,a,b in secs:
    cur=None; st=None; col=None
    for i in range(a,b):
        l=L[i]
        if re.match(r'^\s*(Paper \d|Pearson Edexcel|Specification|Topics|\s*Content\s+Guidance|\s*What students)',l) or 'Pearson Edexcel Level 3' in l: continue
        m=re.match(r'^(\s*(\d{1,2}))?(\s+)(\d{1,2})\.(\d{1,2})(\s+)(\S.*)$',l)
        if m and (not cur or m.group(4)==cur['t'] or (m.group(2) and m.group(2)==m.group(4))):
            t=m.group(4); k=f"{pre}{t}.{m.group(5)}"
            if cur is None or cur['t']!=t:
                if any(u['num']==f'{pre}{t}' for u in units): st=None; cur=next(u for u in units if u['num']==f'{pre}{t}'); 
                else:
                    cur=dict(num=f'{pre}{t}',t=t,n='',part=part,subs=[],left=[]); units.append(cur)
            col=m.start(7); body=re.split(r'\s{3,}',m.group(7))[0]
            if k in text: st=None; continue
            st=k; text[k]=body; cur['subs'].append(dict(num=k,n=None)); 
            left=l[:m.start(4)].strip()
            if left and not left.isdigit(): cur['left'].append(re.sub(r'^\d+\s*','',left))
            continue
        if cur is None: continue
        if col:
            left=l[:max(col-10,0)].strip()
            if left and not re.fullmatch(r'\d{1,2}',left) and len(left)<30 and not re.search(r'\d\.\d',left): cur['left'].append(left)
        if st and col and len(l)>col-2:
            mm=re.match(r'^\s*\S',l[max(col-3,0):]); start=max(col-3,0)+(mm.end()-1) if mm else None
            if start is not None and abs(start-col)<=2 and l[max(col-4,0):max(col-3,0)+1].strip()=='' and len(text[st])<500:
                seg=re.split(r'\s{3,}',l[start:])[0]; text[st]+=' '+seg
for u in units:
    u['n']=' '.join(dict.fromkeys(u.pop('left'))).strip()
    del u['t']
    for s in u['subs']:
        t=re.sub(r'\s+',' ',text[s['num']]).strip()
        s['n']=t; s['full']=t
json.dump(units,open('/tmp/ed-9MA0/units-raw.json','w'),indent=1,ensure_ascii=False)
for u in units: print(u['num'],'|',u['n'][:60],'|',len(u['subs']),[s['num'] for s in u['subs']][:12])
