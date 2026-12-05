# Lab 01 설명 감사 기록 (ml-note-audit)

- **최종 감사 결과**: Critical 0 / Important 0 / Minor 0 (재감사 후 Minor 1건까지 반영 완료)

## 1차 감사 지적 및 반영 내역
- **Critical 5건 → 모두 수정 완료**
  1. `실패 분기 2` (`!doCenter && doStd`) 식을 `S_c + μμᵀ`에서 `S + μ_now μ_nowᵀ` ($\boldsymbol{\mu}_{\mathrm{now}}=(\mu_1/\sigma_1,\mu_2/\sigma_2)^\top$)로 교정하고 분기 2/3 반례 분리.
  2. `eqChain` 두 번째 식을 `(S₁₁, S₂₂) = (1, 1)`(`brokenRel: \neq`)으로 교정.
  3. `실패 분기 3`에 원자료 2차 모멘트 고정값 `rawS22` (`2525` / `4879.94`) 대입.
  4. S3 `p₂` 각도 라벨을 실제 화살표 좌표 `(0.7071, -0.7071)ᵀ`에 맞춰 `−45° (p₁에 직교)`로 교정.
  5. 표준화 뒤 $45^\circ$ 조건에 `양의 상관(r>0)` 명시.
- **Important 3건 → 모두 수정 완료**
  1. `deg45` 단계에 두 번째 고윳값 $\lambda_2=1-r$, $r>0 \implies 1+r>1-r$, 길이 $\sqrt2$ 단위화 연결 추가.
  2. S4에 첫 성분별 내적 곱셈·합산 $z_1=\frac{1}{\sqrt2}x_{1,1}+\frac{1}{\sqrt2}x_{1,2}$ 명시.
  3. `readyNote`에 단위벡터 조건 `BᵀB = p₁ᵀp₁ = 1`과 역행렬 생략 근거 연결.
- **Minor & 설명량 검토 → 모두 수정 완료**
  - `N`, `d=1, 2` 기호 정의, 1번 학생 대입 대응, `break.predict`를 S1 중심화 생략 예측(`4명 약 63°, 50명 약 57°`)으로 교체해 `trace.predict`와 중복 해소.

## 2차 재감사 결과
- Critical: 없음
- Important: 없음
- Minor: 1건(`break.predict` 보기 사례 범위 한정) → 즉시 반영 완료 (`(4명 약 63°, 50명 약 57°)`).
