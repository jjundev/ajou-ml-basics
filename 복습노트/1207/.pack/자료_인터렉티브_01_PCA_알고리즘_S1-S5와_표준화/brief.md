# Lab 01: PCA 알고리즘 S1–S5와 표준화

- **출처**: `강의노트/TA_Lecture_Introduction_to_Machine_Learning_Practice_PCA.pdf` pp. 5–9, 12 (Drill #1: PCA Algorithm S1–S5)
- **연결 예정 폴더**: `복습노트/1207/` (현재 정리노트 미생성으로 노트 연결 보류)

## 손풀이에서 망설이는 판단
1. **S1 중심화·S2 표준화 생략 시 변화**: 공부시간($\sigma_1 \approx 2.71$)과 시험점수($\sigma_2 \approx 14.94$)처럼 단위가 다른 2D 자료에서 S2를 빼면 분산이 큰 점수 축이 공분산을 지배해 첫 고유벡터가 $81^\circ$ 부근으로 기운다. S1을 빼면 $\frac{1}{N}\mathbf{X}\mathbf{X}^\top$에 $\boldsymbol{\mu}\boldsymbol{\mu}^\top$가 섞여 공분산이 아닌 원점 기준 2차 모멘트가 된다.
2. **왜 표준화된 2D 자료의 첫 고유벡터는 항상 $45^\circ$인가**: 표준화 뒤 대각 분산이 모두 $1$이 되어 $\mathbf{S}=\begin{bmatrix}1&r\\r&1\end{bmatrix}$ 형태가 되고, $r>0$이면 $\mathbf{S}(1,1)^\top=(1+r)(1,1)^\top$이므로 $\lambda_1=1+r, \mathbf{p}_1=\frac{1}{\sqrt2}(1,1)^\top$가 필연적으로 나온다.
3. **S4 인코더/디코더 차원·부호 및 S5 역변환 순서**: $\mathbf{X}\in\mathbb{R}^{D\times N}, \mathbf{B}\in\mathbb{R}^{D\times M}$에서 인코더는 $\mathbf{Z}=\mathbf{B}^\top\mathbf{X}$, 디코더는 $\tilde{\mathbf{X}}=\mathbf{B}\mathbf{Z}$이다. 고유벡터 부호를 $-\mathbf{p}_1$로 바꿔도 투영행렬 $(-\mathbf{p}_1)(-\mathbf{p}_1)^\top=\mathbf{p}_1\mathbf{p}_1^\top$은 불변이다. S5는 S1(평균 빼기)→S2(표준편차 나누기)의 역순이므로 $\sigma_d \tilde{x}_{n,d}+\mu_d$로 되돌린다.

## 학습용 사례와 독립 검산 기준
- **`toy4` (기본, 암산용 4명)**: $(4,43),(4,49),(6,51),(6,57)$.
  - $\boldsymbol{\mu}=(5,50)^\top$, $\boldsymbol{\sigma}=(1,5)^\top$, $r=0.8$.
  - 표준화 공분산 $\mathbf{S}=\begin{bmatrix}1&0.8\\0.8&1\end{bmatrix}$, $\lambda_1=1.8, \lambda_2=0.2$, $\mathbf{p}_1=\frac{1}{\sqrt2}(1,1)^\top$ ($45^\circ$).
  - 첫 점 $(4,43)\to$ 표준화 $(-1,-1.4)\to$ 투영 $(-1.2,-1.2)\to$ S5 복원 $(3.8, 44.0)$.
  - S2 생략 시 $\mathbf{S}_c=\begin{bmatrix}1&4\\4&25\end{bmatrix}$, $\lambda_1=13+4\sqrt{10}\approx 25.6491$, $\mathbf{p}_1$ 각도 $\approx 80.78^\circ$.
- **`ta50` (조교 실습 50명, `np.random.seed(7)`)**: 슬라이드 6–9, 12의 50개 점 재현.
  - $\boldsymbol{\mu}=[7.77, 68.24]$, $\boldsymbol{\sigma}=[2.71, 14.94]$, $r=0.8545$, $\lambda_1=1.8545, \lambda_2=0.1455$, 첫 학생 $[12.23, 100.0]\to[12.88, 96.40]$.
  - S2 생략 시 $\lambda_1\approx 228.60$, $\mathbf{p}_1$ 각도 $\approx 81.10^\circ$.
