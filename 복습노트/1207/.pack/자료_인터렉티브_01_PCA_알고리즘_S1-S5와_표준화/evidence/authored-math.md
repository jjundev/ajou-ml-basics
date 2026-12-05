# PCA 알고리즘 S1–S5와 표준화

S1 중심화만 마친 상태와 S2 표준화까지 마친 S3 상태를 비교하면, 첫 고유벡터 p₁의 각도는 어떻게 바뀔까요?

S2 표준화로 두 축의 분산이 모두 1이 되어 S=[[1, r], [r, 1]]이 되므로, r>0일 때 첫 고유벡터가 정확히 45°로 정렬돼요.

S2 표준편차 나누기는 유지하고 S1 중심화(평균 빼기)만 끄면, 첫 고유벡터 p₁은 어디를 향할까요?

S1을 생략하면 (1/N)XXᵀ = S + μ_now μ_nowᵀ가 되어 데이터 퍼짐보다 평균 제곱항이 훨씬 커지므로 p₁이 μ_now 방향(4명 사례 약 63.2°)으로 쏠려요.

고정된 표준화 자료 행렬 X∈ℝ^(2×N) (N=4, 각 열이 학생 1명)과 첫 고유벡터 열행렬 B=[p₁]∈ℝ^(2×1)이 주어졌어요. 지금 구할 대상은 1차원 압축 코드 Z와 복원 자료 X̃, 그리고 원래 단위로 되돌린 X_rec(성분 d=1 공부시간, d=2 시험점수)예요. 풀이에 쓰는 도구는 단위길이 조건 p₁ᵀp₁=1과 전처리 상수 μ=(5, 50)ᵀ, σ=(1, 5)ᵀ예요.

p₁이 단위벡터(BᵀB = p₁ᵀp₁ = 1)라 역행렬 없이 인코더 Bᵀ(1×2)를 곱한 BᵀX가 곧바로 직교 사영 코드 Z(1×N)가 되고, 디코더 B(2×1)는 이를 2×N 좌표로 펼쳐요.

Bᵀ (1×2 행렬)

$\mathbf{B}^\top$

B (2×1 행렬)

$\mathbf{B}$

표준화 2D에서 45° 이유

표준화 뒤 S = [[1, r], [r, 1]] (r=0.8 > 0)의 첫 고유벡터가 우연이 아니라 항상 45°인 이유는 무엇일까요?

S[1, 1]ᵀ=(1+r)[1, 1]ᵀ와 S[1, −1]ᵀ=(1−r)[1, −1]ᵀ에서 r>0이면 1+r이 더 커서 단위화한 p₁=(1/√2)[1, 1]ᵀ가 첫 축이에요

$\begin{aligned}\mathbf{S}\begin{bmatrix}1\\1\end{bmatrix}&=(1+0.8)\begin{bmatrix}1\\1\end{bmatrix}=1.8\begin{bmatrix}1\\1\end{bmatrix}\\\lambda_1&=1+r>0.2=\lambda_2\\\mathbf{p}_1&=\tfrac{1}{\sqrt2}(1,1)^\top\end{aligned}$

두 대각 원소가 S2 표준화로 모두 1이 되어 [1, 1]ᵀ의 고윳값은 1+r, 수직 방향 [1, −1]ᵀ의 고윳값은 1−r이에요. r>0이면 1+r > 1−r이므로 길이 √2로 나눠 단위화한 p₁=(1/√2)[1, 1]ᵀ가 첫 고유벡터가 돼요.

고유벡터 부호 불변성

np.linalg.eigh(S)가 p₁ 대신 −p₁을 돌려주면 S4 투영 결과 X̃ = BBᵀX는 바뀔까요?

코드 Z의 부호만 뒤집히고 (−p₁)(−p₁)ᵀ = p₁p₁ᵀ이므로 투영점 X̃는 완전히 같아요

$\begin{aligned}\tilde{\mathbf{X}}&=(-\mathbf{p}_1)(-\mathbf{p}_1)^\top\mathbf{X}\\&=(-1)^2\mathbf{p}_1\mathbf{p}_1^\top\mathbf{X}=\mathbf{p}_1\mathbf{p}_1^\top\mathbf{X}\end{aligned}$

p₁과 −p₁은 같은 직선을 만들고, 인코더와 디코더에서 마이너스가 두 번 곱해져 상쇄돼요.

S5 역변환 순서

S1(평균 μ 빼기) → S2(표준편차 σ 나누기)를 거친 투영점 x̃를 원래 단위로 되돌리는 S5 식은 무엇일까요?

전처리 역순으로 표준편차 σ_d를 먼저 곱한 뒤 평균 μ_d를 더해요

$\begin{aligned}x_{\mathrm{rec},d}&=\sigma_d\tilde{x}_d+\mu_d\;(d=1,2)\\1\text{번 학생: }&(-1.2,-1.2)\to(3.8,44)\end{aligned}$

x = (x_raw − μ)/σ를 x_raw에 대해 풀면 양변에 σ를 곱해 σx = x_raw − μ를 얻은 뒤 μ를 더해야 해요.

$\begin{aligned}\mathbf{x}_{1,\mathrm{raw}}&=(4,\,43)^\top\xrightarrow{\text{S1,S2}}(-1,\,-1.4)^\top\\&\xrightarrow{\text{S4}}(-1.2,\,-1.2)^\top\xrightarrow{\text{S5}}(3.8,\,44)^\top\end{aligned}$

고정된 표준화 자료 행렬 X∈ℝ^(2×N) (N=50, 각 열이 학생 1명)과 첫 고유벡터 열행렬 B=[p₁]∈ℝ^(2×1)이 주어졌어요. 지금 구할 대상은 1차원 압축 코드 Z와 복원 자료 X̃, 그리고 원래 단위로 되돌린 X_rec(성분 d=1 공부시간, d=2 시험점수)예요. 풀이에 쓰는 도구는 단위길이 조건 p₁ᵀp₁=1과 전처리 상수 μ=(7.77, 68.24)ᵀ, σ=(2.71, 14.94)ᵀ예요.

표준화 뒤 S = [[1, r], [r, 1]] (r=0.8545 > 0)의 첫 고유벡터가 우연이 아니라 항상 45°인 이유는 무엇일까요?

$\begin{aligned}\mathbf{S}\begin{bmatrix}1\\1\end{bmatrix}&=(1+0.8545)\begin{bmatrix}1\\1\end{bmatrix}=1.8545\begin{bmatrix}1\\1\end{bmatrix}\\\lambda_1&=1+r>0.1455=\lambda_2\\\mathbf{p}_1&=\tfrac{1}{\sqrt2}(1,1)^\top\end{aligned}$

$\begin{aligned}x_{\mathrm{rec},d}&=\sigma_d\tilde{x}_d+\mu_d\;(d=1,2)\\1\text{번 학생: }&(1.88,1.88)\to(12.88,96.4)\end{aligned}$

$\begin{aligned}\mathbf{x}_{1,\mathrm{raw}}&=(12.23,\,100)^\top\xrightarrow{\text{S1,S2}}(1.64,\,2.13)^\top\\&\xrightarrow{\text{S4}}(1.88,\,1.88)^\top\xrightarrow{\text{S5}}(12.88,\,96.4)^\top\end{aligned}$

$\boldsymbol{\mu}=\begin{bmatrix}5\\50\end{bmatrix},\quad \boldsymbol{\sigma}=\begin{bmatrix}1\\5\end{bmatrix}$

원자료에서는 시험점수 축 표준편차(5)가 공부시간(1)보다 약 5배 커요. 파란 점은 1번 학생이에요.

$\begin{aligned}\mathbf{S}_{\mathrm{now}}&=\begin{bmatrix}1&0.8\\0.8&1\end{bmatrix}\\\mathbf{p}_1&=(0.707,\,0.707)^\top\;(45^\circ)\end{aligned}$

S1과 S2를 모두 적용해 S₁₁=S₂₂=1이고, 첫 주성분 p₁이 정확히 45°에서 두 변수의 공통 변동(90%)을 잡아요.

$\frac{1}{N}\sum_{n=1}^{N}\mathbf{x}_n\, = \mathbf{0}$

$(S_{11},\,S_{22})\, = (1,\,1)$

$\mathbf{p}_1\, = \tfrac{1}{\sqrt2}(1,1)^\top\;(45^\circ)$

$\mathbf{Z}=\mathbf{B}^\top\mathbf{X}\in\mathbb{R}^{1\times 4},\quad \tilde{\mathbf{X}}=\mathbf{B}\mathbf{Z},\quad x_{\mathrm{rec},d}=\sigma_d\tilde{x}_d+\mu_d$

1번 학생의 표준화 좌표 (-1, -1.4)를 p₁에 투영하면 (-1.2, -1.2)이고, S5 역변환 뒤 (3.8, 44)가 돼요. 작업대에서 인코더·디코더·역변환 순서를 조립해 보세요.
