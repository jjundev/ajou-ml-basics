import sympy as sp, numpy as np
R=sp.Rational
print("== P1")
N=[2.058,2.008,2.934]; pi=[n/7 for n in N]
print([round(p,3) for p in pi], sum(pi), [round(p,3) for p in pi if p>1/3], [p>1/3 for p in pi])
print("== P2 / P7")
x=[-4,-2,-1,0,2,4,6]; h=R(1,2)
r=[[1,0,0],[1,0,0],[h,h,0],[0,1,0],[0,h,h],[0,0,1],[0,0,1]]
Nk=[sum(r[n][k] for n in range(7)) for k in range(3)]
mu=[sum(r[n][k]*x[n] for n in range(7))/Nk[k] for k in range(3)]
print("Nk",Nk,"mu",mu)
mu7=[R(-13,5),R(1,4),R(22,5)]; Nk7=[R(5,2),2,R(5,2)]
print("given mu7 equals computed mu?", mu7==mu, "given Nk7==Nk?", Nk7==Nk)
v7=[sum(r[n][k]*(x[n]-mu7[k])**2 for n in range(7))/Nk7[k] for k in range(3)]
print("P7 var",v7,[float(v) for v in v7],"old",[2,R(1,2),3])
v7b=[sum(r[n][k]*(x[n]-mu[k])**2 for n in range(7))/Nk[k] for k in range(3)]
print("P7 var with recomputed mu",v7b)
print("== P3 / P4")
x=np.array([-3,-2.5,-1,0,2,4,5.])
r=np.array([[1,0,0],[1,0,0],[.057,.943,0],[.001,.999,0],[0,.066,.934],[0,0,1],[0,0,1]])
Nk=r.sum(0); mu=(r*x[:,None]).sum(0)/Nk
print("Nk",Nk,"mu",mu,np.round(mu,2),"shift",np.abs(mu-np.array([-4,0,8])))
munew=np.array([-2.7,-0.4,3.7]); Ng=np.array([2.058,2.008,2.934])
v=(r*(x[:,None]-munew)**2).sum(0)/Ng
print("P4 var (given N, given mu)",v,np.round(v,2))
v2=(r*(x[:,None]-munew)**2).sum(0)/Nk
print("P4 var (table N)",v2)
v3=(r*(x[:,None]-mu)**2).sum(0)/Nk
print("P4 var (exact mu)",v3)
print("== P5")
w=[.29,.28,.43]; print(sum(w)); var=np.array([.06,.25,1.63]); print(np.round(np.sqrt(var),2),np.sqrt(var))
m=np.array([-2.75,-.5,3.64]); print("shift",np.abs(m-np.array([-4,0,8])),"var change",var-np.array([1,.2,3]))
print("== P6 symbolic check N=3,D=2")
Nn,D=3,2
Phi=sp.Matrix(Nn,D,lambda i,j:sp.Symbol(f'p{i}{j}')); th=sp.Matrix(D,1,lambda i,j:sp.Symbol(f't{i}')); y=sp.Matrix(Nn,1,lambda i,j:sp.Symbol(f'y{i}'))
e=y-Phi*th; L=(e.T*e)[0]
grad=sp.Matrix([[sp.diff(L,t) for t in th]])
print("dL/dtheta == -2 e^T Phi:", sp.simplify(grad-(-2*e.T*Phi))==sp.zeros(1,D), "de/dtheta == -Phi:", e.jacobian(th)==-Phi)
print("== P8")
D,E,F=3,2,4
t=sp.Matrix(D,1,lambda i,j:sp.Symbol(f't{i}',positive=True))
f=sp.sin(sp.log((t.T*t)[0])); s=(t.T*t)[0]
g1=sp.Matrix([[sp.diff(f,ti) for ti in t]]); g1c=sp.cos(sp.log(s))*2*t.T/s
print("df/dt == 2cos(log tt) t^T/(t^T t):",sp.simplify(g1-g1c)==sp.zeros(1,D), g1.shape)
A=sp.Matrix(D,E,lambda i,j:sp.Symbol(f'a{i}{j}'));X=sp.Matrix(E,F,lambda i,j:sp.Symbol(f'x{i}{j}'));B=sp.Matrix(F,D,lambda i,j:sp.Symbol(f'b{i}{j}'))
g=(A*X*B).trace(); G=sp.Matrix(E,F,lambda p,q:sp.diff(g,X[p,q]))
print("dg/dX == A^T B^T:",sp.simplify(G-A.T*B.T)==sp.zeros(E,F), G.shape)
