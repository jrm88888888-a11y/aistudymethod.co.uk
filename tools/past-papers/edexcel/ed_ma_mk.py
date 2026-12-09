import json,re
raw=json.load(open('/tmp/ed-9MA0/units-raw.json'))
full={}
for u in raw:
    for s in u['subs']: full[s['num'].replace('M5.','S5.')]=s['full']
T={'P1':'Proof','P2':'Algebra and functions','P3':'Coordinate geometry in the (x, y) plane','P4':'Sequences and series','P5':'Trigonometry','P6':'Exponentials and logarithms','P7':'Differentiation','P8':'Integration','P9':'Numerical methods','P10':'Vectors',
   'S1':'Statistical sampling','S2':'Data presentation and interpretation','S3':'Probability','S4':'Statistical distributions','S5':'Statistical hypothesis testing',
   'M6':'Quantities and units in mechanics','M7':'Kinematics','M8':'Forces and Newton’s laws','M9':'Moments'}
N={'P1.1':'Proof (deduction, exhaustion, counter-example, contradiction)','P2.1':'Laws of indices','P2.2':'Surds','P2.3':'Quadratic functions, the discriminant, completing the square','P2.4':'Simultaneous equations','P2.5':'Linear and quadratic inequalities',
'P2.6':'Polynomials and the factor theorem','P2.7':'Graphs of functions, modulus, proportion','P2.8':'Composite and inverse functions','P2.9':'Graph transformations','P2.10':'Partial fractions','P2.11':'Functions in modelling',
'P3.1':'Equation of a straight line','P3.2':'Coordinate geometry of the circle','P3.3':'Parametric equations of curves','P3.4':'Parametric equations in modelling',
'P4.1':'Binomial expansion','P4.2':'Sequences: nth term and recurrence relations','P4.3':'Sigma notation','P4.4':'Arithmetic sequences and series','P4.5':'Geometric sequences and series','P4.6':'Sequences and series in modelling',
'P5.1':'Sine, cosine and tangent; sine and cosine rules; radians, arcs and sectors','P5.2':'Small angle approximations','P5.3':'Graphs and exact values of sin, cos and tan','P5.4':'sec, cosec, cot and inverse trigonometric functions','P5.5':'Trigonometric identities','P5.6':'Double angle and compound angle formulae; R cos(θ ± α)',
'P5.7':'Trigonometric equations','P5.8':'Proofs with trigonometric functions and identities','P5.9':'Trigonometric functions in context',
'P6.1':'Exponential functions and their graphs','P6.2':'Gradient of e^kx and exponential models','P6.3':'Logarithms and ln x','P6.4':'Laws of logarithms','P6.5':'Solving equations of the form a^x = b','P6.6':'Logarithmic graphs to estimate parameters','P6.7':'Exponential growth and decay; modelling',
'P7.1':'The derivative; differentiation from first principles; second derivatives; convex and concave','P7.2':'Differentiating x^n, e^kx, a^kx, sin kx, cos kx, tan kx, ln x','P7.3':'Tangents, normals, stationary points, points of inflection','P7.4':'Product, quotient and chain rules; connected rates of change','P7.5':'Implicit and parametric differentiation','P7.6':'Constructing differential equations',
'P8.1':'Fundamental Theorem of Calculus','P8.2':'Integrating standard functions','P8.3':'Definite integrals and areas','P8.4':'Integration as the limit of a sum','P8.5':'Integration by substitution and by parts','P8.6':'Integration using partial fractions','P8.7':'Separable differential equations','P8.8':'Interpreting solutions of differential equations',
'P9.1':'Locating roots by change of sign','P9.2':'Iterative methods; cobweb and staircase diagrams','P9.3':'Newton-Raphson method','P9.4':'Numerical integration: the trapezium rule','P9.5':'Numerical methods in context',
'P10.1':'Vectors in two and three dimensions','P10.2':'Magnitude and direction of a vector','P10.3':'Vector addition and scalar multiplication','P10.4':'Position vectors and distance between points','P10.5':'Vectors in problems and in context',
'S1.1':'Populations, samples and sampling techniques','S2.1':'Diagrams for single-variable data; histograms','S2.2':'Scatter diagrams, regression lines and correlation','S2.3':'Measures of central tendency and variation','S2.4':'Outliers and cleaning data; the large data set',
'S3.1':'Mutually exclusive and independent events','S3.2':'Conditional probability','S3.3':'Modelling with probability',
'S4.1':'Discrete distributions; the binomial distribution','S4.2':'The Normal distribution','S4.3':'Selecting an appropriate distribution; Normal approximation to the binomial',
'S5.1':'Language of hypothesis testing; correlation coefficients','S5.2':'Hypothesis test for a binomial proportion','S5.3':'Hypothesis test for the mean of a Normal distribution',
'M6.1':'SI units and derived quantities','M7.1':'Language of kinematics','M7.2':'Kinematics graphs','M7.3':'Constant acceleration formulae (suvat), including in 2D','M7.4':'Calculus in kinematics','M7.5':'Projectiles',
'M8.1':'Forces and Newton’s first law','M8.2':'Newton’s second law','M8.3':'Weight and motion under gravity','M8.4':'Newton’s third law; equilibrium; connected particles','M8.5':'Resultant forces; dynamics in a plane','M8.6':'Friction (F ≤ μR)','M9.1':'Moments'}
assert set(N)==set(full), (set(N)^set(full))
units=[]
for t,name in T.items():
    part={'P':'Pure','S':'Statistics','M':'Mechanics'}[t[0]]
    units.append(dict(num=t,n=name,part=part,subs=[dict(num=k,n=N[k]) for k in N if k.split('.')[0]==t]))
spec=dict(subject='maths',level='a-level',board='edexcel',subjectDisplay='Mathematics',levelDisplay='A-level',boardDisplay='Pearson Edexcel',specCode='9MA0',
  sourceName='Pearson Edexcel A level Mathematics (9MA0) specification, Issue 4',sourceUrl='https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/mathematics-2017.html',accessed='9 December 2026',units=units)
json.dump(spec,open('/home/claude/w/spec-maths-a-level-edexcel.json','w'),ensure_ascii=False,indent=1)
S=["Pearson Edexcel A level Mathematics (9MA0) specification content. ALLOWED TAGS are the codes marked TAG. Pearson numbers content by section within Pure (Papers 1 and 2) and within Statistics and Mechanics (Paper 3); the letter P, S or M in front of each code says which. The text under each TAG is Pearson's content statement; it is not a tag."]
for u in units:
    S.append(f"## {u['num']} {u['n']} ({u['part']}; heading - not a tag)")
    for s in u['subs']: S.append(f"TAG {s['num']} {s['n']}"); S.append('   '+full[s['num']])
open('/tmp/speclist-maths-a-level-edexcel.txt','w').write('\n'.join(S))
print(len(units),sum(len(u['subs']) for u in units),len('\n'.join(S)))
