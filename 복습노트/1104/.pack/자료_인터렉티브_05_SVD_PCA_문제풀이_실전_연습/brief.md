# 브리프: SVD→PCA 문제풀이 실전 연습

## 1. 학습 목표와 손풀이 판단
- **대상 수업**: 1104 PCA Part 2 (`복습노트/1104/정리노트_1104_PCA_Part2.html`의 `#s2-svd`, `#s3-cheatsheet`)
- **핵심 목표**: 중심화 데이터 행렬 $\mathbf{X}\in\mathbb{R}^{2\times 4}$에서 출발해, 시험·복습문제 풀이에 필요한 핵심 절차를 직접 선택·조율·추적·반례 검증으로 익힌다.
  1. **손풀이 실전 (`solve`, `workbench`)**: 작은 대칭 그람 행렬 $\mathbf{X}\mathbf{X}^\top = \mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top)\mathbf{U}^\top$에서 출발해 $\sigma_i=\sqrt{\mu_i}$ 채우기 → $\mathbf{v}_i = \frac{1}{\sigma_i}\mathbf{X}^\top\mathbf{u}_i$로 크기 떼고 방향벡터 $\mathbf{V}$ 완성 → 분산 $\lambda_i = \sigma_i^2/N$ 읽기 → 주성분 좌표 $\mathbf{Z} = \mathbf{U}^\top\mathbf{X} = \mathbf{\Sigma}\mathbf{V}^\top$ 구하기까지 4단계 판단을 직접 수행한다.
  2. **단계별 추적 (`trace`, `trace`)**: `0: 중심화 X` → `1: XXᵀ 고유분해(U, μᵢ)` → `2: Σ = √μᵢ 채우기` → `3: V = Xᵀuᵢ/σᵢ 완성` → `4: PCA 분산 λᵢ와 좌표 Z = ΣVᵀ` 5단계를 밟으며 각 단계에서 확정·고정되는 값과 새로 계산되는 값을 구분한다.
  3. **함정 깨보기 (`break`, `breaker`)**: 시험에서 가장 잦은 3가지 실수—(a) $\sigma_i$를 제곱·$N$ 나눗셈 없이 분산으로 착각, (b) $\mathbf{v}_1$ 부호를 단독 반전해 $\mathbf{U}$·$\mathbf{V}$ 짝 어긋남, (c) PCA 좌표에서 크기 $\mathbf{\Sigma}$를 빼고 $\mathbf{V}^\top$만 사용—를 토글해 어느 등호가 어떤 수치로 깨지는지 최소 반례와 분기표로 확인한다.
  4. **축 회전과 직교성 (`tune`, `tuner`)**: 임의의 직교 축 $\mathbf{q}_1(\theta), \mathbf{q}_2(\theta)$를 $0^\circ\text{–}90^\circ$로 회전시키면서 전체 분산 합 $\frac{1}{N}(\|\mathbf{X}^\top\mathbf{q}_1\|^2+\|\mathbf{X}^\top\mathbf{q}_2\|^2)=\operatorname{tr}(\mathbf{S})=10$은 항상 보존되지만, 변환 후 직교 조건 $(\mathbf{X}^\top\mathbf{q}_1)^\top(\mathbf{X}^\top\mathbf{q}_2)=0$과 첫 축 최대 분산 $\lambda_1=9$는 $\mathbf{q}_1$이 $\mathbf{X}\mathbf{X}^\top$의 고유벡터 $\mathbf{u}_1$과 일치할 때만 달성됨을 확인한다.

## 2. 학습용 데이터 사례 (전부 암산 가능한 정수·단순 분수)
- **사례 1 (`axis2x4`, 기본)**: 축 정렬 중심화 데이터 ($D=2, N=4$)
  $$\mathbf{X} = \begin{bmatrix} 3 & -3 & 3 & -3 \\ 1 & 1 & -1 & -1 \end{bmatrix}$$
  - $\mathbf{X}\mathbf{X}^\top = \begin{bmatrix} 36 & 0 \\ 0 & 4 \end{bmatrix}$, $\mu_1=36, \mu_2=4$, $\sigma_1=6, \sigma_2=2$, $\mathbf{U}=\mathbf{I}_2$
  - $\mathbf{v}_1=\frac{1}{2}(1,-1,1,-1)^\top$, $\mathbf{v}_2=\frac{1}{2}(1,1,-1,-1)^\top$, $\mathbf{v}_3=\frac{1}{2}(1,1,1,1)^\top$, $\mathbf{v}_4=\frac{1}{2}(1,-1,-1,1)^\top$
  - $\mathbf{S}=\frac{1}{4}\mathbf{X}\mathbf{X}^\top=\operatorname{diag}(9,1)$, $\lambda_1=9, \lambda_2=1$, $\mathbf{Z}=\mathbf{\Sigma}\mathbf{V}^\top=\mathbf{X}$, 최적 각도 $\theta^\star=0^\circ$.
- **사례 2 (`diag2x4`)**: $45^\circ$ 회전 중심화 데이터 ($D=2, N=4$)
  $$\mathbf{X} = \begin{bmatrix} 3 & -3 & -1 & 1 \\ 3 & -3 & 1 & -1 \end{bmatrix}$$
  - $\mathbf{X}\mathbf{X}^\top = \begin{bmatrix} 20 & 16 \\ 16 & 20 \end{bmatrix}$, $\mu_1=36, \mu_2=4$, $\sigma_1=6, \sigma_2=2$
  - $\mathbf{u}_1=\frac{1}{\sqrt{2}}(1,1)^\top$, $\mathbf{u}_2=\frac{1}{\sqrt{2}}(-1,1)^\top$
  - $\mathbf{v}_1=\frac{1}{\sqrt{2}}(1,-1,0,0)^\top$, $\mathbf{v}_2=\frac{1}{\sqrt{2}}(0,0,1,-1)^\top$, $\mathbf{v}_3=\frac{1}{\sqrt{2}}(1,1,0,0)^\top$, $\mathbf{v}_4=\frac{1}{\sqrt{2}}(0,0,1,1)^\top$
  - $\mathbf{S}=\frac{1}{4}\mathbf{X}\mathbf{X}^\top=\begin{bmatrix} 5 & 4 \\ 4 & 5 \end{bmatrix}$, $\lambda_1=9, \lambda_2=1$, $\mathbf{Z}=\mathbf{\Sigma}\mathbf{V}^\top=\begin{bmatrix} 3\sqrt{2} & -3\sqrt{2} & 0 & 0 \\ 0 & 0 & \sqrt{2} & -\sqrt{2} \end{bmatrix}$, 최적 각도 $\theta^\star=45^\circ$.

## 3. 근거 및 중복 점검
- 출처: `복습노트/1104/.pack/정리노트_1104_PCA_Part2.md` (`#s2-svd`, `#s3-cheatsheet`), `STT/1104 머러기.md`, MML 4.5절·10.2–10.6절.
- 기존 `인터렉티브_02`는 비순환 증명과 중심화/루트 전제에, `인터렉티브_04`는 랭크-1 근사와 전치 누락에 집중한다. 본 자료(`05`)는 시험 직전 요약표의 4가지 핵심 실전 판단(그람 행렬 분해→$\mathbf{V}$ 크기 떼기→$\lambda_i=\sigma_i^2/N$·$\mathbf{Z}=\mathbf{\Sigma}\mathbf{V}^\top$→축 회전 시 $(\mathbf{X}^\top\mathbf{q}_1)^\top(\mathbf{X}^\top\mathbf{q}_2)=0$ 직교성 달성)을 한 흐름으로 묶어 연습한다.

## 4. 독립 검산 기준
- Python(`fractions.Fraction`, `math`)으로 두 사례 모두에 대해:
  1. 행 평균 $= 0$ (중심화)
  2. $\mathbf{U}^\top\mathbf{U}=\mathbf{I}_2$, $\mathbf{V}^\top\mathbf{V}=\mathbf{I}_4$
  3. $\mathbf{X}^\top\mathbf{u}_i = \sigma_i\mathbf{v}_i$, $(\mathbf{X}^\top\mathbf{X})\mathbf{v}_i = \sigma_i^2\mathbf{v}_i$
  4. $\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top = \mathbf{X}$, $\mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top/N)\mathbf{U}^\top = \mathbf{S}$, $\mathbf{U}^\top\mathbf{X} = \mathbf{\Sigma}\mathbf{V}^\top$
  5. `break`의 8개 조건 조합별 $\hat{\lambda}_1$, $\|\mathbf{X}-\hat{\mathbf{X}}\|_F^2$, $\|\mathbf{Z}-\hat{\mathbf{Z}}\|_F^2$
  6. `tune`의 모든 각도 $\theta\in\{0,5,\dots,90\}$에서 불변량 $\frac{1}{N}(\|\mathbf{X}^\top\mathbf{q}_1\|^2+\|\mathbf{X}^\top\mathbf{q}_2\|^2)=10$ 및 목표 달성 각도($0^\circ$, $45^\circ$) 검증.
