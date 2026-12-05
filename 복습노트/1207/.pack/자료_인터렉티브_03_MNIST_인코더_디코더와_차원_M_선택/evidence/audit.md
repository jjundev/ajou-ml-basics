# Lab 03 설명 감사 기록 (ml-note-audit)

- **최종 감사 결과**: Critical 0 / Important 0 / Minor 0 (2차 재감사 기준 완전 통과)

## 1차 감사 지적 및 반영 내역
- **Critical 3건 → 모두 수정 완료**
  1. `kept80` 목표 라벨에서 `mnist784` 기준 `(M ≥ 50)`을 제거해 `patch100`($M=40$에서 85%)과 충돌 해소.
  2. `tooSlow` 오답 반박의 복잡도 비교를 `표준화 O(DN) ≪ 공분산 O(D²N) (D ≫ 1)`으로 정확히 교정.
  3. 중심화 표기 `\mathbf{X}_c = \mathbf{X} - \boldsymbol{\mu}`를 열별 식 `\mathbf{x}_{n,c} = \mathbf{x}_n - \boldsymbol{\mu}`로 교정.
- **Important 5건 → 모두 수정 완료**
  1. `J_M = ∑_{j>M} λ_j` 유도를 4줄 중간식(`μ` 소거 → 직교 소거 `p_iᵀp_j=δ_{ij}` → `(1/N)∑_n z_{n,j}² = p_jᵀSp_j = λ_j`)으로 전개.
  2. `problemCue`에 `P=[p₁,…,p_D]`, `x_{n,c}`, `x̃_{n,c}`, `z_{n,j}=p_jᵀx_{n,c}`, `δ_{ij}` 기호 정의 완비.
  3. `ΔJ₁₀ = J_{M−10} − J_M` 및 `전체 분산 tr(S) 대비` 분모 명시.
  4. `eqChain` 1행·3행을 수학적 등식(`유한 전처리 픽셀 수 = D`, `x̃_now = μ + Bz`)으로 교정.
  5. `evalBreaker` 부호 반전 수식에서 반전 후 좌표 `z₁^now(0)`, `z₁^now(1)`과 원래 `z₁` 구분.
- **Minor 4건 & 설명량 검토 → 모두 수정 완료**
  - `(x_{n,d}-μ_d)/σ_d = 0/0` 표기 통일, `brief.md` 10차원 블록 고윳값 서술 보완, S2 생략 조건 한정, 4×4 행렬 뷰에 `(4×4 축소 개념 예시)` 명시, `branchTree`·`summary` 중복 축약.

## 2차 재감사 결과
- Critical: 없음 / Important: 없음 / Minor: 없음
