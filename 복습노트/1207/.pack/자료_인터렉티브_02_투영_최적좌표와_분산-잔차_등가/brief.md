# Lab 02: 투영 최적좌표와 분산-잔차 등가

- **출처**: `강의노트/TA_Lecture_Introduction_to_Machine_Learning_Practice_PCA.pdf` pp. 10–11 (Drill #1 Why Eigenvectors? Try several directions & Sweep all directions) 및 pp. 18–19 (Drill #3 Projection Perspective: Step 1 Optimal Coordinate & Max Variance vs. Min Residual Error)
- **연결 예정 폴더**: `복습노트/1207/` (현재 정리노트 미생성으로 노트 연결 보류)

## 손풀이에서 망설이는 판단
1. **임의 방향 $\mathbf{b}(\theta)$의 투영 분산이 왜 $\lambda_1$을 넘지 못하는가**: $\mathbf{b}=c_1\mathbf{p}_1+c_2\mathbf{p}_2$($c_1^2+c_2^2=1$)로 펼치면 $V(\mathbf{b})=\mathbf{b}^\top\mathbf{S}\mathbf{b}=\lambda_1\cos^2\phi+\lambda_2\sin^2\phi\le\lambda_1$ (두 고윳값의 가중평균). 최댓값 $\lambda_1$은 $\mathbf{p}_1$($45^\circ$), 최솟값 $\lambda_2$는 $\mathbf{p}_2$($135^\circ$)에서 나온다.
2. **직선 위 후보 $z\mathbf{b}$ 중 최적 좌표가 왜 $z=\mathbf{b}^\top\mathbf{x}$인가**: $\|\mathbf{x}-z\mathbf{b}\|^2 = \|\mathbf{x}_\perp\|^2 + (z-\mathbf{b}^\top\mathbf{x})^2$는 $z$에 대한 포물선이며, 잔차 $\mathbf{x}-z\mathbf{b}$가 방향 $\mathbf{b}$와 직교하는 $z=\mathbf{b}^\top\mathbf{x}$에서 최소가 된다.
3. **분산 최대화 = 잔차 최소화 ($V+J=\operatorname{tr}(\mathbf{S})$)**: 직교투영에서 피타고라스 정리 $\|\mathbf{x}_n\|^2=\|\tilde{\mathbf{x}}_n\|^2+\|\mathbf{x}_n-\tilde{\mathbf{x}}_n\|^2$를 $N$개 평균 내면 $\operatorname{tr}(\mathbf{S})=V(\theta)+J(\theta)$가 각도 $\theta$에 무관한 상수이므로 $\arg\max V = \arg\min J = 45^\circ$가 일치한다.
4. **단위벡터·직교 전제를 깨면 무엇이 깨지는가**: $\|\mathbf{b}\|=2$면 $\mathbf{b}^\top\mathbf{S}\mathbf{b}=4\lambda_1>\lambda_1$로 상한이 깨지고, 비직교 좌표 $z=\mathbf{b}^\top\mathbf{x}+1$을 쓰면 교차항이 남아 피타고라스와 $V+J=\operatorname{tr}(\mathbf{S})$가 깨진다.

## 학습용 사례와 독립 검산 기준
- **`toy4` (기본, 암산용 4점)**: $(2,2),(-2,-2),(1,-1),(-1,1)$.
  - $\mathbf{S}=\begin{bmatrix}2.5&1.5\\1.5&2.5\end{bmatrix}$, $\lambda_1=4, \lambda_2=1, \operatorname{tr}(\mathbf{S})=5$, $\mathbf{p}_1=\frac{1}{\sqrt2}(1,1)^\top$ ($45^\circ$).
  - $\theta=0^\circ$: $V=2.5, J=2.5$; $\theta=45^\circ$: $V=4, J=1$; $\theta=90^\circ$: $V=2.5, J=2.5$; $\theta=135^\circ$: $V=1, J=4$. 모든 $\theta$에서 $V+J=5$.
  - Step 1 대상점 $\mathbf{x}=(1,-1)^\top$: $\mathbf{b}=\mathbf{p}_1$에서 $z_{\mathrm{opt}}=0$, $\|\mathbf{x}-z\mathbf{b}\|^2=2+z^2$.
- **`ta50` (조교 실습 50명, 표준화 후)**: $\mathbf{S}=\begin{bmatrix}1&0.8545\\0.8545&1\end{bmatrix}$, $\lambda_1=1.8545, \lambda_2=0.1455, \operatorname{tr}(\mathbf{S})=2$.
  - $\theta=0,30,45,90,135^\circ$: $V=1.00, 1.74, 1.85, 1.00, 0.15$.
  - Step 1 대상점 `idx=11` $\mathbf{x}=(-0.0720,-1.2651)^\top$: $z_{\mathrm{opt}}=-0.9455$, 최소 제곱오차 $\|\mathbf{x}_\perp\|^2=0.7117$.
