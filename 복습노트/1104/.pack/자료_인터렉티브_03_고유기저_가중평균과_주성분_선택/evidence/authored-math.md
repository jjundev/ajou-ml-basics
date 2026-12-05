# 고유기저 가중평균과 주성분 선택

고윳값(λ₁, λ₂)은 그대로 두고 행렬의 대칭성만 깨서 비대칭 행렬 M을 만들면, 단위벡터 b에서도 bᵀMb가 λ₁을 넘을 수 있을까요?

비대칭 행렬 M에서는 고유벡터가 직교하지 않아 단위벡터 b₀=(1,1)ᵀ/√2에서도 c₁²+c₂²=7로 부풀고(제곱항 합 λ₁c₁²+λ₂c₂²=16) 교차항 −12도 남아, 합 16−12=4가 λ₁=3을 넘어요(사례 2는 29.5−21=8.5 > 6).

후보 축 각도 φ를 45°에서 0°(첫 고유축 p₁)로 돌리면 남긴 분산 V(b)와 버린 오차 J₁의 합은 어떻게 될까요?

전체 분산 tr(S) = λ₁ + λ₂는 정규직교 기저를 어떻게 돌려도 불변이에요. 그래서 남긴 분산을 최대로 하면 버린 오차 J₁ = λ₂가 최소가 돼요.

고정된 대칭 공분산 행렬 S는 고윳값 λ₁=3, λ₂=1을 가져요. 지금 찾으려는 미지수는 분산 V(b)=bᵀSb를 최대로 만드는 단위 방향 b이고, 풀이에 빌려 쓸 기준축(도구)은 S의 정규직교 고유기저 p₁=(1, 1)ᵀ/√2, p₂=(1, −1)ᵀ/√2예요.

후보 방향 b를 정규직교 고유기저로 펼치고 길이 제곱을 1로 고정해야 방향끼리 공정하게 비교해요.

고유기저 가중합 c₁p₁+c₂p₂

$c_1\mathbf{p}_1+c_2\mathbf{p}_2$

제곱합 = 1

$1$

교차항 소거

bᵀSb = (c₁p₁ᵀ+c₂p₂ᵀ) S (c₁p₁+c₂p₂)를 네 항으로 펼칠 때 교차항(c₁c₂ 항)은 왜 사라질까요?

Spᵢ = λᵢpᵢ로 행렬 곱을 숫자 곱으로 바꾼 뒤, 직교성 p₁ᵀp₂ = 0으로 교차항을 지워요

$\begin{aligned}V(\mathbf{b})&=(c_1\mathbf{p}_1^\top+c_2\mathbf{p}_2^\top)(3c_1\mathbf{p}_1+1c_2\mathbf{p}_2)\\&=3c_1^2\underbrace{\mathbf{p}_1^\top\mathbf{p}_1}_{1}+1c_1c_2\underbrace{\mathbf{p}_1^\top\mathbf{p}_2}_{0}\\&\quad+3c_2c_1\underbrace{\mathbf{p}_2^\top\mathbf{p}_1}_{0}+1c_2^2\underbrace{\mathbf{p}_2^\top\mathbf{p}_2}_{1}\\&=3c_1^2+1c_2^2\end{aligned}$

실수 대칭 공분산 S는 정규직교 고유기저 p₁, p₂를 항상 고를 수 있어요. Spᵢ = λᵢpᵢ를 먼저 적용하면 같은 축 내적은 1, 다른 축 내적은 0이라 교차항 두 개가 통째로 0이 돼요.

상한과 첫 축 확정

V(b) = 3c₁² + 1c₂² (c₁² + c₂² = 1)에서 최댓값과 첫 주성분 축 b₁을 어떻게 확정할까요?

모든 고윳값을 λ₁=3로 올려 상한을 잡은 뒤, c₁=±1, c₂=0(b₁=±p₁)을 대입해 등호 도달을 확인해요

$\begin{aligned}V(\mathbf{b})&\le 3(c_1^2+c_2^2)=3\\\mathbf{b}_1&=\pm\mathbf{p}_1\text{ 에서 등호}\end{aligned}$

넘을 수 없는 상한 3을 먼저 보이고, 실제로 3을 만드는 단위벡터 ±p₁을 제시해야 최댓값이 확정돼요.

둘째 축의 직교 제약

첫 축 b₁ = p₁을 고른 뒤 두 번째 주성분 축 b₂를 찾을 때는 어떤 조건을 걸어야 할까요?

이미 고른 p₁과 직교(p₁ᵀb₂ = c₁ = 0)를 걸어 남은 V(b₂) = 1c₂² ≤ 1에서 b₂ = ±p₂를 골라요

$\begin{aligned}c_1=0&\implies V(\mathbf{b}_2)=1c_2^2=1\\\mathbf{b}_2&=\pm\mathbf{p}_2\end{aligned}$

c₁=0으로 첫 축 성분을 비워야 새 축이 이미 담은 분산을 중복하지 않고 남은 분산 λ₂=1을 담아요.

$\begin{aligned}\mathbf{p}_1&=\tfrac{1}{\sqrt2}(1,1)^\top,\;\mathbf{p}_2=\tfrac{1}{\sqrt2}(1,-1)^\top\\V((1,0)^\top)&=3\cdot\tfrac12+1\cdot\tfrac12=2=S_{11}\\V(\mathbf{p}_1)+V(\mathbf{p}_2)&=3+1=4=\operatorname{tr}(\mathbf{S})\end{aligned}$

고정된 대칭 공분산 행렬 S는 고윳값 λ₁=6, λ₂=1을 가져요. 지금 찾으려는 미지수는 분산 V(b)=bᵀSb를 최대로 만드는 단위 방향 b이고, 풀이에 빌려 쓸 기준축(도구)은 S의 정규직교 고유기저 p₁=(2, 1)ᵀ/√5, p₂=(−1, 2)ᵀ/√5예요.

$\begin{aligned}V(\mathbf{b})&=(c_1\mathbf{p}_1^\top+c_2\mathbf{p}_2^\top)(6c_1\mathbf{p}_1+1c_2\mathbf{p}_2)\\&=6c_1^2\underbrace{\mathbf{p}_1^\top\mathbf{p}_1}_{1}+1c_1c_2\underbrace{\mathbf{p}_1^\top\mathbf{p}_2}_{0}\\&\quad+6c_2c_1\underbrace{\mathbf{p}_2^\top\mathbf{p}_1}_{0}+1c_2^2\underbrace{\mathbf{p}_2^\top\mathbf{p}_2}_{1}\\&=6c_1^2+1c_2^2\end{aligned}$

V(b) = 6c₁² + 1c₂² (c₁² + c₂² = 1)에서 최댓값과 첫 주성분 축 b₁을 어떻게 확정할까요?

모든 고윳값을 λ₁=6로 올려 상한을 잡은 뒤, c₁=±1, c₂=0(b₁=±p₁)을 대입해 등호 도달을 확인해요

$\begin{aligned}V(\mathbf{b})&\le 6(c_1^2+c_2^2)=6\\\mathbf{b}_1&=\pm\mathbf{p}_1\text{ 에서 등호}\end{aligned}$

넘을 수 없는 상한 6을 먼저 보이고, 실제로 6을 만드는 단위벡터 ±p₁을 제시해야 최댓값이 확정돼요.

$\begin{aligned}\mathbf{p}_1&=\tfrac{1}{\sqrt5}(2,1)^\top,\;\mathbf{p}_2=\tfrac{1}{\sqrt5}(-1,2)^\top\\V((1,0)^\top)&=6\cdot\tfrac45+1\cdot\tfrac15=5=S_{11}\\V(\mathbf{p}_1)+V(\mathbf{p}_2)&=6+1=7=\operatorname{tr}(\mathbf{S})\end{aligned}$

$\begin{aligned}V(\mathbf{b})&=3c_1^2+1c_2^2\le 3\\V(\mathbf{b}_{45^\circ})&=3\cdot 0.5+1\cdot 0.5=2\end{aligned}$

첫 고유축 p₁에서 φ=45° 기울인 단위 후보 b(가중치 c₁²=0.5, c₂²=0.5)의 분산은 2이에요. 가운데 작업대에서 고유기저 전개로 상한 λ₁=3과 둘째 축 p₂를 유도해 보세요.

$\mathbf{b}^\top\mathbf{S}\mathbf{b}=3\cdot1+1\cdot 0=3=\lambda_1$

두 전제가 모두 켜져 있어 모든 단위 방향에서 bᵀSb가 고윳값 범위 [1, 3] 안에 머물고 p₁에서 정확히 3에 닿아요.

$\sum_{i=1}^{2} c_i^2\, = 1$

$\mathbf{b}^\top\mathbf{S}\mathbf{b} = \lambda_1 c_1^2+\lambda_2 c_2^2\,$

$\max_{\|\mathbf{b}\|=1}\mathbf{b}^\top\mathbf{S}\mathbf{b} = \lambda_1\,$

$\begin{aligned}V(\mathbf{b})&=3\cdot0.5+1\cdot0.5=2\le 3\\J_1(\mathbf{b})&=V(\mathbf{b}_\perp)=3\cdot0.5+1\cdot0.5=2\end{aligned}$

각도 φ=45°에서 b = c₁p₁ + c₂p₂의 수직 축은 b⊥ = −c₂p₁ + c₁p₂라 버린 오차는 J₁(b) = V(b⊥) = λ₁c₂² + λ₂c₁²이에요. 합 tr(S)=4은 일정하지만 남긴 분산이 2로 줄고 오차가 2로 늘어요.
