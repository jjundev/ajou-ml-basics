# Independent blind solution — 1102 PCA (eigen) review set

Evidence: `solve.py` (sympy + numpy, run with `uv run --with sympy --with numpy python`), output in `solve_output.txt`.
Every eigenvector below was checked with an `assert A v == λ v` or listed by sympy `eigenvects()`.

| Prob/sub | Method | Conclusion | Evidence |
|---|---|---|---|
| P1(a) | proof | (A-λI)x=0 has nonzero x iff A-λI is singular (nontrivial null space) iff det(A-λI)=0; if det≠0 the matrix is invertible and x=(A-λI)^{-1}0=0 only. | reasoning |
| P1(b) | symbolic | p(λ)=λ²-7λ+6=(λ-1)(λ-6); λ=1, 6 | solve_output P1 |
| P1(c) | exact | E6=span{[4,1]ᵀ}, E1=span{[1,-1]ᵀ} | asserts in solve.py |
| P1(d) | exact | [4,1]·[1,-1]=3≠0 → not orthogonal (A not symmetric) | solve_output |
| P2(a) | symbolic | p(λ)=(λ-3)²; λ=3, algebraic multiplicity 2 | solve_output P2 |
| P2(b) | exact | A-3I=[[0,1],[0,0]] → x2=0, E3=span{[1,0]ᵀ} | solve_output |
| P2(c) | exact | dim E3=1 (geometric mult 1 < algebraic 2; A defective) | solve_output |
| P3(a) | exact | E3=span{x1=[-1,1,0]ᵀ, x2=[-1,0,1]ᵀ} (x1=-x2-x3), E6=span{x3=[1,1,1]ᵀ} | asserts |
| P3(b) | exact | x3ᵀx1=0, x3ᵀx2=0, x1ᵀx2=1 → only pairs with x3 orthogonal; x1,x2 not | solve_output |
| P3(c) | exact | x1'=x1=[-1,1,0]ᵀ; x2'=x2-(1/2)x1=[-1/2,-1/2,1]ᵀ (∝[-1,-1,2]ᵀ), still eigvec of 3 | assert A x2'=3x2' |
| P3(d) | exact | x1'·x2'=0, x1'·x3=0, x2'·x3=0 → mutually orthogonal | solve_output |
| P4(a) | symbolic | p(λ)=(λ-4)(λ-3); λ1=4, λ2=3 | solve_output P4 |
| P4(b) | exact | p1=(1/√2)[1,-1]ᵀ (λ=4), p2=(1/√2)[1,1]ᵀ (λ=3) (signs arbitrary) | solve_output |
| P4(c) | exact | PᵀP=I → P orthogonal, P^{-1}=Pᵀ: yes | solve_output |
| P4(d) | exact | A = P diag(4,3) Pᵀ with P=(1/√2)[[1,1],[-1,1]] | PDPᵀ-A=0 check |
| P5(a) | exact | det=1(16-12)-3(8-0)+5(4-0)=4-24+20=0 | cofactor + sympy det |
| P5(b) | exact | det=0 → columns linearly dependent (rank 2; c1-2c2+c3=0) | nullspace [1,-2,1] |
| P6(a) | exact | A: p=(λ-1)², E1=span{[0,1]ᵀ} (dim 1) | solve_output |
| P6(b) | exact | B: p=(λ-2)(λ+3); E2=span{[1,2]ᵀ}, E-3=span{[-2,1]ᵀ} (=[2,-1]ᵀ) | asserts |
| P6(c) | exact | [1,2]·[-2,1]=0 → orthogonal (B symmetric) | solve_output |
| P7(a) | exact | M1 diag. yes; M2 diag. yes (already diagonal, λ=1,0); M3 no (λ=1 double, dim E=1); M4 no (λ=0 double, dim E=1) | solve_output |
| P7(b) | exact | det: M1=1 invertible; M2=0 not; M3=1 invertible; M4=0 not → all 4 combos occur | solve_output |
| P8(a) | exact | A1: p=-(λ-1)²(λ-5); E1=span{[-3,1,0]ᵀ}, E5=span{[1,1,0]ᵀ} | solve_output |
| P8(b) | exact | dims 1+1=2<3 → A1 NOT diagonalizable | solve_output |
| P8(c) | exact | A2: p=λ³(λ-1); E1=span{e1=[1,0,0,0]ᵀ}, E0=span{[1,-1,0,0]ᵀ, e3, e4} (dim 3) | solve_output |
| P8(d) | exact | dims 1+3=4=n → A2 diagonalizable (D=diag(1,0,0,0)) | solve_output |
| P9(a) | symbolic | p=λ²-4λ+8, disc=16-32<0 → λ=2±2i not real; no real eigenvectors → not diagonalizable with real P (complex-diagonalizable only) | solve_output |
| P9(b) | exact | p=-(λ-1)(λ-2)²; λ=1: E1=span{[3,-1,3]ᵀ}; λ=2: E2=span{[2,1,0]ᵀ,[2,0,1]ᵀ} (x1=2x2+2x3) | solve_output |
| P9(c) | exact | dims 1+2=3 → diagonalizable; with P=[[2,1,0]ᵀ,[2,0,1]ᵀ,[3,-1,3]ᵀ], D=diag(2,2,1) (order follows columns) | P^{-1}AP check |
| P10(a) | proof | multiply AᵀAx=λx by A on left: AAᵀ(Ax)=λ(Ax) | reasoning + numeric check |
| P10(b) | proof | multiply AAᵀu=λu by Aᵀ: AᵀA(Aᵀu)=λ(Aᵀu) | reasoning + numeric check |
| P10(c) | proof/numerical | Ax must be ≠0 to be an eigenvector. If λ≠0: Ax=0 ⇒ AᵀAx=0=λx ⇒ x=0, contradiction, so Ax≠0 (also ‖Ax‖²=λ‖x‖²). If λ=0, x may lie in N(A) so Ax=0 and transfer fails (e.g. A=[1 0]: AᵀA has eig 0, AAᵀ=[1] doesn't). Same for Aᵀu. | numeric (random 2×4,4×2,3×3 + counterexample) |

## Ambiguities / notes
- The PDF's "문제 원문" quote boxes show the *original MML matrices* (P1: [[4,2],[1,3]], P2: λ=2, P4: ½[[5,-2],[-2,5]]), which differ from the matrices in the 조건 (P1 [[5,4],[1,2]], P2 [[3,1],[0,3]], P4 ½[[7,-1],[-1,7]]). I solved the 조건 matrices. A reader might be confused by the mismatch.
- P4(b)/(d): eigenvector signs and column order are not unique; problem fixes λ1>λ2 so D=diag(4,3).
- P3(c): Gram-Schmidt result depends on which vector is kept first; x2' may be scaled (e.g. [-1,-1,2]).
- P9(c): D's diagonal order depends on P column order (D=diag(2,2,1) or diag(1,2,2)); E2 basis non-unique.
- P9(a): "not diagonalizable" is only over ℝ; over ℂ it is diagonalizable (distinct eigenvalues).
- P7(a) M2 is already diagonal (P=I) — trivially diagonalizable.
