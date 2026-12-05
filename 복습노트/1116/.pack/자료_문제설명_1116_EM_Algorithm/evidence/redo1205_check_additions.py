"""Checks every new numeric/symbolic claim added on 2026-12-05 (redo1205) to the 1116 EM fragments."""
from fractions import Fraction as F
import sympy as sp
out=[]
def chk(name, ok, val):
    out.append(f"{'PASS' if ok else 'FAIL'} {name}: {val}"); assert ok, name
# P1: N_k > 7/3 branch; 2.934/3
chk('P1 N3>7/3, N1,N2<7/3', 2.934>7/3>2.058 and 2.008<7/3, (2.058,2.008,2.934,7/3))
chk('P1 2.934/3=0.978', round(2.934/3,3)==0.978, 2.934/3)
# P2: -13/2 / 7
v=F(-13,2)/7; chk('P2 -13/14 ~ -0.93 outside [-4,-1]', v==F(-13,14) and round(float(v),2)==-0.93 and float(v)>-1, float(v))
# P3: numerator-only drop
v=-5.5/2.058; chk('P3 -5.5/2.058 ~ -2.67', round(v,2)==-2.67, v)
# P4: old mean -4
xs=[-3,-2.5,-1,0]; r=[1.0,1.0,0.057,0.001]
s=sum(ri*(x+4)**2 for x,ri in zip(xs,r)); chk('P4 sum=3.779', abs(s-3.779)<1e-12, s)
chk('P4 3.779/2.058~1.84', round(s/2.058,2)==1.84, s/2.058)
# P5: 0.06 read as std
chk('P5 0.06/sqrt(0.06) ~ 1/4', abs(0.06/0.06**0.5-0.245)<1e-3, 0.06/0.06**0.5)
# P7: drop 1/2
num=F(49,25)+F(9,25)+F(64,25); chk('P7 122/25', num==F(122,25), num)
v=num/F(5,2); chk('P7 244/125~1.95', v==F(244,125) and round(float(v),2)==1.95, v)
# P6: N=D=2 expansion
y1,y2,t1,t2=sp.symbols('y1 y2 t1 t2'); P=sp.Matrix(2,2,sp.symbols('P11 P12 P21 P22'))
e=sp.Matrix([y1,y2])-P*sp.Matrix([t1,t2])
J=e.jacobian([t1,t2]); chk('P6 Jacobian N=D=2 = -Phi', sp.simplify(J+P)==sp.zeros(2,2), J)
L=(e.T*e)[0]; g=sp.Matrix([[sp.diff(L,t1),sp.diff(L,t2)]])
chk('P6 dL/dtheta = -2 e^T Phi', sp.simplify(g-(-2*e.T*P))==sp.zeros(1,2), 'ok')
# P8: D=2 expansions
ta,tb=sp.symbols('ta tb'); u=ta**2+tb**2
chk('P8 du/dt D=2', [sp.diff(u,ta),sp.diff(u,tb)]==[2*ta,2*tb], 'ok')
for (D,E,Fd) in [(2,3,4),(2,2,2)]:
    A=sp.Matrix(D,E,lambda i,j: sp.Symbol(f'A{i}{j}')); X=sp.Matrix(E,Fd,lambda i,j: sp.Symbol(f'X{i}{j}')); B=sp.Matrix(Fd,D,lambda i,j: sp.Symbol(f'B{i}{j}'))
    gg=(A*X*B).trace()
    Gd=sp.Matrix(E,Fd,lambda p,q: sp.diff(gg,X[p,q]))
    chk(f'P8 dg/dX = A^T B^T (D,E,F)={(D,E,Fd)}', sp.simplify(Gd-A.T*B.T)==sp.zeros(E,Fd), Gd.shape)
    if D==2:
        ok=all(sp.simplify(Gd[p,q]-(A[0,p]*B[q,0]+A[1,p]*B[q,1]))==0 for p in range(E) for q in range(Fd))
        chk('P8 D=2 line A1p Bq1 + A2p Bq2', ok, 'ok')
print('\n'.join(out))
