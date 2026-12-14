# Math & Explanation Audit — 1202 SVM 마진 상한과 눈금 변환

- Source SHA-256: `6882e796d3a44100939fe775dceadc697d1bd7e90e489d8e0a7fb639011522be`
- Independent Python verification (`verify_math.py`): `MATH_VERIFY_PASS: 19/19 states verified cleanly.`
- Vector derivative lint (`check_vector_derivatives.py`): `{"status": "pass", "errors": []}`
- Sibling note cross-check: `복습노트/1202/.pack/정리노트_1202_SVM_Part1.md` (`#s3-formulation-1`, `#s3-formulation-2`)
  - Training points $\mathbf x_1=(1,3)^\top, \mathbf x_2=(3,3)^\top, \mathbf x_3=(-1,-1)^\top, \mathbf x_4=(-3,-1)^\top$ match 1:1.
  - Upper bound $2r \le \|\mathbf x_1-\mathbf x_3\| = 2\sqrt5 \implies r \le \sqrt5$ and optimal direction $k=w_2/w_1=2$ match.
  - Intruder case $\mathbf x_2=(4,1)^\top$ preserves $(\mathbf x_1, \mathbf x_3)$ as the closest pair ($d^2=20 < 29, 53$) while violating the $H_0$ band ($g_0(\mathbf x_2)=4<5$).
  - Rescaling $(\mathbf w/c, b/c)$ preserves boundary intercept $x_1=2$ and physical margin $\sqrt5$; omitting bias scaling ($b=-2$) shifts intercept to $10$ and misclassifies $\mathbf x_1$ ($g(\mathbf x_1)=-0.6<0$).
- Findings: Critical 0, Important 0.
