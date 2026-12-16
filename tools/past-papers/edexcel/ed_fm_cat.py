"""Pearson Edexcel A level Further Mathematics (9FM0) catalogue: file names read from Pearson's past-papers search
(A Level > Mathematics (2017), one exam series at a time, 16 Dec 2026) in raw.json; downloads QP/MS and checks every link."""
import json,re,sys,subprocess,os,concurrent.futures as cf
work=sys.argv[1]
base='https://qualifications.pearson.com/content/dam/pdf/A-Level/Mathematics/2017/Exam-materials/'
raw=json.load(open(f'{work}/raw.json'))
NAME={'01':'Core Pure 1','02':'Core Pure 2','3A':'Further Pure 1','3B':'Further Statistics 1','3C':'Further Mechanics 1','3D':'Decision 1',
      '4A':'Further Pure 2','4B':'Further Statistics 2','4C':'Further Mechanics 2','4D':'Decision 2'}
KIND={'que':'QP','rms':'MS','msc':'MS','pef':'WRE'}
cat=[]
for s,fs in raw.items():
    by={}
    for f in fs.split():
        m=re.match(r'9fm0[-_](\d\d|[34][a-d])[-_](que|rms|msc|pef)[-_]\d{8}\.pdf$',f,re.I)
        if not m: print('skip',s,f); continue
        p=m.group(1).upper(); k=KIND[m.group(2).lower()]
        e=by.setdefault(p,dict(id=s.replace(' ','')+'_'+p.lstrip('0'),series=s,paper=p.lstrip('0'),tier='',label=f"{p.lstrip('0')} {NAME[p]}",comp=''))
        # corrected mark scheme (msc) wins over the original (rms); otherwise the first copy listed is used
        if k not in e or (m.group(2).lower()=='msc' and k=='MS'): e[k]=base+f
    cat+= [by[p] for p in sorted(by)]
os.makedirs(f'{work}/pdf',exist_ok=True); os.makedirs(f'{work}/txt',exist_ok=True)
json.dump(cat,open(f'{work}/catalogue.json','w'),indent=1)
jobs=[(c['id'],k,c[k]) for c in cat for k in ('QP','MS') if k in c]
def go(j):
    i,k,u=j; pdf=f'{work}/pdf/{i}_{k}.pdf'
    if not os.path.exists(pdf): subprocess.run(['curl','-sL','--retry','3','-m','170','-A','Mozilla/5.0','-o',pdf,u],check=True)
    if k=='QP':
        subprocess.run(['pdftotext',pdf,f'{work}/txt/{i}_QP.txt'],stderr=subprocess.DEVNULL); subprocess.run(['pdftotext','-layout',pdf,f'{work}/txt/{i}_QPL.txt'],stderr=subprocess.DEVNULL)
    else: subprocess.run(['pdftotext','-layout',pdf,f'{work}/txt/{i}_MS.txt'],stderr=subprocess.DEVNULL)
with cf.ThreadPoolExecutor(10) as ex: list(ex.map(go,jobs))
U=[c[k] for c in cat for k in ('QP','MS','WRE') if k in c]
def st(u): return u,subprocess.run(['curl','-s','-o','/dev/null','-r','0-99','-w','%{http_code}','-m','60','-A','Mozilla/5.0',u],capture_output=True,text=True).stdout
with cf.ThreadPoolExecutor(10) as ex: r=list(ex.map(st,U))
print(len(cat),'papers; missing QP/MS/WRE:',[(c['id'],[k for k in ('QP','MS','WRE') if k not in c]) for c in cat if not all(k in c for k in ('QP','MS','WRE'))],'bad urls',[x for x in r if x[1] not in('200','206')])
