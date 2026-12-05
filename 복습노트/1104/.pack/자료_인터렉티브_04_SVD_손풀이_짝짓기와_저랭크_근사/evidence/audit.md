# 설명 감사 기록 — SVD 손풀이 짝짓기와 저랭크 근사

- 감사 기준: `ml-note-audit/references/audit-brief.md`, `ml-review-pack/references/problem-solving-depth.md`
- 형제 자료: `복습노트/1104/.pack/정리노트_1104_PCA_Part2.md` (`s2-svd`, `s2-low-rank`)
- 최종 결과: **Critical 0 / Important 0 / Minor 0** (3차 최종 확인 통과; 이후 우측 패널 수식 3줄 줄바꿈·타일 `_F` 표기 정리만 수행, 수학·서술 내용 불변)

## 1·2차 감사 반영 요약
- 1차 Critical 2건 반영: $N=4$ 영공간 보충 열 간 상호 직교 조건($\mathbf{v}_3^\top\mathbf{v}_4=0$) 명시, 사례 2 `trace` 1단계의 나눗셈 대상(`특잇값의 제곱 σ₁²=16, σ₂²=4을 N=4로 나눔`) 명시.
- 1차 Important 4건 반영: 단일 잔차 겹 제곱합 근거를 단위벡터 조건($\|\mathbf{u}_2\|=\|\mathbf{v}_2\|=1$)으로 바로잡음, $\mathbf{u}_1,\mathbf{u}_2$ 성분과 $\mathbf{v}_1$ 행×열 곱셈·$\mathbf{v}_3$·$\mathbf{A}_1$ 구체값 표시, $\mathbf{A}^\top\mathbf{U}=\mathbf{V}\mathbf{\Sigma}^\top$ 중간 단계와 $\sigma_i>0$ 보강, 미정의 $-\mathbf{A}_1+\mathbf{A}_2$ 표기를 $-\sigma_1\mathbf{u}_1\mathbf{v}_1^\top+\sigma_2\mathbf{u}_2\mathbf{v}_2^\top$로 교체.
- 2차 Critical 1건·Important 1건·Minor 2건 반영: $N=3$과 $N=4$의 영공간 보충 문구 분기(`v₃ᵀv₄=0`과 `I_3` 충돌 제거), 사례 2 `derive.summary`에 $\lambda_i=\sigma_i^2/4$ 선행 정의 추가, `v₁' = -v₁` 기호 일관성 확보, `N=3` 단수 표현 정비.

## 최종 감사 결과 (Round 3)
### Critical
없음

### Important
없음

### Minor
없음

### 연결 검토 근거
| 위치·출발식 → 도착식 | 본문에 제시된 연산·근거 | 검토자가 보충한 연결 | 판정·보완 |
|---|---|---|---|
| `lab.js` $\mathbf{A}=\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top \to \mathbf{A}\mathbf{A}^\top=\mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top)\mathbf{U}^\top$ | 입력·대상·도구 배역 구분 및 $(\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top)(\mathbf{V}\mathbf{\Sigma}^\top\mathbf{U}^\top)$ 차원·제곱 근거 제시 | 형제 `s2-svd` $\mathbf{V}^\top\mathbf{V}=\mathbf{I}_N$ 소거 규칙 재사용 | 충분 |
| `lab.js` $\mathbf{A}^\top=\mathbf{V}\mathbf{\Sigma}^\top\mathbf{U}^\top \to \mathbf{v}_i=\mathbf{A}^\top\mathbf{u}_i/\sigma_i$ | $\mathbf{U}^\top\mathbf{U}=\mathbf{I}_2$, $\mathbf{A}^\top\mathbf{U}=\mathbf{V}\mathbf{\Sigma}^\top$, $\sigma_i>0$, $\mathbf{v}_1$ 실제 행×열 곱셈 제시 | 없음 | 충분 |
| `lab.js` 영공간 보충 열 $\to \mathbf{V}^\top\mathbf{V}=\mathbf{I}_N$ | $N=3$ 단일 열 $\mathbf{v}_3$과 $N=4$ 보충 열 상호 직교($\mathbf{v}_3^\top\mathbf{v}_4=0$) 분기 | 없음 | 충분 |
| `lab.js` 사례 2 $\sigma_i^2 \to \lambda_i=\sigma_i^2/4, J_1^\star=\lambda_2=1$ | `derive.summary`와 `trace` 1단계에 $\lambda_i=\sigma_i^2/4$ 정의 및 $J_1^\star$ 연결 | 형제 `s2-svd`·`s2-low-rank`와 기호 일치 | 충분 |
| `lab.js` $\mathbf{A}-\mathbf{A}_1=\sigma_2\mathbf{u}_2\mathbf{v}_2^\top \to \|\mathbf{A}-\mathbf{A}_1\|_F^2=\sigma_2^2$ | 단위벡터 조건 $\sigma_2^2\|\mathbf{u}_2\|^2\|\mathbf{v}_2\|^2=\sigma_2^2$ 및 복수 겹 직교 합산 안내 | 짧지만 충분한 구간 | 충분 |
| `lab.js` $\mathbf{v}_1'=-\mathbf{v}_1$ / $\mathbf{V}$ 비전치 $\to \|\mathbf{A}-\hat{\mathbf{A}}\|_F^2$ | $\mathbf{v}_1'=-\mathbf{v}_1$ 일관 표기, $4\sigma_1^2$($144,64$)·비전치($18,20$)·복합($90,52$) 및 $\mathbf{A}\mathbf{A}^\top$ 불변성 | 없음 | 충분 |

### 설명량 검토
- `problemCue`·`setupSlots`, `decisionSteps[0..2]`, `evalDerive.summary`, `evalBreak` 반례·4분기 트리 모두 **유지** 또는 **짧게 상기** 판정으로 불필요한 중복 없음.
