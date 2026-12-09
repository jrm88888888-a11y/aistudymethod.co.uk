import json,re,sys,subprocess,os,concurrent.futures as cf
def build(work,code,base,raw):
    cat=[]
    for s,fs in raw.items():
        papers=sorted({re.match(rf'{code}[-_](\d\d)',f,re.I).group(1) for f in fs.split() if re.match(rf'{code}[-_]\d\d[-_]',f,re.I)})
        for p in papers:
            e=dict(id=s.replace(' ','')+'_'+str(int(p)),series=s,paper=str(int(p)),tier='',label=str(int(p)),comp='')
            for f in fs.split():
                m=re.match(rf'{code}[-_](\d\d)[-_](que|rms|msc|ms|pef)',f,re.I)
                if m and m.group(1)==p: e[{'que':'QP','rms':'MS','msc':'MS','ms':'MS','pef':'WRE'}[m.group(2).lower()]]=base+f
            cat.append(e)
    os.makedirs(f'{work}/pdf',exist_ok=True); os.makedirs(f'{work}/txt',exist_ok=True)
    json.dump(cat,open(f'{work}/catalogue.json','w'),indent=1)
    jobs=[(c['id'],k,c[k]) for c in cat for k in ('QP','MS') if k in c]
    def go(j):
        i,k,u=j; pdf=f'{work}/pdf/{i}_{k}.pdf'
        if not os.path.exists(pdf): subprocess.run(['curl','-sL','--retry','3','-m','170','-A','Mozilla/5.0','-o',pdf,u],check=True)
        if k=='QP':
            subprocess.run(['pdftotext',pdf,f'{work}/txt/{i}_QP.txt'],stderr=subprocess.DEVNULL); subprocess.run(['pdftotext','-layout',pdf,f'{work}/txt/{i}_QPL.txt'],stderr=subprocess.DEVNULL)
        else: subprocess.run(['pdftotext','-layout',pdf,f'{work}/txt/{i}_MS.txt'],stderr=subprocess.DEVNULL)
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(go,jobs))
    U=[c[k] for c in cat for k in ('QP','MS','WRE') if k in c]
    def st(u): return u,subprocess.run(['curl','-s','-o','/dev/null','-r','0-99','-w','%{http_code}','-m','60','-A','Mozilla/5.0',u],capture_output=True,text=True).stdout
    with cf.ThreadPoolExecutor(10) as ex: r=list(ex.map(st,U))
    print(len(cat),'papers',[c['id'] for c in cat if 'MS' not in c or 'QP' not in c],'bad urls',[x for x in r if x[1] not in('200','206')])
