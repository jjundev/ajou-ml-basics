import sympy as sp
l=sp.symbols('lambda')
def info(name,M):
    M=sp.Matrix(M); n=M.shape[0]
    cp=sp.factor((M-l*sp.eye(n)).det())
    print(f"== {name}: det(M-lI) = {cp}; det(M)={M.det()}")
    tot=0
    for ev,am,vecs in M.eigenvects():
        print(f"  eig {ev}: alg mult {am}, geo mult {len(vecs)}, basis {[list(v) for v in vecs]}")
        tot+=len(vecs)
    print(f"  sum geo dims={tot}, n={n}, diagonalizable(sympy)={M.is_diagonalizable()}, real-diag={M.is_diagonalizable(reals_only=True)}")
    return M
# P1
A=info("P1",[[5,4],[1,2]])
x6=sp.Matrix([4,1]);x1=sp.Matrix([1,-1])
assert A*x6==6*x6 and A*x1==x1
print(" P1 dot x6.x1 =",x6.dot(x1))
# P2
info("P2",[[3,1],[0,3]])
# P3
A=info("P3",[[4,1,1],[1,4,1],[1,1,4]])
x1=sp.Matrix([-1,1,0]);x2=sp.Matrix([-1,0,1]);x3=sp.Matrix([1,1,1])
assert A*x1==3*x1 and A*x2==3*x2 and A*x3==6*x3
print(" dots x3.x1,x3.x2,x1.x2:",x3.dot(x1),x3.dot(x2),x1.dot(x2))
x1p=x1; x2p=x2-(x2.dot(x1p)/x1p.dot(x1p))*x1p
print(" GS: x1'=",list(x1p)," x2'=",list(x2p)," (scaled x2' *2 =",list(2*x2p),")")
assert A*x2p==3*x2p
print(" dots x1'.x2', x1'.x3, x2'.x3:",x1p.dot(x2p),x1p.dot(x3),x2p.dot(x3))
# P4
A=info("P4",sp.Rational(1,2)*sp.Matrix([[7,-1],[-1,7]]))
p1=sp.Matrix([1,-1])/sp.sqrt(2);p2=sp.Matrix([1,1])/sp.sqrt(2)
P=sp.Matrix.hstack(p1,p2);D=sp.diag(4,3)
print(" PtP=",sp.simplify(P.T*P)," PDPt==A:",sp.simplify(P*D*P.T-A)==sp.zeros(2))
# P5
A=sp.Matrix([[1,3,5],[2,4,6],[0,2,4]])
cof=1*(4*4-6*2)-3*(2*4-6*0)+5*(2*2-4*0)
print("== P5 cofactor:",cof,"det:",A.det(),"rank:",A.rank(),"nullspace:",[list(v) for v in A.nullspace()])
# P6
info("P6 A",[[1,0],[1,1]])
B=info("P6 B",[[-2,2],[2,1]])
v2=sp.Matrix([1,2]);vm3=sp.Matrix([-2,1]);assert B*v2==2*v2 and B*vm3==-3*vm3
print(" dot:",v2.dot(vm3))
# P7
for i,M in enumerate([[[1,0],[0,1]],[[1,0],[0,0]],[[1,1],[0,1]],[[0,1],[0,0]]],1):
    info(f"P7 M{i}",M)
# P8
info("P8 A1",[[2,3,0],[1,4,3],[0,0,1]])
info("P8 A2",[[1,1,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]])
# P9
info("P9 A1",[[0,1],[-8,4]])
A=info("P9 A2",[[5,-6,-6],[-1,4,2],[3,-6,-4]])
P,D=A.diagonalize();print(" sympy P=",P.tolist()," D=",D.tolist())
Pm=sp.Matrix([[2,2,1],[1,0,-1],[0,1,1]]).T  # candidate columns
Pm=sp.Matrix.hstack(sp.Matrix([2,1,0]),sp.Matrix([2,0,1]),sp.Matrix([3,-1,3]))
print(" chosen P cols [2,1,0],[2,0,1],[3,-1,3]: P^-1AP=",(Pm.inv()*A*Pm).tolist())
# P10 numeric check
import numpy as np
rng=np.random.default_rng(0)
for (m,n) in [(2,4),(4,2),(3,3)]:
    M=rng.standard_normal((m,n))
    e1=np.sort(np.linalg.eigvalsh(M.T@M));e2=np.sort(np.linalg.eigvalsh(M@M.T))
    print(f"== P10 {m}x{n}: eig(AtA)={np.round(e1,6)}, eig(AAt)={np.round(e2,6)}")
# lambda=0 counterexample
M=np.array([[1.,0.]]) ;print(" A=[1,0]: eig(AtA)=",np.linalg.eigvalsh(M.T@M)," eig(AAt)=",np.linalg.eigvalsh(M@M.T), " A x for x=e2:",M@np.array([0,1.]))
