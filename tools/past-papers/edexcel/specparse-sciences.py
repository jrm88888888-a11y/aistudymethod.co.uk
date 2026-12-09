import re,json
def parse(fn):
    t=open(fn).read(); i=t.index('Students should:'); j=t.index('3 Assessment information', i)
    body=t[i:j]
    st={}; order=[]; cur=None
    for l in body.split('\n'):
        left=l[:84]
        m=re.match(r'^\s{0,6}(\d{1,2}\.\d{1,3}[BCP]?)\s+([A-Z(].*)$',left)
        if m:
            cur=m.group(1)
            if cur in st: cur=None; continue
            st[cur]=[m.group(2)]; order.append(cur); continue
        if cur is None: continue
        if re.search(r'Pearson Edexcel|Specification – Issue|Students should|Maths skills',l): continue
        if re.match(r'^\s*Topic \d',l): cur=None; continue
        if re.match(r'^\s{3,14}\S',left): st[cur].append(left.strip())
    clean={}
    for k in order:
        txt=' '.join(st[k])
        txt=re.sub(r'(?<![\w.])\d[a-h](?:,\s*\d[a-h])*(?![\w])','',txt)    # maths-skills codes from the right-hand column
        txt=re.sub(r'\s+',' ',txt).strip()
        clean[k]=txt
    tops={}
    for n,name in re.findall(r'Topic (\d{1,2}) [–-] ([A-Z][^,\n]{3,70})',t):
        tops.setdefault(int(n),re.sub(r'\s{2,}.*','',name).strip().rstrip('.'))
    return clean,order,tops
