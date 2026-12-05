# 수학·설명 감사 보고 (`audit.md`)

- **대상 자료**: `SVD→PCA 문제풀이 실전 연습` (`tmp/ml-interactive/run.6M9yhZ/lab.js`)
- **소스 SHA-256**: `1f8a306c04c200803afeab2564b7ea147a6efa36f267f9741875f561aed032bf`
- **대조 근거**: `복습노트/1104/.pack/정리노트_1104_PCA_Part2.md` (`#s2-svd`, `#s3-cheatsheet`), `brief.md`

## 1. 독립 검산 및 린트 결과
- **독립 Python 검산 (`evidence/verify_math.py`)**: PASS (`ALL INDEPENDENT MATH CHECKS PASSED (checked 66 trace states).`)
  - 사례 1(`axis2x4`, `Fraction` 정확 연산): 중심화(행 합 $0$), $\mathbf{U}^\top\mathbf{U}=\mathbf{I}_2$, $\mathbf{V}^\top\mathbf{V}=\mathbf{I}_4$, $\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top=\mathbf{X}$, $\mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top/4)\mathbf{U}^\top=\mathbf{S}$, $\mathbf{U}^\top\mathbf{X}=\mathbf{\Sigma}\mathbf{V}^\top$, $\mathbf{X}^\top\mathbf{u}_i=\sigma_i\mathbf{v}_i$, $(\mathbf{X}^\top\mathbf{X})\mathbf{v}_i=\sigma_i^2\mathbf{v}_i$ 모두 정확 일치.
  - 사례 2(`diag2x4`, 허용오차 $10^{-9}$): 중심화, $\mathbf{U},\mathbf{V}$ 정규직교, $\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top=\mathbf{X}$, $\mathbf{Z}=\mathbf{U}^\top\mathbf{X}=\mathbf{\Sigma}\mathbf{V}^\top$ 일치.
  - `break` 함정 반례: `divideN=false` ($\hat{\lambda}_1=6\ne 9$), `pairV=false` ($\|\mathbf{X}-\hat{\mathbf{X}}\|_F^2=4\sigma_1^2=144$), `keepSigmaInZ=false` ($\|\mathbf{Z}-\hat{\mathbf{Z}}\|_F^2=26$) 모두 정확 일치.
  - `tune` 각도 스윕($0^\circ\text{–}90^\circ$, $5^\circ$ 간격): 모든 각도에서 $\frac{1}{4}(\|\mathbf{X}^\top\mathbf{q}_1\|^2+\|\mathbf{X}^\top\mathbf{q}_2\|^2)=10$ 불변량 유지, $(\mathbf{X}^\top\mathbf{q}_1)^\top(\mathbf{X}^\top\mathbf{q}_2)=0$ 및 $\lambda_1=9$가 사례 1은 $0^\circ$, 사례 2는 $45^\circ$에서 정확 달성됨을 확인.
- **미분 표기 린트 (`check_vector_derivatives.py`)**: PASS (`errors: []`)

## 2. ml-note-audit 기준 점검
- **기호 정의 누락**: 0건 (`problemCue`에서 고정 입력 $\mathbf{X}\in\mathbb{R}^{2\times 4}$, 구할 대상 $(\mathbf{U},\mathbf{\Sigma},\mathbf{V},\lambda_i,\mathbf{Z})$, 도구 $\mathbf{X}\mathbf{X}^\top$의 배역을 첫 문장에 명시).
- **압축된 유도 / 비약**: 0건 (출발식 $\mathbf{X}\mathbf{X}^\top=\mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top)\mathbf{U}^\top$ → $\sigma_i=\sqrt{\mu_i}$ → $\mathbf{v}_i=\frac{1}{\sigma_i}\mathbf{X}^\top\mathbf{u}_i$ → $\lambda_i=\sigma_i^2/N$ → $\mathbf{Z}=\mathbf{U}^\top\mathbf{X}=\mathbf{\Sigma}\mathbf{V}^\top$ 순서로 매 단계 근거와 오답 충돌 이유 명시).
- **수학 오류 / 조건 누락**: 0건 (초기 초안에서 사례 2의 $\mathbf{v}_2$ 부호 반전을 독립 검산이 잡아내 수정 후 재검증 완료).
- **형제 정리노트(`#s2-svd`)와의 정합성**: 일치 ($\mathbf{X}\in\mathbb{R}^{D\times N}$, $\mathbf{S}=\frac{1}{N}\mathbf{X}\mathbf{X}^\top$, $\lambda_i=\sigma_i^2/N$, 부호/중복축 주의사항 모두 동일 표기).

## 3. 판정
- Critical: **0건** / Important: **0건** → **`math_audit` 통과**.
