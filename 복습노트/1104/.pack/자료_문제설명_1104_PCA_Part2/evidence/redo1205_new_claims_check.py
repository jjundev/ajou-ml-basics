"""Numeric/symbolic checks of claims added on 2026-12-05 (redo1205)."""
import numpy as np, sympy as sp
ok=[]
def chk(name,cond): ok.append((name,bool(cond))); print(('PASS' if cond else 'FAIL'),name)
# p2 pitfall: range vs variance
chk('p2 {0x9,10}: range10 var9',np.ptp([0]*9+[10])==10 and np.isclose(np.var([0]*9+[10]),9))
chk('p2 {-4,4}: range8 var16',np.ptp([-4,4])==8 and np.isclose(np.var([-4,4]),16))
# p3 Pythagorean: total variance = captured + J_M on random data
rng=np.random.default_rng(0);X=rng.normal(size=(200,6))@rng.normal(size=(6,6));Xc=X-X.mean(0);S=Xc.T@Xc/len(Xc)
lam,P=np.linalg.eigh(S);idx=lam.argsort()[::-1];lam,P=lam[idx],P[:,idx];B=P[:,:3]
J=np.mean(np.sum((Xc-Xc@B@B.T)**2,1));chk('p3 sum(lam)=sum_{i<=M}lam+J_M',np.isclose(lam.sum(),lam[:3].sum()+J) and np.isclose(J,lam[3:].sum()))
# p4
A=sp.Matrix([[1,1,0],[0,1,1]]);G=A.T*A
for l,v in [(3,(1,2,1)),(1,(1,0,-1)),(0,(1,-1,1))]:
    M=G-l*sp.eye(3);chk(f'p4 lam={l} rank2',M.rank()==2);chk(f'p4 lam={l} vec',M*sp.Matrix(v)==sp.zeros(3,1))
M3=G-3*sp.eye(3);chk('p4 R1+R3=-2R2 (lam=3)',M3.row(0)+M3.row(2)==-2*M3.row(1))
M1=G-sp.eye(3);chk('p4 R1=R3 (lam=1)',M1.row(0)==M1.row(2));M0=G;chk('p4 R2=R1+R3 (lam=0)',M0.row(1)==M0.row(0)+M0.row(2))
chk('p4 ||A||_F^2=4=3+1',sum(x**2 for x in A)==4)
u1=sp.Matrix([1,1])/sp.sqrt(2);u2=sp.Matrix([1,-1])/sp.sqrt(2);v1=sp.Matrix([1,2,1])/sp.sqrt(6);v2=sp.Matrix([1,0,-1])/sp.sqrt(2)
chk('p4 -u2 counterexample',sp.simplify(sp.sqrt(3)*u1*v1.T+(-u2)*v2.T)==sp.Matrix([[0,1,1],[1,1,0]]))
# p5
s=[9.6438,6.3639,0.7056];chk('p5 sigma3/sum=4.2%',abs(s[2]/sum(s)-0.0422)<5e-4);chk('p5 ratio >10x',(s[2]/sum(s))/(s[2]**2/134)>10)
chk('p5 sum sigma=16.7133',abs(sum(s)-16.7133)<1e-9)
# p6
I=sp.eye(2);P=2*I;chk('p6 (I-2I)^2=I',(I-P)**2==I);chk('p6 I^2-(2I)^2=-3I',I**2-P**2==-3*I);chk('p6 (2I)^2=4I!=2I',(2*I)**2==4*I)
Pi=sp.Matrix([[1,0],[0,0]]);chk('p6 pi(I-pi)=0 for a projection',Pi*(I-Pi)==sp.zeros(2))
# p7
A=sp.Matrix([[3,2,2],[2,3,-2]]);w1=sp.Matrix([1,1,0])/sp.sqrt(2);w2=sp.Matrix([1,-1,4])/(3*sp.sqrt(2))
chk('p7 -v2 counterexample',sp.simplify(5*u1*w1.T+3*u2*(-w2).T)==sp.Matrix([[2,3,-2],[3,2,2]]))
chk('p7 ||A||_F^2=34=25+9',sum(x**2 for x in A)==34)
a=sp.symbols('a');sol=sp.solve([sp.Symbol('b')+a, a-sp.Symbol('b')+4*sp.Symbol('c')],[sp.Symbol('b'),sp.Symbol('c')])
chk('p7 b=-a,c=-a/2',sol[sp.Symbol('b')]==-a and sol[sp.Symbol('c')]==-a/2)
# p8
A=sp.Matrix([[2,2],[-1,1]]);l=sp.symbols('l');cp=sp.expand((A-l*sp.eye(2)).det())
chk('p8 charpoly l^2-3l+4',cp==l**2-3*l+4);chk('p8 disc=-7',sp.discriminant(cp,l)==-7)
chk('p8 ||A||_F^2=10',sum(x**2 for x in A)==10);chk('p8 |det|=4=sigma1*sigma2',abs(A.det())==4==2*sp.sqrt(2)*sp.sqrt(2))
# p9
A=sp.Matrix([[3,2,2],[2,3,-2]]);A1=sp.Rational(5,2)*sp.Matrix([[1,1,0],[1,1,0]]);R=A-A1
chk('p9 <A1,A-A1>_F=0',sum(A1[i]*R[i] for i in range(6))==0);chk('p9 A1=A v1 v1^T',sp.simplify(A*w1*w1.T)==A1)
# p10
c1,c2,s1,s2=sp.symbols('c1 c2 s1 s2');V=sp.eye(2);x=c1*V[:,0]+c2*V[:,1];AtAx=c1*s1**2*V[:,0]+c2*s2**2*V[:,1]
chk('p10 n=2 expansion',sp.expand((x.T*AtAx)[0])==s1**2*c1**2+s2**2*c2**2)
N=np.array([[1,1],[0,1.]]);chk('p10 N eig=1, sigma1=golden',np.allclose(np.linalg.eigvals(N),1) and np.isclose(np.linalg.svd(N)[1][0],(1+5**.5)/2))
chk('p10 ||N(0,1)||=sqrt2',np.isclose(np.linalg.norm(N@[0,1]),2**.5))
print('ALL PASS' if all(o for _,o in ok) else 'SOME FAIL', len(ok))
