# MNIST 인코더·디코더와 차원 M 선택

M을 30에서 50으로 늘리면 복원 오차 J_M과 인코딩 곱셈 수(D·M)는 어떻게 바뀔까요?

고윳값이 내림차순(λ₁≥λ₂≥…)이라 M이 커질수록 추가로 챙기는 분산이 줄어들고, 반대로 인코딩 곱셈 수는 D·M으로 선형 증가해요.

항상 0인 테두리 픽셀이 있는 이미지에 S2 표준화(σ_d로 나누기)를 강제 적용하면 어떻게 될까요?

MNIST에서는 67/784개(패치 사례에서는 20/100개) 픽셀의 표준편차가 0이라 S2 나눗셈이 불가능해요. 그래서 S1 중심화만 적용해요.

인코더(M차원)에서 디코더(D차원)를 거쳐 M=2 2D 평면으로 바꿀 때, 공분산 S와 고유벡터 P를 다시 구해야 할까요?

S=(1/N)X_c X_cᵀ와 고유벡터 P는 M과 무관해요. 한 번 구해 둔 P에서 앞의 M개 열만 꺼내 인코더·디코더·2D 시각화에 모두 써요.

고정된 이미지 자료 행렬 X∈ℝ^(100×400), 평균 이미지 μ∈ℝ^100, 전체 고유벡터 행렬 P=[p₁,…,p_D](정규직교 p_iᵀp_j=δ_{ij}: i=j이면 1, 아니면 0)와 앞 M=30열 B∈ℝ^(100×30)이 주어졌어요. 중심화 이미지는 x_{n,c}=x_n−μ, 복원 중심화는 x̃_{n,c}=x̃_n−μ, j번째 축 좌표는 z_{n,j}=p_jᵀx_{n,c}(j=1,…,D)예요. 지금 조립할 대상은 상위 M개 코드 z∈ℝ^30와 복원 x̃∈ℝ^100이고, 도구는 정규직교성 PᵀP=I와 S1 중심화예요.

인코더는 D차원 중심화 이미지를 M차원 코드로 줄이고, 디코더는 M차원 코드를 다시 D차원으로 펼쳐 평균 μ를 더해요.

Bᵀ (30×100)

$\mathbf{B}^\top$

B (100×30)

$\mathbf{B}$

MNIST에서 S2 생략 이유

Drill #1과 달리 이미지 PCA에서 S2 표준화(각 픽셀을 표준편차 σ_d로 나누기)를 빼는 이유는 무엇일까요?

테두리 20/100개 픽셀이 모든 이미지에서 항상 0이라 σ_d = 0으로 나누게 돼요

$\begin{aligned}\sigma_d&=0\;(20/100\text{ 픽셀})\\(x_{n,d}-\mu_d)/\sigma_d&=0/0\;\text{(정의 불가)}\end{aligned}$

모든 이미지의 테두리가 검정(0)이면 표준편차가 0이어서 S2에서 0으로 나누기가 발생해요. 게다가 모든 픽셀은 이미 [0, 1] 같은 단위라 S1 중심화만으로 충분해요.

J_M = 버린 고윳값 합 유도

실측 복원 오차 J_M = (1/N)∑‖x_n − x̃_n‖²이 왜 버린 고윳값의 합 ∑_{j=M+1}^D λ_j와 정확히 같을까요?

μ를 소거하면 잔차는 버린 축 합 ∑_{j>M} z_{n,j}p_j이고, 직교 소거(p_iᵀp_j=δ_{ij})와 (1/N)∑_n z_{n,j}² = p_jᵀSp_j = λ_j로 ∑_{j>M} λ_j가 돼요

$\begin{aligned}\mathbf{x}_n-\tilde{\mathbf{x}}_n&=\mathbf{x}_{n,c}-\tilde{\mathbf{x}}_{n,c}=\sum_{j>M}z_{n,j}\mathbf{p}_j\\\|\mathbf{x}_n-\tilde{\mathbf{x}}_n\|^2&=\sum_{j>M}z_{n,j}^2\;(\mathbf{p}_i^\top\mathbf{p}_j=\delta_{ij})\\\tfrac{1}{N}\textstyle\sum_n z_{n,j}^2&=\mathbf{p}_j^\top\mathbf{S}\mathbf{p}_j=\lambda_j\\J_M&=\sum_{j=M+1}^{D}\lambda_j\end{aligned}$

평균 μ가 상쇄된 뒤 전체 고유기저 전개(j=1..D)에서 앞 M항을 빼면 버린 축 j>M만 남아요. 정규직교성 p_iᵀp_j=δ_{ij}로 교차항이 0이 되고, z_{n,j}=p_jᵀx_{n,c}를 제곱 평균 내면 p_jᵀSp_j=λ_j이므로 J_M은 버린 고윳값 합과 정확히 같아요.

M 변경 시 고유분해 재사용

M = 10, 30, 50, 70, 90을 비교할 때 공분산 S와 np.linalg.eigh(S)를 M마다 다시 계산해야 할까요?

S와 고유벡터 P는 M과 무관하므로 한 번만 구하고 앞의 M열(P[:, :M])만 잘라 써요

$\begin{aligned}\mathbf{S}&=\tfrac{1}{N}\mathbf{X}_c\mathbf{X}_c^\top\;(\text{M과 무관})\\\mathbf{B}_M&=\mathbf{P}_{:,1:M}\in\mathbb{R}^{100\times M}\end{aligned}$

공분산과 고유분해는 원자료 X_c만으로 결정돼요. 내림차순 정렬된 P에서 앞의 M개 열만 슬라이싱하면 모든 M을 즉시 비교할 수 있어요.

$\begin{aligned}M&=30:\;J_{30}=2.5,\;\text{보존 분산}=75\%\\\text{곱셈 수}&=100\times 30=3000\;(\text{장당})\end{aligned}$

고정된 이미지 자료 행렬 X∈ℝ^(784×60000), 평균 이미지 μ∈ℝ^784, 전체 고유벡터 행렬 P=[p₁,…,p_D](정규직교 p_iᵀp_j=δ_{ij}: i=j이면 1, 아니면 0)와 앞 M=50열 B∈ℝ^(784×50)이 주어졌어요. 중심화 이미지는 x_{n,c}=x_n−μ, 복원 중심화는 x̃_{n,c}=x̃_n−μ, j번째 축 좌표는 z_{n,j}=p_jᵀx_{n,c}(j=1,…,D)예요. 지금 조립할 대상은 상위 M개 코드 z∈ℝ^50와 복원 x̃∈ℝ^784이고, 도구는 정규직교성 PᵀP=I와 S1 중심화예요.

Bᵀ (50×784)

B (784×50)

테두리 67/784개 픽셀이 모든 이미지에서 항상 0이라 σ_d = 0으로 나누게 돼요

$\begin{aligned}\sigma_d&=0\;(67/784\text{ 픽셀})\\(x_{n,d}-\mu_d)/\sigma_d&=0/0\;\text{(정의 불가)}\end{aligned}$

$\begin{aligned}\mathbf{S}&=\tfrac{1}{N}\mathbf{X}_c\mathbf{X}_c^\top\;(\text{M과 무관})\\\mathbf{B}_M&=\mathbf{P}_{:,1:M}\in\mathbb{R}^{784\times M}\end{aligned}$

$\begin{aligned}M&=50:\;J_{50}=9.2455,\;\text{보존 분산}=82.5\%\\\text{곱셈 수}&=784\times 50=39200\;(\text{장당})\end{aligned}$

$\begin{gathered}\underbrace{7.5}_{\sum_{j=1}^{30}\lambda_j}+\underbrace{2.5}_{J_{30}=\sum_{j>30}\lambda_j}=10=\operatorname{tr}(\mathbf{S})\\\Delta J_{10}=J_{20}-J_{30}=1.5\;(15\%\text{ of tr})\\\text{비용}=100\cdot30=3000\;(\text{곱셈/장})\end{gathered}$

M=30에서 복원 오차는 J_M=2.5(보존 분산 75%), 장당 인코딩 곱셈은 3000회예요. 직전 +10차원 오차 감소폭 ΔJ₁₀=J_{M−10}−J_M=1.5(전체 분산 tr(S) 대비 15%)은 갈수록 줄어드는데 비용 D·M은 직선으로 커져요.

$\begin{aligned}\mathbf{p}_1^{\mathrm{now}}&=+\mathbf{p}_1\\z_1^{\mathrm{now}}(0)&\approx-2.11,\;z_1^{\mathrm{now}}(1)\approx2.09\\\tilde{\mathbf{x}}&=\boldsymbol{\mu}+(+\mathbf{p}_1)(+z_1)+\cdots\end{aligned}$

S1 중심화만으로 숫자 0(파랑)과 1(빨강)이 z₁ 축에서 깔끔히 갈라져요. 아래 토글로 S2 강제와 p₁ 부호 반전을 비교해 보세요.

$\text{유한 전처리 픽셀 수}\, = 100$

$z_1^{\mathrm{now}}\, = +\mathbf{p}_1^\top(\mathbf{x}-\boldsymbol{\mu})$

$\tilde{\mathbf{x}}_{\mathrm{now}}\, = \boldsymbol{\mu}+\mathbf{B}\mathbf{z}$

$\mathbf{X}\in\mathbb{R}^{100\times 400},\quad x_{n,d}\in[0,1]$

이미지 한 장을 길이 100인 열벡터 x로 펼쳐 D×N 행렬 X를 만들어요. 모서리 20개 픽셀은 모든 이미지에서 항상 0이에요.

$\begin{aligned}\mathbf{z}&=\mathbf{B}^\top(\mathbf{x}-\boldsymbol{\mu})\in\mathbb{R}^{30},\quad \tilde{\mathbf{x}}=\boldsymbol{\mu}+\mathbf{B}\mathbf{z}\\J_{30}&=\sum_{j=31}^{100}\lambda_j=2.5\end{aligned}$

가운데 작업대에서 인코더·디코더의 행렬 차원, MNIST에서 S2 표준화를 빼는 이유, 그리고 실측 오차 J_M이 버린 고윳값 합과 같은 이유를 단계별로 조립해 보세요.
