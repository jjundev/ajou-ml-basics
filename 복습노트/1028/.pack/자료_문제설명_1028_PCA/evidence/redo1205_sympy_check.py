import sympy as sp, itertools
u=[sp.Matrix(v) for v in ([0,-1,2,0,2],[1,-3,1,-1,2],[-3,4,1,2,1],[-1,-3,5,0,7])]
A=sp.Matrix.hstack(*u); print(A.rref()); print(A.nullspace())
B=sp.Matrix.hstack(*u[:3]); x=sp.Matrix([-1,-9,-1,4,1])
print(B.T*B, B.T*x); lam=(B.T*B).solve(B.T*x); print(lam.T, (B*lam).T)
e1=sp.Matrix([1,0,0,0,0]); l=(B.T*B).solve(B.T*e1); print('e1 resid', (e1-B*l).T)
for c in itertools.combinations(range(4),3): print(c, sp.Matrix.hstack(*[u[i] for i in c]).rank())
print((A.T*A).det())
print(sp.Matrix([[3,4],[4,-3]]).det()/25)
b1=sp.Matrix([1,-1]);b2=sp.Matrix([1,1]);X=sp.Matrix([5,1]); print(4*b1+6*b2, b1.dot(X)/2, b2.dot(X)/2)
x1,x2=sp.symbols('x1 x2'); print(sp.expand((2*x1+x2)**2-x2**2), sp.expand(sp.Matrix([[x1,x2]])*sp.Matrix([[4,2],[2,0]])*sp.Matrix([x1,x2])))
