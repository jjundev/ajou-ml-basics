# Blind independent check — 1116 EM Algorithm

Evidence: `solve.py` (run with `uv run --with sympy --with numpy python solve.py`) → `solve_output.txt`.

| P/sub | method | conclusion | evidence |
|---|---|---|---|
| P1(a) | numerical | pi_new = N_k/7 = (0.294, 0.287, 0.419) | solve_output P1 |
| P1(b) | numerical | sum = 2.058+2.008+2.934 = 7 → 7/7 = 1 exactly (rounded values 0.294+0.287+0.419 = 1.000); only component 3 grew above 1/3 (comps 1,2 shrank) | solve_output P1 |
| P2(a) | exact | N = (5/2, 2, 5/2) | solve_output P2 |
| P2(b) | exact | mu_new = (-13/5, 1/4, 22/5) = (-2.6, 0.25, 4.4) | solve_output P2 |
| P3(a) | numerical | N=(2.058,2.008,2.934); mu_new = (-2.70, -0.40, 3.70) (raw -2.7002, -0.4039, 3.7042) | solve_output P3 |
| P3(b) | numerical | shifts 1.30, 0.40, 4.30 (from 2-dp values; raw 1.2998, 0.4039, 4.2958); component 3 moved most | solve_output P3 |
| P4(a) | numerical | var_new = (0.15, 0.44, 1.53) (raw 0.14675, 0.43799, 1.52667) | solve_output P4 |
| P4(b) | numerical | decreased: comp 1 (1→0.15), comp 3 (3→1.53); increased: comp 2 (0.2→0.44) | solve_output P4 |
| P5(a) | numerical | 0.29+0.28+0.43 = 1.00; sigma = sqrt(0.06, 0.25, 1.63) = (0.24, 0.50, 1.28) | solve_output P5 |
| P5(b) | numerical | mean shifts 1.25, 0.50, 4.36 → comp 3 moved most; variance increased only for comp 2 (0.2→0.25); comps 1, 3 decreased | solve_output P5 |
| P6(a) | symbolic | dL/de = 2e^T, de/dθ = -Φ, dL/dθ = -2 e^T Φ = -2(y-Φθ)^T Φ | sympy check N=3,D=2 True |
| P6(b) | symbolic | dL/de: 1×N; de/dθ: N×D; dL/dθ: 1×D | shapes |
| P7(a) | exact | var_new = (36/25, 19/16, 56/25) = (1.44, 1.1875, 2.24) | solve_output P7 |
| P7(b) | exact | decreased: comp 1 (2→36/25), comp 3 (3→56/25); increased: comp 2 (1/2→19/16) | solve_output P7 |
| P8(a) | symbolic | df/dt = 2cos(log(t^T t)) t^T / (t^T t) | sympy check D=3 True |
| P8(b) | symbolic | dg/dX = A^T B^T (= (BA)^T) | sympy check D,E,F=3,2,4 True |
| P8(c) | symbolic | df/dt: 1×D (row vector); dg/dX: E×F (same shape as X) | shapes |

## Ambiguities / notes
- P4(a): computed σ1² = 0.14675 rounds to **0.15**; MML Example 11.4 prints 0.14 (likely truncation or different unrounded responsibilities). A key that says 0.14 is inconsistent with "표에 적힌 수로 소수점 둘째 자리" — flag.
- P4: given N_k equal the table column sums exactly, so no N discrepancy; using exact (unrounded) mu changes var by <2e-5, no effect at 2 dp.
- P3(b): shifts depend slightly on whether 2-dp or raw mu is used (1.30 vs 1.2998 etc.); conclusion (comp 3) unchanged.
- P1(b): rounded weights sum to exactly 1.000 here, so no rounding caveat needed.
- P7: given N_k and mu_new match those recomputed from the table (= P2 answers) — consistent.
- P8(a): only t ≠ 0 is needed (log defined). Equivalent forms: 2cos(log‖t‖²) t^T/‖t‖².
