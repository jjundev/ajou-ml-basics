# SVD 손풀이 짝짓기와 저랭크 근사

AAᵀ와 AᵀA의 고유벡터를 따로 구해 v₁의 부호만 반대로 고르면 복원 UΣVᵀ는 어떻게 될까요?

v₁의 부호만 뒤집어 v₁' = −v₁로 쓰면 Av₁' = −σ₁u₁이 되어 첫 겹 σ₁u₁(v₁')ᵀ가 −σ₁u₁v₁ᵀ로 반전돼요. 그래서 복원 제곱오차가 4σ₁²만큼 커져요.

전체 SVD를 완성한 뒤 5단계에서 첫 겹(랭크-1)만 남기면 전체 제곱오차 ‖A − A₁‖_F²는 얼마가 될까요?

u₂, v₂가 단위벡터라 잔차 겹 σ₂u₂v₂ᵀ의 원소 제곱합은 정확히 σ₂²(사례 1은 9, 사례 2는 4)이에요.

고정 입력 행렬 A (2×3)의 특잇값 분해 A=UΣVᵀ를 손으로 구해요. 구할 대상은 직교행렬 U(2×2), 대각 특잇값 행렬 Σ(2×3), 직교행렬 V(3×3)이고, 계산 도구로 크기가 작은 2×2 대칭행렬 AAᵀ를 먼저 써요.

2×2 대칭행렬 AAᵀ의 정규직교 고유벡터를 고윳값이 큰 순서로 세우면 U의 열(u₁=(1, 0)ᵀ, u₂=(0, 1)ᵀ)이 되고, 고윳값이 특잇값의 제곱 σᵢ²이에요.

왼쪽 특이벡터 U (2×2)

$\mathbf{U}$

ΣΣᵀ (2×2, 대각 σᵢ²)

$\mathbf{\Sigma}\mathbf{\Sigma}^\top$

오른쪽 특이벡터 짝짓기

AAᵀ에서 u₁=(1, 0)ᵀ, u₂=(0, 1)ᵀ와 σ₁=6, σ₂=3를 구했어요. 짝이 맞는 v₁, v₂는 어떻게 구할까요?

vᵢ = Aᵀuᵢ / σᵢ로 uᵢ에서 직접 계산해 부호를 맞춰요

$\begin{aligned}\mathbf{v}_1&=\frac{1}{6}\begin{bmatrix}4&2\\2&-2\\4&-1\end{bmatrix}\begin{bmatrix}1\\0\end{bmatrix}\\&=\tfrac{1}{3}(2,1,2)^\top\\\mathbf{v}_2&=\tfrac{1}{3}(2,-2,-1)^\top\end{aligned}$

Aᵀ = VΣᵀUᵀ 양변 오른쪽에 U를 곱하면 UᵀU = I₂라 AᵀU = VΣᵀ이고, i번째 열을 읽으면 Aᵀuᵢ = σᵢvᵢ예요(σᵢ > 0일 때 나눠 vᵢ를 구해요). uᵢ에서 바로 뽑아야 부호가 정확히 짝지어져요.

남은 직교 열 보충

양의 특잇값은 2개뿐이지만 V는 3×3 정방 직교행렬이어야 해요. 남은 열은 어떻게 채울까요?

v₁, v₂에 모두 수직인 단위벡터(영공간 Av = 0)를 구해 마지막 열을 채워요

$\begin{aligned}\mathbf{v}_3&=\tfrac{1}{3}(1,2,-2)^\top\\\mathbf{A}\mathbf{v}_k&=\mathbf{0}\;(k>2),\quad \mathbf{V}^\top\mathbf{V}=\mathbf{I}_{3}\end{aligned}$

A의 행은 v₁, v₂의 선형결합이라 둘에 수직인 벡터는 자동으로 Av = 0을 만족해요. 지금은 남은 열이 v₃ 하나뿐이지만, N≥4처럼 남은 열이 2개 이상이면 보충 열끼리도 직교해야 VᵀV = I_N이 성립해요.

랭크-1 근사와 제곱오차

첫 겹만 남긴 랭크-1 근사 A₁ = σ₁u₁v₁ᵀ의 전체 제곱오차 ‖A − A₁‖_F²는 무엇과 같을까요?

버린 특잇값 제곱 σ₂² = 9

$\begin{aligned}\mathbf{A}_1&=\sigma_1\mathbf{u}_1\mathbf{v}_1^\top\\&=\begin{bmatrix}4&2&4\\0&0&0\end{bmatrix}\\\|\mathbf{A}-\mathbf{A}_1\|_F^2&=\sigma_2^2=3^2=9\end{aligned}$

u₂, v₂가 단위벡터(‖u₂‖=‖v₂‖=1)라 잔차 겹 σ₂u₂v₂ᵀ의 원소 제곱합은 σ₂²‖u₂‖²‖v₂‖² = σ₂²이에요(버린 겹이 여럿이면 겹끼리 직교해 각 σᵢ²을 더해요).

$\begin{aligned}\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top&=\mathbf{A},\quad \mathbf{A}\mathbf{v}_3=(0,0)^\top\\\|\mathbf{A}-\mathbf{A}_1\|_F^2&=4+4+1=9=\sigma_2^2\end{aligned}$

고정 입력 행렬 X (2×4)의 특잇값 분해 X=UΣVᵀ를 손으로 구해요. 구할 대상은 직교행렬 U(2×2), 대각 특잇값 행렬 Σ(2×4), 직교행렬 V(4×4)이고, 계산 도구로 크기가 작은 2×2 대칭행렬 XXᵀ를 먼저 써요.

2×2 대칭행렬 XXᵀ의 정규직교 고유벡터를 고윳값이 큰 순서로 세우면 U의 열(u₁=(1, 1)ᵀ/√2, u₂=(1, −1)ᵀ/√2)이 되고, 고윳값이 특잇값의 제곱 σᵢ²이에요.

XXᵀ에서 u₁=(1, 1)ᵀ/√2, u₂=(1, −1)ᵀ/√2와 σ₁=4, σ₂=2를 구했어요. 짝이 맞는 v₁, v₂는 어떻게 구할까요?

vᵢ = Xᵀuᵢ / σᵢ로 uᵢ에서 직접 계산해 부호를 맞춰요

$\begin{aligned}\mathbf{v}_1&=\frac{1}{4\sqrt2}\begin{bmatrix}2&2\\-2&-2\\1&-1\\-1&1\end{bmatrix}\begin{bmatrix}1\\1\end{bmatrix}\\&=\tfrac{1}{\sqrt2}(1,-1,0,0)^\top\\\mathbf{v}_2&=\tfrac{1}{\sqrt2}(0,0,1,-1)^\top\end{aligned}$

Xᵀ = VΣᵀUᵀ 양변 오른쪽에 U를 곱하면 UᵀU = I₂라 XᵀU = VΣᵀ이고, i번째 열을 읽으면 Xᵀuᵢ = σᵢvᵢ예요(σᵢ > 0일 때 나눠 vᵢ를 구해요). uᵢ에서 바로 뽑아야 부호가 정확히 짝지어져요.

양의 특잇값은 2개뿐이지만 V는 4×4 정방 직교행렬이어야 해요. 남은 열은 어떻게 채울까요?

v₁, v₂에 수직이면서 서로도 직교하는 단위벡터(영공간 Xv = 0의 정규직교 기저)로 채워요

$\begin{aligned}\mathbf{v}_3&=\tfrac{1}{\sqrt2}(1,1,0,0)^\top\\\mathbf{v}_4&=\tfrac{1}{\sqrt2}(0,0,1,1)^\top\\\mathbf{X}\mathbf{v}_k&=\mathbf{0}\;(k>2),\quad \mathbf{V}^\top\mathbf{V}=\mathbf{I}_{4}\end{aligned}$

X의 행은 v₁, v₂의 선형결합이라 둘에 수직인 벡터는 자동으로 Xv = 0을 만족해요. 남은 열이 2개(v₃, v₄)이므로 보충 열끼리도 직교(v₃ᵀv₄ = 0)해야 VᵀV = I₄가 성립해요.

첫 겹만 남긴 랭크-1 근사 X₁ = σ₁u₁v₁ᵀ의 전체 제곱오차 ‖X − X₁‖_F²는 무엇과 같을까요?

버린 특잇값 제곱 σ₂² = 4 (표본당 평균 오차 J₁* = σ₂²/4 = λ₂ = 1)

$\begin{aligned}\mathbf{X}_1&=\sigma_1\mathbf{u}_1\mathbf{v}_1^\top\\&=\begin{bmatrix}2&-2&0&0\\2&-2&0&0\end{bmatrix}\\\|\mathbf{X}-\mathbf{X}_1\|_F^2&=\sigma_2^2=4=4\lambda_2=4J_1^\star\end{aligned}$

u₂, v₂가 단위벡터(‖u₂‖=‖v₂‖=1)라 잔차 겹 σ₂u₂v₂ᵀ의 원소 제곱합은 σ₂²‖u₂‖²‖v₂‖² = σ₂²이에요(버린 겹이 여럿이면 겹끼리 직교해 각 σᵢ²을 더해요). 중심화 데이터(N=4)에서는 4로 나누면 PCA 최소 복원오차 J₁* = λ₂ = 1이 돼요.

$\begin{aligned}\lambda_1&=\tfrac{\sigma_1^2}{4}=4,\quad \lambda_2=\tfrac{\sigma_2^2}{4}=1\\\|\mathbf{X}-\mathbf{X}_1\|_F^2&=4=\sigma_2^2=4J_1^\star\end{aligned}$

$\begin{aligned}\mathbf{A}\mathbf{A}^\top&=\begin{bmatrix}36&0\\0&9\end{bmatrix},\; \sigma_1=6,\;\sigma_2=3\\\mathbf{u}_1&=(1,0)^\top,\;\mathbf{u}_2=(0,1)^\top\\\|\mathbf{A}\|_F^2&=36+9=45\end{aligned}$

Frobenius 노름의 제곱(‖·‖² 또는 ‖·‖_F²)은 행렬의 모든 원소를 제곱해 더한 값이에요. 슬롯과 전술을 차례로 골라 A=UΣVᵀ를 완성해 보세요.

$\begin{aligned}\hat{\mathbf{A}}&=\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top=\mathbf{A}\\\|\mathbf{A}-\hat{\mathbf{A}}\|_F^2&=0\end{aligned}$

uᵢ와 vᵢ가 정확히 짝지어지고 Vᵀ로 전치해 곱했으므로 복원 오차가 0이에요.

$\mathbf{A}\mathbf{A}^\top = \mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top)\mathbf{U}^\top$

$\mathbf{A}\mathbf{v}_1\, = \sigma_1\mathbf{u}_1\,$

$\mathbf{A}\, = \mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top\,$

$\mathbf{A}=\begin{bmatrix}4&2&4\\2&-2&-1\end{bmatrix}\in\mathbb{R}^{2\times 3}$

A는 2×3 가로로 긴 행렬이에요. 3×3인 AᵀA보다 작은 2×2 행렬 AAᵀ에서 출발해요.
