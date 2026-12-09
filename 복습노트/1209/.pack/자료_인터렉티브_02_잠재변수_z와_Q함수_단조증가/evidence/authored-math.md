# 잠재변수 z와 Q 함수·로그우도 단조 증가

잠재변수 z를 숨긴 3D 데이터(N=1500)에 EM을 45회 반복하면 로그우도 L과 숨겨진 z 복원 정확도는 어떻게 될까요?

EM은 매 반복마다 L을 단조 증가시키며 45회 만에 π=[0.487, 0.307, 0.206] ≈ 참 [0.5, 0.3, 0.2]과 96.7% 정확도를 달성해요(p.18).

기준점 π₁⁽ᵗ⁾=0.2에서 M-step 최적점 부근 π₁=0.45로 이동하면 하한 B(π₁|π₁⁽ᵗ⁾)와 실제 로그우도 L(π₁)은 어떻게 바뀔까요?

KL(r ∥ p(z|x,θ)) ≥ 0이므로 하한 B=Q+H는 항상 L 이하에 머물고, argmax Q로 옮기면 L이 반드시 단조 증가해요.

E-step 사후확률 rₙₖ=p(z|x,θ⁽ᵗ⁾) 대신 균등 분포 q=0.5를 고정하면 기준점 θ=θ⁽ᵗ⁾에서 KL 발산은 어떻게 될까요?

KL(q ∥ p(z|x,θ⁽ᵗ⁾)) = 0은 q가 정확한 사후확률 rₙₖ일 때만 성립해요. 균등 q=0.5를 쓰면 접점이 깨져요.

관측 데이터 X={x₁,…,x_N}만 주어지고 어느 가우시안에서 왔는지 나타내는 원-핫 잠재변수 zₙₖ∈{0,1}는 숨겨져 있어요. 완전 로그우도 log p(x,z|θ)에서 숨겨진 zₙₖ를 E-step 사후확률 rₙₖ로 바꿔 Q(θ|θ⁽ᵗ⁾)를 만들고, 닫힌형 M-step을 유도해요.

숨겨진 0/1 지시자 zₙₖ를 사후 기댓값 rₙₖ=p(zₙ=k|xₙ,θ⁽ᵗ⁾)로 바꾸면 log 안의 합(∑)이 사라져 각 성분 k를 독립적으로 미분할 수 있어요.

rₙₖ = p(zₙ=k | xₙ, θ⁽ᵗ⁾)

$r_{nk}$

πₖ N(xₙ | μₖ, Σₖ)

$\pi_k \mathcal{N}(\mathbf{x}_n \mid \boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k)$

Q 함수에서 혼합비 πₖ 항과 가우시안 항을 분리하세요.

log(πₖ N(xₙ|μₖ,Σₖ))를 펼쳤을 때 올바른 분리는?

∑ₙ∑ₖ rₙₖ log πₖ + ∑ₙ∑ₖ rₙₖ log N(xₙ|μₖ,Σₖ)

$\begin{aligned}Q(\theta\mid\theta^{(t)}) &= \sum_{k=1}^K N_k\log\pi_k\\ &+ \sum_{n,k} r_{nk}\log\mathcal{N}_k(\mathbf{x}_n)\end{aligned}$

곱의 로그는 합으로 쪼개지므로 πₖ와 (μₖ, Σₖ)를 서로 독립된 문제로 각각 닫힌형 최대화할 수 있어요.

M-step이 로그우도 L(θ)를 단조 증가시키는 이유를 고르세요.

θ⁽ᵗ⁺¹⁾ = argmax Q(θ|θ⁽ᵗ⁾)를 선택하면 L(θ⁽ᵗ⁺¹⁾) ≥ L(θ⁽ᵗ⁾)가 보장되는 근거는?

L(θ) = Q(θ|θ⁽ᵗ⁾) + H(r) + KL(r ∥ p(z|x,θ)) 이고 KL ≥ 0

$\begin{aligned}\mathcal{L}(\theta^{(t+1)}) &\ge Q(\theta^{(t+1)}\mid\theta^{(t)})+H(r)\\ &\ge Q(\theta^{(t)}\mid\theta^{(t)})+H(r)\\ &= \mathcal{L}(\theta^{(t)})\end{aligned}$

θ⁽ᵗ⁾에서 KL=0으로 접하는 하한 Q+H를 최대화하므로, 새로운 θ⁽ᵗ⁺¹⁾에서 실제 L은 하한 이상으로 반드시 올라가요.

$검산 (p.17 기준): Q(θ⁽ᵗ⁾|θ⁽ᵗ⁾) = −12589.7 ≤ L(θ⁽ᵗ⁾) = −11949.3이며, 1D 사례에서도 Q+H = -7.64 = L(-7.64) (KL=0)이 성립해요.$

$z_n \sim \operatorname{Categorical}(\boldsymbol{\pi}),\qquad \mathbf{x}_n \sim \mathcal{N}(\boldsymbol{\mu}_{z_n}, \boldsymbol{\Sigma}_{z_n})$

실습 p.15의 Colab 3D 산점도예요. 왼쪽은 생성 출처 z가 색으로 보이는 완전 데이터 (x,z), 오른쪽은 우리가 실제로 관측하는 z가 숨겨진 회색 점 x예요.

$\mathcal{L}(0.2) = -7.636 = \underbrace{Q(0.2\mid 0.2) + H(r)}_{-7.636} + \underbrace{\mathrm{KL}}_{0}$

기준점 π₁=0.2에서는 KL=0이라 하한 B=Q+H가 실제 L(π₁)에 정확히 접해요. 이제 슬라이더를 π₁*=0.46로 옮겨 M-step 최대화를 확인해 보세요.

$B(0.2\mid 0.2) = -7.636,\quad \mathcal{L}_{\text{표시}} = -7.636,\quad \mathrm{KL} = 0$

올바른 혼합 로그우도와 E-step 사후확률 rₙₖ를 쓰면 θ=θ⁽ᵗ⁾에서 KL=0으로 정확히 접해요.

$\mathcal{L}(\theta^{(t)}) = \sum_n \log\!\Big(\sum_k \pi_k \mathcal{N}_k\Big) = -7.636$

$\mathrm{KL}\big(q \parallel p(z\mid x,\theta^{(t)})\big) = 0$

$B(\theta^{(t)}\mid\theta^{(t)}) = Q + H(q) = \mathcal{L}(\theta^{(t)})$

$Q(0.2\mid 0.2) + H(r) = -8.213 + 0.576 = -7.636 = \mathcal{L}(0.2)$

오른쪽 수식 조립 단계에서 숨겨진 zₙₖ를 rₙₖ로 치환해 Q 함수를 만들고, 단조 증가 근거를 완성해 보세요.
