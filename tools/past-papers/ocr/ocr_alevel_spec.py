"""Parse an OCR A-level science specification (Physics A / Chemistry A / Biology A layout)
into topics (x.y), sections (x.y.z) and learning-outcome text for the tagging list."""
import re,json,sys
def parse(path, start_after=r'^\s*1\.1\s+Practical skills assessed in a written examination', stop=r'^\s*[A-Z]?\s*Appendix|^\s*5[a-f]?\s+Appendi'):
    L=open(path).read().split('\n')
    i0=[i for i,l in enumerate(L) if re.match(start_after,l)]
    i0=i0[1] if len(i0)>1 else i0[0]          # skip the contents-page entry
    topics={};secs={};out={};cur=None
    for l in L[i0:]:
        if re.search(r'Appendix 5[a-z]|^\s*5\s+Appendices|^\s*5a\s', l) and secs: break
        m=re.match(r'^\s{0,6}(?:\d\s{2,4})?(\d{1,2}\.\d{1,2})\s{1,4}([A-Z][^.]{2,70}?)\s*$',l)
        if m and not re.search(r'\d\s*$',m.group(2)): topics.setdefault(m.group(1),m.group(2).strip()); continue
        m=re.match(r'^\s{0,6}(?:\d\s{2,4})?(\d{1,2}\.\d{1,2}\.\d{1,2})\s{1,4}([A-Za-z(].{2,80}?)(?:\s{4,}\d)?\s*$',l)
        if m: cur=m.group(1); secs.setdefault(cur,re.split(r'\s{3,}',m.group(2).strip())[0]); out.setdefault(cur,[]); continue
        if cur and l.strip() and not re.match(r'^\s*(Learning outcomes|Learners should|apply their knowledge|Version \d|Cambridge OCR|©)',l.strip()):
            left=l[:66].strip() if len(l)>66 else l.strip()
            if left and not re.fullmatch(r'[\d\s]+',left): out[cur].append(left)
    return topics,secs,out
if __name__=='__main__':
    t,s,o=parse(sys.argv[1])
    print(len(t),'topics',len(s),'sections'); print(t); print([(k,v) for k,v in s.items()][:12])
