import sympy as sp, numpy as np
from scipy.stats import norm
from fractions import Fraction as F
print("P1")
p=F(3,10); pm={0:(1-p)**2,1:2*p*(1-p),2:p**2}
print({k:(str(v),float(v)) for k,v in pm.items()}, "sum", sum(pm.values()))
print("P2")
T=np.array([[1,2,3,4,5],[2,4,6,8,10],[3,6,9,12,15]]); N=T.sum()
print("N",N,"P(X=x3)",F(int(T[:,2].sum()),int(N)),"P(Y=y2)",F(int(T[1].sum()),int(N)))
print("P(y2|x3)",F(int(T[1,2]),int(T[:,2].sum())),"P(x3|y2)",F(int(T[1,2]),int(T[1].sum())))
print("P4"); mu=F(7,10); print("p0",1-mu,"p1",mu,"E",0*(1-mu)+1*mu)
print("P5"); x,t=sp.symbols('x t'); Ft=sp.integrate(3*x**2,(x,0,t)); print(Ft, Ft.subs(t,sp.Rational(1,2)))
print("P6")
mus=[-4,0,8]; vs=[1,0.2,3]
comp=[norm.pdf(0,m,np.sqrt(v))/3 for m,v in zip(mus,vs)]
print("weighted comps at 0",comp,"p(0)=",sum(comp))
# exact
xs=sp.Symbol('x'); pe=sum(sp.Rational(1,3)*sp.exp(-(xs-m)**2/(2*sp.nsimplify(v)))/sp.sqrt(2*sp.pi*sp.nsimplify(v)) for m,v in zip(mus,vs))
print("exact p(0)",sp.N(pe.subs(xs,0),15))
print("P7")
for xo in [-1,2]:
    c=np.array([norm.pdf(xo,m,np.sqrt(v))/3 for m,v in zip(mus,vs)]); r=c/c.sum()
    print(xo,"weighted",c,"r",np.round(r,3),r,"argmax",r.argmax()+1)
print("full R for all 7 obs (cross-check P8)")
for xo in [-3,-2.5,-1,0,2,4,5]:
    c=np.array([norm.pdf(xo,m,np.sqrt(v))/3 for m,v in zip(mus,vs)]); print(xo,np.round(c/c.sum(),3))
print("P8")
R=np.array([[1,0,0],[1,0,0],[.057,.943,0],[.001,.999,0],[0,.066,.934],[0,0,1],[0,0,1]])
Nk=R.sum(0); print("Nk",Nk,"sum",Nk.sum(),"argmax",Nk.argmax()+1)
