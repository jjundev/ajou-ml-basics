# redo1205: 새 규칙 편집으로 추가·변경된 수학 주장과 기존 최종 답을 SymPy로 정확 검산
from sympy import Matrix, Rational as Q, sqrt, eye, symbols, factor, simplify, zeros, diag
lam=symbols('lambda'); out=[]
def ok(name,cond): out.append(f"{'PASS' if cond else 'FAIL'}  {name}"); assert cond,name
# P1
A=Matrix([[5,4],[1,2]])
ok('P1 b charpoly', factor((A-lam*eye(2)).det())==factor((lam-6)*(lam-1)))
ok('P1 c E6 null', (A-6*eye(2)).nullspace()[0].normalized()==Matrix([4,1]).normalized())
ok('P1 c E1', (A-eye(2))*Matrix([1,-1])==zeros(2,1))
ok('P1 c R2+R1 -> 0 row (A-6I)', ((A-6*eye(2)).row(1)+(A-6*eye(2)).row(0))==zeros(1,2))
ok('P1 c row1 = 4*row2 (A-I)', (A-eye(2)).row(0)==4*(A-eye(2)).row(1))
ok('P1 d dot=3', Matrix([4,1]).dot(Matrix([1,-1]))==3)
B=Matrix([[-2,2],[2,1]]); ok('P1 pitfall B eigvec dot 0', B*Matrix([1,2])==2*Matrix([1,2]) and B*Matrix([-2,1])==-3*Matrix([-2,1]) and Matrix([1,2]).dot(Matrix([-2,1]))==0)
# P2
A=Matrix([[3,1],[0,3]]); ok('P2 charpoly', factor((A-lam*eye(2)).det())==(lam-3)**2)
ok('P2 dimE3=1', len((A-3*eye(2)).nullspace())==1 and (A-3*eye(2))*Matrix([1,0])==zeros(2,1))
ok('P2 pitfall diag(3,3) dim2', len((diag(3,3)-3*eye(2)).nullspace())==2)
# P3
A=Matrix([[4,1,1],[1,4,1],[1,1,4]]); ok('P3 charpoly', factor((A-lam*eye(3)).det())==factor(-(lam-3)**2*(lam-6)))
x1,x2,x3=Matrix([-1,1,0]),Matrix([-1,0,1]),Matrix([1,1,1])
ok('P3 a eigvecs', A*x1==3*x1 and A*x2==3*x2 and A*x3==6*x3)
ok('P3 b dots', x3.dot(x1)==0 and x3.dot(x2)==0 and x1.dot(x2)==1)
c=x1.dot(x2)/x1.dot(x1); ok('P3 c c=1/2', c==Q(1,2))
ok('P3 c role split', (x1.dot(x2)/x1.norm())*(x1/x1.norm())==c*x1 and x1.dot(x2)/x1.norm()==1/sqrt(2))
x2p=x2-c*x1; ok('P3 c x2p', x2p==Matrix([Q(-1,2),Q(-1,2),1]) and A*x2p==3*x2p)
ok('P3 d orth', x1.dot(x2p)==0 and x1.dot(x3)==0 and x2p.dot(x3)==0)
ok('P3 verify pythag', x2.dot(x2)==2 and (c*x1).dot(c*x1)==Q(1,2) and x2p.dot(x2p)==Q(3,2))
ok('P3 pitfall A(x1+x3)', A*(x1+x3)==Matrix([3,9,6]) and (x1+x3)==Matrix([0,2,1]) and Matrix.hstack(A*(x1+x3),x1+x3).rank()==2)
ok('P3 pitfall no denominator', (x2-x1.dot(x2)*x1)==Matrix([0,-1,1]) and x1.dot(Matrix([0,-1,1]))==-1)
# P4
A=Q(1,2)*Matrix([[7,-1],[-1,7]]); ok('P4 charpoly', factor((A-lam*eye(2)).det())==factor((lam-4)*(lam-3)))
P=Matrix([[1,1],[-1,1]])/sqrt(2); D=diag(4,3)
ok('P4 PtP=I, A=PDPt', simplify(P.T*P)==eye(2) and simplify(P*D*P.T)==A)
Pt=Matrix([[1,1],[-1,1]]); ok('P4 pitfall unnormalized', Pt.T*Pt==2*eye(2) and Pt*D*Pt.T==2*A)
# P5
A=Matrix([[1,3,5],[2,4,6],[0,2,4]]); ok('P5 det0', A.det()==0)
R=A.copy(); R[1,:]=R[1,:]-2*R[0,:]; R[2,:]=R[2,:]+R[1,:]; ok('P5 row ops', R==Matrix([[1,3,5],[0,-2,-4],[0,0,0]]))
ok('P5 null', A*Matrix([1,-2,1])==zeros(3,1) and len(A.nullspace())==1)
ok('P5 no pair proportional', all(Matrix.hstack(A.col(i),A.col(j)).rank()==2 for i,j in [(0,1),(0,2),(1,2)]))
# P6
A=Matrix([[1,0],[1,1]]); ok('P6 a', len((A-eye(2)).nullspace())==1 and (A-eye(2))*Matrix([0,1])==zeros(2,1))
ok('P6 b rows', (B-2*eye(2)).row(1)==Q(-1,2)*(B-2*eye(2)).row(0) and (B+3*eye(2)).row(1)==2*(B+3*eye(2)).row(0))
# P7
Ms=[eye(2),Matrix([[1,0],[0,0]]),Matrix([[1,1],[0,1]]),Matrix([[0,1],[0,0]])]
ok('P7 diag', [M.is_diagonalizable() for M in Ms]==[True,True,False,False])
ok('P7 inv', [M.det()!=0 for M in Ms]==[True,False,True,False])
# P8
A1=Matrix([[2,3,0],[1,4,3],[0,0,1]]); A2=Matrix([[1,1,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]])
ok('P8 A1 charpoly', factor((A1-lam*eye(3)).det())==factor(-(lam-1)**2*(lam-5)))
ok('P8 A1 eig', A1*Matrix([-3,1,0])==Matrix([-3,1,0]) and A1*Matrix([1,1,0])==5*Matrix([1,1,0]) and len((A1-eye(3)).nullspace())==1 and not A1.is_diagonalizable())
ok('P8 A2', len(A2.nullspace())==3 and A2*Matrix([-1,1,0,0])==zeros(4,1) and A2*Matrix([1,0,0,0])==Matrix([1,0,0,0]) and A2.is_diagonalizable())
# P9
A1=Matrix([[0,1],[-8,4]]); ok('P9 a disc', (A1-lam*eye(2)).det().expand()==lam**2-4*lam+8 and (-4)**2-4*8==-16)
A2=Matrix([[5,-6,-6],[-1,4,2],[3,-6,-4]]); ok('P9 charpoly', factor((A2-lam*eye(3)).det())==factor(-(lam-1)*(lam-2)**2))
ok('P9 E1 group', (A2-eye(3))*Matrix([-3,1,-3])==zeros(3,1))
ok('P9 E2', (A2-2*eye(3))*Matrix([2,1,0])==zeros(3,1) and (A2-2*eye(3))*Matrix([2,0,1])==zeros(3,1))
M=A2-2*eye(3); ok('P9 rows', M.row(1)==Q(-1,3)*M.row(0) and M.row(2)==M.row(0))
P=Matrix.hstack(Matrix([3,-1,3]),Matrix([2,1,0]),Matrix([2,0,1])); ok('P9 c', P.det()==-1 and P.inv()*A2*P==diag(1,2,2))
# P10 counterexample
A=Matrix([[1,0]]); ok('P10 c', (A.T*A).eigenvals()=={1:1,0:1} and (A*A.T).eigenvals()=={1:1})
print('\n'.join(out)); print('ALL PASS', len(out))
