# 투영 최적좌표와 분산-잔차 등가

방향각 θ를 0°에서 첫 고유벡터 방향인 45°로 돌리면, 투영 분산 V와 합 V+J는 어떻게 될까요?

피타고라스 정리에 따라 V(θ)+J(θ)=tr(S)는 각도와 무관한 상수예요. θ=45°에서 V는 최댓값 λ₁, J는 최솟값 λ₂에 동시에 도달해요.

직선 위 후보 좌표 z를 z_opt − 1.2에서 직교투영 z_opt = bᵀx로 옮기면 제곱오차 ‖x − zb‖²은 얼마나 줄까요?

‖x − zb‖² = ‖x_⊥‖² + (z − z_opt)²이므로 Δz를 −1.2에서 0으로 옮기면 (Δz)² = 1.44가 정확히 사라져 최솟값에 도달해요.

단위벡터는 유지한 채 직교좌표 대신 z = bᵀx + 1을 쓰면 투영 제곱평균 V_proj=(1/N)∑‖x̃_n‖²과 잔차 J의 합은 어떻게 될까요?

z = bᵀx + 1이면 2x̃_nᵀ(x_n−x̃_n) = −2bᵀx_n − 2이고, 중심화 데이터(평균 0)에서 전체 평균이 −2가 돼요. tr(S) = V_proj + J − 2를 이항하면 V_proj + J = tr(S) + 2로 어긋나요.

고정된 중심화 데이터 X(공분산 S=(1/N)∑x_n x_nᵀ, tr(S)=5, 최대 고윳값 λ₁=4의 단위 고유벡터 p₁=(1/√2)(1,1)ᵀ, λ₂=1)가 주어졌어요. 투영 분산은 V(b)=(1/N)∑z_n²=bᵀSb, 잔차 오차는 J(b)=(1/N)∑‖x_n−x̃_n‖²이에요. 지금 찾을 대상은 1차원 투영 좌표 z와 최적 단위 방향 b(‖b‖=1)이고, 풀이에 쓰는 도구는 직교 조건 bᵀ(x−zb)=0과 피타고라스 분해예요.

단위방향 b로의 투영점은 bbᵀx_n이고, 직각삼각형의 빗변 제곱은 투영 제곱과 잔차 제곱의 합이에요.

외적 bbᵀ (2×2 행렬)

$\mathbf{b}\mathbf{b}^\top$

잔차 길이의 제곱

$\|\mathbf{x}_n-\tilde{\mathbf{x}}_n\|^2$

최적 좌표 z = bᵀx 유도

단위방향 b(bᵀb=1)를 고정하고 E(z) = ‖x−zb‖² = ‖x‖² − 2zbᵀx + z²을 최소화하려면 z를 어떻게 정할까요?

z에 대한 포물선을 미분해 dE/dz = −2bᵀx + 2z = 0으로 두어 z = bᵀx를 얻어요

$\begin{aligned}\frac{d}{dz}\|\mathbf{x}-z\mathbf{b}\|^2&=-2\mathbf{b}^\top\mathbf{x}+2z=0\\z&=\mathbf{b}^\top\mathbf{x}\;(\text{직교투영})\end{aligned}$

bᵀb=1이므로 z²의 계수가 1인 아래로 볼록한 포물선이 돼요. 꼭짓점 z=bᵀx에서 잔차 x−zb가 b와 정확히 수직이에요.

교차항 소거와 피타고라스

‖x_n‖² = ‖x̃_n + (x_n−x̃_n)‖²을 전개할 때 교차항 2x̃_nᵀ(x_n−x̃_n)이 0이 되는 이유는 무엇일까요?

x̃_n = (bᵀx_n)b이고 bᵀb=1이므로 bᵀ(x_n−x̃_n) = bᵀx_n − bᵀx_n = 0이 돼요

$\begin{aligned}\tilde{\mathbf{x}}_n^\top(\mathbf{x}_n-\tilde{\mathbf{x}}_n)&=z_n(\mathbf{b}^\top\mathbf{x}_n-z_n\underbrace{\mathbf{b}^\top\mathbf{b}}_{1})\\&=z_n(z_n-z_n)=0\end{aligned}$

투영점 x̃_n은 직선 방향, 잔차 x_n−x̃_n은 직선에 수직이라 내적이 0이에요. 그래서 ‖x_n‖² = ‖x̃_n‖² + ‖x_n−x̃_n‖²가 정확히 성립해요.

분산 최대 = 잔차 최소

피타고라스 식을 N개 점에 대해 평균 내면 왜 argmax V(b)와 argmin J(b)가 같아질까요?

좌변 평균 tr(S)=(1/N)∑‖x_n‖²=5이 상수이고 ‖x̃_n‖²=z_n² (z_n 평균 0)이라 V(b)+J(b)=tr(S)에서 argmax V = argmin J가 돼요

$\begin{aligned}\operatorname{tr}(\mathbf{S})&=\tfrac{1}{N}\textstyle\sum\|\mathbf{x}_n\|^2=5\\&=V(\mathbf{b})+J(\mathbf{b})\\\arg\max V&=\arg\min J=\pm\mathbf{p}_1\end{aligned}$

중심화 공분산 S=(1/N)∑x_n x_nᵀ의 대각합 tr(S)는 (1/N)∑‖x_n‖²으로 b에 무관한 상수예요. 직교투영에서 ‖x̃_n‖²=z_n²‖b‖²=z_n²이고 z_n의 평균이 0이므로 첫 항이 V(b), 둘째 항이 J(b)가 되어 V+J=tr(S)가 성립하고, V(b)≤λ₁(λ₁>λ₂)과 합치면 최적 축이 ±p₁이에요.

$\begin{aligned}z_{\mathrm{opt}}&=\mathbf{p}_1^\top\mathbf{x}=0,\;\|\mathbf{x}_\perp\|^2=2\\V(\mathbf{p}_1)+J(\mathbf{p}_1)&=4+1=5=\operatorname{tr}(\mathbf{S})\end{aligned}$

고정된 중심화 데이터 X(공분산 S=(1/N)∑x_n x_nᵀ, tr(S)=2, 최대 고윳값 λ₁=1.8545의 단위 고유벡터 p₁=(1/√2)(1,1)ᵀ, λ₂=0.1455)가 주어졌어요. 투영 분산은 V(b)=(1/N)∑z_n²=bᵀSb, 잔차 오차는 J(b)=(1/N)∑‖x_n−x̃_n‖²이에요. 지금 찾을 대상은 1차원 투영 좌표 z와 최적 단위 방향 b(‖b‖=1)이고, 풀이에 쓰는 도구는 직교 조건 bᵀ(x−zb)=0과 피타고라스 분해예요.

좌변 평균 tr(S)=(1/N)∑‖x_n‖²=2이 상수이고 ‖x̃_n‖²=z_n² (z_n 평균 0)이라 V(b)+J(b)=tr(S)에서 argmax V = argmin J가 돼요

$\begin{aligned}\operatorname{tr}(\mathbf{S})&=\tfrac{1}{N}\textstyle\sum\|\mathbf{x}_n\|^2=2\\&=V(\mathbf{b})+J(\mathbf{b})\\\arg\max V&=\arg\min J=\pm\mathbf{p}_1\end{aligned}$

$\begin{aligned}z_{\mathrm{opt}}&=\mathbf{p}_1^\top\mathbf{x}=-0.9455,\;\|\mathbf{x}_\perp\|^2=0.7117\\V(\mathbf{p}_1)+J(\mathbf{p}_1)&=1.8545+0.1455=2=\operatorname{tr}(\mathbf{S})\end{aligned}$

$\begin{aligned}\mathbf{b}&=\cos\phi\,\mathbf{p}_1+\sin\phi\,\mathbf{p}_2\\V(\theta)&=\lambda_1\cos^2\phi+\lambda_2\sin^2\phi\le\lambda_1\\V(0^\circ)&=4\cdot0.5+1\cdot0.5=2.5\\V+J&=2.5+2.5=5=\operatorname{tr}(\mathbf{S})\end{aligned}$

θ=0°(첫 고유벡터 p₁=45° 기준 각도 차 φ=θ−45°=-45°)에서 투영 분산 V(θ)=bᵀSb=2.5, 잔차 오차 J(θ)=(1/N)∑‖x_n−x̃_n‖²=2.5이에요. b를 고유기저로 펼치면 V는 λ₁, λ₂의 가중평균이고, V+J는 항상 tr(S)=5에 고정돼요.

$\begin{aligned}\mathbf{x}-z\mathbf{b}&=\mathbf{x}_\perp-(z-z_{\mathrm{opt}})\mathbf{b}\;(\mathbf{x}_\perp\perp\mathbf{b})\\\|\mathbf{x}-z\mathbf{b}\|^2&=\underbrace{2}_{\|\mathbf{x}_\perp\|^2}+(\underbrace{-1.2}_{z-\mathbf{b}^\top\mathbf{x}})^2=3.44\\\mathbf{b}^\top(\mathbf{x}-z\mathbf{b})&=1.2\end{aligned}$

x_⊥ = x − z_opt·b는 직선에 수직인 최소 잔차 벡터예요. x_⊥⊥b와 ‖b‖=1 덕분에 제곱오차는 수직 성분 길이의 제곱 ‖x_⊥‖²=2에 (Δz)²=1.44가 더해지는 포물선이 돼요.

$\begin{aligned}V_{\mathrm{proj}}&=\tfrac{1}{N}\textstyle\sum\|\tilde{\mathbf{x}}_n\|^2=4\\V_{\mathrm{proj}}+J+\text{교차항}&=4+1+0=5\end{aligned}$

단위길이(‖b‖=1)와 직교좌표(z=bᵀx)가 모두 켜져 V_proj=(1/N)∑‖x̃_n‖²가 V=bᵀSb와 같고 교차항이 0이라 V+J=tr(S)=5이 정확히 맞아요.

$\mathbf{b}^\top\mathbf{S}\mathbf{b}\, = \lambda_1=4$

$\frac{2}{N}\sum \tilde{\mathbf{x}}_n^\top(\mathbf{x}_n-\tilde{\mathbf{x}}_n)\, = 0$

$V_{\mathrm{proj}}+J\, = \operatorname{tr}(\mathbf{S})=5$

$\begin{aligned}\|\mathbf{x}_n\|^2&=\|\tilde{\mathbf{x}}_n\|^2+\|\mathbf{x}_n-\tilde{\mathbf{x}}_n\|^2\\\operatorname{tr}(\mathbf{S})&=V(\mathbf{b})+J(\mathbf{b})=5\end{aligned}$

대표점 x=(1, -1)ᵀ에서 p₁ 직선으로 수선을 내리면 직각삼각형이 만들어져요. 가운데 작업대에서 최적 좌표와 분산-잔차 등가를 유도해 보세요.
