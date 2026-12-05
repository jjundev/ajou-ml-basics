import sympy as sp
print("== P1")
e1,e2=sp.Matrix([1,0]),sp.Matrix([0,1]); z=sp.symbols('z',real=True)
x=sp.Matrix([4,-7]); print("(a)", x==4*e1-7*e2, "x = 4e1 - 7e2")
xt=sp.Matrix([0,z]); print("(b)", xt==0*e1+z*e2, "xt = 0e1 + z e2, store only z")
print("(c),(d) U=span{e2}, rank", sp.Matrix.hstack(e2).rank())
print("== P2")
B=sp.Matrix([[3,4],[4,-3]])/5; print("(a) B^T B =",B.T*B)
print("(b) orthonormal:", B.T*B==sp.eye(2), " (2 vectors, independent -> basis of R^2)")
print("== P3")
B=sp.Matrix([[1,1],[-1,1]]); x=sp.Matrix([5,1]); c=B.solve(x); print("(a) coords",c.T, "check", B*c==x)
print("(b) norms", [sp.sqrt(B[:,i].dot(B[:,i])) for i in range(2)], "dot b1.b2=",B[:,0].dot(B[:,1]))
print("== P4")
x1,x2=sp.symbols('x1 x2',real=True); X=sp.Matrix([x1,x2])
A1=sp.Matrix([[4,2],[2,3]]); A2=sp.Matrix([[4,2],[2,0]])
q1=sp.expand((X.T*A1*X)[0]); s1=(2*x1+x2)**2+2*x2**2
print("(a) q1=",q1," == (2x1+x2)^2+2x2^2:", sp.expand(s1-q1)==0, "eig",A1.eigenvals())
q2=sp.expand((X.T*A2*X)[0]); s2=(2*x1+x2)**2-x2**2
print("(b) q2=",q2," == (2x1+x2)^2-x2^2:", sp.expand(s2-q2)==0, "eig",A2.eigenvals())
for v in [(1,-2),(-1,2),(1,-1)]:
    print("   q2 at",v,"=",q2.subs({x1:v[0],x2:v[1]}))
print("== P5")
V=sp.Matrix([[0,-1,2,0,2],[1,-3,1,-1,2],[-3,4,1,2,1],[-1,-3,5,0,7]]).T
x=sp.Matrix([-1,-9,-1,4,1])
print("rank V =",V.rank(), "nullspace", [n.T for n in V.nullspace()])
Bb=V.columnspace(); Bm=sp.Matrix.hstack(*Bb)
lam=(Bm.T*Bm).solve(Bm.T*x); p=Bm*lam
print("(a) pi_U(x) =",p.T, " lambda (first 3 cols basis)=",lam.T)
r=x-p; d=sp.sqrt(r.dot(r)); print("(b) residual",r.T," d =",d,"=",sp.nsimplify(d),float(d))
print("(c) <r, v_i> =",[r.dot(V[:,i]) for i in range(4)])
import numpy as np
pn=np.linalg.lstsq(np.array(V,dtype=float),np.array(x,dtype=float).ravel(),rcond=None)[0]
print("numpy check pi:", np.array(V,dtype=float)@pn)
