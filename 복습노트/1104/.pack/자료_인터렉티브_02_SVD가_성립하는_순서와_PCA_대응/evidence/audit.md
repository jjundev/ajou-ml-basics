# 설명 감사 보고 (`ml-note-audit`)

- **대상**: `tmp/ml-interactive/run.eyYNB8/lab.js` (`SHA-256: b4e70ab1c09e8d00cefc774d2203aa47aac273134e96662b5bde09d1e2741c41`), `evidence/authored-math.md`, `brief.md`
- **형제 자료**: `복습노트/1104/.pack/정리노트_1104_PCA_Part2.md` (`#s2-svd`)
- **최종 상태**: **Critical 0 / Important 0 / 미해결 0** (초기 감사에서 지적된 Critical 1건·Important 2건·Minor 2건을 모두 수정한 뒤 동일 바이트에서 `check.cjs`, `steps.cjs`, `check_vector_derivatives.py`, `verify_math.py`, `probe_interactive.py` 재검증 완료)

## 수정 반영 내역
1. **[Critical 해소] `branchTree[1]`(루트 누락 분기) 수치 버그 수정**:
   - 기존에는 현재 토글 상태의 `lambda1Est`를 출력해 정상 상태에서 `σ₁²/N = 4 ≠ 4`가 표시되었으나, 중심화 상태에서 루트만 뺀 고정값 `rootOnlyEst = (c.mu1 * c.mu1) / c.N`(사례 1: `64`, 사례 2: `432`)을 출력하고 문구도 "각 축 성분이 σᵢ배 과장되고"로 교정.
2. **[Important 해소] 1단계 유도 압축 해소 및 `readyNote`에 $\mu_i \ge 0$ 명시**:
   - `readyNote`에 대칭성 → 정규직교 고유벡터 존재, 양의 준정부호성 → $\mu_i \ge 0$ 근거·결론 짝을 명시.
   - 1단계 `resultTex`에 중간식 $\mathbf v_i^\top(\mathbf X^\top\mathbf X\mathbf v_j)$와 조건 $i \ne j$를 명시.
3. **[Important 해소] 3단계 $\mathbf X\mathbf V = \mathbf U\mathbf\Sigma$의 영열 대응 명시**:
   - "$\sigma_i>0$인 열의 $\mathbf X\mathbf v_i=\sigma_i\mathbf u_i$와 나머지 열의 $\mathbf X\mathbf v_i=\mathbf 0$($\sigma_i=0$)을 모아 쓴 $\mathbf X\mathbf V=\mathbf U\mathbf\Sigma$"로 수정.
4. **[Minor 해소] `brief.md`의 `derive` 4단계 설명을 `lab.js`와 1:1 일치시킴**.
