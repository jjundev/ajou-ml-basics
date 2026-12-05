# Lab 02 설명 감사 기록 (ml-note-audit)

- **최종 감사 결과**: Critical 0 / Important 0 / Minor 0 (재감사 후 Minor 2건까지 반영 완료)

## 1차 감사 지적 및 반영 내역
- **Critical 4건 → 모두 수정 완료**
  1. `crossMean` 부동소수점 `-1.78e-15`로 `4+10=5`가 출력되던 버그를 `fmtSigned()`로 `4+1+0=5` 교정.
  2. `!unit && !ortho` 분기 `brokenReason`에 실제 근사점 `(4p₁ᵀx_n+2)p₁` 반영.
  3. `eqChain[0]`을 $\mathbf{b}=\mathbf{p}_1$ 등호 `bᵀSb = λ₁` (`brokenRel: \neq`, `4λ₁ > λ₁`)으로 교정.
  4. 단일 점 반례의 `2` 오차 조건을 `이 점(z_opt=0)` 및 `중심화 데이터 전체 평균`으로 한정.
- **Important 7건 → 모두 수정 완료**
  - $V_{\mathrm{proj}}=\frac{1}{N}\sum\|\tilde{\mathbf{x}}_n\|^2$, $V(\mathbf{b})$, $J(\mathbf{b})$, $\mathbf{p}_1$, $\mathbf{x}_\perp$ 기호 정의 보강.
  - `sweep`에 $\mathbf{b}=\cos\phi\,\mathbf{p}_1+\sin\phi\,\mathbf{p}_2 \implies V(\theta)=\lambda_1\cos^2\phi+\lambda_2\sin^2\phi\le\lambda_1$ 연결 추가.
  - `coord`에 $\mathbf{x}-z\mathbf{b}=\mathbf{x}_\perp-(z-z_{\mathrm{opt}})\mathbf{b}$ 직교 분해 줄 추가.
  - `break`에 $2\tilde{\mathbf{x}}_n^\top(\mathbf{x}_n-\tilde{\mathbf{x}}_n)=-2\mathbf{b}^\top\mathbf{x}_n-2$ 중심화 평균 $-2$ 및 이항 $+2$ 연결 추가.
  - `counterexample`·`setupSlots` 오답 검산을 현재 사례 값으로 동적화.

## 2차 재감사 결과
- Critical: 없음
- Important: 없음
- Minor: 2건 (`z_n의 평균 0` 명확화, `4λ₁ = ...` 반올림 오해 제거) → 즉시 반영 완료.
