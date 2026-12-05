import sympy as sp, numpy as np
np.set_printoptions(precision=4, suppress=True)
print("=== P4 ===")
A=sp.Matrix([[1,1,0],[0,1,1]])
AtA=A.T*A; print("AtA",AtA); print(AtA.eigenvects())
v1=sp.Matrix([1,2,1])/sp.sqrt(6); v2=sp.Matrix([-1,0,1])/sp.sqrt(2); v3=sp.Matrix([1,-1,1])/sp.sqrt(3)
for v,l in [(v1,3),(v2,1),(v3,0)]: assert sp.simplify(AtA*v-l*v)==sp.zeros(3,1)
V=sp.Matrix.hstack(v1,v2,v3); s1,s2=sp.sqrt(3),1
Sig=sp.Matrix([[s1,0,0],[0,s2,0]])
u1=sp.simplify(A*v1/s1); u2=sp.simplify(A*v2/s2); U=sp.Matrix.hstack(u1,u2)
print("U",U,"Sigma",Sig,"V",V)
print("check",sp.simplify(U*Sig*V.T-A), "UtU",sp.simplify(U.T*U),"VtV",sp.simplify(V.T*V))
print("numpy sv",np.linalg.svd(np.array(A,float))[1])

print("=== P5 ===")
Am=np.array([[5,4,1],[5,5,0],[0,0,5],[1,0,4]],float)
s=[9.6438,6.3639,0.7056]
u1=np.array([-0.6710,-0.7197,-0.0939,-0.1515]);u2=np.array([0.0236,0.2054,-0.7705,-0.6030])
v1=np.array([-0.7367,-0.6515,-0.1811]);v2=np.array([0.0852,0.1762,-0.9807])
L1=s[0]*np.outer(u1,v1);L2=s[1]*np.outer(u2,v2)
print("layer1 Chandra",L1[:,2]); print("A2 Chandra",(L1+L2)[:,2]); print("diff",Am[:,2]-(L1+L2)[:,2])
print("A2 full\n",L1+L2); print("A-A2 full\n",Am-L1-L2)
U,S,Vt=np.linalg.svd(Am); print("numpy sv",S); print("numpy U",U[:,:3]); print("numpy V",Vt.T)
A2e=(U[:,:2]*S[:2])@Vt[:2]; print("exact A2 Chandra",A2e[:,2])
print("fro^2(A)",(Am**2).sum(),"sum s^2",sum(x*x for x in s))
print("energy fraction s1^2+s2^2", (s[0]**2+s[1]**2)/sum(x*x for x in s), "s3^2",s[2]**2, "||A-A2||_F",np.linalg.norm(Am-A2e),"||A-A2||_2",np.linalg.norm(Am-A2e,2))
print("layer3 max abs entry",np.abs(S[2]*np.outer(U[:,2],Vt[2])).max())
print("rel err ||A-A2||_F/||A||_F",np.linalg.norm(Am-A2e)/np.linalg.norm(Am))

print("=== P6 ===")
for trial in range(3):
    B=np.random.randn(4,4); P=B[:,:2]@np.linalg.inv(np.random.randn(2,4)@B[:,:2])@np.random.randn(2,4)  # oblique-ish
    # build generic idempotent: P = X (Y X)^{-1} Y
    X=np.random.randn(4,2);Y=np.random.randn(2,4);P=X@np.linalg.inv(Y@X)@Y
    Q=np.eye(4)-P; print("P^2=P",np.allclose(P@P,P),"Q^2=Q",np.allclose(Q@Q,Q))
pi=sp.MatrixSymbol('P',3,3)
print("symbolic: (I-P)^2 expands to I-2P+P^2; with P^2=P gives I-P")

print("=== P7/P9 ===")
A=sp.Matrix([[3,2,2],[2,3,-2]])
AAt=A*A.T; print("AAt",AAt,AAt.eigenvects())
u1=sp.Matrix([1,1])/sp.sqrt(2); u2=sp.Matrix([1,-1])/sp.sqrt(2); s1,s2=5,3
v1=sp.simplify(A.T*u1/s1); v2=sp.simplify(A.T*u2/s2); print("v1",v1.T,"v2",v2.T)
v3=v1.cross(v2); v3=sp.simplify(v3/v3.norm()); print("v3",v3.T, "A v3",(A*v3).T)
V=sp.Matrix.hstack(v1,v2,v3); U=sp.Matrix.hstack(u1,u2); Sig=sp.Matrix([[5,0,0],[0,3,0]])
print("check",sp.simplify(U*Sig*V.T-A),"VtV",sp.simplify(V.T*V))
A1=s1*u1*v1.T; print("A1",A1); R=A-A1; print("A-A1",R,"sum sq",sum(x**2 for x in R),"sigma2^2",s2**2)
print("numpy sv",np.linalg.svd(np.array(A,float))[1])

print("=== P8 ===")
A=sp.Matrix([[2,2],[-1,1]])
print("AtA",A.T*A,(A.T*A).eigenvects())
v1=sp.Matrix([1,1])/sp.sqrt(2); v2=sp.Matrix([-1,1])/sp.sqrt(2); s1,s2=sp.sqrt(8),sp.sqrt(2)
u1=sp.simplify(A*v1/s1); u2=sp.simplify(A*v2/s2); print("s",s1,s2,"u1",u1.T,"u2",u2.T)
U=sp.Matrix.hstack(u1,u2);V=sp.Matrix.hstack(v1,v2);Sig=sp.diag(s1,s2)
print("check",sp.simplify(U*Sig*V.T-A))
AAt=A*A.T; print("AAt",AAt, "AAt u1",(AAt*u1).T,"=8u1?",sp.simplify(AAt*u1-8*u1).T, "AAt u2",(AAt*u2).T, "=2u2?",sp.simplify(AAt*u2-2*u2).T)

print("=== P10 numeric ===")
for t in range(5):
    m,n=np.random.randint(2,6,2); M=np.random.randn(m,n)
    xs=np.random.randn(n,20000); r=np.linalg.norm(M@xs,axis=0)/np.linalg.norm(xs,axis=0)
    U,S,Vt=np.linalg.svd(M); print(m,n,"max sampled",r.max().round(4),"<= s1",S[0].round(4),"ratio at v1",(np.linalg.norm(M@Vt[0])).round(4))
