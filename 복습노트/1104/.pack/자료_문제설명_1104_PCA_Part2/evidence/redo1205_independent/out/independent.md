# Blind independent check — 1104 PCA Part 2

Script: `solve.py` (run: `uv run --with sympy --with numpy python solve.py`), output: `solve_output.txt`.
Figures were read from the problem PDF renders `page-01..03.png` (70 dpi).

## P1 (MML Ex 10.2)
- (a) exact/proof: V_M - V_{M-1} = λ_M (telescoping of the partial sum). The variance added by the M-th PC is its eigenvalue.
- (b) qualitative (figure): left plot shows λ_1 ≈ 46, λ_2 ≈ 31, then a quick drop to ~10-20 and a long tail near 0 past ~50. By (a), the increments λ_M are large for the first few PCs and tiny later. So V_M rises steeply at first and then flattens (right plot: about 50 at M=1 and still under ~530 at M=200).

## P2 (MML Ex 10.3)
- (a) qualitative: the 0s and 1s separate fairly clearly. Orange (1) sits as a tight cluster on the left and blue (0) as a large cloud to the right. There is a small overlap at the boundary, so the split is clear but not perfect.
- (b) qualitative: the 0 group (blue) is spread much wider, so its within-group variance is larger. The 1s are compact.

## P3 (MML Ex 10.4)
- (a) qualitative: with 1 PC every reconstruction is the same blurry, average-looking "8" and none of the individual shape shows. With 10 PCs the rough individual shape appears but stays blurry. With 100 PCs it is close to the original with slight blur. With 500 PCs it is near-indistinguishable from the original.
- (b) exact: J*_784 = Σ_{i=785}^{784} λ_i = empty sum = 0. Training data is reconstructed exactly. With D = 784 the PCs form a full orthonormal basis, so x̃ = μ + B Bᵀ(x - μ) = x.
- (c) proof/qualitative: J*_500 = Σ_{i=501}^{784} λ_i. The error curve is ≈ 0 beyond ~400 PCs, so λ_501..λ_784 are ≈ 0. Many of them are exactly 0 because edge pixels are always black and have zero variance. The 284 dropped directions therefore carry essentially no variation, and a test 8 from the same distribution also has almost no component along them. That gives a near-perfect reconstruction.

## P4 (MML Ex 4.13) — exact (sympy)
- (a) AᵀA = [[1,1,0],[1,2,1],[0,1,1]]. Eigenvalues are 3, 1, 0, with v1 = (1,2,1)/√6, v2 = (-1,0,1)/√2, v3 = (1,-1,1)/√3. V = [v1 v2 v3].
- (b) σ1 = √3, σ2 = 1, Σ = [[√3,0,0],[0,1,0]] (2×3).
- (c) u1 = Av1/√3 = (1,1)/√2, u2 = Av2/1 = (-1,1)/√2, so U = (1/√2)[[1,-1],[1,1]]. Checked: UΣVᵀ = A, and U and V are orthogonal.
- (d) U is 2×2, Σ is 2×3, V is 3×3.

## P5 (MML Ex 4.15) — numerical (numpy, given 4-decimal data; cross-checked with a full SVD)
- (a) σ1·u1·v1[Chandra] = 9.6438·(-0.1811)·u1 = (1.1719, 1.2570, 0.1640, 0.2646)ᵀ.
- (b) Â(2) Chandra column = (1.0246, -0.0250, 4.9727, 4.0280)ᵀ (≈ (1.02, -0.03, 4.97, 4.03)). With the exact SVD it is (1.0244, -0.0250, 4.9724, 4.0278). This is within about 0.03 of (1, 0, 5, 4) for every entry.
- (c) Yes, the third layer can be dropped. σ3 = 0.7056 is ≈ 7% of σ1. The share of energy kept is (σ1²+σ2²)/Σσ² = 99.63%, and σ3² ≈ 0.498 out of ‖A‖_F² = 134. The error is ‖A - Â(2)‖_F = ‖A - Â(2)‖_2 = σ3 = 0.7056 (relative Frobenius error 6.1%). The largest entry error is ≈ 0.28 (Ali/Beatrix columns), and the Chandra column is off by ≤ 0.03. On a 0–5 scale this is negligible.

## P6 (MML Ex 3.7) — proof (+ numerical sanity check on random idempotents)
- (a) (id - π)² = id - 2π + π² = id - 2π + π = id - π. This uses linearity: (id - π)∘(id - π) = id∘id - id∘π - π∘id + π∘π.
- (b) Let ρ = id - π, which is a projection. By (a), id - ρ is a projection, and id - ρ = π.

## P7 (MML Ex 4.8) — exact
- (a) AAᵀ = [[17,8],[8,17]]. Eigenvalues are 25 and 9, so σ1 = 5, σ2 = 3, u1 = (1,1)/√2, u2 = (1,-1)/√2.
- (b) v1 = Aᵀu1/5 = (1,1,0)/√2, v2 = Aᵀu2/3 = (1,-1,4)/(3√2).
- (c) v3 = ±(2,-2,-1)/3, which is the normalized cross product v1×v2. V = [v1 v2 v3].
- (d) Av3 = (0,0)ᵀ ✓. This matches Σ = [[5,0,0],[0,3,0]] having a zero third column: AV = UΣ, so the third column of AV, which is Av3, must equal UΣ's third column, which is 0. Checked: UΣVᵀ = A.

## P8 (MML Ex 4.9) — exact
- (a) AᵀA = [[5,3],[3,5]]. Eigenvalues are 8 and 2, with v1 = (1,1)/√2, v2 = (-1,1)/√2. V = (1/√2)[[1,-1],[1,1]].
- (b) σ1 = 2√2, σ2 = √2. u1 = Av1/σ1 = (1,0), u2 = Av2/σ2 = (0,1), so U = I₂ and Σ = diag(2√2, √2). Checked: UΣVᵀ = A.
- (c) AAᵀ = [[8,0],[0,2]]. AAᵀu1 = 8u1 = σ1²u1 and AAᵀu2 = 2u2 = σ2²u2, so it holds ✓.

## P9 (MML Ex 4.10) — exact
- (a) σ1 = 5, u1 = (1,1)/√2, v1 = (1,1,0)/√2 (sign ± jointly).
- (b) A1 = 5·u1·v1ᵀ = [[5/2,5/2,0],[5/2,5/2,0]].
- (c) A - A1 = [[1/2,-1/2,2],[-1/2,1/2,-2]]. The sum of squares is 1/4+1/4+4+1/4+1/4+4 = 9 = σ2² (σ2 = 3), so they are equal ✓ (Eckart–Young, Frobenius form).

## P10 (MML Ex 4.12 / Thm 4.24) — proof (+ numerical sanity check on random matrices)
- (a) ‖Ax‖² = xᵀAᵀAx = (Σ c_i v_i)ᵀ(Σ c_j σ_j² v_j) = Σ σ_i² c_i², using orthonormality of the v_i.
- (b) Σ σ_i² c_i² ≤ σ1² Σ c_i² = σ1²‖x‖², because ‖x‖² = Σ c_i² by orthonormality (Parseval).
- (c) For x = v1: c = e1, so ‖Av1‖² = σ1² = σ1²‖v1‖².
- (d) For x ≠ 0, ‖Ax‖/‖x‖ ≤ σ1 by (b) after taking square roots. The bound is attained at v1 by (c), so it is a maximum and not just a supremum, and it equals σ1. In the numerical check, sampled ratios never exceeded σ1 and the ratio at v1 equaled σ1.

## Ambiguities / notes
- Signs of singular vectors are not unique. Each (u_i, v_i) pair can be negated together: P4 v2/u2, P7/P9 u1/v1, P7 v3 (its sign is free since σ3 = 0), P8 v2/u2. An answer key may use different signs.
- P1: V_M is used as the absolute captured variance (sum of eigenvalues), not a fraction. The problem's definition is followed.
- P3(c): J*_M is the *training* error. Saying test images are near-perfect at 500 PCs is an inference (same distribution, plus zero-variance edge pixels), not a guarantee. The figure alone supports it qualitatively.
- P3(b): J*_784 = 0 holds exactly only because the sum is empty. The statement "784 PCs recover the exact digit" holds for any x, including test images, since the full basis spans R^784.
- P5: the given vectors have 4 decimals, so values computed from them differ in the 4th decimal from the exact SVD (e.g. 1.0246 vs 1.0244).
- P2: the answer is read from the figure only and is qualitative.
