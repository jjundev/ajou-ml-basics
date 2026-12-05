# SVD→PCA 문제풀이 실전 연습

1단계(XXᵀ 고윳값 μ₁=36)에서 4단계(PCA 분산 λ₁)로 넘어갈 때, σ₁과 λ₁은 각각 얼마가 될까요?

XXᵀ의 고윳값 μ₁=36에 루트를 씌운 σ₁=6이 특잇값이고, σ₁²/N = 36/4 = 9가 PCA 분산 λ₁이에요.

v₁의 부호만 단독으로 반전(-v₁)시키면 복원 제곱오차 ‖X - UΣṼᵀ‖²는 어떻게 될까요?

u₁과 v₁ 둘 다 같이 뒤집어야 상쇄돼요. v₁만 뒤집으면 σ₁u₁v₁ᵀ가 -σ₁u₁v₁ᵀ가 되어 오차가 (2σ₁)² = 144가 돼요.

직교 축 q₁(θ), q₂(θ)를 30°에서 0°(고유벡터 방향)로 돌리면 전체 분산 합과 변환 후 내적 (Xᵀq₁)ᵀ(Xᵀq₂)는 어떻게 바뀔까요?

직교 회전에서는 전체 분산 합 tr(S)=10이 항상 불변이고, q₁이 XXᵀ의 고유벡터가 되는 순간에만 Xᵀq₁과 Xᵀq₂가 직교(내적 0)해요.

특잇값 σᵢ를 바로 분산으로 읽기

σᵢ는 데이터 길이 단위예요. 반드시 제곱한 뒤 표본 수 N으로 나눈 σᵢ²/N이 공분산 S의 고윳값(분산) λᵢ예요.

U와 V를 따로 고유분해해 부호 어긋남

XXᵀ와 XᵀX를 따로 풀면 ± 부호가 엇갈려 UΣVᵀ ≠ X가 될 수 있어요. vᵢ = (1/σᵢ)Xᵀuᵢ로 짝을 맞춰야 해요.

PCA 좌표에서 Σ 누락

Vᵀ는 길이 1로 정규화된 상대 위치예요. 실제 주성분 좌표는 Z = UᵀX = ΣVᵀ처럼 크기 Σ를 곱해야 해요.

고정 입력은 평균 0인 중심화 데이터 행렬 $\mathbf{X}\in\mathbb{R}^{2\times 4}$이고, 구하려는 대상은 SVD 인자 $(\mathbf{U},\mathbf{\Sigma},\mathbf{V})$와 PCA 분산 $\lambda_i$·좌표 $\mathbf{Z}$예요. 먼저 작은 $2\times 2$ 대칭행렬 $\mathbf{X}\mathbf{X}^\top$의 고유분해부터 출발해요.

작은 2×2 대칭행렬 XXᵀ에서 주성분 축 U와 특잇값 제곱 ΣΣᵀ를 먼저 읽어요.

왼쪽 특이벡터 U

$\mathbf{U}$

특잇값 제곱 대각행렬 ΣΣᵀ

$\mathbf{\Sigma}\mathbf{\Sigma}^\top$

1단계 · Σ 채우기

$\mathbf{X}\mathbf{X}^\top$의 고윳값이 $\mu_1=36,\ \mu_2=4$로 나왔어요. $\mathbf{\Sigma}$를 어떻게 적을까요?

고윳값에 루트 √μᵢ를 씌워 대각선에 넣고 남는 2열은 0으로 채워요

$\mathbf{\Sigma}=\begin{bmatrix}6&0&0&0\\0&2&0&0\end{bmatrix}$

XXᵀ의 고윳값은 특잇값의 제곱(μᵢ=σᵢ²)이므로 루트를 씌우고, Σ 크기를 X와 같은 2×4로 맞춰요.

2단계 · V 짝짓기

주성분 축 $\mathbf{u}_1,\mathbf{u}_2$를 구했어요. 오른쪽 특이벡터 $\mathbf{v}_1,\mathbf{v}_2$는 어떻게 구할까요?

Xᵀuᵢ에서 크기 σᵢ만 떼어 vᵢ = (1/σᵢ)Xᵀuᵢ로 구하고 남는 2열은 직교 단위벡터로 채워요

$\begin{aligned}\mathbf{v}_1&=\tfrac{1}{2}(1,-1,1,-1)^\top\\\mathbf{v}_2&=\tfrac{1}{2}(1,1,-1,-1)^\top\end{aligned}$

Xᵀuᵢ = σᵢvᵢ 관계로 구해야 U와 V의 부호 짝이 자동으로 맞고, XᵀX의 고유벡터도 동시에 돼요.

3단계 · PCA 분산 λᵢ 읽기

표본 수 $N=4$이고 특잇값이 $\sigma_1=6,\ \sigma_2=2$예요. 각 주성분 축의 분산 $\lambda_i$는 얼마일까요?

특잇값을 제곱한 뒤 표본 수 N=4로 나눠 λᵢ = σᵢ²/N을 구해요

$\lambda_1=\frac{6^2}{4}=9,\quad \lambda_2=\frac{2^2}{4}=1$

공분산 행렬 S = (1/N)XXᵀ = U(ΣΣᵀ/N)Uᵀ이므로 대각성분 σᵢ²/N이 곧 분산 λᵢ예요.

4단계 · 주성분 좌표 Z 구하기

중심화 데이터 $\mathbf{X}$를 주성분 축 $\mathbf{U}$ 위로 사영한 새 좌표 $\mathbf{Z}$를 SVD 인자로 쓰면 무엇일까요?

Z = UᵀX = ΣVᵀ로 크기 Σ와 방향 Vᵀ를 함께 곱해요

$\begin{aligned}\mathbf{Z}&=\mathbf{U}^\top\mathbf{X}=\mathbf{\Sigma}\mathbf{V}^\top\\&=\begin{bmatrix}3&-3&3&-3\\1&1&-1&-1\end{bmatrix}\end{aligned}$

Uᵀ(UΣVᵀ)에서 UᵀU=I가 사라져 ΣVᵀ만 남아요. 각 행의 제곱 평균이 정확히 λ₁=9, λ₂=1이에요.

$\begin{aligned}\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top &= \mathbf{X}\\\lambda_1+\lambda_2 &= 9+1 = 10 = \operatorname{tr}(\mathbf{S})\end{aligned}$

$\begin{aligned}\mathbf{v}_1&=\tfrac{1}{\sqrt{2}}(1,-1,0,0)^\top\\\mathbf{v}_2&=\tfrac{1}{\sqrt{2}}(0,0,1,-1)^\top\end{aligned}$

$\begin{aligned}\mathbf{Z}&=\mathbf{U}^\top\mathbf{X}=\mathbf{\Sigma}\mathbf{V}^\top\\&=\begin{bmatrix}3\sqrt{2}&-3\sqrt{2}&0&0\\0&0&\sqrt{2}&-\sqrt{2}\end{bmatrix}\end{aligned}$

$\begin{aligned}\mathbf{X}\mathbf{X}^\top &= \begin{bmatrix}36&0\\0&4\end{bmatrix}\\\sigma_1&=6,\ \sigma_2=2 \implies \lambda_1=9,\ \lambda_2=1\end{aligned}$

XXᵀ에서 U와 μᵢ를 먼저 구하고, Σ(√μᵢ) → V(크기 떼기) → λᵢ와 Z 순서로 손풀이를 완성해요.

$\mathbf{X} = \begin{bmatrix}3&-3&3&-3\\1&1&-1&-1\end{bmatrix},\quad \text{행 평균} = (0, 0)^\top,\ N=4$

먼저 각 행의 평균이 0인지(중심화)와 크기 D=2 ≤ N=4를 확인해 XXᵀ부터 풀기로 정해요.

$\begin{aligned}\hat{\lambda}_1&=9\ (\text{정답 }9)\\\|\mathbf{X}-\hat{\mathbf{X}}\|_F^2&=0,\ \|\mathbf{Z}-\hat{\mathbf{Z}}\|_F^2=0\end{aligned}$

세 전제가 모두 지켜져 분산(9, 1)·복원(X)·좌표(ΣVᵀ)가 오차 0으로 일치해요.

$\lambda_1\, = \frac{\sigma_1^2}{N} = 9$

$\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top = \mathbf{X}$

$\mathbf{Z} = \mathbf{U}^\top\mathbf{X} = \mathbf{\Sigma}\mathbf{V}^\top$

$\begin{aligned}(\mathbf{X}^\top\mathbf{q}_1)^\top(\mathbf{X}^\top\mathbf{q}_2)&=-13.86\\\tfrac{1}{4}\|\mathbf{X}^\top\mathbf{q}_1\|^2&=7,\ \text{합}=7+3=10\end{aligned}$

q₁, q₂는 서로 직교하지만 XXᵀ의 고유벡터가 아니라서 Xᵀ를 통과한 뒤 직각이 깨졌어요(내적 ≠ 0).
