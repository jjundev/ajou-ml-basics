# 선형회귀 실습으로 다시 보는 중간고사

2026년 11월 23일 · 조교 실습 1 · 최대우도, MAP, 베이지안 선형회귀

[복습문제 v2 문항별 안내](#s3-links) · [HTML 정리노트](../정리노트_1123_Linear_Regression_Practice.html)

**목차**

- [1. 최대우도와 과적합](#s0)
  - [같은 데이터로 어떤 예측을 만들 수 있을까요?](#s0-learning-map)
  - [직선 하나를 데이터에 맞추기](#s0-line)
  - [차수를 올리면 왜 새 점에서 빗나갈까요?](#s0-degree)
- [2. MAP과 정규화](#s1)
  - [계수의 크기에 비용을 붙이기](#s1-ridge)
  - [차수는 그대로 두고 정규화 강도만 바꾸기](#s1-lambda)
- [3. 베이지안 선형회귀](#s2)
  - [관측값으로 계수의 분포 갱신하기](#s2-posterior)
  - [예측평균은 같은데 구간은 어디서 올까요?](#s2-prediction)
  - [실제 관측값을 하나씩 더하면](#s2-update)
- [4. 요약 · 예고](#s3)
  - [중간고사 풀이를 다시 꺼내는 순서](#s3-cheatsheet)
  - [다음 실습 예고](#s3-next)
  - [실습 자료와 다시 볼 정리노트](#s3-links)

<a id="s0"></a>

## 1. 최대우도와 과적합

<a id="s0-learning-map"></a>

### 같은 데이터로 어떤 예측을 만들 수 있을까요?

*1123 조교 실습 · 실습자료 7–20쪽*

**먼저 큰 그림**

**오늘의 질문.** 관측점 10개로 곡선을 맞출 때, 아직 보지 않은 입력에서 무엇까지 예측할 수 있을까요? 중간고사 계산을 실제 곡선과 예측구간으로 확인해요.

**이전 수업과의 연결.** 직선의 절편·기울기에서 다항식으로 넓혀도, 설계행렬로 계수를 구해 새 입력에 대입하는 흐름은 같아요.

| 중간고사에서 한 계산 | 실습에서 읽는 결과 |
|---|---|
| 6번 · [최대우도(ML)](#s0-line)와 [최대사후(MAP)](#s1-ridge) | 계수 한 벌을 골라 곡선을 그려요(MAP은 사전분포 비용 포함). |
| 9번 · [계수의 사후분포](#s2-posterior) | 계수의 평균(대표 곡선)과 공분산(불확실성)을 계산해요. |
| 10번 · [새 입력의 예측분포](#s2-prediction) | 계수 불확실성에 관측 잡음을 더해 예측구간을 그려요. |

**결과의 종류.** 6번은 계수 한 벌, 9번은 계수의 분포, 10번은 새 입력에서의 출력 분포예요.

**수식의 역할.** 설계행렬 $\Phi$가 입력 특징과 계수 $\boldsymbol{\theta}$를 연결하며, 여기에 사전분포와 새 관측을 차례로 더해요.

**주요 혼동.** 관측점 10개를 모두 통과하는 곡선도 새 입력에서는 크게 빗나갈 수 있어요.

**페이지 요약**

같은 관측으로 계수 한 벌(ML·MAP), 계수의 사후분포, 새 입력의 예측분포까지 차례로 만들어요.

*용어*

- **최대우도(ML)** — 관측된 데이터의 우도를 가장 크게 하는 계수를 골라요.
- **최대사후(MAP)** — 사전분포를 반영해 사후밀도를 가장 크게 하는 계수를 골라요.
- **예측분포(predictive distribution)** — 새 입력에서 함수값이나 관측값이 얼마나 퍼지는지 보여 줘요.

---

<a id="s0-line"></a>

### 직선 하나를 데이터에 맞추기

*1123 조교 실습 · 실습자료 7–10쪽 · 중간고사 6번*

**정확히 말하면**

**독립·공통 분산 가우시안 잡음에서 최대우도(ML) 직선은 잔차제곱합(RSS)을 최소화하는 최소제곱 해예요.**

**필수 조건.** 설계행렬 $\Phi$의 두 열($1$과 $x_n$)이 선형독립일 때(그리고 그때만) 정규방정식 $\Phi^\top\Phi\boldsymbol{\theta}=\Phi^\top\mathbf y$가 유일한 해 $\hat{\boldsymbol{\theta}}_{\mathrm{ML}}=(\Phi^\top\Phi)^{-1}\Phi^\top\mathbf y$를 가져요.

**관찰.** 관측점 10개($x\in[-5,5]$ 균등, 가우시안 잡음 $\sigma=0.2$, 시드 19)에 임의 직선과 ML 직선을 각각 맞추면, 잔차제곱합이 25.62에서 1.62로 줄어요.

[1. 잔차와 설계행렬](#s0-line-design) · [2. 우도와 정규방정식](#s0-line-optimum)

<a id="s0-line-design"></a>

#### 1 / 2 ·  한 점의 잔차를 10개로 모으기

절편 $b$·기울기 $a$의 점별 잔차를 모아 행렬식 $Q(\boldsymbol{\theta})=\|\mathbf y-\Phi\boldsymbol{\theta}\|^2$로 표현해요.

입력 $x_n$의 예측값 $b+ax_n$과 관측값 $y_n$의 차이를 제곱해 더한 값이 잔차제곱합(RSS)이에요.

$$
Q(b,a)=\sum_{n=1}^{N}\bigl(y_n-(b+ax_n)\bigr)^2
$$

**[검산] 임의 직선($b=0.7, a=0.2$)의 첫 점 잔차와 전체 RSS**

<details><summary>계산 과정 보기</summary>

첫 관측점 $(-4.170, 0.275)$의 항은 $(0.275-(0.7+0.2(-4.170)))^2=0.409^2$이고, 나머지 9개 항을 더하면 약 25.62예요.

</details>

**설계행렬(design matrix).** 각 관측의 $(1,x_n)$을 행으로 쌓아 $\Phi$($10\times2$)를 만들고, 계수 $\boldsymbol{\theta}=(b,a)^\top$($2\times1$)와 관측 $\mathbf y$($10\times1$)로 묶어요. 첫 행 곱은 $1\cdot b+(-4.170)\cdot a$이고, 전체 예측값은 $\Phi\boldsymbol{\theta}$예요. 이 식에서 $\Phi$와 $\mathbf y$는 관측으로 고정된 값이고, 찾을 미지수 후보는 $\boldsymbol{\theta}$ 하나예요.

$$
Q(\boldsymbol{\theta})=\|\mathbf y-\Phi\boldsymbol{\theta}\|^2
$$

<a id="s0-line-optimum"></a>

#### 2 / 2 ·  가우시안 우도에서 직선의 계수 구하기

독립·공통 분산 가우시안 잡음 모형 $\mathbf y=\Phi\boldsymbol{\theta}+\boldsymbol{\varepsilon}$($\varepsilon_n\sim\mathcal N(0,\sigma^2)$, $\sigma=0.2$)에서 왜 $Q$ 최소화가 ML 해인지 확인하고 정규방정식을 풀어요.

독립 관측의 밀도를 곱한 우도에 음의 로그를 취하면 $Q(\boldsymbol{\theta})/(2\sigma^2)$에 상수만 더해져, 우도 최대화가 최소제곱(least squares)과 같아져요.

$$
p(\mathbf y\mid\Phi,\boldsymbol{\theta})=(2\pi\sigma^2)^{-N/2}\exp\!\left(-\frac{Q(\boldsymbol{\theta})}{2\sigma^2}\right)
$$

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
\frac{\partial Q}{\partial\boldsymbol{\theta}}=-2(\mathbf y-\Phi\boldsymbol{\theta})^\top\Phi
$$

↳ 잔차 제곱의 행벡터 미분 ($1\times2$)

$$
\textcolor{#3182f6}{\boldsymbol{\theta}^\top\Phi^\top\Phi}=\mathbf y^\top\Phi
$$

↳ 행 미분을 $0$으로 놓고 $\boldsymbol{\theta}$ 항 이항

$$
\textcolor{#3182f6}{\Phi^\top\Phi\boldsymbol{\theta}=\Phi^\top\mathbf y}
$$

↳ 양변 전치 → 열벡터 정규방정식

$$
\hat{\boldsymbol{\theta}}_{\mathrm{ML}}=\textcolor{#3182f6}{(\Phi^\top\Phi)^{-1}}\Phi^\top\mathbf y
$$

↳ $\Phi$의 두 열이 선형독립이면 역행렬 존재

행 미분이 $0$이라는 것만으로는 평평한 점이라는 뜻이라, 하한 부등식으로 닫아요. $\hat{\boldsymbol{\theta}}$를 위 셋째 줄 정규방정식을 만족하는 해(역행렬 불필요)로 두고, 아무 후보 $\boldsymbol{\theta}$를 $\hat{\boldsymbol{\theta}}$에서 $\mathbf d=\boldsymbol{\theta}-\hat{\boldsymbol{\theta}}$만큼 옮긴 점으로 보고 $Q$를 펼쳐요.

$$
Q(\boldsymbol{\theta})=\|(\mathbf y-\Phi\hat{\boldsymbol{\theta}})-\textcolor{#3182f6}{\Phi\mathbf d}\|^2
$$

↳ $\boldsymbol{\theta}=\hat{\boldsymbol{\theta}}+\mathbf d$ 대입

$$
\hphantom{Q(\boldsymbol{\theta})}=Q(\hat{\boldsymbol{\theta}})-2\textcolor{#3182f6}{(\mathbf y-\Phi\hat{\boldsymbol{\theta}})^\top\Phi}\,\mathbf d+\|\Phi\mathbf d\|^2
$$

↳ 차의 제곱 전개, 두 교차항은 같은 스칼라

$$
\hphantom{Q(\boldsymbol{\theta})}=Q(\hat{\boldsymbol{\theta}})+\|\Phi\mathbf d\|^2
$$

↳ 행 미분 $=0_{1\times2}$이라 교차항 소거

$$
Q(\boldsymbol{\theta})\ge Q(\hat{\boldsymbol{\theta}})
$$

↳ 등호는 $\Phi\mathbf d=\mathbf 0$, 열 독립이면 $\boldsymbol{\theta}=\hat{\boldsymbol{\theta}}$뿐

열이 종속이면 $\Phi\mathbf d=\mathbf 0$인 $\mathbf d\ne\mathbf 0$이 있어, 계수가 달라도 예측값과 최소 RSS가 같아요.

<details><summary>[검산] ML 직선 계수와 NumPy 구현 순서</summary>

서로 다른 $x_n$이 있어 두 열이 독립이에요. 해는 $(\hat b,\hat a)\approx(-0.5324,-0.1281)$, RSS $\approx 1.62$예요. `np.column_stack((np.ones(N), x))`는 $[b,a]$ 순서이고, `np.polyfit(x, y, 1)`과 `np.polyval`은 높은 차수부터 $[a,b]$ 순서예요.

</details>

기울기와 절편을 움직여 직선과 잔차가 어떻게 바뀌는지 [다항회귀와 과적합 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_%EB%8B%A4%ED%95%AD%ED%9A%8C%EA%B7%80%EC%99%80_%EA%B3%BC%EC%A0%81%ED%95%A9.html)의 직선 맞추기 모드에서 확인해 보세요.

직선은 점들의 굽은 흐름까지 따라가기 어려운데, 같은 10개 점에 다항식 차수를 높여 맞추면 새 입력에서도 잘 맞을까요?

**페이지 요약**

독립·공통 분산 가우시안 잡음에서 최대우도 직선은 잔차제곱합을 최소화하는 최소제곱 해와 같아요.

*용어*

- **설계행렬(design matrix)** — 관측마다 $(1,x_n)$을 한 행에 담아 $\Phi\boldsymbol{\theta}$로 예측값을 구해요.
- **최소제곱(least squares)** — 관측값과 예측값의 차이를 제곱해 더한 잔차제곱합을 최소화해요.
- **정규방정식(normal equation)** — 잔차제곱합의 행 미분을 $0$으로 놓고 양변을 전치해 얻어요. $\Phi$의 열이 독립일 때만 해가 하나이고, 종속이면 최소 RSS를 주는 해가 무수히 많아요.

*핵심 식*

- 잔차제곱합

  $$
  Q(\boldsymbol{\theta})=\|\mathbf y-\Phi\boldsymbol{\theta}\|^2
  $$
- 정규방정식

  $$
  \Phi^\top\Phi\boldsymbol{\theta}=\Phi^\top\mathbf y
  $$

---

<a id="s0-degree"></a>

### 차수를 올리면 왜 새 점에서 빗나갈까요?

*1123 조교 실습 · 실습자료 11쪽*

**정확히 말하면**

**차수를 올리면 학습점에 더 잘 맞출 수 있어요. 새 점에서도 그럴까요?**

**작게 계산해 보기.** 학습점 $(0,0),(2,2)$에 $f(x)=x$와 $h(x)=x+x(x-2)$를 대입해 보세요. 두 점에서 추가항이 모두 $0$이라 두 곡선 모두 학습 RSS가 $0$이에요. 따로 남긴 검증점 $(1,1)$에서는 $f(1)=1$, $h(1)=0$이라 제곱오차가 각각 $0,1$이에요. 학습 오차로는 동점이지만 이 검증점에서는 직선이 더 정확해요.

**[예시 설정] 10개 관측점과 생성 함수 $g(x)$**

<details><summary>설명 보기</summary>

앞 토픽과 같은 10개 관측점에 잡음 없는 생성 함수 $g(x)=-\sin(x/5)+\cos(x)$를 비교 기준으로 쓰며, $g(-5)\approx 1.13$이에요.

</details>

![같은 관측점에 2차, 4차, 6차, 9차 다항식을 맞춘 네 그래프. 9차 곡선은 양 끝에서 눈금을 벗어난다.](figures_1123/fig-degree-comparison.svg)

*점은 관측값, 점선은 생성 함수, 실선은 ML 곡선이에요. 네 그림의 눈금은 같고 9차 곡선의 두 끝은 표시 범위를 벗어나요.*

| 차수 $M$ | 학습점 10개의 잔차제곱합 | $x=-5$에서의 예측값 |
|---|---|---|
| 2 | 1.586 | −0.011 |
| 4 | 0.320 | 1.808 |
| 6 | 0.184 | 2.210 |
| 9 | 거의 0 | 21.61 |

실습에서는 설계행렬의 각 행을 $(1,x_n,\ldots,x_n^M)$으로 늘려 계수 $M+1$개를 구해요. 9차식에 $x=-5$를 대입해 볼게요.

$$
\hat f_9(-5)=\sum_{k=0}^{9}\hat\theta_k(-5)^k\approx 21.61
$$

**과적합(overfitting)의 원인.** 새 계수를 $0$으로 두면 낮은 차수를 포함하므로 최소 학습 RSS는 차수가 커질수록 늘지 않아요. 서로 다른 10개 점에 9차(계수 10개)를 쓰면 잡음까지 통과해 구간 끝에서 $g(-5)\approx 1.13$과 크게 벌어져요.

차수를 움직이며 훈련 RSS와 양 끝 예측을 [다항회귀와 과적합 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_%EB%8B%A4%ED%95%AD%ED%9A%8C%EA%B7%80%EC%99%80_%EA%B3%BC%EC%A0%81%ED%95%A9.html)에서 비교해 보세요.

9차 모델의 표현력은 그대로 두면서, 계수를 고르는 기준만 바꿔 구간 끝의 흔들림을 줄일 수 있을까요?

**페이지 요약**

차수를 높이면 최소 학습 RSS는 늘지 않아요. 학습점에서는 동점이어도 검증점에서 두 곡선의 오차가 달라질 수 있어요.

*용어*

- **다항식 차수(degree)** — 가장 높은 거듭제곱의 지수예요. $M$차에서는 절편을 포함해 계수 $M+1$개를 맞춰요.
- **과적합(overfitting)** — 학습점은 잘 맞추지만 새 입력에 잘 일반화되지 않는 현상이에요.

*핵심 식*

- 9차 곡선의 끝점 예측

  $$
  \hat f_9(-5)=\sum_{k=0}^{9}\hat\theta_k(-5)^k\approx 21.61
  $$

---

<a id="s1"></a>

## 2. MAP과 정규화

<a id="s1-ridge"></a>

### 계수의 크기에 비용을 붙이기

*1123 실습 · TA 실습 12–13쪽 · MML §9.2*

**정확히 말하면**

**MAP(최대사후) 추정은 잔차제곱합에 계수 크기 비용 $\lambda\|\boldsymbol{\theta}\|^2$을 더해 큰 계수를 억제해요.**

**필수 조건.** 사전분포 $\mathcal N(\mathbf 0,\gamma^2 I)$와 잡음 분산 $\sigma^2$에서 $\lambda=\sigma^2/\gamma^2\gt 0$이면 $\Phi^\top\Phi+\lambda I$가 양의 정부호라 유일한 해가 존재해요.

**[예시 설정] 9차 모델과 입력 스케일링 $z=x/5$**

<details><summary>설명 보기</summary>

같은 10개 점에 $z=x/5$를 써서 각 행이 $(1,z_n,\ldots,z_n^9)$인 $\Phi$를 만들고, $x=-5$($z=-1$)에서 기준값 $g(-5)\approx 1.13$과 비교해요.

</details>

**관찰과 비용 함수.** 9차 모델의 끝점 예측식 $f_{\boldsymbol{\theta}}(-5)=\sum_{k=0}^{9}\theta_k(-1)^k$는 같지만, 계수 열벡터 $\boldsymbol{\theta}=(\theta_0,\ldots,\theta_9)^\top$에 정규화 강도 $\lambda=0.01$을 적용하면 $x=-5$ 예측이 21.61(ML)에서 3.19(MAP)로 줄어요.

$$
J_\lambda(\boldsymbol{\theta})=\|\mathbf y-\Phi\boldsymbol{\theta}\|^2+\lambda\|\boldsymbol{\theta}\|^2
$$

**[검산] ML($\lambda=0$)과 MAP($\lambda=0.01$)의 $J_{0.01}$ 비교**

<details><summary>계산 과정 보기</summary>

| 계수를 구할 때의 $\lambda$ | 훈련 RSS | 계수 제곱합 | $x=-5$ 예측 |
|---|---|---|---|
| 0 | ≈0 | 358945.908 | 21.61 |
| 0.01 | 0.346 | 21.962 | 3.19 |

같은 기준 $J_{0.01}$로 평가하면 ML 해는 $0+0.01\cdot 358945.908\approx 3589.459$, MAP 해는 $0.346+0.01\cdot 21.962\approx 0.566$이에요.

</details>

**기호 배역.** $\Phi$·$\mathbf y$는 관측으로 고정되고 $\boldsymbol{\theta}$가 찾을 미지수 후보이며, $\sigma$·$\gamma$·$\lambda$는 계산 전에 미리 정해 두는 값이에요. 여기서 $\lambda$는 우리가 고르는 정규화 강도라 PCA(1102)에서 분산을 뜻하던 고윳값 $\lambda_i$와 다른 기호예요. 사전 표준편차 $\gamma$는 0928·1014 정리노트의 $b$와 같은 역할이고, 이 노트의 $b$는 직선의 절편이에요.

[1. 사전분포에서 비용으로](#s1-ridge-objective) · [2. 행 미분에서 계수로](#s1-ridge-equation)

<a id="s1-ridge-objective"></a>

#### 1 / 2 ·  가우시안 사전분포에서 비용 읽기

관측 $\mathcal D$의 가우시안 우도(표준편차 $\sigma$)와 사전분포 $\mathcal N(\mathbf 0,\gamma^2 I)$의 곱이 왜 $J_\lambda(\boldsymbol{\theta})$가 되는지 확인해요.

$$
p(\boldsymbol{\theta}\mid\mathcal D)\propto p(\mathbf y\mid\Phi,\boldsymbol{\theta})\,p(\boldsymbol{\theta})
$$

↳ 관측 우도에 계수 사전밀도 곱

$$
\textcolor{#3182f6}{\frac{\|\mathbf y-\Phi\boldsymbol{\theta}\|^2}{2\sigma^2}+\frac{\|\boldsymbol{\theta}\|^2}{2\gamma^2}}
$$

↳ 음의 로그로 곱을 합으로 바꾸고 상수 생략

$$
J_\lambda(\boldsymbol{\theta})=\|\mathbf y-\Phi\boldsymbol{\theta}\|^2+\textcolor{#3182f6}{\lambda}\|\boldsymbol{\theta}\|^2
$$

↳ $2\sigma^2$ 곱해도 최소점 동일, $\lambda=\sigma^2/\gamma^2$

**여기서 얻은 결과.** $\gamma$가 작을수록 사전이 $0$에 모여 $\lambda=\sigma^2/\gamma^2$가 커지고 큰 계수에 더 무거운 비용이 붙어요.

<a id="s1-ridge-equation"></a>

#### 2 / 2 ·  미분해 MAP 계수 구하기

스칼라 비용 $J_\lambda(\boldsymbol{\theta})$의 행벡터 미분을 $0$으로 놓고 전치해 MAP 계수 열벡터를 구해요.

$$
\frac{1}{2}\frac{\partial J_\lambda}{\partial\boldsymbol{\theta}}=(\Phi\boldsymbol{\theta}-\mathbf y)^\top\Phi+\lambda\boldsymbol{\theta}^\top
$$

↳ 두 제곱합 미분 후 $2$로 나눔 ($1\times10$ 행벡터)

$$
\textcolor{#3182f6}{0_{1\times10}}=(\Phi\boldsymbol{\theta}-\mathbf y)^\top\Phi+\lambda\boldsymbol{\theta}^\top
$$

↳ 최소점에서 행 미분을 $0$으로 놓음

$$
0_{1\times10}=\textcolor{#3182f6}{\boldsymbol{\theta}^\top\Phi^\top\Phi-\mathbf y^\top\Phi}+\lambda\boldsymbol{\theta}^\top
$$

↳ 잔차 항을 계수 항과 관측값 항으로 전개

$$
\boldsymbol{\theta}^\top\Phi^\top\Phi+\lambda\boldsymbol{\theta}^\top=\textcolor{#3182f6}{\mathbf y^\top\Phi}
$$

↳ 관측값 항을 우변으로 이항

$$
\textcolor{#3182f6}{\Phi^\top\Phi\boldsymbol{\theta}+\lambda\boldsymbol{\theta}=\Phi^\top\mathbf y}
$$

↳ 양변 전치 → $10\times1$ 열벡터 방정식

$$
\textcolor{#3182f6}{(\Phi^\top\Phi+\lambda I)\boldsymbol{\theta}}=\Phi^\top\mathbf y
$$

↳ $I=I_{10}$으로 공통 열벡터 묶음

$$
\widehat{\boldsymbol{\theta}}_{\mathrm{MAP}}=\textcolor{#3182f6}{(\Phi^\top\Phi+\lambda I)^{-1}}\Phi^\top\mathbf y
$$

↳ $\lambda\gt0$이면 양의 정부호라 유일한 해 존재

**[조건] $\Phi^\top\Phi+\lambda I$가 항상 가역인 이유**

<details><summary>조건 확인하기</summary>

0이 아닌 임의의 열벡터 $\mathbf u$에 대해 $\mathbf u^\top(\Phi^\top\Phi+\lambda I)\mathbf u=\|\Phi\mathbf u\|^2+\lambda\|\mathbf u\|^2\gt 0$이므로 양의 정부호예요.

</details>

**기울기 한 개만 구해 볼까요?** $y=\theta x+\varepsilon$에서 관측 하나가 $(1,6)$이고 잡음 분산이 $1$이면 $J=(6-\theta)^2+\lambda\theta^2$예요.

$$
J^\prime=2(\theta-6)+2\lambda\theta=0\quad\Rightarrow\quad\hat\theta=\frac{6}{1+\lambda}.
$$

이차항 계수가 양수라 최소점이에요. 사전분산 $\gamma^2$을 $1$에서 $1/2$로 줄이면 $\lambda=1/\gamma^2$는 $1$에서 $2$로 커져요. 기울기는 $3$에서 $2$로, $x_*=3$의 예측값은 $9$에서 $6$으로 내려가요. 사전분포가 $0$ 근처에 더 모여 큰 기울기에 붙는 비용이 커졌기 때문이에요.

**주의.** 이 실습의 $\lambda I$는 상수항 $\theta_0$에도 비용을 붙여요($k=0$부터 합산). 또 $z=x/5$ 스케일링은 거듭제곱 크기를 줄여 수치 계산을 안정화하지만, $x$ 기저와 $z$ 기저에서 같은 $\lambda$를 쓰면 같은 곡선에 매기는 비용이 달라져요.

같은 9차 설계행렬에서 정규화 강도 $\lambda$만 계속 키우면 곡선과 훈련 오차는 어디까지 바뀔까요?

**페이지 요약**

가우시안 사전 $\mathcal N(\mathbf 0,\gamma^2 I)$ 아래 MAP은 잔차제곱합에 $\lambda\|\boldsymbol{\theta}\|^2$($\lambda=\sigma^2/\gamma^2$)을 더해 정규방정식 왼쪽에 $\lambda I$를 추가해요.

*용어*

- **최대 사후 추정(MAP)** — 관측 우도와 사전밀도의 곱을 최대화하는 계수 벡터 하나를 골라요.
- **정규화(regularization)** — 이 실습에서는 상수항을 포함한 계수의 제곱합에 비용을 붙여요.

*핵심 식*

- MAP 비용

  $$
  J_\lambda(\boldsymbol{\theta})=\|\mathbf y-\Phi\boldsymbol{\theta}\|^2+\lambda\|\boldsymbol{\theta}\|^2
  $$
- 정규화 강도

  $$
  \lambda=\sigma^2/\gamma^2
  $$
- MAP 정규방정식

  $$
  (\Phi^\top\Phi+\lambda I)\boldsymbol{\theta}=\Phi^\top\mathbf y
  $$

---

<a id="s1-lambda"></a>

### 차수는 그대로 두고 정규화 강도만 바꾸기

*1123 실습 · TA 실습 14쪽*

**정확히 말하면**

**$\lambda$를 키울수록 계수 제곱합은 줄고 훈련 RSS는 커지며, 지나치게 크면 데이터의 굽힘까지 놓치는 과소적합(underfitting)이 생겨요.**

**관찰.** 점 10개·9차식·$z=x/5$를 고정하고 $\lambda$만 $0.0001, 0.01, 0.1, 1$로 키우면 양 끝 이탈이 줄다가 $\lambda=1$에서는 필요한 굽힘까지 평평해져요.

![동일한 9차 모델의 정규화 강도 네 가지를 비교한 그래프. 강해질수록 곡선이 평평해진다.](figures_1123/fig-lambda-comparison.svg)

*점은 관측값, 점선은 생성 함수, 실선은 MAP 곡선이에요. 같은 눈금에서 λ만 바꿨어요.*

**수식과 구현.** 왼쪽 끝 예측은 $f_{\boldsymbol{\theta}}(-5)=\sum_{k=0}^{9}\theta_k(-1)^k$에 각 $\lambda$의 계수를 대입한 값이에요. 코드에서는 반데르몽드 행렬(Vandermonde matrix, `np.vander`)로 $(1,z,\ldots,z^9)$ 행을 만들고, 평가 입력도 똑같이 $5$로 나눠 `np.linalg.solve`로 풀어요.

**[검산] $\lambda$별 훈련 RSS·계수 제곱합·양 끝 예측 비교**

<details><summary>계산 과정 보기</summary>

| $\lambda$ | 훈련 RSS | 계수 제곱합 | $x=-5$ 예측 | $x=5$ 예측 |
|---|---|---|---|---|
| 0.0001 | 0.110 | 445.010 | 6.09 | −2.02 |
| 0.01 | 0.346 | 21.962 | 3.19 | −0.47 |
| 0.1 | 0.917 | 3.147 | 0.48 | −0.71 |
| 1 | 1.580 | 0.514 | 0.05 | −0.99 |

예컨대 $\lambda=0.1$이면 $J_{0.1}\approx 0.917+0.1\cdot 3.147$이에요. 기준 함수 값은 $g(-5)\approx 1.13$, $g(5)\approx -0.56$이라 평가 위치에 따라 더 가까운 $\lambda$가 달라요.

</details>

```python
lam = 0.1
Phi = np.vander(x / 5, 10, increasing=True)
lhs = Phi.T @ Phi + lam * np.eye(10)
rhs = Phi.T @ y
theta = np.linalg.solve(lhs, rhs)
x_plot = np.linspace(-5, 5, 300)
Phi_plot = np.vander(x_plot / 5, 10, increasing=True)
y_fit = Phi_plot @ theta
```

λ를 움직여 계수 크기와 MAP 곡선이 어떻게 바뀌는지 [MAP과 정규화 강도 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_02_MAP%EA%B3%BC_%EC%A0%95%EA%B7%9C%ED%99%94_%EA%B0%95%EB%8F%84.html)에서 확인해 보세요.

MAP은 계수 한 벌만 고르는데, 같은 가우시안 가정에서 계수의 분포 전체를 유지하면 어떤 예측을 할 수 있을까요?

**페이지 요약**

같은 9차 모델에서 $\lambda$를 키우면 계수 크기는 줄고 훈련 RSS는 커지며, 지나치게 크면 과소적합이 생겨요.

*용어*

- **과소적합(underfitting)** — 정규화가 지나치면 데이터의 구조를 따라갈 굽힘도 약해질 수 있어요.
- **반데르몽드 행렬(Vandermonde matrix)** — 입력 하나의 $1,z,\ldots,z^9$를 한 행에 담아요.

*핵심 식*

- 왼쪽 끝의 예측

  $$
  f_{\boldsymbol{\theta}}(-5)=\sum_{k=0}^{9}\theta_k(-1)^k
  $$

---

<a id="s2"></a>

## 3. 베이지안 선형회귀

<a id="s2-posterior"></a>

### 관측값으로 계수의 분포 갱신하기

*1123 실습 · 조교 실습자료 15–16쪽*

**정확히 말하면**

**베이지안 선형회귀는 가우시안 사전분포 $\mathcal N(\mathbf m_0,S_0)$와 관측 우도를 결합해 계수의 가우시안 사후분포 $\mathcal N(\mathbf m_N,S_N)$를 구해요.**

**핵심 연결.** 가우시안 사후분포에서는 평균 $\mathbf m_N$이 최빈값(mode)과 같아, 같은 모형의 MAP 해와 일치해요.

**사전분포에서 뽑은 곡선.** 차수를 $M=4$($z=x/5$, $\boldsymbol{\phi}(x)=(1,z,z^2,z^3,z^4)^\top$)로 바꾸고, 관측을 보기 전 사전분포 $\mathcal N(\mathbf 0,\gamma^2 I_5)$($\gamma=2$)에서 계수 $\boldsymbol{\theta}=(\theta_0,\ldots,\theta_4)^\top$를 다섯 번 뽑아 곡선 $\boldsymbol{\phi}(x)^\top\boldsymbol{\theta}$를 그려요.

![관측을 반영하기 전 가우시안 사전분포에서 뽑은 4차 곡선 다섯 개](figures_1123/fig-prior-curves.svg)

*실선 다섯 개는 사전분포에서 뽑은 곡선이에요. 점과 점선은 비교용 관측값과 생성 함수예요.*

**배역 전환.** ML·MAP에서 $\boldsymbol{\theta}$는 값 하나를 찾을 미지수였지만, 여기서는 관측 전후로 분포를 갖는 확률변수예요. $\Phi$·$\mathbf y$는 관측으로 고정되고 $\sigma$·$\mathbf m_0$·$S_0$는 관측 전에 미리 정해 두는 값이며, 이번에 계산할 대상은 사후분포의 평균 $\mathbf m_N$과 공분산 $S_N$이에요.

[1. 사후분포 계산](#s2-posterior-fit) · [2. MAP과 평균 비교](#s2-posterior-map)

<a id="s2-posterior-fit"></a>

#### 1 / 2 ·  관측값의 우도와 사전분포 곱하기

관측 $\mathcal D_N=\{(x_n,y_n)\}_{n=1}^N$($\Phi$: $10\times 5$, $\mathbf y$: $10\times 1$, 독립 잡음 $\varepsilon_n\sim\mathcal N(0,\sigma^2)$, $\sigma=0.2$)과 양의 정부호 사전분포 $\mathcal N(\mathbf m_0,S_0)$를 결합해 사후분포 $\mathcal N(\mathbf m_N,S_N)$를 구해요.

**정밀도(precision) 합산.** 역공분산(정밀도) 기준으로 사전 정밀도 $S_0^{-1}$에 데이터 항 $\sigma^{-2}\Phi^\top\Phi$를 더한 뒤 역행렬을 취해 $S_N$($5\times 5$)을 구하고, 사전평균과 관측 항을 합쳐 $\mathbf m_N$($5\times 1$)을 얻어요(실습: $\mathbf m_0=\mathbf 0, S_0=4I_5$).

$$
S_N=(S_0^{-1}+\sigma^{-2}\Phi^\top\Phi)^{-1}
$$

$$
\mathbf m_N=S_N(S_0^{-1}\mathbf m_0+\sigma^{-2}\Phi^\top\mathbf y)
$$

<a id="s2-posterior-map"></a>

#### 2 / 2 ·  같은 모형에서 MAP 복원하기

실습 설정($\mathbf m_0=\mathbf 0$, $S_0=\gamma^2 I_5$, $\gamma=2$)을 대입해 사후평균 $\mathbf m_N$이 왜 MAP 곡선과 겹치는지($x=0$에서 둘 다 약 $0.078$) 확인해요.

$$
\mathbf m_N=S_N\,\sigma^{-2}\Phi^\top\mathbf y
$$

↳ $\mathbf m_0=\mathbf 0$ 대입

$$
S_N=\bigl(\textcolor{#3182f6}{\gamma^{-2}I_5}+\sigma^{-2}\Phi^\top\Phi\bigr)^{-1}
$$

↳ $S_0=\gamma^2 I_5$ 대입

$$
S_N=\Bigl[\textcolor{#3182f6}{\sigma^{-2}\bigl(\Phi^\top\Phi+\tfrac{\sigma^2}{\gamma^2}I_5\bigr)}\Bigr]^{-1}
$$

↳ 괄호 안에서 $\sigma^{-2}$ 묶음

$$
S_N=\textcolor{#3182f6}{\sigma^2}\bigl(\Phi^\top\Phi+\tfrac{\sigma^2}{\gamma^2}I_5\bigr)^{-1}
$$

↳ 역행렬 시 스칼라 배율은 역수

$$
\mathbf m_N=\textcolor{#3182f6}{\sigma^2(\Phi^\top\Phi+\lambda I_5)^{-1}}\,\sigma^{-2}\Phi^\top\mathbf y
$$

↳ $\mathbf m_N$에 $S_N$ 대입, $\lambda=\sigma^2/\gamma^2=0.01$

$$
\mathbf m_N=(\Phi^\top\Phi+\lambda I_5)^{-1}\Phi^\top\mathbf y
$$

↳ $\sigma^2$와 $\sigma^{-2}$ 상쇄 → $\hat{\boldsymbol{\theta}}_{\mathrm{MAP}}$와 동일

**여기서 얻은 결과.** 가우시안 사후분포의 평균은 최빈값(mode)이므로 일반 가우시안 사전 $\mathcal N(\mathbf m_0,S_0)$에서도 사후평균과 MAP은 일치하며, 위 $\lambda I_5$ 꼴은 $\mathbf m_0=\mathbf 0, S_0=\gamma^2 I_5$의 특수 경우예요.

사후평균 $\mathbf m_N$은 대표 곡선을 주는데, 사후공분산 $S_N$은 새 입력에서 예측구간을 어떻게 만들어 낼까요?

**페이지 요약**

가우시안 사전분포와 관측 우도를 결합하면 계수의 사후분포 $\mathcal N(\mathbf m_N,S_N)$를 얻고, 그 평균은 같은 모형의 MAP 해와 일치해요.

*용어*

- **사후공분산(posterior covariance)** — 관측을 반영한 계수 간 공분산을 모은 $S_N$이에요.
- **최빈값(mode)** — 사후밀도가 가장 큰 계수예요. 가우시안 사후분포에서는 평균과 같아요.

*핵심 식*

- 사후공분산

  $$
  S_N=(S_0^{-1}+\sigma^{-2}\Phi^\top\Phi)^{-1}
  $$
- 사후평균

  $$
  \mathbf m_N=S_N(S_0^{-1}\mathbf m_0+\sigma^{-2}\Phi^\top\mathbf y)
  $$

---

<a id="s2-prediction"></a>

### 예측평균은 같은데 구간은 어디서 올까요?

*1123 실습 · 조교 실습자료 17쪽*

**정확히 말하면**

**새 입력 $x_*$에서 함수값 $f_*$와 새 관측값 $y_*$는 예측평균 $\mu_*=\boldsymbol{\phi}_*^\top\mathbf m_N$이 같지만, $y_*$의 분산에는 계수 불확실성 $v_f=\boldsymbol{\phi}_*^\top S_N\boldsymbol{\phi}_*$에 관측 잡음 분산 $\sigma^2$가 더해져요.**

**관찰.** 관측 10개를 고정하고 $x_*=0$에서 비교하면 $f_*$와 $y_*$의 평균은 둘 다 약 $0.078$이지만, 분산은 $f_*$가 약 $0.027$, $y_*$가 새 잡음 분산 $0.04$를 더한 약 $0.067$이에요.

**함수값의 분산.** 고정된 $\boldsymbol{\phi}_*$로 만든 선형결합 $f_*=\boldsymbol{\phi}_*^\top\boldsymbol{\theta}$도 가우시안이에요. 두 계수로 먼저 펼쳐 볼게요.

$$
\mu_*=\boldsymbol{\phi}_*^\top\mathbf m_N
$$

$$
\operatorname{Var}(\phi_{*,0}\theta_0+\phi_{*,1}\theta_1)=\mathbb E\bigl[(\phi_{*,0}\delta_0+\phi_{*,1}\delta_1)^2\bigr]
$$

↳ 계수 2개 축소판, 편차 $\delta_i=\theta_i-(\mathbf m_N)_i$

$$
\hphantom{\operatorname{Var}(\cdot)}=\textcolor{#3182f6}{\phi_{*,0}^2(S_N)_{00}+\phi_{*,0}\phi_{*,1}(S_N)_{01}+\phi_{*,1}\phi_{*,0}(S_N)_{10}+\phi_{*,1}^2(S_N)_{11}}
$$

↳ 제곱을 네 항으로, $\mathbb E[\delta_i\delta_j]=(S_N)_{ij}$

<details><summary>[왜?] 교차항이 0으로 지워지지 않는 이유</summary>

사후분포에서 계수끼리 상관이 있으면 $(S_N)_{01}\neq 0$이에요. PCA 고유기저 전개에서는 축끼리 내적이 $0$이라 교차항이 지워졌지만, 여기의 $(S_N)_{01}$은 내적이 아니라 공분산이라 그대로 남아요.

</details>

$$
\hphantom{\operatorname{Var}(\cdot)}=\textcolor{#3182f6}{\sum_{i,j=0}^{1}}\phi_{*,i}\phi_{*,j}(S_N)_{ij}
$$

↳ 네 항 = 두 첨자 $i,j$의 모든 짝

$$
v_f=\sum_{i,j=0}^4\phi_{*,i}\phi_{*,j}(S_N)_{ij}=\boldsymbol{\phi}_*^\top S_N\boldsymbol{\phi}_*
$$

↳ 계수 5개로 일반화, $(1\times 5)(5\times 5)(5\times 1)$ 스칼라

**관측 잡음 추가와 주변화(marginalization).** 새 관측 $y_*=f_*+\varepsilon_*$의 잡음 $\varepsilon_*\sim\mathcal N(0,\sigma^2)$는 계수 및 기존 잡음과 독립이므로 평균은 그대로, 분산에 $\sigma^2$만 더해져요. 이는 계수 후보별 우도를 사후밀도로 가중 적분하는 주변화와 같아요.

$$
f_*\mid x_*,\mathcal D_N\sim\mathcal N(\mu_*,v_f),\qquad y_*\mid x_*,\mathcal D_N\sim\mathcal N(\mu_*,v_f+\sigma^2)
$$

$$
p(y_*\mid x_*,\mathcal D_N)=\int p(y_*\mid x_*,\boldsymbol{\theta})\,p(\boldsymbol{\theta}\mid\mathcal D_N)\,d\boldsymbol{\theta}
$$

**중앙 약 95% 예측구간.** 새 관측의 표준편차 $s_*=\sqrt{v_f+\sigma^2}$에 대해 $\mu_*\pm 1.96s_*$로 구해요.

**평균 계수 하나만 대입하면.** $\mathbf m_N$ 곡선에 관측 잡음 $\sigma$만 붙이면 구간 폭이 모든 입력에서 $3.92\sigma\approx 0.78$로 같아요. 실제 폭은 $x_*=0$에서 약 $1.01$, 관측 구간 끝인 $x_*=-5$에서 약 $1.95$로, $v_f$가 관측이 드문 곳의 계수 불확실성을 더해 줘요. 그래서 구간이 넓은 입력이 다음 관측을 모으면 효과가 큰 곳을 알려 줘요.

**[검산] $x_*=0$에서의 $v_f$와 95% 예측구간 계산**

<details><summary>계산 과정 보기</summary>

$x_*=0$이면 $\boldsymbol{\phi}_*=(1,0,0,0,0)^\top$이라 $f_*=\theta_0$이고, $\mu_*=(\mathbf m_N)_0\approx 0.078$, $v_f=(S_N)_{00}\approx 0.027$이에요. 95% 예측구간은 $0.078\pm 1.96\sqrt{0.027+0.04}\approx[-0.429,0.585]$예요.

</details>

예측 입력을 움직여 함수값과 새 관측값의 95% 구간 폭을 [관측 추가와 예측구간 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_03_%EA%B4%80%EC%B8%A1_%EC%B6%94%EA%B0%80%EC%99%80_%EC%98%88%EC%B8%A1%EA%B5%AC%EA%B0%84.html)에서 비교해 보세요.

아직 보지 않은 입력에서 $y_*$를 실제로 관측해 학습에 추가하면, 계수의 사후분포와 예측구간 폭은 어디가 얼마나 줄어들까요?

**페이지 요약**

새 입력 $x_*$에서 함수값과 새 관측값의 예측평균은 같지만, 새 관측값의 분산에는 계수 불확실성 $v_f$에 관측 잡음 분산 $\sigma^2$가 더해져요.

*용어*

- **예측구간(predictive interval)** — 고정한 입력에서 새 관측값을 정해진 확률로 포함하는 범위예요.
- **주변화(marginalization)** — 계수 후보별 관측 우도를 계수의 사후밀도로 가중해 적분해요.

*핵심 식*

- 함수값의 분산

  $$
  v_f=\boldsymbol{\phi}_*^\top S_N\boldsymbol{\phi}_*
  $$
- 새 관측값의 분포

  $$
  y_*\mid x_*,\mathcal D_N\sim\mathcal N(\mu_*,v_f+\sigma^2)
  $$
- 중앙 약 95% 예측구간

  $$
  \mu_*\pm1.96s_*
  $$

---

<a id="s2-update"></a>

### 실제 관측값을 하나씩 더하면

*1123 실습 · 조교 실습자료 18–20쪽*

**정확히 말하면**

**새 관측 $(x_{\mathrm{new}},y_{\mathrm{new}})$를 추가하면 직전 사후분포가 새 사전분포가 되는 순차 갱신으로 그 위치 주변의 함수값 분산 $v_f$가 줄어들어요.**

**필수 구분.** 계수 불확실성 $v_f$는 줄어도 새 관측의 독립 잡음 분산 $\sigma^2$는 사라지지 않아요.

<details><summary>[예시 설정] 4차 베이지안 모형에 양 끝 관측 2개 순차 추가</summary>

앞 토픽의 10개 점·4차 모형·$\sigma=0.2$를 고정하고 $(-5,1.12538)$과 $(5,-0.49806)$을 차례로 추가해요.

</details>

![같은 눈금에서 관측 수 10, 11, 12일 때 95퍼센트 예측구간 비교. 관측을 추가한 왼쪽 끝과 오른쪽 끝의 구간이 각각 좁아진다.](figures_1123/fig-observation-updates.svg)

*실선은 예측평균, 띠는 새 관측값의 95% 예측구간, 점선은 생성 함수예요. +는 처음 10개에 이어 추가한 관측값이에요.*

| 사용한 관측 | $x_*=-5$ 구간 폭 | $x_*=5$ 구간 폭 |
|---|---|---|
| 처음 10개 | 1.95 | 1.21 |
| 11개 · $x=-5$ 관측 추가 | 1.06 | 1.20 |
| 12개 · $x=5$ 관측 추가 | 1.06 | 0.98 |

**순차 갱신.** 직전 사후분포를 다음 관측의 사전분포로 써요. 새 입력은 $\Phi^\top\Phi$를 바꿔 분산을 줄여요. 관측한 값은 $\Phi^\top\mathbf y$를 통해 평균에 반영돼요.

$$
p(\boldsymbol{\theta}\mid\mathcal D_{N+1})\propto p(y_{\mathrm{new}}\mid x_{\mathrm{new}},\boldsymbol{\theta})\,p(\boldsymbol{\theta}\mid\mathcal D_N)
$$

**[검산] $x_*=-5$ 관측 추가 전후 95% 구간 폭**

<details><summary>계산 과정 보기</summary>

$x_*=-5$에서 점 하나를 추가하자 $v_f$가 $0.2073\to 0.0335$로 줄어요.

$$
3.92\sqrt{0.2073+0.04}\approx 1.95,\qquad 3.92\sqrt{0.0335+0.04}\approx 1.06
$$

</details>

**한 번 더 관측하면?** $y=\theta+\varepsilon$에서 현재 $\theta\sim\mathcal N(1,2)$이고 매번 독립인 잡음은 $\mathcal N(0,1)$이에요. $y=4$를 관측했어요. 분산의 역수인 정밀도를 더한 뒤 그 비율로 평균을 섞어요.

$$
v'=(1/2+1)^{-1}=2/3,\qquad m'=v'(1/2+4)=3.
$$

새 사후분포는 $\mathcal N(3,2/3)$이에요. **다음 관측**의 예측분포는 갱신 전 $\mathcal N(1,3)$에서 갱신 후 $\mathcal N(3,5/3)$으로 바뀌어요. 두 경우 모두 다음 잡음의 분산 $1$을 한 번 더했어요.

관측 수를 30개까지 늘리거나 직접 추가 모드에서 한 점씩 더하며 예측구간의 변화를 [관측 추가와 예측구간 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_03_%EA%B4%80%EC%B8%A1_%EC%B6%94%EA%B0%80%EC%99%80_%EC%98%88%EC%B8%A1%EA%B5%AC%EA%B0%84.html)에서 비교해 보세요.

지금까지 실습으로 확인한 ML·MAP·베이지안 회귀의 핵심 식을 중간고사 풀이 순서대로 한 번에 복원해 볼까요?

**페이지 요약**

새 관측을 추가하면 직전 사후분포를 새 사전분포로 삼는 순차 갱신으로 그 위치의 예측구간 폭이 줄지만, 관측 잡음 분산 $\sigma^2$는 남아요.

*용어*

- **순차 갱신(sequential update)** — 직전 사후분포를 새 사전분포로 써서 다음 관측 하나를 반영해요.
- **새 관측의 잡음 분산** — 계수의 사후분포를 갱신해도 새 관측값에는 $\sigma^2$가 더해져요.

*핵심 식*

- 순차 갱신

  $$
  p(\boldsymbol{\theta}\mid\mathcal D_{N+1})\propto p(y_{\mathrm{new}}\mid x_{\mathrm{new}},\boldsymbol{\theta})\,p(\boldsymbol{\theta}\mid\mathcal D_N)
  $$
- 95% 구간의 전체 폭

  $$
  3.92\sqrt{v_f+\sigma^2}
  $$

---

<a id="s3"></a>

## 4. 요약 · 예고

<a id="s3-cheatsheet"></a>

### 중간고사 풀이를 다시 꺼내는 순서

| 문항과 답의 대상 | 계산을 복원하는 순서 |
|---|---|
| 6번 · 계수 벡터 | 특징 행으로 $\Phi$ 구성 → 공통 분산 독립 가우시안 잡음에서 ML은 RSS 최소화 → $\mathcal N(\mathbf 0,\gamma^2 I)$ 사전 MAP은 정규방정식 왼쪽에 $\lambda I$ 추가. |
| 9번 · 계수의 분포 | $S_N=(S_0^{-1}+\sigma^{-2}\Phi^\top\Phi)^{-1}$ 계산 → $\mathbf m_N=S_N(S_0^{-1}\mathbf m_0+\sigma^{-2}\Phi^\top\mathbf y)$ 계산. |
| 10번 · 출력의 분포 | $\mu_*=\boldsymbol{\phi}_*^\top\mathbf m_N$, $v_f=\boldsymbol{\phi}_*^\top S_N\boldsymbol{\phi}_*$ 계산 → 새 관측값 분산에는 $\sigma^2$ 추가. |

**마지막 검산.** 후보끼리는 같은 검증점에서 비교했나요? 사전분산을 줄이면 정규화가 강해지나요? 다음 관측에는 새 잡음 분산을 더했나요?

---

<a id="s3-next"></a>

### 다음 실습 예고

- 주성분분석(PCA)
- EM 알고리즘

---

<a id="s3-links"></a>

### 실습 자료와 다시 볼 정리노트

**복습문제 v2** · [문제지 PDF](../복습문제v2_1123_Regression_Practice-문제.pdf) · [문제해설 HTML](../문제해설v2_1123_Regression_Practice.html)

| 문항 | 본문 다시 보기 | 풀이 확인 |
|---|---|---|
| [1번](../복습문제v2_1123_Regression_Practice-문제.pdf#page=1) | [학습 오차와 검증 오차](#s0-degree) | [1번 해설](../문제해설v2_1123_Regression_Practice.html#p1) |
| [2번](../복습문제v2_1123_Regression_Practice-문제.pdf#page=2) | [사전분산과 기울기](#s1-ridge) | [2번 해설](../문제해설v2_1123_Regression_Practice.html#p2) |
| [3번](../복습문제v2_1123_Regression_Practice-문제.pdf#page=3) | [다음 관측의 불확실성](#s2-update) | [3번 해설](../문제해설v2_1123_Regression_Practice.html#p3) |

- [확인문제 · 1123 선형회귀 실습 즉시 채점](../%ED%99%95%EC%9D%B8%EB%AC%B8%EC%A0%9C_1123_Linear_Regression_Practice.html)
- [기존 정리노트 · 최대우도 정규방정식 (0928)](../../0928/%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_0928_Linear_Regression.html#s1-theta-ml)
- [기존 정리노트 · 함수값과 새 관측값의 불확실성 (1014)](../../1014/%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1014_Bayesian_Posterior_Prediction.html#s2-uncertainty)

---

이영석 조교 실습자료 7–20쪽, 머신러닝기초 중간고사 6·9·10번, *Mathematics for Machine Learning* 9장.
