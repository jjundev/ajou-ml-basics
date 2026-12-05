# Independent blind solutions — 1111 Gaussian Mixture Models

Scripts: `solve.py` -> `solve_output.txt`; `p3_check.py` -> `p3_check_output.txt`; figure render `p3page-3.png` (from the problem PDF, page 3).
Run: `uv run --with sympy --with numpy --with scipy python <script>` (repo uv env has no sympy).

| Problem | Method | Conclusion | Evidence |
|---|---|---|---|
| P1(a) | exact | P(X=0)=0.7^2=0.49, P(X=1)=2(0.3)(0.7)=0.42, P(X=2)=0.3^2=0.09 | solve_output.txt (Fractions 49/100, 21/50, 9/100) |
| P1(b) | exact | 0.49+0.42+0.09=1 (yes) | solve_output.txt |
| P2(a) | exact | N=90; col x3 sum=18 -> P(X=x3)=18/90=1/5; row y2 sum=30 -> P(Y=y2)=30/90=1/3 | solve_output.txt |
| P2(b) | exact | P(Y=y2\|X=x3)=6/18=1/3 ; P(X=x3\|Y=y2)=6/30=1/5 (equivalently (6/90)/(1/5), (6/90)/(1/3)) | solve_output.txt |
| P3(a) | qualitative (+numerical cross-check) | 2 peaks (two concentric contour centres) | p3page-3.png; p3_check_output.txt: 2 local maxima at (0,0),(10,2) |
| P3(b) | qualitative (+numerical) | X1 marginal: 2 peaks (bimodal) = joint count; X2 marginal: 1 peak (unimodal) != 2. So marginal peak counts need not equal the joint's. | p3page-3.png (top curve 2 humps, right curve 1 hump); p3_check_output.txt |
| P4(a) | exact | p(0\|mu)=0.3, p(1\|mu)=0.7 | solve_output.txt |
| P4(b) | exact | E[X]=0*0.3+1*0.7=0.7 | solve_output.txt |
| P5(a) | symbolic | F_X(t)=int_0^t 3x^2 dx = t^3 | sympy in solve_output.txt |
| P5(b) | exact | P(X<=1/2)=1/8=0.125 | solve_output.txt |
| P6(a) | numerical (high precision) | p(x)=1/3 N(x\|-4,1)+1/3 N(x\|0,0.2)+1/3 N(x\|8,3); p(0)=0.297400... -> 0.2974 | weighted comps at 0: 4.461e-5, 0.29735, 1.79e-6 |
| P6(b) | numerical | component 2 (N(0,0.2)), weighted value ~0.2974 | solve_output.txt |
| P7(a) | numerical | x=-1: (0.057, 0.943, 0.000); x=2: (0.000, 0.066, 0.934) | solve_output.txt (unrounded: x=-1 r3=4.1e-6; x=2 r1=9.9e-6) |
| P7(b) | numerical | x=-1 -> component 2; x=2 -> component 3 | solve_output.txt |
| P8(a) | exact arithmetic | N1=2.058, N2=2.008, N3=2.934 (sum 7.000) | solve_output.txt |
| P8(b) | exact arithmetic | component 3 (N3=2.934) | solve_output.txt |

## Ambiguities / notes
- P3: answer depends only on reading the figure; the figure clearly shows 2 contour centres, a bimodal top (X1) marginal and a unimodal right (X2) marginal. Numerical cross-check used MML Ex. 6.4 parameters as recalled (0.4 N([10,2],I) + 0.6 N([0,0],[[8.4,2],[2,1.7]])) and agrees with the figure.
- P6(b) "(a)의 가중 성분 밀도": weighted vs unweighted gives same argmax since weights are equal.
- P8: row 4 (x=0) in the given R is 0.001/0.999; recomputing from the P7 parameters gives r1(0)~1.5e-4 (rounds to 0.000). Problem explicitly says to use the table values, so N1=2.058 (would be 2.057 with recomputed values). No effect on (b).
- P7: "소수점 셋째 자리" — 0.000 entries are tiny positives, not exact zeros.
