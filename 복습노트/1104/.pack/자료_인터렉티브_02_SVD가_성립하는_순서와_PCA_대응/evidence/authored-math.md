# SVD가 성립하는 순서와 PCA 대응

1단계에서 XXᵀ의 첫 고윳값 μ₁을 구한 뒤, 2단계 특잇값 σ₁은 어떻게 정해질까요?

XXᵀ = U(ΣΣᵀ)Uᵀ이므로 대각 성분은 σᵢ² = μᵢ예요. 따라서 특잇값은 루트를 씌운 σ₁ = √μ₁입니다.

특잇값에 루트를 빼고 XXᵀ의 고윳값 μᵢ를 Σ에 그대로 넣으면, σ₁²/N으로 계산한 분산은 어떻게 될까요?

Σ에 μ₁을 그대로 넣으면 ΣΣᵀ/N의 대각 원소가 μ₁²/N이 되어 실제 분산 μ₁/N보다 μ₁배 부풀어 올라요.

루트 누락

XXᵀ의 고윳값 μᵢ가 아니라 √μᵢ를 특잇값 Σ에 넣어야 해요.

N으로 나누기 누락

특잇값 제곱 σᵢ²을 표본 수 N으로 나눠야 공분산 고윳값(분산) λᵢ가 돼요.

중심화 누락

각 행의 평균이 0이어야 (1/N)XXᵀ가 공분산 행렬 S와 일치해요.

고정된 중심화 데이터 행렬 $\mathbf X \in \mathbb R^{2\times 4}$가 주어졌어요. $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$를 미리 가정하지 않고, 대칭행렬의 고유분해(스펙트럼 정리)에서 출발해 정규직교 행렬 $\mathbf V, \mathbf U$와 특잇값 $\mathbf\Sigma$를 차례로 구성해요.

대칭행렬 $\mathbf X^\top\mathbf X$는 정규직교 고유벡터 $\mathbf v_1,\dots,\mathbf v_4$가 항상 존재하고, $\mathbf v^\top(\mathbf X^\top\mathbf X)\mathbf v=\|\mathbf X\mathbf v\|^2\ge 0$이므로 고윳값은 모두 $\mu_i\ge 0$이에요.

대칭행렬 XᵀX

$\mathbf X^\top\mathbf X$

1단계 · Xvᵢ의 직교성과 길이

$\mathbf X^\top\mathbf X\mathbf v_i=\mu_i\mathbf v_i$를 만족하는 정규직교 축 $\mathbf v_i$를 $\mathbf X$에 통과시키면 어떤 성질이 나올까요?

서로 다른 Xvᵢ와 Xvⱼ의 내적은 0이고, 길이는 √μᵢ가 돼요

$\begin{aligned}(\mathbf X\mathbf v_i)^\top(\mathbf X\mathbf v_j)&=\mathbf v_i^\top(\mathbf X^\top\mathbf X\mathbf v_j)\\ &=\mu_j(\mathbf v_i^\top\mathbf v_j)=0\ (i\ne j)\\ \|\mathbf X\mathbf v_i\|&=\sqrt{\mu_i}=:\sigma_i\end{aligned}$

$\mathbf v_i^\top\mathbf v_j=0$($i\ne j$)과 $\mathbf v_i^\top\mathbf v_i=1$을 내적 식에 그대로 대입하면 출력 벡터도 자동으로 직교하고 길이가 $\sqrt{\mu_i}$로 정해져요.

2단계 · 왼쪽 특이벡터 uᵢ 정의

직교하는 출력 벡터 $\mathbf X\mathbf v_i$($\sigma_i>0$)로 정규직교 열벡터 $\mathbf u_i$를 만들려면 무엇으로 나눠야 할까요?

자기 길이인 σᵢ = √μᵢ로 나눠 단위벡터 uᵢ를 정의해요

$\begin{aligned}\mathbf u_i &:= \frac{\mathbf X\mathbf v_i}{\sigma_i}\\ \mathbf X\mathbf v_i &= \sigma_i\mathbf u_i\end{aligned}$

이미 서로 직교하는 $\mathbf X\mathbf v_i$를 자기 길이 $\sigma_i$로 나누면 길이가 1이 되어 자동으로 정규직교 행렬 $\mathbf U$의 열이 돼요.

3단계 · 행렬 분해 X = UΣVᵀ 완성

$\sigma_i>0$인 열의 $\mathbf X\mathbf v_i=\sigma_i\mathbf u_i$와 나머지 열의 $\mathbf X\mathbf v_i=\mathbf 0$($\sigma_i=0$)을 모아 쓴 $\mathbf X\mathbf V=\mathbf U\mathbf\Sigma$에서 $\mathbf X$만 남기려면 어느 쪽에 무엇을 곱할까요?

양변 오른쪽에 Vᵀ를 곱해 VVᵀ = I로 소거해요

$\begin{aligned}\mathbf X\mathbf V\mathbf V^\top &= \mathbf U\mathbf\Sigma\mathbf V^\top\\ \mathbf X &= \mathbf U\mathbf\Sigma\mathbf V^\top\end{aligned}$

$\mathbf V$는 $4\times 4$ 직교행렬이므로 $\mathbf V\mathbf V^\top=\mathbf I_4$이 되어 $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$가 순환논리 없이 증명돼요.

4단계 · 공분산 S = (1/N)XXᵀ에 대입해 PCA 읽기

증명한 $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$를 공분산 식 $\mathbf S=\frac{1}{N}\mathbf X\mathbf X^\top$에 넣으면 무엇이 사라지고 무엇이 남을까요?

가운데 VᵀV = I가 사라지고 U(ΣΣᵀ/N)Uᵀ가 남아 λᵢ = σᵢ²/N을 얻어요

$\begin{aligned}\mathbf S &= \mathbf U\left(\frac{\mathbf\Sigma\mathbf\Sigma^\top}{4}\right)\mathbf U^\top\\ \lambda_1&=\frac{16}{4}=4,\; \lambda_2=\frac{4}{4}=1\end{aligned}$

공분산 행렬 $\mathbf S=\mathbf P\mathbf\Lambda\mathbf P^\top$와 구조가 같아 $\mathbf U$가 주성분 축이고 대각 원소 $\sigma_i^2/N$이 각 축의 분산 $\lambda_i$가 돼요.

$\begin{aligned}\mathbf S&=\frac{1}{4}\mathbf X\mathbf X^\top\\ \lambda_1&=\frac{16}{4}=4,\quad \lambda_2=\frac{4}{4}=1\end{aligned}$

고정된 중심화 데이터 행렬 $\mathbf X \in \mathbb R^{2\times 3}$가 주어졌어요. $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$를 미리 가정하지 않고, 대칭행렬의 고유분해(스펙트럼 정리)에서 출발해 정규직교 행렬 $\mathbf V, \mathbf U$와 특잇값 $\mathbf\Sigma$를 차례로 구성해요.

대칭행렬 $\mathbf X^\top\mathbf X$는 정규직교 고유벡터 $\mathbf v_1,\dots,\mathbf v_3$가 항상 존재하고, $\mathbf v^\top(\mathbf X^\top\mathbf X)\mathbf v=\|\mathbf X\mathbf v\|^2\ge 0$이므로 고윳값은 모두 $\mu_i\ge 0$이에요.

$\mathbf V$는 $3\times 3$ 직교행렬이므로 $\mathbf V\mathbf V^\top=\mathbf I_3$이 되어 $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$가 순환논리 없이 증명돼요.

$\begin{aligned}\mathbf S &= \mathbf U\left(\frac{\mathbf\Sigma\mathbf\Sigma^\top}{3}\right)\mathbf U^\top\\ \lambda_1&=\frac{36}{3}=12,\; \lambda_2=\frac{12}{3}=4\end{aligned}$

$\begin{aligned}\mathbf S&=\frac{1}{3}\mathbf X\mathbf X^\top\\ \lambda_1&=\frac{36}{3}=12,\quad \lambda_2=\frac{12}{3}=4\end{aligned}$

$\begin{aligned}\mathbf X\mathbf X^\top&=\begin{bmatrix}16 & 0\\ 0 & 4\end{bmatrix}\\ \sigma_1&=4,\;\sigma_2=2\\ \lambda_1&=\frac{16}{4}=4,\;\lambda_2=\frac{4}{4}=1\end{aligned}$

XᵀX의 직교 고유벡터 V에서 출발하면 Xvᵢ의 직교성이 따라오고, 이를 정규화해 U를 정의하면 X = UΣVᵀ가 성립해요.

$\mathbf X=\begin{bmatrix}2 & -2 & 2 & -2\\ 1 & 1 & -1 & -1\end{bmatrix},\quad N=4$

각 행의 합이 0인 중심화 데이터 행렬 X에서 출발해요.

$\begin{aligned}\lambda_1^{\text{true}}&=4\\ \frac{\sigma_{1,\text{used}}^2}{4}&=\frac{4^2}{4}=4,\;\lambda_2^{\text{used}}=1\end{aligned}$

루트와 중심화가 모두 지켜져 X = UΣVᵀ와 λᵢ = σᵢ²/N이 정확히 일치해요.

$\mathbf X = \mathbf U\mathbf\Sigma\mathbf V^\top$

$\mathbf S = \frac{1}{N}\mathbf X\mathbf X^\top$

$\lambda_1\, = \frac{\sigma_1^2}{N}$
