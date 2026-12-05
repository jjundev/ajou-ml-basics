# 가우시안 혼합 모델과 책임도

정방철 교수님 머신러닝기초 · 11월 11일 · MML 6장 및 11장

> [HTML 원본](../정리노트_1111_Gaussian_Mixture_Models.html)과 같은 내용을 담았어요. 그림은 `figures_1111/` 폴더의 SVG, 위젯은 대표 설정의 정적 그림으로 바꿨어요. 수식은 `$…$` / `$$…$$`라서 GitHub, Obsidian, Typora에서 보여요.

**목차**

- [밀도와 혼합](#s0)
  - [여러 봉우리에서 하나의 밀도로](#s0-learning-map)
  - [확률밀도를 읽는 법](#s0-pdf)
  - [확률을 가중치로 쓰는 이유](#s0-convex)
- [가우시안 혼합 모델](#s1)
  - [한 성분의 위치와 모양](#s1-gaussian)
  - [여러 가우시안을 섞는 법](#s1-mixture)
  - [모델을 정하는 파라미터](#s1-parameters)
- [우도와 책임도](#s2)
  - [표본의 혼합밀도에서 로그우도로](#s2-likelihood)
  - [어느 성분에서 왔을 확률인가](#s2-responsibility)
  - [책임도 표를 읽는 법](#s2-matrix)
- [요약 · 예고](#s3)
  - [핵심 식 정리](#s3-cheatsheet)
  - [다음 수업](#s3-next)
  - [관련 자료](#s3-links)

<a id="s0"></a>

## 밀도와 혼합

<a id="s0-learning-map"></a>

### 여러 봉우리에서 하나의 밀도로

**먼저 큰 그림**

**오늘의 질문.** 관측값이 여러 곳에 모여 있을 때, 가우시안 여러 개를 섞어 하나의 확률밀도 $p(\mathbf{x}\mid\boldsymbol{\theta})$를 어떻게 만들고 평가하나요?

**이전 개념과의 연결.** 단일 가우시안은 평균과 공분산으로 위치와 모양을 정해요. 혼합 모델은 성분마다 그 값을 두고, 전체에서 차지하는 혼합비 $\pi_k$를 더해요.

| 질문 | 구하는 것 |
|---|---|
| 이 모델에서 관측값 주변은 얼마나 조밀한가? | 한 점에서의 혼합 밀도 $p(\mathbf{x}\mid\boldsymbol{\theta})$ |
| 어떤 설정이 관측값 전체에 높은 우도를 주는가? | 파라미터를 비교할 로그우도 $\ell(\boldsymbol{\theta})$ |
| 주어진 모델에서 이 관측값은 어느 성분에서 나왔을까? | 성분별 사후확률인 책임도 $r_{nk}$ |

**결과의 종류.** 모델을 고정하면 한 점의 밀도와 책임도를 구하고, 표본 전체를 넣으면 모델을 비교할 로그우도를 얻어요.

**수식의 역할.** 혼합 밀도는 가중합, 로그우도는 독립 표본 밀도 곱의 로그, 책임도는 한 성분 가중 밀도를 혼합 밀도로 나눈 사후확률이에요.

**주요 혼동.** 혼합비 $\pi_k$는 관측 전의 성분 선택 확률이고, 책임도 $r_{nk}$는 관측 위치의 성분 밀도까지 반영한 관측 후 확률이에요.

**페이지 요약**

성분을 섞어 밀도를 만들고, 표본 전체로 모델을 비교하고, 관측값 하나의 책임도를 구해요.

*용어*

- **혼합비** — 관측 전의 성분 선택 확률이에요.
- **책임도** — 모델과 관측값이 주어졌을 때의 성분별 사후확률이에요.

---

<a id="s0-pdf"></a>

### 확률밀도를 읽는 법

*1111 수업*

**쉽게 말하면**

어떤 범위에 값이 들어올 가능성은 그 범위의 곡선 아래 면적으로 읽어요. 한 점에는 너비가 없어서 면적도 없어요.

![종 모양 곡선 아래에서 두 경계 사이의 면적을 칠한 그림](figures_1111/fig-gmm-area.svg)

*색칠된 면적만큼 이 구간에 값이 들어올 가능성이 있어요.*

**정확히 말하면**

**연속형 값 $X$의 구간 확률은 확률밀도함수(probability density function, PDF) $f_X$의 적분 면적이며, 한 점의 확률은 $0$이에요.**

**성립 조건.** 모든 점에서 $f_X(x)\ge 0$이고 전체 적분이 $1$이에요.

$$
P(a\le X\le b)=\int_a^b f_X(x)\,dx,\qquad P(X=x)=0
$$

**주의.** 밀도 높이 $f_X(x)$는 확률 자체가 아니에요. 좁은 구간에 확률이 몰리면 밀도 높이는 $1$을 넘을 수 있어요.

<details><summary>[검산] $0\le x\le 1$에서 밀도 높이와 누적확률 비교</summary>

$0\le x\le 1$에서 $f_X(x)=3x^2$(그 밖에서 $0$)이면 $0\le t\le 1$의 누적확률은 $F_X(t)=P(X\le t)=\int_0^t 3x^2\,dx=t^3$이에요. 끝점 $x=1$에서 밀도 높이 $f_X(1)=3$은 $1$을 넘지만 누적확률은 $F_X(1)=1$이에요.

</details>

면적이 1인 확률밀도 여러 개를 합쳐도 전체 면적이 1로 유지되려면 어떻게 섞어야 할까요?

**페이지 요약**

밀도는 음이 아니고 전체 적분은 1이에요. 높이가 1보다 큰 점도 있을 수 있고, 한 점의 확률은 0이에요.

*핵심 식*

- 구간 확률

  $$
  P(a\le X\le b)=\int_a^b f_X(x)\,dx
  $$

---

<a id="s0-convex"></a>

### 확률을 가중치로 쓰는 이유

*1111 수업*

**정확히 말하면**

**면적이 $1$인 밀도 $p_1,\ldots,p_K$를 비음수 혼합비 $\pi_k$($\sum_k\pi_k=1$)로 가중합(볼록 결합, convex combination)하면 새 함수도 확률밀도가 돼요.**

**관찰.** 면적이 $1$인 두 밀도를 그대로 더하면 면적이 $1+1=2$지만, $0.75$와 $0.25$를 곱해 더하면 $0.75\cdot 1+0.25\cdot 1=1$이에요.

$$
p(\mathbf{x})=\sum_{k=1}^{K}\pi_k p_k(\mathbf{x}),\qquad \pi_k\ge 0,\quad \sum_{k=1}^{K}\pi_k=1
$$

**밀도 조건과 생성 과정.** 비음수 합이라 $p(\mathbf{x})\ge 0$이고 항별 적분은 $1$이에요. 이산 변수 $Z$를 $P(Z=k)=\pi_k$로 뽑은 뒤 $p_k$에서 표본을 뽑으면, $Z$를 모를 때의 밀도는 기댓값 $\mathbb{E}[p_Z(\mathbf{x})]$와 같아요.

$$
\int p(\mathbf{x})\,d\mathbf{x}=\sum_{k=1}^K\pi_k\int p_k(\mathbf{x})\,d\mathbf{x}=\sum_{k=1}^K\pi_k=1
$$

**주의.** 두 조건은 깨질 때 다르게 무너져요. 합이 $1$이 아니면 면적이 $\sum_k\pi_k$로 바뀌고(그대로 더하면 $2$), 어떤 $\pi_k\lt 0$이면 면적은 $1$이어도 음수인 곳이 생길 수 있어요. 예를 들어 $p_1=\mathcal{N}(0,1)$, $p_2=\mathcal{N}(3,1)$로 만든 $1.5p_1-0.5p_2$는 면적이 $1$이지만 $x=3$에서 약 $-0.19$예요.

이제 이 틀에 넣을 가우시안 성분 하나는 위치와 퍼짐을 어떤 수식으로 정할까요?

**페이지 요약**

비음수 가중치의 합을 1로 두면 성분들을 섞은 함수도 확률밀도가 돼요.

*용어*

- **볼록 결합(convex combination)** — 가중치가 비음수이며 합이 1인 가중합이에요.
- **혼합비 $\pi_k$** — 관측 전 성분 $k$를 선택할 확률이에요.

*핵심 식*

- 볼록 결합

  $$
  p(\mathbf{x})=\sum_{k=1}^{K}\pi_k p_k(\mathbf{x})
  $$

---

<a id="s1"></a>

## 가우시안 혼합 모델

<a id="s1-gaussian"></a>

### 한 성분의 위치와 모양

*1111 수업 · MML §6.5 · §11.1*

**쉽게 말하면**

점들이 한 곳에 모여 있다고 생각해요. 모인 곳의 한가운데를 옮기거나, 점들이 어느 쪽으로 더 멀리 흩어지는지 바꿀 수 있어요.

![중심은 같고 퍼지는 방향이 서로 다른 두 등고선](figures_1111/fig-gmm-shape.svg)

*점은 두 모양의 공통 중심이고, 테두리는 퍼지는 방향을 보여 줘요.*

**정확히 말하면**

**다변량 가우시안은 평균 $\boldsymbol{\mu}_k\in\mathbb{R}^D$로 중심을, 대칭·양의 정부호 공분산 $\Sigma_k\in\mathbb{R}^{D\times D}$로 퍼짐을 정하며 봉우리가 하나뿐이에요.**

**공분산과 제곱 거리.** $\Sigma_k$의 $(i,j)$ 칸은 $\operatorname{Cov}(X_i,X_j)$라 대칭이고 대각은 $\operatorname{Var}(X_i)$예요. 관측 열벡터 $\mathbf{x}\in\mathbb{R}^D$의 편차에 $\Sigma_k^{-1}$를 끼워 $(1\times D)(D\times D)(D\times 1)$ 스칼라 제곱 거리 $d_k^2(\mathbf{x})$를 재요. 이 식에서 $\mathbf{x}$는 밀도를 잴 위치이고, $\boldsymbol{\mu}_k,\Sigma_k$는 성분 $k$에 정해 둔 파라미터예요. $\Sigma_k$는 합 기호 $\sum$와 모양만 같은 공분산 행렬이에요.

$$
d_k^2(\mathbf{x})=(\mathbf{x}-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}-\boldsymbol{\mu}_k)
$$

<details><summary>[검산] 대각 공분산 $\operatorname{diag}(4,1)$에서 편차 $(1,1)^\top$의 제곱 거리</summary>

$\Sigma_k^{-1}=\operatorname{diag}(1/4,1)$이에요. $2\times 2$ 곱을 네 항(편차 $i$ × 행렬 $(i,j)$ 칸 × 편차 $j$)으로 펼치면 대각 밖 칸이 $0$이라 교차항 두 개가 지워져요.

$$
d_k^2=\begin{bmatrix}1&1\end{bmatrix}\begin{bmatrix}1/4&0\\0&1\end{bmatrix}\begin{bmatrix}1\\1\end{bmatrix}=1\cdot\tfrac14\cdot1+1\cdot0\cdot1+1\cdot0\cdot1+1\cdot1\cdot1=\tfrac54
$$

더 넓게 퍼진 첫 좌표 편차가 작게 반영돼요. 대각 밖 칸이 $0$이 아닌 일반 $\Sigma_k$에서는 교차항이 남아요.

</details>

**양의 정부호와 밀도식.** $\Sigma_k$가 양의 정부호여야 역행렬과 $|\Sigma_k|\gt 0$이 존재하고, 중심 밖에서 $d_k^2\gt 0$이라 지수항이 감소해요(1차원에서는 $\sigma_k^2\gt 0$). $c_k$는 전체 적분을 $1$로 맞추는 정규화 상수예요.

$$
c_k=(2\pi)^{-D/2}|\Sigma_k|^{-1/2},\qquad \mathcal{N}(\mathbf{x}\mid\boldsymbol{\mu}_k,\Sigma_k)=c_k\exp(-d_k^2(\mathbf{x})/2)
$$

가우시안 하나는 봉우리가 하나뿐인데, 여러 곳에 모인 데이터를 나타내려면 가우시안을 어떻게 합쳐야 할까요?

**페이지 요약**

가우시안 하나의 봉우리는 평균에 있어요. 양의 정부호인 공분산은 방향별 퍼짐과 정규화에 쓰여요.

*용어*

- **공분산 행렬 (covariance matrix)** — 대각에는 각 좌표의 분산, 대각 밖에는 두 좌표의 공분산을 담는 대칭 행렬이에요.
- **정규화 상수 (normalization constant)** — $c_k=(2\pi)^{-D/2}|\Sigma_k|^{-1/2}$로, 전체 적분을 1로 맞춰요.

*핵심 식*

- 편차의 제곱 거리

  $$
  d_k^2(\mathbf{x})=(\mathbf{x}-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}-\boldsymbol{\mu}_k)
  $$
- 가우시안 밀도

  $$
  \mathcal{N}(\mathbf{x}\mid\boldsymbol{\mu}_k,\Sigma_k)=c_k\exp(-d_k^2(\mathbf{x})/2)
  $$

---

<a id="s1-mixture"></a>

### 여러 가우시안을 섞는 법

*1111 수업 · MML §11.1 · 그림 11.2*

**쉽게 말하면**

서로 다른 곳에 점이 모이면 무리마다 하나의 곡선을 그려요. 자주 뽑히는 무리의 곡선은 더 많이 반영하고, 같은 위치의 높이를 합쳐요.

![같은 위치에서 세 점선의 높이를 더해 실선의 높이를 구하는 그림](figures_1111/fig-gmm-weighted-densities.svg)

*점선은 각 무리가 보탠 높이예요. 한 위치의 점선 높이를 모두 더하면 실선의 높이가 돼요.*

**정확히 말하면**

**가우시안 혼합 모델(GMM)은 $K$개 가우시안을 혼합 가중치 $\pi_k$($\pi_k\ge 0, \sum_k\pi_k=1$)로 볼록 결합한 밀도예요.**

**기호.** $\boldsymbol{\theta}=\{\pi_k,\boldsymbol{\mu}_k,\Sigma_k\}_{k=1}^K$는 전체 파라미터 묶음이에요.

[볼록 결합](#s0-convex)에 가우시안을 넣으므로 비음수이고 적분이 $1$이에요. 확률 $\pi_k$로 성분 $k$를 뽑아 표본을 만들되, 성분 번호를 모르므로 모든 $k$의 가중 성분을 더해요.

$$
p(\mathbf{x}\mid\boldsymbol{\theta})=\sum_{k=1}^{K}\pi_k\mathcal{N}(\mathbf{x}\mid\boldsymbol{\mu}_k,\Sigma_k)
$$

<details><summary>[검산] 1차원 3성분 혼합 밀도의 $x=0$ 높이 비교</summary>

평균·분산이 $(-2,1/2)$, $(1,2)$, $(4,1)$이고 혼합비가 $0.5, 0.2, 0.3$일 때:

$$
p(x\mid\boldsymbol{\theta})=0.5\mathcal{N}(x\mid -2,1/2)+0.2\mathcal{N}(x\mid 1,2)+0.3\mathcal{N}(x\mid 4,1)
$$

$x=0$에서 가중 성분 높이는 약 $0.00517, 0.04394, 0.00004$(합 $0.04915$)로, 가중치가 가장 작은 성분 2가 가장 크게 기여해요.

</details>

**주의.** 한 점의 기여는 **혼합비 × 그 위치의 밀도**예요. 또 2차원 등고선 봉우리가 두 개여도 한 좌표만 남긴 주변 밀도에서는 하나로 겹칠 수 있어요.

성분 개수 $K$와 차원 $D$가 정해졌을 때, 이 혼합 모델을 결정하는 독립 파라미터는 몇 개일까요?

**페이지 요약**

같은 위치에서 가우시안별 밀도에 선택 확률을 곱해 더해요. 가중치가 음이 아니고 합이 1이면 혼합 밀도도 전체 적분이 1이에요.

*용어*

- **혼합 가중치 (mixture weight)** — 관측을 뽑기 전에 성분을 선택할 확률이에요.
- **가중 성분 (weighted component)** — 가중치와 해당 위치에서의 가우시안 밀도를 곱한 값이에요. 곡선이 겹치는 곳에서 여러 성분이 같은 봉우리에 기여해요.
- **주변 밀도의 봉우리** — 한 좌표만 남기면 결합 밀도와 봉우리 수가 달라질 수 있어요.

*핵심 식*

- 가우시안 혼합 밀도

  $$
  p(\mathbf{x}\mid\boldsymbol{\theta})=\sum_{k=1}^{K}\pi_k\mathcal{N}(\mathbf{x}\mid\boldsymbol{\mu}_k,\Sigma_k)
  $$

---

<a id="s1-parameters"></a>

### 모델을 정하는 파라미터

*1111 수업 · MML §11.1*

**정확히 말하면**

**$D$차원·$K$성분 GMM의 독립 파라미터 수는 성분당 평균 $D$개, 대칭 공분산 $D(D+1)/2$개, 자유 혼합비 $K-1$개의 합이에요.**

**제약.** 앞 $K-1$개 가중치는 비음수·합 $\le 1$($\pi_K=1-\sum_{k=1}^{K-1}\pi_k$), 각 $\Sigma_k$는 양의 정부호예요.

**대칭 공분산 원소 수.** $D^2$칸을 모두 세면 $D=2$에서 $4$개지만, $\Sigma_{12}=\Sigma_{21}$이라 한쪽을 정하면 다른 쪽이 정해져 $3$개만 독립이에요. 일반적으로 대각 $D$개와 위쪽 삼각형 $D(D-1)/2$개만 정하면 아래쪽이 결정돼요.

$$
D+\frac{D(D-1)}{2}=\frac{D(D+1)}{2}
$$

| 세는 기준 | 일반식 | $D=2,\ K=3$ |
|---|---|---|
| 기입하는 값 | $K\bigl(D+\frac{D(D+1)}{2}\bigr)+K$ | $3(2+3)+3=18$ |
| 독립 파라미터 수 | $K\bigl(D+\frac{D(D+1)}{2}\bigr)+(K-1)$ | $3(2+3)+2=17$ |

파라미터 후보 $\boldsymbol{\theta}$를 여러 개 세웠을 때, 주어진 관측 데이터 전체를 어느 모델이 더 잘 설명하는지 어떻게 비교할까요?

**페이지 요약**

성분마다 평균 $D$개와 대칭 공분산의 서로 다른 원소를 세고, 합이 1인 가중치에서는 자유롭게 정할 수 있는 $K-1$개를 더해요.

*핵심 식*

- 독립 파라미터 수

  $$
  K\bigl(D+\frac{D(D+1)}{2}\bigr)+(K-1)
  $$

---

<a id="s2"></a>

## 우도와 책임도

<a id="s2-likelihood"></a>

### 표본의 혼합밀도에서 로그우도로

*1111 수업 · MML §11.2*

**쉽게 말하면**

같은 두 점을 두고 두 모형을 비교해요. 두 곡선은 그대로 두고, 첫째 곡선을 섞는 비율만 A에서는 60%, B에서는 80%로 바꿨어요. 한 점씩 보면 두 모형 중 어느 쪽의 높이가 더 클까요?

![공통 눈금에서 첫째 점의 혼합 밀도는 A가 0.36, B가 0.28이고, 둘째 점에서는 A가 0.44, B가 0.52](figures_1111/fig-gmm-likelihood.svg)

*첫째 점에서는 A가, 둘째 점에서는 B가 높아요. 점별로 이긴 횟수는 1대 1이에요.*

**정확히 말하면**

**i.i.d. 데이터 $\mathcal{X}=(\mathbf{x}_1,\ldots,\mathbf{x}_N)$의 우도는 표본별 혼합 밀도의 곱이고, 로그우도 $\ell(\boldsymbol{\theta})=\sum_{n=1}^N\log\bigl(\sum_{k=1}^K\pi_k p_k(\mathbf{x}_n)\bigr)$는 그 자연로그예요.**

**핵심 제약.** 로그는 바깥 표본 곱만 합으로 바꾸고, 안쪽 성분 합은 로그 안에 남아요.

**재구성** 두 점 $x_1, x_2$의 성분 밀도는 각각 $(0.2, 0.6)$과 $(0.6, 0.2)$예요. 모형 A($\pi_1=0.6$)는 $(0.36, 0.44)$, 모형 B($\pi_1=0.8$)는 $(0.28, 0.52)$를 줘요.

<a id="s2-likelihood-product"></a>

#### 1 / 2 표본별 밀도의 곱

독립 표본 $\mathcal{X}=(x_1,x_2)$의 점별 밀도를 곱해 결합 밀도를 비교해요.

$$
p(\mathcal{X}\mid\boldsymbol{\theta}_A)=0.36\cdot 0.44=0.1584,\qquad p(\mathcal{X}\mid\boldsymbol{\theta}_B)=0.28\cdot 0.52=0.1456
$$

**우도(likelihood).** $\mathcal{X}$를 고정하고 $\boldsymbol{\theta}$의 함수로 보면, 점별로 이긴 횟수(1대 1)로는 가리지 못하던 두 모형이 곱에서는 A가 더 커요. 일반적으로 i.i.d. 관측 열벡터 $\mathbf{x}_n$($n=1,\ldots,N$)의 우도는 개별 혼합 밀도의 곱이에요.

$$
p(\mathbf{x}_n\mid\boldsymbol{\theta})=\sum_{k=1}^K\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k),\qquad p(\mathcal{X}\mid\boldsymbol{\theta})=\prod_{n=1}^N p(\mathbf{x}_n\mid\boldsymbol{\theta})
$$

<a id="s2-likelihood-log"></a>

#### 2 / 2 표본별 로그의 합

표본이 많으면 밀도 곱이 $0$으로 반올림(언더플로우)되므로, 자연로그를 취해 합으로 바꿔요.

<details><summary>[검산] 두 점을 500회 반복했을 때 언더플로우와 로그우도 비교</summary>

64비트 부동소수점에서 $0.1584^{500}$과 $0.1456^{500}$은 모두 $0$이 돼요. 로그 합은 A가 $500(\log 0.36+\log 0.44)\approx -921.3$, B가 $-963.4$로 순위가 유지돼요.

</details>

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
\ell(\boldsymbol{\theta})=\log p(\mathcal{X}\mid\boldsymbol{\theta})
$$

↳ 우도가 양수라 로그를 취해도 순위가 같아요

<details><summary>[왜?] 로그를 취해도 최대우도 추정 결과가 같은 이유</summary>

로그는 단조증가함수라 $\ell(\boldsymbol{\theta})$ 최대화와 $-\ell(\boldsymbol{\theta})$ 최소화 모두 같은 최적점을 줘요.

</details>

$$
\hphantom{\ell(\boldsymbol{\theta})}=\textcolor{#3182f6}{\sum_{n=1}^N\log} p(\mathbf{x}_n\mid\boldsymbol{\theta})
$$

↳ 곱의 로그는 로그의 합

$$
\ell(\boldsymbol{\theta})=\sum_{n=1}^N\log\textcolor{#3182f6}{\left(\sum_{k=1}^K\pi_k p_k(\mathbf{x}_n)\right)}
$$

↳ 한 표본의 혼합 밀도 대입, $p_k$는 성분 $k$의 밀도

<details><summary>[표기] 성분 밀도 $p_k$와 안쪽·바깥쪽 합의 역할</summary>

$p_k(\mathbf{x}_n)=\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)$예요. 안쪽 $k$ 합은 한 관측의 성분 높이를, 바깥 $n$ 합은 관측별 로그를 모아요.

</details>

**주의.** 단일 가우시안($K=1$)은 로그가 지수항을 바로 벗기지만, 혼합 모델($K\ge 2$)은 로그 안의 성분 합 때문에 성분별 파라미터를 따로 풀기 어려워요. 로그를 안쪽 합에 나눠 넣을 수도 없어요. 모형 A의 첫째 점에서 $\log(0.12+0.24)=\log 0.36\approx -1.02$이지만 $\log 0.12+\log 0.24\approx -3.55$예요.

**복원 순서.** 한 관측의 가중 밀도를 먼저 더한 뒤, 각 관측의 합에 로그를 취해 모두 더해요.

모형 A가 첫째 점에 준 높이 0.36은 두 성분이 보탠 값의 합인데, 이 점이 어느 성분에서 나왔을 확률은 어떻게 구할까요?

**페이지 요약**

i.i.d. 데이터의 우도는 표본별 혼합 밀도의 곱이고, 로그우도는 각 표본 혼합 밀도의 자연로그를 모두 더한 값이에요.

*핵심 식*

- 데이터 우도

  $$
  p(\mathcal{X}\mid\boldsymbol{\theta})=\prod_{n=1}^N p(\mathbf{x}_n\mid\boldsymbol{\theta})
  $$
- 로그우도

  $$
  \ell(\boldsymbol{\theta})=\sum_{n=1}^N\log p(\mathbf{x}_n\mid\boldsymbol{\theta})
  $$

로그 안에 한 표본의 성분 합이 남아요. 바깥 합은 독립인 여러 표본을 모으며, 최대우도 추정은 로그우도를 최대화해도 돼요.

---

<a id="s2-responsibility"></a>

### 어느 성분에서 왔을 확률인가

*1111 수업 · MML §11.2.1, §11.4.3*

**쉽게 말하면**

[모형을 비교했던 두 점](#s2-likelihood) 가운데 첫째 점을 다시 볼게요. 여기서 둘째 곡선은 첫째보다 세 배 높아요. 첫째 성분이 더 자주 뽑힌다면, 어느 쪽이 이 점을 만들었을 가능성이 더 클까요?

![고정된 관측값에서 첫째 가우시안 곡선의 높이는 0.2, 둘째 가우시안 곡선의 높이는 0.6](figures_1111/fig-gmm-responsibility.svg)

*같은 관측값에서 읽은 밀도는 첫째 0.2, 둘째 0.6이에요. 관측값과 두 곡선은 고정해요.*

<a id="widget-responsibility"></a>

#### 직접 해 보기: 혼합비만 바꾸기 *(정적 스냅샷 — 직접 조작은 HTML 버전)*

혼합비는 점을 보기 전에 각 성분을 뽑을 확률이에요. 첫째가 60%일 때부터 시작해서 두 성분이 언제 같은 몫이 되는지 찾아보세요.

| 첫째 혼합비 | 가중 밀도<br>첫째 / 둘째 | 책임도<br>첫째 / 둘째 |
|---|---|---|
| 60% | 0.12 / 0.24 | 1/3 / 2/3 |
| 75% | 0.15 / 0.15 | 1/2 / 1/2 |
| 80% | 0.16 / 0.12 | 4/7 / 3/7 |

**정확히 말하면**

**책임도 $r_{nk}=P(Z_n=k\mid\mathbf{x}_n,\boldsymbol{\theta})$는 모델 $\boldsymbol{\theta}$와 관측 $\mathbf{x}_n$이 고정됐을 때 성분 $k$의 사후확률(소프트 할당)이에요.**

**조건.** 분모(전체 혼합 밀도)가 양수일 때 $0\le r_{nk}\le 1$, $\sum_{k=1}^K r_{nk}=1$이에요($Z_n\in\{1,\ldots,K\}$: 숨은 성분 번호).

**기호의 배역.** 미지수는 숨은 성분 번호 $Z_n$이고 베이즈 정리는 계산 도구예요. 1014의 사후분포와 달리 $\boldsymbol{\theta}$는 고정값이에요.

<a id="s2-responsibility-bayes"></a>

#### 1 / 2 베이즈 식의 분자와 분모

75% 설정의 균형($0.15/(0.15+0.15)=1/2$)을 베이즈 정리($A$: 성분 $k$, $B$: $\mathbf{x}_n$의 밀도)로 일반화해요.

$$
r_{n1}=\frac{0.15}{0.15+0.15}=\frac{0.15}{0.30}=\frac12
$$

$$
r_{nk}=P(Z_n=k\mid\mathbf{x}_n,\boldsymbol{\theta})
$$

↳ 책임도는 관측 후 성분 번호의 확률

$$
\hphantom{r_{nk}}=\frac{p(\mathbf{x}_n\mid Z_n=k,\boldsymbol{\theta})P(Z_n=k\mid\boldsymbol{\theta})}{p(\mathbf{x}_n\mid\boldsymbol{\theta})}
$$

↳ 베이즈 정리, $B$ 자리에는 $\mathbf{x}_n$의 밀도

$$
r_{nk}=\frac{\textcolor{#3182f6}{\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}}{\textcolor{#3182f6}{\sum_{j=1}^K\pi_j\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)}}
$$

↳ 분자는 성분 $k$ 가중 밀도, 분모는 전체 혼합 밀도

<details><summary>[표기] 베이즈 정리 각 자리의 대입과 합 인덱스 $j$</summary>

$P(A)=\pi_k$, $P(B\mid A)=\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)$이고 분모는 [표본별 혼합 밀도](#s2-likelihood)예요. 인덱스 $j$는 $k$를 포함해 모든 성분을 훑어요.

</details>

<a id="s2-responsibility-example"></a>

#### 2 / 2 책임도 계산과 해석

혼합비 60% 모형 A에서 첫째 점의 책임도를 구해 관측 전·후 순위 역전을 확인해요.

$$
r_{n1}=\frac{0.12}{0.12+0.24}=\frac13,\qquad r_{n2}=\frac{0.24}{0.12+0.24}=\frac23
$$

**소프트 할당(soft assignment).** 관측 전엔 첫째($0.6$)가 앞섰지만 관측 후엔 둘째($2/3$)가 앞서며, 모든 성분의 확률을 함께 남겨요.

**단순한 배정과의 비교.** 성분 밀도만 보면 높이 $0.6$인 둘째를 고르지만(1차원에서 두 분산이 같거나 두 성분이 같은 등방 공분산 $\sigma^2\mathbf{I}$일 때는 가까운 중심에 배정하는 판단과 같아요), 80% 설정에서는 가중 밀도가 $0.16$ 대 $0.12$라 책임도는 첫째가 $4/7$로 앞서요. 책임도는 이 역전과 둘째의 몫 $3/7$을 모두 남겨, 각 성분이 관측을 그 비율만큼 나눠 갖게 해요.

한 점의 책임도를 줄로 적고 나면, 여러 관측치의 책임도를 한 표에 모았을 때 행과 열은 각각 무엇을 뜻할까요?

**페이지 요약**

책임도 $r_{nk}$는 성분 $k$의 가중 밀도를 그 점의 전체 혼합 밀도로 나눈 사후확률이며, 한 관측에 대한 합은 1이에요.

*핵심 식*

- 책임도

  $$
  r_{nk}=P(Z_n=k\mid\mathbf{x}_n,\boldsymbol{\theta})
  $$
- 한 관측의 합

  $$
  \sum_{k=1}^K r_{nk}=1
  $$

관측 전의 $\pi_k$에 해당 관측에서의 성분 밀도를 곱한 뒤, 전체 혼합 밀도가 양수일 때 그 값으로 나눠요.

---

<a id="s2-matrix"></a>

### 책임도 표를 읽는 법

*1111 수업 · MML Example 11.2*

**정확히 말하면**

**책임도 행렬 $\mathbf{R}=[r_{nk}]\in\mathbb{R}^{N\times K}$의 행은 한 관측의 사후확률 분포(합 $1$), 열은 한 성분에 배정된 책임도 모음이에요.**

<details><summary>[예시 설정] 모형 A($\pi_1=0.6$)와 두 관측치 $\mathbf{x}_1, \mathbf{x}_2$</summary>

[앞 예시](#s2-likelihood)와 같은 두 점에 모형 A를 고정해요(성분 밀도: $\mathbf{x}_1$은 $(0.2, 0.6)$, $\mathbf{x}_2$는 $(0.6, 0.2)$).

</details>

[한 관측의 책임도](#s2-responsibility) 열벡터 $\mathbf{r}_n=(r_{n1},\ldots,r_{nK})^\top\in\mathbb{R}^{K\times 1}$를 전치해 행으로 쌓아 $\mathbf{R}$을 만들어요.

| 관측치 | 성분 1 | 성분 2 |
|---|---|---|
| $\mathbf{x}_1$ | $1/3$ | $2/3$ |
| $\mathbf{x}_2$ | $9/11$ | $2/11$ |

<details><summary>[검산] 둘째 점 $\mathbf{x}_2$의 책임도 계산</summary>

가중 밀도는 $0.6\cdot 0.6=0.36$, $0.4\cdot 0.2=0.08$(합 $0.44$)이므로 $(9/11, 2/11)$이에요.

</details>

**주의.** 행 합은 항상 $1$($1/3+2/3=1$)이지만, 열 합은 한 성분에 확률로 배정한 관측 수($1/3+9/11=38/33$)이므로 $1$보다 클 수 있어요.

이 책임도 표를 바탕으로 성분의 평균·공분산·혼합비를 새로 맞추면, 책임도와 파라미터는 어떻게 번갈아 갱신될까요?

**페이지 요약**

책임도 행렬의 행은 관측치 하나에 대해, 열은 성분 하나에 대해 읽어요.

*용어*

- **행** — 한 관측의 성분별 사후확률이며 합은 1이에요.
- **열** — 같은 성분에 대한 여러 관측의 책임도예요. 열 합은 그 성분에 확률로 배정한 관측 수예요.

---

<a id="s3"></a>

## 요약 · 예고

<a id="s3-cheatsheet"></a>

### 핵심 식 정리

| 구할 것 | 계산과 조건 |
|---|---|
| [한 점의 혼합 밀도](#s1-mixture) | 성분 $k$의 가우시안 밀도 $p_k(\mathbf{x})$에 혼합비 $\pi_k$를 곱해 더해요. $\pi_k\ge0$, $\sum_k\pi_k=1$이에요. |
| [데이터 전체의 로그우도](#s2-likelihood) | 독립 표본이면 $\ell(\boldsymbol{\theta})=\sum_n\log p(\mathbf{x}_n\mid\boldsymbol{\theta})$예요. 각 표본에서 성분을 섞은 뒤 로그를 취해요. |
| [한 관측값의 책임도](#s2-responsibility) | 성분의 가중 밀도를 그 관측의 혼합 밀도로 나눠요. 분모가 양수일 때 $r_{nk}=\pi_k p_k(\mathbf{x}_n)/p(\mathbf{x}_n\mid\boldsymbol{\theta})$예요. |

---

<a id="s3-next"></a>

### 다음 수업

- EM 알고리즘의 E-step과 M-step
- 평균·공분산·혼합비 갱신 유도

---

<a id="s3-links"></a>

### 관련 자료

- [11월 11일 복습문제](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1111_Gaussian_Mixture_Models-%EB%AC%B8%EC%A0%9C.pdf)
- [11월 11일 문제설명](../문제설명_1111_Gaussian_Mixture_Models.html)
- [통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)
- [통계적 추론 2](../../../강의노트/추가%20강의/eli5_lecture11_statistical_inference_part2.html)
- [통계적 추론 3](../../../강의노트/추가%20강의/eli5_lecture12_statistical_inference_part3.html)

복습문제 8문항

- [문제지 PDF](../복습문제_1111_Gaussian_Mixture_Models-문제.pdf)
- [해설지 PDF](../복습문제_1111_Gaussian_Mixture_Models-답안.pdf)

---

자료 · 정방철 교수님 머신러닝기초 11월 11일 수업 전사 · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* 6장 및 11장.
