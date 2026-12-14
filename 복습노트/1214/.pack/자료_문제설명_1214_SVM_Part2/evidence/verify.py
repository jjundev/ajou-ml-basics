import sympy as s,json
from pathlib import Path
q=s.Rational;M=s.Matrix
T=[s.Integer(x)*y for x,y in [(2,1),(1,-1)]]
T.insert(1, -q(1,2)*-1)
H=[max(0,1-t) for t in T]
assert T==[2,q(1,2),-1] and H==[0,q(1,2),2] and [i for i,t in enumerate(T,1) if 0<t<1]==[2]
C=s.Symbol('C',positive=True)
J=[w*w/2+C*sum(max(0,1-y*w*x) for x,y in [(-1,-1),(1,1)]) for w in [s.Integer(1),q(1,2)]]
assert J==[q(1,2),q(1,8)+C] and J[1].subs(C,q(1,4))<J[0]<J[1].subs(C,1)
u,l=s.symbols('u l',real=True);L=u**2/2+l*(2-u)
assert s.diff(L,l)==2-u and s.diff(L,u)==u-l
assert [(a,b) for a,b in s.solve([s.diff(L,u),l*(2-u)],(u,l)) if a>=2 and b>=0]==[(2,2)] and L.subs({u:2,l:2})==2
X=M([[-1,1],[1,1]]); y=M([-1,1]);a=M([q(1,2)]*2);w=M(s.symbols('w1 w2'))
F=w.dot(w)/2-w.dot(X.T*a.multiply_elementwise(y))
assert M([F]).jacobian(w)==w.T-M([[1,0]]) and y.dot(a)==0 and M([2,2])-a==M([q(3,2)]*2)
z=M([-1,1,1]);B=[M([1,q(1,4),q(3,4)]),M([1,q(1,2),q(3,4)]),M([q(3,2),1,q(1,2)])]
assert [z.dot(b) for b in B]==[0,q(1,4),0] and [all(0<=v<=1 for v in b) for b in B]==[True,True,False]
v=s.Symbol('v',real=True);K=y*y.T; d=v*y; D=2*v-d.dot(K*d)/2
assert K==M([[1,-1],[-1,1]]) and s.expand(D+2*(v-q(1,2))**2)==q(1,2) and s.diff(D,v).subs(v,q(1,4))>0 and D.subs(v,q(1,4))==q(3,8)
P=M([[0,0],[1,0],[0,1],[1,1]]); A=P.row_join(M([(x-y)**2 for x,y in P.tolist()]))
assert [z-q(1,2) for z in A[:,2]]==[-q(1,2),q(1,2),q(1,2),-q(1,2)] and (P*P.T)[1,2]==0 and (A*A.T)[1,2]==1
Path(__file__).with_suffix('.json').write_text(json.dumps({f'p{i}':dict(status='pass',method='sympy exact') for i in range(1,8)},indent=2))
print('7 verified')
