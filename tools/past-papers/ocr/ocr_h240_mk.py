import re,json
L=open('/tmp/ocr-H240/spec.txt').read().split('\n')
N={'1.01a':'Proof','1.02a':'Indices','1.02b':'Surds','1.02c':'Simultaneous equations','1.02d':'Quadratic functions','1.02g':'Inequalities','1.02j':'Polynomials',
'1.02l':'The modulus function','1.02m':'Curve sketching','1.02u':'Functions','1.02w':'Graph transformations','1.02y':'Partial fractions','1.02z':'Models in context',
'1.03a':'Straight lines','1.03d':'Circles','1.03g':'Parametric equations of curves','1.03h':'Parametric equations in context',
'1.04a':'Binomial expansion','1.04e':'Sequences','1.04g':'Sigma notation','1.04h':'Arithmetic sequences','1.04i':'Geometric sequences','1.04k':'Modelling with sequences and series',
'1.05a':'sin, cos and tan for all arguments; radians','1.05b':'Sine and cosine rules','1.05e':'Small angle approximations','1.05f':'Graphs of the basic trigonometric functions',
'1.05h':'Inverse and reciprocal trigonometric ratios','1.05j':'Trigonometric identities','1.05l':'Further trigonometric identities','1.05o':'Trigonometric equations',
'1.05p':'Proof involving trigonometric functions','1.05q':'Trigonometric functions in context',
'1.06a':'Properties of the exponential function','1.06b':'Gradient of e^kx','1.06c':'Properties of the logarithm','1.06f':'Laws of logarithms','1.06g':'Equations involving exponentials',
'1.06h':'Reduction to linear form','1.06i':'Modelling using exponential functions',
'1.07a':'Gradients','1.07g':'Differentiation from first principles','1.07i':'Differentiation of standard functions','1.07m':'Tangents, normals, stationary points, increasing and decreasing functions',
'1.07q':'Techniques of differentiation','1.07s':'Parametric and implicit differentiation','1.07t':'Constructing differential equations',
'1.08a':'Fundamental theorem of calculus','1.08b':'Indefinite integrals','1.08d':'Definite integrals and areas','1.08g':'Integration as the limit of a sum',
'1.08h':'Integration by substitution','1.08i':'Integration by parts','1.08j':'Use of partial fractions in integration','1.08k':'Differential equations with separable variables',
'1.08l':'Interpreting the solution of a differential equation',
'1.09a':'Sign change methods','1.09c':'Formal iterative methods','1.09f':'Numerical integration','1.09g':'Use of numerical methods in context',
'1.10a':'Vectors','1.10c':'Magnitude and direction of vectors','1.10d':'Basic operations on vectors','1.10e':'Position vectors','1.10f':'Distance between points','1.10g':'Problem solving with vectors',
'2.01a':'Statistical sampling','2.02a':'Single variable data','2.02c':'Bivariate data','2.02f':'Measures of average and spread','2.02g':'Calculations of mean and standard deviation',
'2.02h':'Outliers and cleaning data','2.03a':'Mutually exclusive and independent events','2.03b':'Probability','2.03e':'Modelling with probability',
'2.04a':'Discrete probability distributions','2.04e':'The normal distribution','2.04h':'Selecting an appropriate distribution',
'2.05a':'The language of hypothesis testing','2.05b':'Hypothesis test for the proportion in a binomial distribution','2.05d':'Hypothesis test for the mean of a normal distribution',
'2.05f':'Hypothesis test using Pearson’s correlation coefficient',
'3.01a':'SI units','3.02a':'Language of kinematics','3.02b':'Graphical representation of motion','3.02d':'Constant acceleration','3.02f':'Non-uniform acceleration','3.02h':'Gravity',
'3.03a':'Newton’s first law','3.03c':'Newton’s second law','3.03f':'Weight','3.03h':'Newton’s third law','3.03p':'Applications of vectors in a plane','3.03r':'Frictional forces','3.04a':'Statics (moments)'}
T={'1.01':'Proof','1.02':'Algebra and Functions','1.03':'Coordinate Geometry in the x-y Plane','1.04':'Sequences and Series','1.05':'Trigonometry','1.06':'Exponentials and Logarithms','1.07':'Differentiation','1.08':'Integration','1.09':'Numerical Methods','1.10':'Vectors','2.01':'Statistical Sampling','2.02':'Data Presentation and Interpretation','2.03':'Probability','2.04':'Statistical Distributions','2.05':'Statistical Hypothesis Testing','3.01':'Quantities and Units in Mechanics','3.02':'Kinematics','3.03':'Forces and Newton’s Laws','3.04':'Moments'}
starts={}
for i,l in enumerate(L):
    m=re.match(r'^\s{30,70}([123]\.\d\d[a-z])\b',l)
    if m and m.group(1) in N and m.group(1) not in starts: starts[m.group(1)]=i
order=sorted(starts,key=lambda k:starts[k])
end_line=next(i for i,l in enumerate(L) if i>starts['3.04a'] and re.search(r'Appendix|5[a-z]? *Assessment|Mathematical notation',l))
O={}
for j,k in enumerate(order):
    a=starts[k]; b=starts[order[j+1]] if j+1<len(order) else min(end_line,a+120)
    txt=' '.join(re.sub(r'^\s{30,70}[123]\.\d\d[a-z]?(?=\s)',' ',L[x]) for x in range(a,b))
    O[k]=re.sub(r'\s+',' ',txt).strip()
units=[]
for t,n in T.items():
    subs=[dict(num=k,n=N[k]) for k in N if k[:4]==t]
    units.append(dict(num=t,n=n,part={'1':'Pure','2':'Statistics','3':'Mechanics'}[t[0]],subs=subs))
url='https://www.ocr.org.uk/qualifications/as-and-a-level/mathematics-a-h230-h240-from-2017/'
spec=dict(subject='maths',level='a-level',board='ocr',subjectDisplay='Mathematics A',levelDisplay='A-level',boardDisplay='OCR',specCode='H240',
  sourceName='OCR A Level Mathematics A (H240) specification',sourceUrl=url,accessed='9 December 2026',units=units)
json.dump(spec,open('/home/claude/w/spec-maths-a-level-ocr.json','w'),ensure_ascii=False,indent=1)
S=["OCR A Level Mathematics A (H240) specification content. ALLOWED TAGS are the reference codes marked TAG (e.g. 1.02d, 2.04e). Each TAG covers its own reference and the lettered references after it up to the next TAG (e.g. 1.02d covers 1.02d-1.02f). The text under each shows what it covers (two content columns run together); it is not a tag.\n"]
for u in units:
    S.append(f"## {u['num']} {u['n']} ({u['part']}; heading - not a tag)")
    for x in u['subs']:
        S.append(f"TAG {x['num']} {x['n']}"); S.append('   '+O.get(x['num'],'')[:1100])
open('/tmp/speclist-maths-a-level-ocr.txt','w').write('\n'.join(S))
print(len(units),sum(len(u['subs']) for u in units),len('\n'.join(S)),[k for k in N if k not in starts])
