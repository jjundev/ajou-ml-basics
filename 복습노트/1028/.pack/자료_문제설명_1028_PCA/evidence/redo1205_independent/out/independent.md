# Independent blind check — 1028 PCA (5 problems)

Evidence script: `solve.py` (run: `uv run --with sympy --with numpy python solve.py`), output: `solve_output.txt`.

| Problem/subpart | Method | Conclusion | Evidence |
|---|---|---|---|
| P1(a) | exact | x = 4e1 − 7e2 | solve.py P1 |
| P1(b) | exact | x̃ = 0·e1 + z·e2; only the single number z needs storing (first coordinate always 0) | solve.py P1 |
| P1(c) | exact | U = span{e2} = span{[0,1]^T} (the x2-axis) | solve.py P1 |
| P1(d) | exact | dim U = 1 | rank of [e2] = 1 |
| P2(a) | exact | B^T B = I_2 | solve.py P2 |
| P2(b) | exact | Yes: ‖b1‖=‖b2‖=1, b1·b2=0, two orthogonal nonzero vectors in R^2 → orthonormal basis (ONB) | B^T B = I |
| P3(a) | exact | coordinates [2, 3]^T (x = 2b1 + 3b2) | solve.py P3, B·c = x verified |
| P3(b) | exact | Not normalized: ‖b1‖=‖b2‖=√2 (they are orthogonal, b1·b2=0, so orthogonal but not orthonormal) | solve.py P3 |
| P4(a) | symbolic | x^T A1 x = 4x1²+4x1x2+3x2² = (2x1+x2)² + 2x2² > 0 for x≠0 (zero only if x2=0 and 2x1+x2=0 ⇒ x=0) → A1 positive definite (eigenvalues (7±√17)/2 > 0) | solve.py P4 |
| P4(b) | symbolic | x^T A2 x = 4x1²+4x1x2 = (2x1+x2)² − x2² → not positive definite (indefinite; eigenvalues 2±2√2). Example: x=[1,−2]^T gives −4 < 0 (any x with x2=−2x1, x≠0 works) | solve.py P4 |
| P5(a) | exact | π_U(x) = [1, −5, −1, −2, 3]^T. Note the 4 spanning vectors have rank 3 (v4 = v1 + 2v2 + v3), so use first three as basis; λ = [−3, 4, 1] | solve.py P5, numpy lstsq agrees |
| P5(b) | exact | d(x,U) = ‖x − π_U(x)‖ = ‖[−2,−4,0,6,−2]‖ = √60 = 2√15 ≈ 7.746 | solve.py P5 |
| P5(c) | exact | Yes: ⟨r, v_i⟩ = 0 for all four spanning vectors | solve.py P5 |

## Ambiguities / notes
- P1(b): "어떤 수만 저장하면 되는지" — answer is z (one number); fine.
- P2(b): "판정" from (a) — B^T B = I implies orthonormal columns; being a basis of R^2 follows from 2 independent vectors in 2-D. No ambiguity.
- P3(a): coordinates presumably as a column vector [2,3]^T.
- P4(b): many valid counterexamples; any nonzero x with x2 = −2x1 (e.g. [1,−2]^T → −4). Completing the square in other forms (e.g. x1-centered) is also valid; the "same method" hint matches (2x1+x2)² form.
- P5: title says "3차원 부분공간" — consistent with rank 3 (the 4 generators are linearly dependent: v4 = v1+2v2+v3). Solvers must not use a 4-column B in (B^T B)^{-1} directly (singular).
