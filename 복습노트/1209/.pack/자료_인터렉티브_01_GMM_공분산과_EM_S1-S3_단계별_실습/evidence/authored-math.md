# GMM 공분산과 EM S1–S3 단계별 실습

S1 초기화에서 첫 E-step(S2)을 거쳐 첫 M-step(S3)을 수행하면 로그우도 L은 어떻게 바뀔까요?

M-step은 고정된 책임도 rₙₖ 아래 Q 함수를 최대화하므로 로그우도 L(θ)가 초기값보다 반드시 크거나 같아져요.

Var(x₁)=2.0, Var(x₂)=1.0에서 상관계수 ρ를 0에서 0.8로 높이면 타원과 trace(Σ)는 어떻게 바뀔까요?

비대각 성분 Cov(x₁,x₂)가 커지면 타원이 기울고 두 고유값의 차이가 벌어지지만, 대각합 λ₁+λ₂ = Var(x₁)+Var(x₂)는 변하지 않아요.

두 군집(원형 6점 + 기울어진 직선 10점)에 K=1 단일 가우시안(p.8)을 쓰면 로그우도 L은 어떻게 될까요?

16점 실습에서 K=2 EM 수렴 우도는 −36.51이지만 K=1 단일 가우시안은 −49.51로 설명력이 크게 떨어져요.

고정된 관측 데이터 X={x₁,…,x_N} (N=16)과 현재 모수 θ⁽ᵗ⁾={μₖ, Σₖ, πₖ}가 주어졌어요. 먼저 E-step에서 각 점의 책임도 rₙₖ를 구하고, 다음 M-step에서 rₙₖ를 고정한 채 새로운 평균 μₖ, 공분산 Σₖ, 혼합비 πₖ를 계산해요.

분자는 성분 k의 가중 밀도 πₖ N(xₙ|μₖ,Σₖ), 분모는 모든 성분 j=1…K의 합이라서 각 점마다 ∑ₖ rₙₖ = 1이 보장돼요.

πₖ N(xₙ | μₖ, Σₖ)

$\pi_k \mathcal{N}(\mathbf{x}_n \mid \boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k)$

∑ⱼ πⱼ N(xₙ | μⱼ, Σⱼ)

$\sum_{j=1}^K \pi_j \mathcal{N}(\mathbf{x}_n \mid \boldsymbol{\mu}_j, \boldsymbol{\Sigma}_j)$

M-step에서 새 평균 μₖ를 구할 때 나눗셈 분모를 고르세요.

유효 표본수 Nₖ = ∑ₙ rₙₖ를 정의했을 때, 새 평균 μₖ의 올바른 식은?

μₖ = (1 / Nₖ) ∑ₙ rₙₖ xₙ (가중평균)

$\begin{aligned}\boldsymbol{\mu}_k^{\text{new}} &= \frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n,\\ N_k &= \sum_{n=1}^N r_{nk}\end{aligned}$

각 점이 지분 rₙₖ만큼 기여하므로 가중치 총합 Nₖ로 나눠야 성분 k의 무게중심이 돼요. 첫 M-step에서 N₁=9.96, N₂=6.04이에요.

M-step의 공분산 Σₖ와 혼합비 πₖ를 완성하세요.

방금 구한 새 평균 μₖ와 Nₖ로 Σₖ, πₖ를 갱신하는 식은?

Σₖ = (1/Nₖ)∑ₙ rₙₖ(xₙ−μₖ)(xₙ−μₖ)ᵀ,  πₖ = Nₖ/N

$\begin{aligned}\boldsymbol{\Sigma}_k^{\text{new}} &= \frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{d}_{nk}\mathbf{d}_{nk}^\top\\ \mathbf{d}_{nk}&=\mathbf{x}_n-\boldsymbol{\mu}_k,\;\pi_k^{\text{new}}=\frac{N_k}{N}\end{aligned}$

공분산은 새 평균 μₖ 기준 편차 외적을 rₙₖ로 가중평균하고, 혼합비 πₖ는 전체 N 중 성분 k의 유효 지분 Nₖ/N으로 갱신해요. 첫 M-step에서 π=[0.62, 0.38]이에요.

$검산: N₁ + N₂ = 9.96 + 6.04 = 16 = N이고, π₁ + π₂ = 1 = 1이 항상 성립해요.$

고정된 관측 데이터 X={x₁,…,x_N} (N=4)과 현재 모수 θ⁽ᵗ⁾={μₖ, Σₖ, πₖ}가 주어졌어요. 먼저 E-step에서 각 점의 책임도 rₙₖ를 구하고, 다음 M-step에서 rₙₖ를 고정한 채 새로운 평균 μₖ, 공분산 Σₖ, 혼합비 πₖ를 계산해요.

각 점이 지분 rₙₖ만큼 기여하므로 가중치 총합 Nₖ로 나눠야 성분 k의 무게중심이 돼요. 첫 M-step에서 N₁=2, N₂=2이에요.

공분산은 새 평균 μₖ 기준 편차 외적을 rₙₖ로 가중평균하고, 혼합비 πₖ는 전체 N 중 성분 k의 유효 지분 Nₖ/N으로 갱신해요. 첫 M-step에서 π=[0.5, 0.5]이에요.

$검산: N₁ + N₂ = 2 + 2 = 4 = N이고, π₁ + π₂ = 1 = 1이 항상 성립해요.$

$\mathcal{L}(\theta) = \sum_{n=1}^{16} \log\!\Big(0.5\,\mathcal{N}_1(\mathbf{x}_n) + 0.5\,\mathcal{N}_2(\mathbf{x}_n)\Big) = -67.5$

S1(p.9): 두 가우시안을 μ₁=[-2,-1]ᵀ, μ₂=[2,2]ᵀ, Σ=I, π=[0.5,0.5]로 초기화해요.

$\boldsymbol{\Sigma} = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix},\quad \operatorname{tr}(\boldsymbol{\Sigma}) = 1 + 1 = 1 + 1 = 2$

비대각 Cov=0이라 타원이 x₁·x₂ 좌표축에 나란하게 정렬돼요(p.7 round/wide 사례). ρ를 움직여 기울기를 만들어 보세요.

$\mathcal{L}_{\text{현재}} = -36.51,\qquad \mathcal{L}_{K=2,\text{전체}\Sigma} = -36.51,\qquad \Delta\mathcal{L} = 0$

모든 전제가 유지돼 두 가우시안이 원형·직선 클러스터를 정확히 분리하고 L=-36.51을 달성해요.

$L(\theta) > \mathcal{L}_{K=1}=-49.51$

$\Sigma_2(1,2) = 2.37$

$\|\boldsymbol{\mu}_1-\boldsymbol{\mu}_2\| = 2$

$N_1 = 9.96,\; N_2 = 6.04,\quad \pi_1 = \frac{9.96}{16} = 0.62$

오른쪽 수식 조립 단계를 따라 E-step 베이즈 정규화와 M-step 가중평균 공식을 완성해 보세요.
