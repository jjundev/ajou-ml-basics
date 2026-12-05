# EM 알고리즘과 GMM 갱신식 — 5살도 이해하는 정리노트

정방철 교수님 머신러닝기초 · 1116 수업 (Lecture07 Density Estimation Part1, MML 11장)

> `정리노트_1116_EM_Algorithm.html`를 마크다운으로 옮겼어요. 그림은 `figures_1116/` 폴더의 SVG, 위젯은 대표 설정의 정적 그림으로 바꿨어요. 수식은 `$…$` / `$$…$$`라서 GitHub, Obsidian, Typora에서 보여요.

**목차**

- [0. 왜 반복해서 맞추나](#s0)
  - [책임도로 평균·공분산·가중치를 고치는 반복](#s0-learning-map)
  - [미분을 0으로 놓아도 바로 풀리지 않는 이유](#s0-why-iterate)
- [1. EM 알고리즘](#s1)
  - [E-step과 M-step의 순서](#s1-em-steps)
  - [갱신식은 책임도로 가중한 평균·공분산·비율](#s1-update-meaning)
  - [반복하면서 밀도가 데이터에 맞춰지는 모습](#s1-em-example)
- [2. 평균 갱신식 유도](#s2)
  - [기울기를 0으로: 무엇을 무엇으로 미분하나](#s2-zero-gradient)
  - [가우시안 밀도를 평균으로 미분하기](#s2-log-gauss)
  - [이차형식 미분 공식 확인](#s2-quadform)
  - [책임도가 나타나고 평균 갱신식이 나오기까지](#s2-mu-proof)
- [3. 공분산 갱신식 유도](#s3)
  - [스칼라를 행렬로 미분한다는 뜻](#s3-matrix-deriv)
  - [공분산 갱신식을 손으로 정리하기](#s3-sigma-proof)
- [4. 요약 · 예고](#s4)
  - [핵심 식 정리](#s4-cheatsheet)
  - [다음 수업](#s4-next)
  - [관련 자료](#s4-links)

<a id="s0"></a>

## 0. 왜 반복해서 맞추나

<a id="s0-learning-map"></a>

### 책임도로 평균·공분산·가중치를 고치는 반복

*1116 수업 · L07 s12*

**먼저 큰 그림**

**오늘의 질문.** 관측치 $N$개($D$차원)와 성분 $K$개로 된 GMM 로그우도 $\mathcal{L}(\boldsymbol{\theta})$를 최대로 만드는 파라미터 ${\boldsymbol{\theta}=\{\pi_k,\boldsymbol{\mu}_k,\Sigma_k\}}$를 어떻게 찾나요? 기울기 0 조건이 닫힌 해로 풀리지 않아 책임도 고정(E-step)과 파라미터 갱신(M-step)을 번갈아 반복하는 **EM 알고리즘**을 써요.

**이전 수업과의 연결.** 지난 수업의 사후확률 책임도 $r_{nk}$를 그대로 가져와, 이번에는 성분별 평균·공분산·비율을 다시 계산하는 가중치로 써요($K=1$이면 보통의 표본평균·표본공분산과 같아요).

| 단계 | 고정 | 새로 계산 | 결과 모양 |
|---|---|---|---|
| E-step | 현재 $\pi_k, \boldsymbol{\mu}_k, \Sigma_k$ | 책임도 $r_{nk}$, 총 책임도 $N_k=\sum_n r_{nk}$ | $N\times K$ 표(행 합 1), 성분별 스칼라 $N_k$ |
| M-step: 평균 | $r_{nk}, N_k$ | $\boldsymbol{\mu}_k^{\text{new}}$ ($r_{nk}$ 가중 평균) | $D\times 1$ 열벡터 |
| M-step: 공분산 | $r_{nk}, N_k, \boldsymbol{\mu}_k^{\text{new}}$ | $\Sigma_k^{\text{new}}$ (편차 외적의 가중 평균) | $D\times D$ 대칭 행렬 |
| M-step: 가중치 | $N_k, N$ | $\pi_k^{\text{new}}=N_k/N$ | 스칼라 (합 1) |

**결과의 종류.** EM은 분포가 아니라 파라미터 점추정값 $\pi_k^{\text{new}}, \boldsymbol{\mu}_k^{\text{new}}, \Sigma_k^{\text{new}}$를 내놓으며, 이를 다음 E-step에 고정값으로 넘겨요.

**수식의 역할.** 2·3절은 ${\partial\mathcal{L}/\partial\boldsymbol{\mu}_k=\mathbf{0}^\top}$과 ${\partial\mathcal{L}/\partial\Sigma_k=\mathbf{0}}$을 풀면 위 표의 갱신식이 자연스럽게 나옴을 확인하는 유도예요.

**주요 혼동.** 우변의 $r_{nk}$가 모든 파라미터에 의존해 한 번에 끝나는 닫힌 해가 아니에요. 또 $r_{nk}\in[0,1]$이지만 열 합 $N_k$는 1보다 클 수 있고, 합=1 제약이 붙는 $\pi_k$ 유도는 다음 수업에서 다뤄요.

**페이지 요약**

책임도를 고정해 파라미터를 고치고, 새 값으로 책임도를 다시 구하는 일을 수렴할 때까지 반복해요.

*용어*

- **E-step** — 현재 파라미터를 고정하고 $r_{nk}$와 $N_k$를 계산
- **M-step** — $r_{nk}$를 고정하고 $\boldsymbol{\mu}_k, \Sigma_k, \pi_k$를 갱신
- **책임도(responsibility)** — 점 $\mathbf{x}_n$이 성분 $k$에서 나왔을 사후확률 $r_{nk}$ (행 합 1)

*핵심 식*

- 총 책임도

  $$
  N_k=\sum_{n=1}^{N}r_{nk}
  $$
- 가중치 갱신

  $$
  \pi_k^{\text{new}}=\frac{N_k}{N}
  $$

---

<a id="s0-why-iterate"></a>

### 미분을 0으로 놓아도 바로 풀리지 않는 이유

*1116 수업 · L07 s7, s10, s14 · MML §11.2*

**쉽게 말하면**

중심을 알아야 점별 몫을 나누고, 몫을 알아야 중심을 정해요. 그래서 한쪽을 잠깐 고정하고 번갈아 맞춰요.

![왼쪽 ‘몫 나누기’ 테두리 상자와 오른쪽 ‘중심 옮기기’ 테두리 상자를 위아래 두 곡선 화살표가 번갈아 잇는 순환 그림](figures_1116/fig-why-iterate-cycle.svg)

*두 일을 번갈아 하면서 중심과 몫을 함께 맞춰 가요.*

**정확히 말하면**

**혼합 모델($K\ge 2$)은 로그 안의 성분 합 때문에 미분=0 식 양변에 파라미터가 얽혀 닫힌 해가 나오지 않아요.** 그래서 현재 값으로 책임도 $r_{nk}$를 고정(E-step)한 뒤 파라미터를 계산(M-step)하는 교대 최적화를 반복해요.

**재구성** 1차원 다섯 점 $x=1,2,3,4,10$에서 먼 점 $10$이 성분 1 평균에 보태는 몫을 비교해요.

| 모델 | 점 $10$의 몫 ($r_{51}$) | 특징 |
|---|---|---|
| 가우시안 하나 ($K=1$) | 항상 $1$ | 평균 후보와 무관, 한 번에 계산 |
| 가우시안 둘 ($\sigma^2=16, \pi=0.5$) | $\mu=(2.5,6.5)$이면 $0.2018$ / $\mu=(2.5,2.5)$이면 $0.5$ | 구하려는 평균에 따라 몫이 변함 |

<a id="s0-why-iterate-goal"></a>

#### 1 / 4 로그우도와 필요조건

i.i.d. 관측 ${\mathcal{X}=\{\mathbf{x}_1,\ldots,\mathbf{x}_N\}}$($\mathbf{x}_n\in\mathbb{R}^D$)의 혼합 로그우도와 정지점 조건을 세워요([1111 로그우도 전개](../../1111/정리노트_1111_Gaussian_Mixture_Models.html#s2-likelihood)).

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
p(\mathcal{X}\mid\boldsymbol{\theta})=\prod_{n=1}^{N}p(\mathbf{x}_n\mid\boldsymbol{\theta})
$$

↳ i.i.d.라서 점별 밀도의 곱

$$
\mathcal{L}(\boldsymbol{\theta})=\log p(\mathcal{X}\mid\boldsymbol{\theta})=\textcolor{#3182f6}{\sum_{n=1}^{N}\log}\,p(\mathbf{x}_n\mid\boldsymbol{\theta})
$$

↳ 로그(자연로그)로 곱을 합으로 변환

<details><summary>[왜?] 로그를 씌워도 최대점이 같은 이유</summary>

로그는 단조증가함수라서 우도를 최대화하는 $\boldsymbol{\theta}$와 로그우도를 최대화하는 $\boldsymbol{\theta}$가 같아요.

</details>

$$
\mathcal{L}(\boldsymbol{\theta})=\sum_{n=1}^{N}\log\textcolor{#3182f6}{\sum_{k=1}^{K}\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}
$$

↳ 혼합 밀도 대입: 로그 안에 성분 합이 남아요

##### 최대점의 필요조건

$$
\boldsymbol{\theta}_{\text{ML}}=\arg\min_{\boldsymbol{\theta}}\big(-\mathcal{L}(\boldsymbol{\theta})\big)
$$

↳ 로그우도 최대화 = 음의 로그우도 최소화

$$
\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\mathbf{0}^\top,\qquad \frac{\partial\mathcal{L}}{\partial\Sigma_k}=\mathbf{0}
$$

↳ $\boldsymbol{\mu}_k$($D\times 1$) 미분은 $1\times D$ 행벡터, $\Sigma_k$ 미분은 $D\times D$ 영행렬

**주의.** 기울기 0은 내부 최적점의 **필요조건**일 뿐이라 역은 성립하지 않아요. ‘내부 최대점 $\Rightarrow$ 기울기 $0$’은 맞지만 ‘기울기 $0$ $\Rightarrow$ 최대점’은 아니에요. 비볼록(non-convex) 문제라 기울기가 $0$인 점은 로그우도 지형에서 네 모양으로 갈라지고, EM은 국소 최적점(local optimum)이나 안장점에도 멈출 수 있어요.

| 기울기 $0$인 점 | 지형 모양 | EM에서 |
|---|---|---|
| 전역 최대 | 가장 높은 봉우리 꼭대기 | 목표 지점 |
| 국소 최대 | 더 낮은 봉우리 꼭대기 | 출발점에 따라 여기서 멈춰요 |
| 안장점 | 한 방향은 오르막, 다른 방향은 내리막인 고갯마루 | 드물지만 멈출 수 있어요 |
| 국소 최소 | 두 봉우리 사이 골짜기 바닥 | 정확히 거기서 출발할 때만 머물고 조금 벗어나면 떠나요 |

<a id="s0-why-iterate-single"></a>

#### 2 / 4 가우시안 하나면 바로 풀려요

$K=1$($\pi_1=1$)이면 로그 안의 합이 사라져 지수가 바로 벗겨져요($\Sigma$는 $D\times D$ 대칭·양의 정부호).

$$
\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu},\Sigma)=-\frac{D}{2}\log(2\pi)-\frac12\log|\Sigma|-\frac12(\mathbf{x}_n-\boldsymbol{\mu})^\top\Sigma^{-1}(\mathbf{x}_n-\boldsymbol{\mu})
$$

↳ 로그가 지수를 벗겨 $\boldsymbol{\mu}$의 이차식만 남음

$$
\sum_{n=1}^{N}(\mathbf{x}_n-\boldsymbol{\mu})^\top\Sigma^{-1}=\mathbf{0}^\top
$$

↳ $\partial\mathcal{L}/\partial\boldsymbol{\mu}=\mathbf{0}^\top$ ([가우시안 미분](#s2-log-gauss))

$$
\sum_{n=1}^{N}(\mathbf{x}_n-\boldsymbol{\mu})=\mathbf{0}
$$

↳ 오른쪽 $\Sigma$ 곱 후 양변 전치 ([전치 과정](#s2-mu-proof-transpose))

$$
\boldsymbol{\mu}_{\text{ML}}=\frac{1}{N}\sum_{n=1}^{N}\mathbf{x}_n
$$

↳ 전개·이항 후 $N$으로 나눔 (닫힌 해)

<details><summary>[검산] 다섯 점(1, 2, 3, 4, 10)의 단일 가우시안 평균</summary>

모든 점의 몫이 $1$이므로 $\mu_{\text{ML}}=(1+2+3+4+10)/5=4$이고, 공분산도 $1/N$ 표본공분산으로 단번에 구해요.

</details>

<a id="s0-why-iterate-mixture"></a>

#### 3 / 4 혼합이면 책임도가 끼어들어요

로그 안의 합 때문에 미분 시 분모 $p(\mathbf{x}_n\mid\boldsymbol{\theta})$가 남아 책임도 $r_{nk}$가 나타나요.

$$
\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^{N}r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
$$

↳ $1/p$와 $\pi_k\mathcal{N}$이 묶여 $r_{nk}$ ([평균 유도](#s2-mu-proof))

$$
\boldsymbol{\mu}_k=\frac{\sum_{n=1}^{N}r_{nk}\mathbf{x}_n}{\sum_{n=1}^{N}r_{nk}},\qquad r_{nk}=\frac{\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\sum_{j=1}^{K}\pi_j\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)}
$$

↳ $\partial\mathcal{L}/\partial\boldsymbol{\mu}_k=\mathbf{0}^\top$ 놓고 정리($\sum_n r_{nk}\gt 0$, [평균 유도](#s2-mu-proof-transpose)); 우변 $r_{nk}$에 모든 파라미터가 얽힘

**닫힌 해가 아닌 이유.** 우변의 $r_{nk}$가 구하려는 $\boldsymbol{\mu}_k$와 다른 모든 성분의 파라미터에 의존하므로 양변에 미지수가 있는 연립방정식이에요.

<a id="s0-why-iterate-alternate"></a>

#### 4 / 4 책임도를 고정하고 번갈아 고쳐요

순환 고리를 끊기 위해 **교대 최적화(alternating optimization)**를 써요.

**풀이 전략.** 현재 $\boldsymbol{\theta}$로 $r_{nk}$를 숫자로 고정(E-step)하면 우변에 데이터와 상수만 남아 $\boldsymbol{\mu}_k$를 바로 계산(M-step)할 수 있어요. 새 파라미터로 다시 $r_{nk}$를 구하며 반복해요.

책임도를 고정한 직선과 실제 기울기 곡선, 반복이 멈추는 고정점을 [양변에 평균이 있는 방정식 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_02_%EC%96%91%EB%B3%80%EC%97%90_%ED%8F%89%EA%B7%A0%EC%9D%B4_%EC%9E%88%EB%8A%94_%EB%B0%A9%EC%A0%95%EC%8B%9D.html)에서 직접 움직여 보세요.

**교수님 말씀**

> “말이 러닝이지 사실 최적화”

> “단번에 미분을 해서 0이 되는 점을 클로즈드 폼으로 … 찾는 거는 거의 불가능하다.”

그렇다면 한 번의 E-step과 M-step을 거치면 다섯 점의 책임도 표와 파라미터는 실제로 어떻게 바뀔까요?

**페이지 요약**

혼합 모델은 로그 안의 합 때문에 책임도 $r_{nk}$가 우변에 얽혀 닫힌 해가 없고, E-step과 M-step을 번갈아 반복해 풀어요.

*용어*

- **필요조건(necessary condition)** — 내부 최적점이면 기울기가 0 (국소 최적·안장점 포함)
- **closed form(닫힌 해)** — 미지수를 주어진 데이터만으로 한 번에 쓴 해
- **교대 최적화(alternating optimization)** — 책임도 고정(E)과 파라미터 갱신(M)을 번갈아 수행

*핵심 식*

- 혼합 로그우도

  $$
  \mathcal{L}(\boldsymbol{\theta})=\sum_{n=1}^{N}\log\sum_{k=1}^{K}\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)
  $$
- 가우시안 하나

  $$
  \boldsymbol{\mu}_{\text{ML}}=\frac{1}{N}\sum_{n=1}^{N}\mathbf{x}_n
  $$
- 혼합의 평균 조건

  $$
  \boldsymbol{\mu}_k=\frac{\sum_{n=1}^{N}r_{nk}\mathbf{x}_n}{\sum_{n=1}^{N}r_{nk}}
  $$

---

<a id="s1"></a>

## 1. EM 알고리즘

<a id="s1-em-steps"></a>

### E-step과 M-step의 순서

*1116 수업 · L07 s12 · MML §11.3*

**쉽게 말하면**

점마다 무리의 몫을 나누고(E), 그 몫대로 무리의 자리와 크기를 다시 정하는 일(M)을 수렴할 때까지 반복해요.

![처음 정하기 상자에서 나눠 맡기기 상자로 가는 화살표, 나눠 맡기기와 다시 정하기 두 상자 사이를 오가는 두 화살표로 된 되풀이 고리](figures_1116/fig-em-loop.svg)

*맡을 몫이 바뀌면 자리가 바뀌고, 자리가 바뀌면 맡을 몫도 다시 바뀌어요.*

**정확히 말하면**

**EM은 초기화(S1) 뒤 E-step(S2: $N\times K$ 책임도 표와 열 합 $N_k$ 계산)과 M-step(S3: 평균·공분산·비율 갱신)을 번갈아 실행해요.**

**필수 조건.** 초기 $\Sigma_k$는 대칭·양의 정부호, $\pi_k\gt 0$($\sum\pi_k=1$). M-step은 $N_k\gt 0$일 때 성립하며 공분산에는 방금 구한 $\boldsymbol{\mu}_k^{\text{new}}$를 넣어요.

1. **S1 초기화.** $\pi_k, \boldsymbol{\mu}_k, \Sigma_k$의 초기값을 정해요.
2. **S2 E-step.** 현재 파라미터를 고정해 모든 $n=1,\ldots,N$, $k=1,\ldots,K$의 책임도와 열 합 $N_k$를 구해요([1111 책임도 정의](../../1111/정리노트_1111_Gaussian_Mixture_Models.html#s2-responsibility)).

   $$
   r_{nk}=\frac{\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\sum_{j=1}^K\pi_j\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)},\qquad N_k=\sum_{n=1}^N r_{nk}
   $$
3. **S3 M-step.** $r_{nk}$를 고정하고 평균을 먼저 구한 뒤 그 새 평균으로 공분산과 비율을 갱신해요. 수렴할 때까지 S2로 돌아가요.

   $$
   \boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n,\qquad \Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top,\qquad \pi_k^{\text{new}}=\frac{N_k}{N}
   $$

##### 갱신 1회 전후 관찰과 $N\times K$ 책임도 표 읽기

<details><summary>[예시 설정] 다섯 점(1, 2, 3, 4, 10) 초기 모델</summary>

초기 평균 $\mu_1=2.5, \mu_2=6.5$, 분산 $\sigma_1^2=\sigma_2^2=16$, 혼합비 $\pi_1=\pi_2=0.5$에서 시작해요.

</details>

**관찰.** 1회 M-step 뒤 성분 1의 분산이 $16 \to 5.18$로 좁아지면서, 먼 점 $x_5=10$에 대한 성분 1의 가중 밀도와 책임도가 급감해요.

| 시점 (점 $x_5=10$) | 성분 1 가중 밀도 | 성분 2 가중 밀도 | $r_{51}=\text{성분1}/(\text{성분1}+\text{성분2})$ |
|---|---|---|---|
| 첫 E-step · 초기값 | 0.008598 | 0.034007 | **0.2018** |
| 다음 E-step · 1회 갱신 후 | 0.000780 | 0.021121 | **0.0356** |

**책임도 표의 행·열 역할.** E-step이 채우는 $N\times K$ 표에서 **행 합은 항상 $1$**(한 점의 확률분포), **열 합은 $N_k$**(성분 $k$의 유효 점 수, 1보다 큰 실수 가능), **전체 합은 $N$**이에요.

$$
\sum_{k=1}^K N_k=\sum_{k=1}^K\sum_{n=1}^N r_{nk}=\sum_{n=1}^N\sum_{k=1}^K r_{nk}
$$

↳ $N_k$ 정의 대입 후 유한합 순서 교환

$$
\sum_{k=1}^K N_k=\sum_{n=1}^N 1=N
$$

↳ 각 행의 합 $\sum_k r_{nk}=1$

<details><summary>[검산] 다섯 점 전체 책임도 표와 1회 M-step 수치 결과</summary>

| 관측치 | $r_{n1}$ | $r_{n2}$ | 행 합 |
|---|---|---|---|
| $x_1=1$ | 0.7058 | 0.2942 | 1 |
| $x_2=2$ | 0.6514 | 0.3486 | 1 |
| $x_3=3$ | 0.5927 | 0.4073 | 1 |
| $x_4=4$ | 0.5312 | 0.4688 | 1 |
| $x_5=10$ | 0.2018 | 0.7982 | 1 |
| 열 합 | $N_1\approx2.683$ | $N_2\approx2.317$ | $N=5$ |

$$
\mu_1^{\text{new}}\approx\frac{0.7058\cdot1+0.6514\cdot2+0.5927\cdot3+0.5312\cdot4+0.2018\cdot10}{2.6829}\approx2.956
$$

| 1회 M-step 결과 | 새 혼합비 | 새 평균 | 새 분산 |
|---|---|---|---|
| 성분 1 | 0.5366 | 2.9556 | 5.1771 |
| 성분 2 | 0.4634 | 5.2092 | 12.8591 |

</details>

출발점과 공통 분산을 바꾸며 EM이 로그우도 지형의 어디에 멈추는지 [로그우도 지형과 EM 발자국 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_%EB%A1%9C%EA%B7%B8%EC%9A%B0%EB%8F%84_%EC%A7%80%ED%98%95%EA%B3%BC_EM_%EB%B0%9C%EC%9E%90%EA%B5%AD.html)에서 비교해 보세요.

점들을 고정한 채 먼 점 하나의 책임도만 바꾸면 평균·공분산·비율은 얼마나 끌려갈까요?

**페이지 요약**

EM은 E-step에서 $N\times K$ 책임도 표와 열 합 $N_k$를 구하고, M-step에서 열 $k$를 고정해 평균·공분산·비율을 갱신해요.

*용어*

- **E-step** — 현재 파라미터로 $r_{nk}$와 $N_k$ 계산
- **M-step** — $r_{nk}$ 고정 후 $\boldsymbol{\mu}_k^{\text{new}}$, $\Sigma_k^{\text{new}}$, $\pi_k^{\text{new}}$ 갱신
- **총 책임도 $N_k$** — 책임도 표의 열 합(1보다 클 수 있는 실수, $\sum_k N_k=N$)

*핵심 식*

- E-step: 책임도

  $$
  r_{nk}=\frac{\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\sum_{j=1}^K\pi_j\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)}
  $$
- E-step: 총 책임도

  $$
  N_k=\sum_{n=1}^N r_{nk},\qquad \sum_{k=1}^K N_k=N
  $$
- M-step: 평균

  $$
  \boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n
  $$
- M-step: 공분산(새 평균 사용)

  $$
  \Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top
  $$
- M-step: 비율

  $$
  \pi_k^{\text{new}}=\frac{N_k}{N}
  $$

---

<a id="s1-update-meaning"></a>

### 갱신식은 책임도로 가중한 평균·공분산·비율

*1116 수업 · L07 s15 · L07 s18 · L07 s21 · MML §11.2.2–11.2.4*

**쉽게 말하면**

먼 점을 빼고 셀 때보다 반만 포함해 셀 때, 중심이 먼 점 쪽으로 끌리고 퍼짐도 넓어져요.

![수직선 왼쪽에 색칠된 점 네 개, 오른쪽 멀리 테두리만 있는 원 하나, 왼쪽 무리 가운데의 선 하나와 그보다 오른쪽으로 옮겨 간 강조선 하나](figures_1116/fig-weighted-pull.svg)

*테두리 원이 먼 점이에요. 두 세로선은 그 점을 빼고 셀 때와 반만 셀 때의 중심이에요.*

**정확히 말하면**

**M-step 세 식은 합이 1인 가중치 $r_{nk}/N_k$로 낸 가중 평균(중심), 편차 외적의 가중 평균(공분산), 전체 중 기여 비율($N_k/N$)이에요.**

**재구성** 다섯 점 $1,2,3,4,10$에서 앞 네 점의 몫을 $1$로 고정하고 먼 점 $x_5=10$의 몫 $r=r_{5k}$만 움직여 효과를 관찰해요.

<a id="widget-pull"></a>

#### 직접 해 보기: 먼 점을 얼마나 맡으면 평균과 분산이 어떻게 바뀔까 *(정적 스냅샷 — 직접 조작은 HTML 버전)*

먼 점 $x_5=10$의 책임도 $r$을 $0$, $0.50$, $1$에 두고, 같은 축에서 평균선의 위치와 표준편차 막대의 폭을 비교해요.

$N_k$ = **4.50**, $\mu_k^{\text{new}}$ = **3.33**, $(\sigma_k^{\text{new}})^2$ = **6.67**, 먼 점의 가중치 $r/N_k$ = **0.11**

범례: 책임도 1로 고정한 네 점 · 책임도 r을 바꾸는 점 · 새 평균·분산의 가우시안 곡선과 평균선 · ±σ 막대 · 먼 점을 뺀 평균 2.5

![대표 설정 1: r = 0.00, N_k = 4.00, 새 평균 2.50, (σₖⁿᵉʷ)² = 1.25](figures_1116/widget-pull-static-1.svg)

*$r=0.00$: 먼 점을 뺀 네 점의 보통 평균·분산*

![대표 설정 2: r = 0.50, N_k = 4.50, 새 평균 3.33, (σₖⁿᵉʷ)² = 6.67](figures_1116/widget-pull-static-2.svg)

*$r=0.50$: 평균이 먼 점 쪽으로 끌리고 분산이 커져요*

![대표 설정 3: r = 1.00, N_k = 5.00, 새 평균 4.00, (σₖⁿᵉʷ)² = 10.00](figures_1116/widget-pull-static-3.svg)

*$r=1.00$: 다섯 점의 보통 표본평균·표본분산*

| 먼 점의 책임도 $r$ | $N_k$ | $\mu_k^{\text{new}}$ | $(\sigma_k^{\text{new}})^2$ | 먼 점의 가중치 |
|---|---|---|---|---|
| $0.00$ | $4.00$ | $2.50$ | $1.25$ | $0.00$ |
| $0.50$ | $4.50$ | $3.33$ | $6.67$ | $0.11$ |
| $1.00$ | $5.00$ | $4.00$ | $10.00$ | $0.20$ |

<a id="s1-meaning-mean"></a>

#### 1 / 3 평균: 합이 1인 가중치로 낸 평균

전체 점 수 $N$이 아니라 이 성분이 맡은 총량 $N_k$로 나누어야 가중치 합이 $1$이 돼요.

$$
\boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n=\sum_{n=1}^N\textcolor{#3182f6}{\frac{r_{nk}}{N_k}}\mathbf{x}_n
$$

↳ $1/N_k$를 합 안으로 넣어 점별 가중치로 표시

$$
\sum_{n=1}^N\frac{r_{nk}}{N_k}=\frac{N_k}{N_k}=1
$$

↳ 정규화된 가중치 합이 $1$ ($N_k\gt 0$)

**$N$으로 나누면 안 되는 이유.** 위젯 $r=0.50$에서 $N=5$로 나누면 가중치 합이 $4.50/5=0.90$이라 평균이 $15/5=3.00$으로 원점 쪽에 끌려요. 다섯 점을 모두 $+100$ 옮기면 평균은 $103.33$이어야 하는데 $N$으로 나누면 $465/5=93.0$이 나와요. $N_k$로 나누면 가중치 합이 $1$이라 데이터를 옮긴 만큼 평균도 그대로 따라와요.

<details><summary>[검산] 위젯 $r=0.50$ 대입 확인 ($N_k=4.50$)</summary>

$N_k=1+1+1+1+0.50=4.50$, $\mu_k^{\text{new}}=(1+2+3+4+0.50\cdot 10)/4.50=10/3\approx 3.33$, 먼 점 가중치 $0.50/4.50\approx 0.11$.

</details>

<a id="s1-meaning-cov"></a>

#### 2 / 3 공분산: 편차 외적의 가중 평균

새 평균 기준 편차 ${\mathbf{d}_n=\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}}}$($D\times 1$)의 외적을 같은 가중치 $r_{nk}/N_k$로 평균해요.

**1차원(가중 분산)과 $D$차원(가중 공분산).** 1차원의 편차 제곱 $(x_n-\mu_k^{\text{new}})^2$ 자리에 $D$차원에서는 $(D\times 1)(1\times D)=D\times D$ 외적 $\mathbf{d}_n\mathbf{d}_n^\top$이 들어가요.

$$
{\mathbf{d}=\begin{bmatrix}2\\-1\end{bmatrix}},\qquad{\mathbf{d}\mathbf{d}^\top=\begin{bmatrix}4&-2\\-2&1\end{bmatrix}},\qquad [\Sigma_k^{\text{new}}]_{ij}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\,d_{ni}\,d_{nj}
$$

**칸의 의미.** 대각($i=j$)은 각 좌표의 가중 분산, 비대각($i\neq j$)은 두 좌표가 함께 움직인 가중 공분산이에요. 같은 벡터의 외적이라 $d_id_j=d_jd_i$로 대칭이에요(서로 다른 벡터의 외적 $\mathbf{u}\mathbf{v}^\top$는 일반적으로 비대칭).

$$
\Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top
$$

**주의(왜 내적이 아닌가).** 내적 $\mathbf{d}_n^\top\mathbf{d}_n$은 스칼라($1\times 1$)라 좌표 간 상관 방향을 잃고 $D\times D$ 공분산 행렬이 되지 않아요.

<details><summary>[검산] 위젯 $r=0.50$의 1차원 가중 분산</summary>

앞 네 점 편차 제곱합 $49/9+16/9+1/9+4/9=70/9$, 먼 점 $0.50(10-10/3)^2=200/9$. 합 $30$을 $N_k=4.50$으로 나누면 $(\sigma_k^{\text{new}})^2=20/3\approx 6.67$이에요.

</details>

<a id="s1-meaning-pi"></a>

#### 3 / 3 비율: 전체 몫 중 성분 k의 몫

성분 $k$의 유효 점 수 $N_k$를 전체 점 수 $N$으로 나눈 비율이에요($\sum_k N_k/N=1$).

$$
\pi_k^{\text{new}}=\frac{N_k}{N}=\frac{1}{N}\sum_{n=1}^N r_{nk}
$$

**주의.** 위젯의 $r=1$ 끝점처럼 다른 성분의 총 책임도가 $N_j=0$이 되면 분모가 $0$이라 그 성분의 평균·공분산을 갱신할 수 없어요.

<details><summary>[검산] 위젯 $r=0, 0.50, 1$일 때의 혼합비</summary>

$r=0.50$이면 $4.50/5=0.90$, $r=0$이면 $0.80$, $r=1$이면 $1.00$이에요.

</details>

**교수님 말씀**

> "이 증명보다 이 수식을 팔짱을 딱 끼고 이해하는 게 훨씬 더 중요하다고 생각하는"

평균 갱신식은 사후확률에 대한 조건부 기댓값(conditional expectation)이며, 공분산은 샘플 공분산에 $r_{nk}$ 가중치만 곱한 형태라는 직관을 강조했어요.

이 세 갱신식을 2차원 데이터에 수십 번 반복 적용하면 겹쳐 있던 등고선은 어떻게 맞춰질까요?

**페이지 요약**

M-step은 합이 1인 가중치 $r_{nk}/N_k$로 평균과 편차 외적(공분산)을 내고, $N_k/N$으로 비율을 갱신해요.

*용어*

- **가중 평균(weighted average)** — 가중치 $r_{nk}/N_k$의 합이 1인 평균
- **편차의 외적 $\mathbf{d}_n\mathbf{d}_n^\top$** — $D\times D$ 대칭 행렬, $(i,j)$ 칸은 $d_{ni}d_{nj}$
- **가중 표본 공분산** — 새 평균 기준 편차 외적을 $r_{nk}/N_k$로 평균한 행렬

*핵심 식*

- 가중 평균

  $$
  \boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n
  $$
- 가중치 합

  $$
  \sum_{n=1}^N\frac{r_{nk}}{N_k}=1
  $$
- 1차원 가중 분산

  $$
  (\sigma_k^{\text{new}})^2=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(x_n-\mu_k^{\text{new}})^2
  $$
- 가중 표본 공분산

  $$
  \Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top
  $$
- 비율

  $$
  \pi_k^{\text{new}}=\frac{N_k}{N}
  $$

---

<a id="s1-em-example"></a>

### 반복하면서 밀도가 데이터에 맞춰지는 모습

*1116 수업 · L07 s13*

**정확히 말하면**

**성분 개수 $K$는 사람이 정하는 하이퍼파라미터이고, EM은 반복마다 $N\times K$ 밀도 평가(E)와 가벼운 가중합(M)으로 겹친 등고선을 각 데이터 덩어리에 맞춰요.**

**파라미터 개수.** 2차원($D=2$)에 $K=3$ 성분을 두면($\Sigma_k$의 $D^2$칸을 모두 셀 때) 갱신 대상은 $K(1+D+D^2)=3(1+2+4)=21$개예요(대칭성과 $\sum\pi_k=1$을 반영하면 자유도는 더 작아요).

**반복에 따른 등고선 변화.**

| 시점 | 등고선 상태 |
|---|---|
| 초기화 | 세 가우시안이 왼쪽 가운데 한곳에 겹쳐 있음 |
| 1회 뒤 | 왼쪽 1개 분리, 오른쪽 큰 덩어리를 2개가 함께 덮음 |
| 10회 뒤 | 오른쪽 두 성분의 중심과 방향이 갈라지기 시작함 |
| 62회 뒤 | 세 성분이 데이터 덩어리 하나씩을 맡아 수렴 |

**계산 비용.** 한 회차에서 무거운 계산은 $N\times K$개의 가우시안 밀도 평가 $\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)$이고, M-step은 고정된 $r_{nk}$의 가중합이라 가벼워요.

**교수님 말씀**

> "동그라미가 세 개 정도 있으면 될 것 같아서"

데이터 모양을 보고 하이퍼파라미터 $K=3$을 골랐고, 가장 무거운 가우시안 밀도 평가도 테이블 룩업으로 빠르게 처리할 수 있어 EM이 널리 쓰인다고 설명했어요.

그렇다면 지금까지 쓴 평균 갱신식은 로그우도 기울기 0 조건에서 실제로 어떻게 유도될까요?

**페이지 요약**

하이퍼파라미터 $K$를 정하면 EM이 $N\times K$ 밀도 평가와 가중합 갱신을 반복해 겹친 성분을 각 데이터 무리에 맞춰요.

*용어*

- **하이퍼파라미터(hyperparameter)** — EM이 학습하지 않고 사람이 정하는 값(예: 성분 개수 $K$)
- **계산 비용** — $N\times K$ 밀도 평가가 핵심 비용, M-step 가중합은 가벼움

*핵심 식*

- 파라미터 수(Σ 칸 모두 셈)

  $$
  K(1+D+D^2)=3(1+2+4)=21
  $$

---

<a id="s2"></a>

## 2. 평균 갱신식 유도

<a id="s2-zero-gradient"></a>

### 기울기를 0으로: 무엇을 무엇으로 미분하나

*1116 수업 · L07 s14 · s16*

**정확히 말하면**

**혼합 로그우도를 $\boldsymbol{\mu}_k$로 미분하면 로그 연쇄법칙으로 $1/p$가 나오고, 혼합 합에서는 $k$번째 항만 남아요.**

**미분 관례.** $\boldsymbol{\mu}_k$는 $D\times 1$ 열벡터, 스칼라 $\mathcal{L}$의 미분 $\partial\mathcal{L}/\partial\boldsymbol{\mu}_k$는 $1\times D$ 행벡터예요.

**기호 배역.** 관측 $\mathbf{x}_n$은 고정된 데이터이고 $\boldsymbol{\mu}_k$가 지금 찾는 미지수 후보예요. $\pi_j$, $\Sigma_j$(모든 $j$)와 다른 성분의 평균 $\boldsymbol{\mu}_j$($j\neq k$)는 이 미분에서 상수로 두고, 유도 중 나타나는 책임도 $r_{nk}$는 계산을 묶어 주는 도구예요.

$$
\mathcal{L}(\boldsymbol{\theta})=\sum_{n=1}^N\log p(\mathbf{x}_n\mid\boldsymbol{\theta}),\qquad p(\mathbf{x}_n\mid\boldsymbol{\theta})=\sum_{j=1}^K\pi_j\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)
$$

| 파라미터 | 원래 모양 | 기울기 모양과 정지 조건 |
|---|---|---|
| 평균 $\boldsymbol{\mu}_k$ | $D\times 1$ 열벡터 | $1\times D$ 행벡터, $\partial\mathcal{L}/\partial\boldsymbol{\mu}_k=\mathbf{0}^\top$ |
| 공분산 $\Sigma_k$ | $D\times D$ 대칭 행렬 | $D\times D$ 행렬, $\partial\mathcal{L}/\partial\Sigma_k=\mathbf{0}_{D\times D}$ |
| 혼합비 $\pi_k$ | 스칼라 ($\sum\pi_k=1$) | 제약 없이 미분하면 $N_k/\pi_k\gt 0$ (0 불가) |

**주의($\pi_k$ 예외).** $\pi_k$는 제약 없이 편미분하면 $\partial\mathcal{L}/\partial\pi_k=N_k/\pi_k\gt 0$이라 0으로 놓을 수 없어요. 합=1 제약을 포함한 유도는 [다음 수업](#s4-next)에서 다뤄요.

<a id="s2-zero-gradient-log"></a>

#### 1 / 2 로그 벗기기

로그 안의 합을 바로 못 쪼개므로 바깥 로그부터 연쇄법칙으로 벗겨요.

$$
\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^N\frac{\partial\log p(\mathbf{x}_n\mid\boldsymbol{\theta})}{\partial\boldsymbol{\mu}_k}
$$

↳ 합의 미분 = 항별 미분의 합

$$
\hphantom{\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}}=\sum_{n=1}^N\textcolor{#3182f6}{\frac{1}{p(\mathbf{x}_n\mid\boldsymbol{\theta})}}\frac{\partial p(\mathbf{x}_n\mid\boldsymbol{\theta})}{\partial\boldsymbol{\mu}_k}
$$

↳ 로그 연쇄법칙 $\partial\log f=\frac{1}{f}\,\partial f$

<details><summary>[왜?] 스칼라 배율 $1/p$가 행벡터 모양을 바꾸지 않는 이유</summary>

$p(\mathbf{x}_n\mid\boldsymbol{\theta})\gt 0$은 스칼라이므로 $1\times D$ 행벡터 $\partial p/\partial\boldsymbol{\mu}_k$에 곱해도 $1\times D$가 유지돼요.

</details>

<a id="s2-zero-gradient-kth"></a>

#### 2 / 2 k번째 항만 남기기

혼합 합 $j=1,\ldots,K$ 중 $\boldsymbol{\mu}_k$가 들어 있는 $j=k$ 항만 남아요.

$$
\frac{\partial p(\mathbf{x}_n\mid\boldsymbol{\theta})}{\partial\boldsymbol{\mu}_k}=\sum_{j=1}^K\pi_j\frac{\partial\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)}{\partial\boldsymbol{\mu}_k}
$$

↳ $\pi_j$는 $\boldsymbol{\mu}_k$와 무관한 상수

$$
\hphantom{\frac{\partial p(\mathbf{x}_n\mid\boldsymbol{\theta})}{\partial\boldsymbol{\mu}_k}}=\textcolor{#3182f6}{\pi_k}\frac{\partial\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}
$$

↳ $j\neq k$ 항에는 $\boldsymbol{\mu}_k$가 없어 미분이 $\mathbf{0}^\top$

**꼭 기억해요**

> “여러분 손으로 꼭 한번 해보세요, 별로 어려운 거 아니니까.”

쓰는 규칙은 로그 연쇄법칙, $k$번째 항 선택, 이차형식 미분 공식 하나뿐이에요.

식 안에 남은 조각 $\partial\mathcal{N}/\partial\boldsymbol{\mu}_k$는 어떻게 계산할까요?

**페이지 요약**

로그 연쇄법칙으로 $1/p$를 꺼내고 $k$번째 항만 남기면, $\partial\mathcal{N}/\partial\boldsymbol{\mu}_k$만 구하면 평균 기울기가 완성돼요.

*용어*

- **행벡터 미분** — 스칼라를 $D\times 1$ 열벡터로 미분한 $1\times D$ 행벡터
- **합이 1인 제약** — $\pi_k$는 제약 없이 미분하면 $N_k/\pi_k\gt 0$이라 단독으로 0 불가

*핵심 식*

- 평균·공분산 정지 조건

  $$
  \frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\mathbf{0}^\top,\qquad \frac{\partial\mathcal{L}}{\partial\Sigma_k}=\mathbf{0}_{D\times D}
  $$
- 로그 벗기기

  $$
  \frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^N\frac{1}{p(\mathbf{x}_n\mid\boldsymbol{\theta})}\frac{\partial p(\mathbf{x}_n\mid\boldsymbol{\theta})}{\partial\boldsymbol{\mu}_k}
  $$
- k번째 항만 남음

  $$
  \frac{\partial p(\mathbf{x}_n\mid\boldsymbol{\theta})}{\partial\boldsymbol{\mu}_k}=\pi_k\frac{\partial\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}
  $$

---

<a id="s2-log-gauss"></a>

### 가우시안 밀도를 평균으로 미분하기

*1116 수업 · L07 s17*

**정확히 말하면**

**가우시안 밀도의 평균 미분은 $\frac{\partial\mathcal{N}}{\partial\boldsymbol{\mu}_k}=(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}\,\mathcal{N}$ ($1\times D$ 행벡터)이에요.**

**전술.** $\boldsymbol{\mu}_k$가 지수 안 이차식에만 있으므로 로그를 먼저 미분한 뒤 $\partial\mathcal{N}=\mathcal{N}\,\partial\log\mathcal{N}$으로 되돌려요.

<a id="s2-log-gauss-expand"></a>

#### 1 / 3 로그 전개

로그로 지수를 벗겨 $\boldsymbol{\mu}_k$가 들어 있는 이차식 항만 남아요($\Sigma_k$: $D\times D$ 대칭·양의 정부호).

$$
\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)=\frac{1}{(2\pi)^{D/2}|\Sigma_k|^{1/2}}\exp\!\Big(-\frac12(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)\Big)
$$

↳ $D$차원 가우시안 밀도

$$
\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)=\textcolor{#3182f6}{-\frac D2\log(2\pi)-\frac12\log|\Sigma_k|}-\frac12(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)
$$

↳ 앞 두 항은 $\boldsymbol{\mu}_k$와 무관해 미분 시 $\mathbf{0}^\top$

<details><summary>[표기] $2\pi$의 $\pi$와 혼합비 $\pi_k$</summary>

$(2\pi)^{D/2}$의 $\pi$는 원주율 $3.14\ldots$인 상수이고, 아래첨자가 붙은 $\pi_k$는 성분 $k$의 혼합비(파라미터)예요. 그래서 $\log(2\pi)$ 항은 어떤 파라미터로 미분해도 $0$이에요.

</details>

<a id="s2-log-gauss-quad"></a>

#### 2 / 3 이차식 미분

임시 기호 ${\mathbf{a}=\mathbf{x}_n-\boldsymbol{\mu}_k}$($D\times 1$)와 대칭행렬 ${\mathbf{A}=\Sigma_k^{-1}}$($D\times D$)로 두고 연쇄법칙을 적용해요.

$$
\frac{\partial}{\partial\boldsymbol{\mu}_k}\Big(-\frac12\mathbf{a}^\top\mathbf{A}\mathbf{a}\Big)=-\frac12\,\frac{\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})}{\partial\mathbf{a}}\,\frac{\partial\mathbf{a}}{\partial\boldsymbol{\mu}_k}
$$

↳ 연쇄법칙: $(1\times D)(D\times D)=1\times D$

$$
\hphantom{\frac{\partial}{\partial\boldsymbol{\mu}_k}\Big(-\frac12\mathbf{a}^\top\mathbf{A}\mathbf{a}\Big)}=-\frac12\,\textcolor{#3182f6}{\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top)}\,\frac{\partial\mathbf{a}}{\partial\boldsymbol{\mu}_k}
$$

↳ 이차형식 미분 공식

<details><summary>[왜?] 이차형식 미분 2차원 확인</summary>

성분 전개 확인은 [이차형식 미분 공식 확인](#s2-quadform)에 있어요.

</details>

$$
\hphantom{\frac{\partial}{\partial\boldsymbol{\mu}_k}\Big(-\frac12\mathbf{a}^\top\mathbf{A}\mathbf{a}\Big)}=-\frac12\,\textcolor{#3182f6}{2\mathbf{a}^\top\mathbf{A}}\,\textcolor{#3182f6}{(-\mathbf{I})}
$$

↳ $\mathbf{A}$ 대칭($\mathbf{A}+\mathbf{A}^\top=2\mathbf{A}$) 및 $\partial\mathbf{a}/\partial\boldsymbol{\mu}_k=-\mathbf{I}$

<details><summary>[왜?] $\partial\mathbf{a}/\partial\boldsymbol{\mu}_k=-\mathbf{I}$인 이유</summary>

$a_d=x_{nd}-\mu_{kd}$를 $\mu_{kd}$로 미분하면 $-1$, 다른 성분으로 미분하면 $0$이라 대각선이 $-1$인 $D\times D$ 야코비안이에요.

</details>

$$
\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}=(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
$$

↳ $(-\frac12)\cdot 2\cdot(-1)=+1$로 부호 상쇄 후 원래 기호 복원

<details><summary>[검산] 1차원($D=1$) 부호 확인</summary>

$-(x_n-\mu_k)^2/(2\sigma_k^2)$를 $\mu_k$로 미분하면 $(x_n-\mu_k)/\sigma_k^2$예요. $x_n=3, \mu_k=1, \sigma_k^2=2$이면 $+1$로 평균을 $x_n$ 쪽으로 옮길 때 밀도가 커져요.

</details>

<a id="s2-log-gauss-back"></a>

#### 3 / 3 밀도로 되돌리기

로그 연쇄법칙을 거꾸로 써서 임의 파라미터 미분에 공통으로 쓰는 항등식 $\partial\mathcal{N}=\mathcal{N}\,\partial\log\mathcal{N}$을 얻어요.

$$
\frac{\partial\log\mathcal{N}}{\partial\boldsymbol{\mu}_k}=\frac{1}{\mathcal{N}}\,\frac{\partial\mathcal{N}}{\partial\boldsymbol{\mu}_k} \quad\Longrightarrow\quad \frac{\partial\mathcal{N}}{\partial\boldsymbol{\mu}_k}=\textcolor{#3182f6}{\mathcal{N}}\cdot\frac{\partial\log\mathcal{N}}{\partial\boldsymbol{\mu}_k}
$$

↳ 양수 스칼라 $\mathcal{N}$을 양변에 곱함

$$
\frac{\partial\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}=\textcolor{#3182f6}{(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}}\,\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)
$$

↳ 2단계 결과 대입 ($1\times D$ 행벡터)

**교수님 말씀**

> “어, 교수님 그런데 이게 마이너스 어디 갔어요?”

$\mathbf{a}=\mathbf{x}_n-\boldsymbol{\mu}_k$의 안쪽 미분 $-\mathbf{I}$가 바깥의 $-\frac12\cdot 2$ 부호를 지운다는 점을 강조했어요.

방금 미분에서 받아들인 이차형식 공식 $\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})/\partial\mathbf{a}=\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top)$는 왜 성립할까요?

**페이지 요약**

로그 가우시안의 이차식을 미분하고 밀도 $\mathcal{N}$을 다시 곱하면 $\partial\mathcal{N}/\partial\boldsymbol{\mu}_k=(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}\mathcal{N}$이 돼요.

*용어*

- **임시 기호 $\mathbf{a}, \mathbf{A}$** — $\mathbf{a}=\mathbf{x}_n-\boldsymbol{\mu}_k$, $\mathbf{A}=\Sigma_k^{-1}$(대칭)
- **안쪽 미분 $-\mathbf{I}$** — $\partial\mathbf{a}/\partial\boldsymbol{\mu}_k=-\mathbf{I}$가 앞의 마이너스를 상쇄

*핵심 식*

- 로그 밀도의 미분 (1×D)

  $$
  \frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}=(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
  $$
- 밀도의 미분

  $$
  \frac{\partial\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}=(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}\,\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)
  $$

---

<a id="s2-quadform"></a>

### 이차형식 미분 공식 확인

*1116 수업 · L07 s17 · MML §5.5*

**정확히 말하면**

**이차형식의 행벡터 미분은 $\frac{\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})}{\partial\mathbf{a}}=\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top)$이며, $\mathbf{A}$가 대칭이면 $2\mathbf{a}^\top\mathbf{A}$예요.**

$$
\frac{\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})}{\partial\mathbf{a}}=\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top)\in\mathbb{R}^{1\times D},\qquad \mathbf{A}=\mathbf{A}^\top\ \Rightarrow\ 2\mathbf{a}^\top\mathbf{A}
$$

수업에서는 이 공식을 받아들였고, 평균 미분에서는 대칭행렬 $\mathbf{A}=\Sigma_k^{-1}$에 적용해요([가우시안 미분](#s2-log-gauss)).

**보충 · 수업에서 유도하진 않았어요**

2차원 ${\mathbf{a}=\begin{bmatrix}a_1\\ a_2\end{bmatrix}}$, ${\mathbf{A}=\begin{bmatrix}p&q\\ s&t\end{bmatrix}}$로 성분 전개해 확인해요($q\neq s$ 허용).

$$
\mathbf{a}^\top\mathbf{A}\mathbf{a}=pa_1^2+\textcolor{#3182f6}{(q+s)a_1a_2}+ta_2^2
$$

↳ $\mathbf{A}\mathbf{a}$ 계산 후 내적 전개

$$
\frac{\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})}{\partial\mathbf{a}}=\begin{bmatrix}2pa_1+(q+s)a_2&(q+s)a_1+2ta_2\end{bmatrix}
$$

↳ $a_1, a_2$ 편미분을 $1\times 2$ 행벡터로 배치

$$
\hphantom{\frac{\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})}{\partial\mathbf{a}}}=\begin{bmatrix}a_1&a_2\end{bmatrix}\textcolor{#3182f6}{\begin{bmatrix}2p&q+s\\ q+s&2t\end{bmatrix}}=\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top)
$$

↳ 행벡터 × 행렬로 묶으면 $\mathbf{A}+\mathbf{A}^\top$ ($q=s$이면 $2\mathbf{A}$)

<details><summary>[표기] 열벡터 관례 책과의 차이</summary>

열벡터 관례에서는 이 행벡터를 전치한 $(\mathbf{A}+\mathbf{A}^\top)\mathbf{a}$로 써요.

</details>

이제 준비한 조각들을 혼합 로그우도 기울기에 합치면 책임도와 평균 갱신식이 어떻게 나타날까요?

**페이지 요약**

이차형식의 행벡터 미분은 $\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top)$이고, 대칭이면 $2\mathbf{a}^\top\mathbf{A}$예요.

*핵심 식*

- 이차형식 미분 (1×D)

  $$
  \frac{\partial(\mathbf{a}^\top\mathbf{A}\mathbf{a})}{\partial\mathbf{a}}=\mathbf{a}^\top(\mathbf{A}+\mathbf{A}^\top),\qquad \mathbf{A}=\mathbf{A}^\top\ \Rightarrow\ 2\mathbf{a}^\top\mathbf{A}
  $$

---

<a id="s2-mu-proof"></a>

### 책임도가 나타나고 평균 갱신식이 나오기까지

*1116 수업 · L07 s16*

**정확히 말하면**

**앞 두 토픽의 결과를 합치면 $1/p$와 $\pi_k\mathcal{N}$이 책임도 $r_{nk}$로 묶이고, 영 행벡터 식에 오른쪽 $\Sigma_k$ 곱과 양변 전치를 거치면 평균 갱신식이 나와요.**

<a id="s2-mu-proof-resp"></a>

#### 1 / 3 책임도가 나타나요

[k번째 항 결과](#s2-zero-gradient-kth)에 $\partial\mathcal{N}=\mathcal{N}\,\partial\log\mathcal{N}$을 넣어 책임도 $r_{nk}$를 꺼내요.

$$
\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^N\frac{\pi_k}{p(\mathbf{x}_n\mid\boldsymbol{\theta})}\frac{\partial\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}
$$

↳ [2-1 결과](#s2-zero-gradient-kth)에서 바로 출발

$$
\hphantom{\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}}=\sum_{n=1}^N\frac{\pi_k\textcolor{#3182f6}{\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}}{p(\mathbf{x}_n\mid\boldsymbol{\theta})}\textcolor{#3182f6}{\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}}
$$

↳ $\partial\mathcal{N}=\mathcal{N}\,\partial\log\mathcal{N}$ ([밀도 되돌리기](#s2-log-gauss-back))

$$
\hphantom{\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}}=\sum_{n=1}^N\textcolor{#3182f6}{r_{nk}}\,\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}
$$

↳ 스칼라 $\pi_k\mathcal{N}/p$가 바로 책임도 $r_{nk}$ (공분산 유도에도 공통)

<details><summary>[왜?] $\boldsymbol{\mu}_k$든 $\Sigma_k$든 이 줄까지 같은 이유</summary>

지금까지 $\boldsymbol{\mu}_k$ 고유의 성질을 한 번도 쓰지 않았어요. 가우시안 안의 임의 파라미터 $\theta_k\in\{\boldsymbol{\mu}_k,\Sigma_k\}$에 그대로 성립해요.

</details>

$$
\frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^N r_{nk}\textcolor{#3182f6}{(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}}
$$

↳ [이차식 미분 결과](#s2-log-gauss-quad) 대입 ($1\times D$ 행벡터)

<a id="s2-mu-proof-transpose"></a>

#### 2 / 3 영 행벡터에서 열벡터 식으로

E-step에서 옛 파라미터로 계산한 $r_{nk}$는 숫자로 고정하고, 괄호 $(\mathbf{x}_n-\boldsymbol{\mu}_k)$ 안의 $\boldsymbol{\mu}_k$만 미지수로 남겨 그 해를 $\boldsymbol{\mu}_k^{\text{new}}$로 불러요. 기울기를 $\mathbf{0}^\top$으로 놓고 $\Sigma_k^{-1}$을 지운 뒤 양변 전치로 열벡터 식을 만들어요.

$$
\Big(\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top\Big)\Sigma_k^{-1}=\mathbf{0}^\top
$$

↳ $\Sigma_k^{-1}$은 $n$과 무관해 합 밖으로 묶음

$$
\Big(\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top\Big)\Sigma_k^{-1}\textcolor{#3182f6}{\Sigma_k}=\mathbf{0}^\top\textcolor{#3182f6}{\Sigma_k}
$$

↳ 양변 오른쪽에 $\Sigma_k$를 곱해 역행렬 소거

<details><summary>[왜?] 왼쪽이 아니라 오른쪽에 $\Sigma_k$를 곱하는 이유</summary>

$1\times D$ 행벡터 오른쪽 끝에 $\Sigma_k^{-1}$이 붙어 있어 오른쪽에 곱해야 크기가 맞고 $\Sigma_k^{-1}\Sigma_k=\mathbf{I}$가 돼요($\Sigma_k$ 양의 정부호).

</details>

$$
\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top=\mathbf{0}^\top
$$

↳ $\Sigma_k^{-1}\Sigma_k=\mathbf{I}$, $\mathbf{0}^\top\Sigma_k=\mathbf{0}^\top$

$$
\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})=\mathbf{0}
$$

↳ 양변 전치: 스칼라 $r_{nk}$ 유지, $D\times 1$ 열벡터 식

<details><summary>[왜?] 전치 후 부호와 차원</summary>

합의 전치는 전치의 합이고 $(\mathbf{v}^\top)^\top=\mathbf{v}$, $(\mathbf{0}^\top)^\top=\mathbf{0}$($D\times 1$)이에요.

</details>

<a id="s2-mu-proof-solve"></a>

#### 3 / 3 평균 꺼내기

$n$과 무관한 $\boldsymbol{\mu}_k^{\text{new}}$를 합 밖으로 꺼내 $N_k$로 나눠요.

$$
\sum_{n=1}^N r_{nk}\mathbf{x}_n=\textcolor{#3182f6}{\Big(\sum_{n=1}^N r_{nk}\Big)}\boldsymbol{\mu}_k^{\text{new}}=\textcolor{#3182f6}{N_k}\,\boldsymbol{\mu}_k^{\text{new}}
$$

↳ 전개·이항 후 $N_k=\sum_n r_{nk}$ 대입

$$
\boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n
$$

↳ 스칼라 $N_k\gt 0$으로 양변 나눔

**주의.** 실제 로그우도 기울기가 0이 되는 시점은 반복이 수렴해 $r_{nk}$가 더 이상 바뀌지 않을 때예요.

<details><summary>[검산] 1차원 점 0, 2, 6 (책임도 1, 1, 0.5)</summary>

$N_k=2.5$, $\mu_k^{\text{new}}=(0+2+3)/2.5=2$. 모든 $r_{nk}=1$이면 $N_k=N$이라 보통의 표본평균이에요.

</details>

**복원 순서.** $1/p$와 $\pi_k\mathcal{N}$을 묶어 $r_{nk}$ 도출 - 로그 밀도 미분 대입 - $\mathbf{0}^\top$ 놓고 오른쪽 $\Sigma_k$ 곱 - 양변 전치 - $N_k$로 나눔.

**교수님 말씀**

> “어우 소름.”

$1/p$와 $\pi_k\mathcal{N}$이 책임도로 딱 묶이는 순간의 반응이에요. 또 $\Sigma_k$는 $n$과 무관해 합 밖 오른쪽에 바로 곱할 수 있다고 짚었어요.

**페이지 요약**

기울기에서 $r_{nk}$를 꺼낸 뒤 오른쪽 $\Sigma_k$ 곱, 양변 전치, $N_k$ 나눗셈을 거치면 평균 갱신식이 나와요.

*용어*

- **책임도 $r_{nk}$** — $\pi_k\mathcal{N}/p$ 비율, E-step에서 고정
- **총 책임도 $N_k$** — $\sum_n r_{nk}$ (데이터 수 $N$, 밀도 $\mathcal{N}$과 구별)

*핵심 식*

- 공통 분해식

  $$
  \frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^N r_{nk}\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\boldsymbol{\mu}_k}
  $$
- 평균 기울기 (1×D)

  $$
  \frac{\partial\mathcal{L}}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
  $$
- 전치 후 열벡터 식

  $$
  \sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})=\mathbf{0}
  $$
- 평균 갱신식

  $$
  \boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n
  $$

---

<a id="s3"></a>

## 3. 공분산 갱신식 유도

<a id="s3-matrix-deriv"></a>

### 스칼라를 행렬로 미분한다는 뜻

*1116 수업 · L07 s19 · MML §5.5*

**쉽게 말하면**

숫자 표에서 한 칸만 살짝 바꿀 때 결과의 변화량을 그 칸 자리에 그대로 적어요.

![왼쪽 두 줄 두 칸 표의 왼쪽 위 칸이 색칠되어 있고, 화살표를 따라 오른쪽 같은 크기 표의 같은 자리에 그 칸을 바꿀 때의 변화가 적힌 그림](figures_1116/fig-matrix-deriv-cells.svg)

*색칠된 칸을 바꿀 때의 변화를 오른쪽 같은 자리에 적고, 네 칸을 모두 채우면 크기가 같은 표가 돼요.*

**정확히 말하면**

**스칼라를 $D\times D$ 행렬 $\Sigma_k$로 미분한 결과는 칸별 편미분을 같은 자리에 놓은 $D\times D$ 행렬이에요.**

**핵심 조건.** 일반 정방행렬로 미분하면 역행렬의 전치가 붙지만, $\Sigma_k$가 대칭·양의 정부호라 $(\Sigma_k^{-1})^\top=\Sigma_k^{-1}$로 전치가 사라져요.

<a id="s3-matrix-deriv-def"></a>

#### 1 / 3 칸마다 미분하는 정의

행렬 미분의 결과 모양은 입력과 같은 $D\times D$이고, 비대칭일 때 전치가 붙는 이유를 $2\times 2$로 확인해요.

$$
\frac{\partial f}{\partial\Sigma_k}\in\mathbb{R}^{D\times D},\qquad \left[\frac{\partial f}{\partial\Sigma_k}\right]_{ij}=\frac{\partial f}{\partial[\Sigma_k]_{ij}}
$$

**재구성** 그림의 $2\times 2$ 행렬에서 오른쪽 위 칸 $b$만 $1$(대칭)에서 $0$(비대칭)으로 바꿔 $f(\Sigma)=\log|\Sigma|$의 편미분과 $\Sigma^{-1}$의 같은 칸을 비교해요.

| 오른쪽 위 칸 $b$ | $\partial\log\vert \Sigma\vert /\partial b$ | $[\Sigma^{-1}]_{12}$ |
|---|---|---|
| $1$ (대칭) | $-1$ | $-1$ |
| $0$ (비대칭) | $-1/2$ | $0$ (전치 칸 $[\Sigma^{-1}]_{21}$이 $-1/2$) |

$$
f=\log|\Sigma|=\log(ad-bc)
$$

↳ $\Sigma=\begin{bmatrix}a&b\\c&d\end{bmatrix}$ 행렬식 전개

$$
\frac{\partial f}{\partial\Sigma}=\frac{1}{ad-bc}\begin{bmatrix}\textcolor{#3182f6}{d}&\textcolor{#3182f6}{-c}\\\textcolor{#3182f6}{-b}&\textcolor{#3182f6}{a}\end{bmatrix}
$$

↳ 네 칸 각각 로그 미분 후 원래 자리에 배치

<details><summary>[왜?] $a,b,c,d$ 칸별 편미분 계산</summary>

$\partial f/\partial a=d/(ad-bc)$, $\partial f/\partial b=-c/(ad-bc)$, $\partial f/\partial c=-b/(ad-bc)$, $\partial f/\partial d=a/(ad-bc)$예요.

</details>

$$
\frac{\partial\log|\Sigma|}{\partial\Sigma}=\left(\Sigma^{-1}\right)^\top
$$

↳ $\Sigma^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$의 전치 (대칭이면 $\Sigma^{-1}$)

<a id="s3-matrix-deriv-identities"></a>

#### 2 / 3 받아들인 항등식 두 개

일반 정방행렬 $X$의 항등식에 대칭·양의 정부호 조건($(\Sigma_k^{-1})^\top=\Sigma_k^{-1}$, $|\Sigma_k|\gt 0$)을 적용해 슬라이드 공식을 얻어요.

$$
\frac{\partial\log|\Sigma_k|}{\partial\Sigma_k}=\Sigma_k^{-1},\qquad \frac{\partial}{\partial\Sigma_k}\left[(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)\right]=-\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
$$

<details><summary>[조건] 가역이고 $|X|\gt 0$인 일반 행렬 $X$의 원래 전치 공식</summary>

$\frac{\partial\log|X|}{\partial X}=(X^{-1})^\top$, $\frac{\partial\,\mathbf{a}^\top X^{-1}\mathbf{b}}{\partial X}=-(X^{-1})^\top\mathbf{a}\mathbf{b}^\top(X^{-1})^\top$. 공분산은 대칭·양의 정부호라 전치가 모두 사라져요.

</details>

<a id="s3-matrix-deriv-logn"></a>

#### 3 / 3 로그 가우시안에 넣기

[로그 가우시안 전개식](#s2-log-gauss-expand)에서 $\Sigma_k$가 들어 있는 두 항($-\frac12\log|\Sigma_k|$와 이차형식)을 미분해요.

$$
\frac{\partial\log\mathcal{N}}{\partial\Sigma_k}=-\frac{1}{2}\frac{\partial\log|\Sigma_k|}{\partial\Sigma_k}-\frac{1}{2}\frac{\partial}{\partial\Sigma_k}\left[(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)\right]
$$

↳ 상수항 $-\frac{D}{2}\log(2\pi)$의 미분은 $\mathbf{0}$

$$
\hphantom{\frac{\partial\log\mathcal{N}}{\partial\Sigma_k}}=-\frac{1}{2}\textcolor{#3182f6}{\Sigma_k^{-1}}-\frac{1}{2}\textcolor{#3182f6}{\left(-\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}\right)}
$$

↳ 2단계 항등식 두 개 대입

$$
\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\Sigma_k}=-\frac{1}{2}\Sigma_k^{-1}+\frac{1}{2}\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
$$

↳ 두 항 모두 $D\times D$ 행렬, 부호 정리

**교수님 말씀**

> "이거는 수학자들이 열심히 해놓은 거니까 그냥 받아들입시다."

두 행렬 미분 항등식은 증명 없이 받아들이고 곧바로 $\Sigma_k$ 갱신식 유도에 적용했어요.

이 행렬 미분 결과를 로그우도 기울기에 넣으면 양쪽의 역행렬 $\Sigma_k^{-1}$을 어떻게 지울 수 있을까요?

**페이지 요약**

행렬 미분은 칸별 편미분을 같은 자리에 놓은 $D\times D$ 행렬이며, 대칭 $\Sigma_k$에서는 두 항등식의 전치가 사라져요.

*용어*

- **일반 행렬로 취급** — 칸을 독립 변수로 미분하면 전치가 나오고, $\Sigma_k$ 대칭으로 전치 소거
- **영행렬 $\mathbf{0}$** — 기울기가 $D\times D$라 행벡터 $\mathbf{0}^\top$ 대신 영행렬로 놓음

*핵심 식*

- 항등식 1 (대칭 $\Sigma_k$)

  $$
  \frac{\partial\log|\Sigma_k|}{\partial\Sigma_k}=\Sigma_k^{-1}
  $$
- 항등식 2 (대칭 $\Sigma_k$)

  $$
  \frac{\partial}{\partial\Sigma_k}\left[(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)\right]=-\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
  $$
- 로그 가우시안의 $\Sigma_k$ 미분

  $$
  \frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\Sigma_k}=-\frac{1}{2}\Sigma_k^{-1}+\frac{1}{2}\Sigma_k^{-1}(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}
  $$

---

<a id="s3-sigma-proof"></a>

### 공분산 갱신식을 손으로 정리하기

*1116 수업 · L07 s19–s20*

**정확히 말하면**

**공통 기울기 식에 $\partial\log\mathcal{N}/\partial\Sigma_k$를 넣고 영행렬로 둔 뒤, 양변 오른쪽과 왼쪽에 $\Sigma_k$를 한 번씩 곱하면 가중 표본 공분산이 나와요.**

**임시 기호.** ${S_n=(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\in\mathbb{R}^{D\times D}}$은 점 $n$ 하나의 편차 외적으로, 1102의 데이터 공분산 $\mathbf{S}$와 다른 기호예요.

<a id="s3-sigma-gradient"></a>

#### 1 / 3 로그우도의 기울기

가우시안 안의 파라미터 $\theta_k\in\{\boldsymbol{\mu}_k,\Sigma_k\}$에 공통으로 성립하는 [책임도 분해식](#s2-mu-proof-resp)에 $\theta_k=\Sigma_k$를 대입해요.

$$
\frac{\partial\mathcal{L}}{\partial\Sigma_k}=\sum_{n=1}^N r_{nk}\,\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\Sigma_k}
$$

↳ [공통 분해식](#s2-mu-proof-resp)에 $\theta_k=\Sigma_k$ 적용

$$
\frac{\partial\mathcal{L}}{\partial\Sigma_k}=\frac{1}{2}\sum_{n=1}^N r_{nk}\left(-\Sigma_k^{-1}+\Sigma_k^{-1}S_n\Sigma_k^{-1}\right)
$$

↳ [로그 가우시안 미분](#s3-matrix-deriv-logn) 대입 및 $S_n$ 표기 ($D\times D$)

<a id="s3-sigma-tidy"></a>

#### 2 / 3 영행렬로 놓고 묶기

기울기를 $D\times D$ 영행렬로 놓고 $n$과 무관한 $\Sigma_k^{-1}$을 합 밖으로 꺼내요(이미 $D\times D$라 전치 불필요). $r_{nk}$·$N_k$와 $S_n$ 속 평균(방금 구한 $\boldsymbol{\mu}_k^{\text{new}}$)은 고정값이고, 남은 미지수는 $\Sigma_k$ 하나예요.

$$
\sum_{n=1}^N r_{nk}\left(-\Sigma_k^{-1}+\Sigma_k^{-1}S_n\Sigma_k^{-1}\right)=\mathbf{0}
$$

↳ 기울기 $=\mathbf{0}$ 놓고 양변에 2를 곱함

$$
-\textcolor{#3182f6}{\left(\sum_{n=1}^N r_{nk}\right)}\Sigma_k^{-1}+\Sigma_k^{-1}\textcolor{#3182f6}{\left(\sum_{n=1}^N r_{nk}S_n\right)}\Sigma_k^{-1}=\mathbf{0}
$$

↳ 합 분리 후 $\Sigma_k^{-1}$을 원래 쪽(좌·우)으로 꺼냄

<details><summary>[왜?] 행렬 곱 순서를 지켜 꺼내야 하는 이유</summary>

행렬 곱은 교환법칙이 성립하지 않으므로 둘째 항의 왼쪽 $\Sigma_k^{-1}$은 합 왼쪽으로, 오른쪽 $\Sigma_k^{-1}$은 합 오른쪽으로 꺼내야 해요.

</details>

$$
-N_k\Sigma_k^{-1}+\Sigma_k^{-1}\left(\sum_{n=1}^N r_{nk}S_n\right)\Sigma_k^{-1}=\mathbf{0}
$$

↳ 총 책임도 $N_k=\sum_n r_{nk}$ 대입

<a id="s3-sigma-cancel"></a>

#### 3 / 3 역행렬 지우고 풀기

행렬은 나눌 수 없으므로, 양변의 오른쪽과 왼쪽에 $\Sigma_k$를 차례로 곱해 $\Sigma_k^{-1}$을 소거해요.

$$
-N_k\Sigma_k^{-1}\textcolor{#3182f6}{\Sigma_k}+\Sigma_k^{-1}\left(\sum_{n=1}^N r_{nk}S_n\right)\Sigma_k^{-1}\textcolor{#3182f6}{\Sigma_k}=\mathbf{0}\,\textcolor{#3182f6}{\Sigma_k}
$$

↳ 양변 오른쪽에 $\Sigma_k$ 곱함

$$
-N_k\textcolor{#3182f6}{\mathbf{I}}+\Sigma_k^{-1}\left(\sum_{n=1}^N r_{nk}S_n\right)=\mathbf{0}
$$

↳ $\Sigma_k^{-1}\Sigma_k=\mathbf{I}$ ($D\times D$ 단위행렬)

<details><summary>[왜?] 왼쪽부터 곱해도 결과가 같은 이유</summary>

왼쪽에 먼저 곱하면 $-N_k\mathbf{I}+(\sum_n r_{nk}S_n)\Sigma_k^{-1}=\mathbf{0}$이 되고, 이어 오른쪽에 곱하면 같은 식이 나와요.

</details>

$$
\textcolor{#3182f6}{\Sigma_k}\left(-N_k\mathbf{I}\right)+\textcolor{#3182f6}{\Sigma_k}\Sigma_k^{-1}\left(\sum_{n=1}^N r_{nk}S_n\right)=\textcolor{#3182f6}{\Sigma_k}\,\mathbf{0}
$$

↳ 양변 왼쪽에 $\Sigma_k$ 곱함

$$
N_k\Sigma_k^{\text{new}}=\sum_{n=1}^N r_{nk}S_n
$$

↳ $\Sigma_k\mathbf{I}=\Sigma_k$, $\Sigma_k\Sigma_k^{-1}=\mathbf{I}$ 정리 후 이항, 미지수 $\Sigma_k$의 해를 $\Sigma_k^{\text{new}}$로 표기

$$
\Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\textcolor{#3182f6}{\boldsymbol{\mu}_k^{\text{new}}})(\mathbf{x}_n-\textcolor{#3182f6}{\boldsymbol{\mu}_k^{\text{new}}})^\top
$$

↳ $N_k\gt 0$으로 나누고 $S_n$ 복원(평균은 고정한 $\boldsymbol{\mu}_k^{\text{new}}$)

**주의.** $S_n$ 속 평균은 방금 갱신한 새 평균 $\boldsymbol{\mu}_k^{\text{new}}$예요. 평균 해에는 $\Sigma_k$가 없으므로 평균을 먼저 구한 뒤 공분산에 대입해요. 옛 평균을 그대로 쓰면 [다섯 점 예시](#s1-em-steps)의 성분 1 분산이 $5.177$ 대신 $5.385$로 커지는데, 옛 평균은 평균의 정지 조건 $\sum_n r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k)=\mathbf{0}$을 만족하지 않아 M-step 해가 아니에요.

<details><summary>[왜?] 다른 중심 $c$로 재면 가중 분산이 커지는 이유(1차원)</summary>

편차를 $x_n-c=(x_n-\mu_k^{\text{new}})+(\mu_k^{\text{new}}-c)$로 쪼개 제곱하면 세 항이 나와요.

$$
\sum_{n=1}^N r_{nk}(x_n-c)^2=\sum_{n=1}^N r_{nk}(x_n-\mu_k^{\text{new}})^2+2(\mu_k^{\text{new}}-c)\sum_{n=1}^N r_{nk}(x_n-\mu_k^{\text{new}})+N_k(\mu_k^{\text{new}}-c)^2
$$

가운데 교차항은 평균 조건 $\sum_n r_{nk}(x_n-\mu_k^{\text{new}})=0$([전치 후 열벡터 식](#s2-mu-proof-transpose))이라 사라져요. 양변을 $N_k$로 나누면

$$
\frac{1}{N_k}\sum_{n=1}^N r_{nk}(x_n-c)^2=(\sigma_k^{\text{new}})^2+(\mu_k^{\text{new}}-c)^2\ \ge\ (\sigma_k^{\text{new}})^2
$$

등호는 $c=\mu_k^{\text{new}}$일 때만 성립해요. 다섯 점 예시에서 $c=2.5$이면 $5.1771+(2.9556-2.5)^2\approx 5.385$예요.

</details>

<details><summary>[검산] 1차원($D=1$) 가중 분산 일치 확인</summary>

$D=1$이면 $S_n=(x_n-\mu_k)^2$이므로 $(\sigma_k^{\text{new}})^2=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(x_n-\mu_k)^2$로 [1차원 가중 분산](#s1-meaning-cov)과 같아요.

</details>

**복원 순서.** 기울기 $\frac12\sum_n r_{nk}(-\Sigma_k^{-1}+\Sigma_k^{-1}S_n\Sigma_k^{-1})=\mathbf{0}$에서 2 곱함 - 오른쪽·왼쪽 $\Sigma_k$ 곱 - $N_k$로 나눔.

**꼭 기억해요**

> "팔짱 딱 끼고 '어어 이렇게 하면 되겠네' … 그건 여러분 게 아니에요, 내 거지."

행렬은 나눗셈이 없으므로 지우려는 $\Sigma_k^{-1}$이 붙은 쪽(오른쪽·왼쪽)에 $\Sigma_k$를 직접 손으로 곱해 정리하세요.

**페이지 요약**

기울기를 영행렬로 놓고 오른쪽·왼쪽에 $\Sigma_k$를 곱해 역행렬을 지우면, 새 평균 기준 편차 외적의 가중 평균이 나와요.

*용어*

- **외적 $S_n$** — 점 하나의 $(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top$ ($D\times D$ 임시 이름)
- **양쪽 $\Sigma_k$ 곱** — 오른쪽 곱은 오른쪽 $\Sigma_k^{-1}$, 왼쪽 곱은 왼쪽 $\Sigma_k^{-1}$ 소거

*핵심 식*

- 공통 분해식

  $$
  \frac{\partial\mathcal{L}}{\partial\Sigma_k}=\sum_{n=1}^N r_{nk}\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\Sigma_k}
  $$
- 공분산 기울기

  $$
  \frac{\partial\mathcal{L}}{\partial\Sigma_k}=\frac{1}{2}\sum_{n=1}^N r_{nk}\left(-\Sigma_k^{-1}+\Sigma_k^{-1}S_n\Sigma_k^{-1}\right)
  $$
- 공분산 갱신식

  $$
  \Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top
  $$

---

<a id="s4"></a>

## 4. 요약 · 예고

<a id="s4-cheatsheet"></a>

### 핵심 식 정리

| 구할 것 | 핵심 식과 조건 |
|---|---|
| [E-step: 책임도와 열 합](#s1-em-steps) | $r_{nk}=\frac{\pi_k\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\sum_{j=1}^K\pi_j\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_j,\Sigma_j)},\qquad N_k=\sum_{n=1}^N r_{nk}$ 행 합 $\sum_k r_{nk}=1$, 전체 합 $\sum_k N_k=N$ ($N_k$는 1보다 큰 실수 가능). |
| [M-step: 평균 갱신](#s2-mu-proof) | $\boldsymbol{\mu}_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}\mathbf{x}_n$ 조건: $N_k\gt 0$. 결과 $D\times 1$ 열벡터 (가중치 $r_{nk}/N_k$ 합 $=1$). |
| [M-step: 공분산 갱신](#s3-sigma-proof) | $\Sigma_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^N r_{nk}(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})(\mathbf{x}_n-\boldsymbol{\mu}_k^{\text{new}})^\top$ 조건: $N_k\gt 0$, 방금 구한 $\boldsymbol{\mu}_k^{\text{new}}$ 대입. 결과 $D\times D$ 대칭 행렬. |
| [M-step: 가중치 갱신](#s1-em-steps) | $\pi_k^{\text{new}}=\frac{N_k}{N}$ 합 $=1$ 자동 유지. 제약 포함 유도는 [다음 수업](#s4-next). |
| [공통 기울기 틀](#s3-sigma-gradient) | $\frac{\partial\mathcal{L}}{\partial\theta_k}=\sum_{n=1}^N r_{nk}\frac{\partial\log\mathcal{N}(\mathbf{x}_n\mid\boldsymbol{\mu}_k,\Sigma_k)}{\partial\theta_k}\quad(\theta_k\in\{\boldsymbol{\mu}_k,\Sigma_k\})$ 평균($1\times D$): ${\partial\log\mathcal{N}/\partial\boldsymbol{\mu}_k=(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top\Sigma_k^{-1}}$ (오른쪽 $\Sigma_k$ 곱 후 양변 전치)  공분산($D\times D$): ${\partial\log\mathcal{N}/\partial\Sigma_k=\frac12(-\Sigma_k^{-1}+\Sigma_k^{-1}S_n\Sigma_k^{-1})}$, 여기서 ${S_n=(\mathbf{x}_n-\boldsymbol{\mu}_k)(\mathbf{x}_n-\boldsymbol{\mu}_k)^\top}$ (오른쪽·왼쪽 $\Sigma_k$ 곱) |

---

<a id="s4-next"></a>

### 다음 수업

- $\pi_k$ 갱신식 유도: 라그랑주 승수(L07 s22)
- 잠재변수 관점과 Q 함수(L08)
- ELBO와 KL 발산, EM이 로그우도를 줄이지 않는 이유(L08)
- GMM과 일반 EM 틀의 비교, 실무에서의 문제(L08)

---

<a id="s4-links"></a>

### 관련 자료

- [11월 16일 복습문제](../복습문제_1116_EM_Algorithm-문제.pdf)
- [11월 11일 정리노트: GMM과 책임도](../../1111/정리노트_1111_Gaussian_Mixture_Models.html)
- [통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)
- [통계적 추론 2](../../../강의노트/추가%20강의/eli5_lecture11_statistical_inference_part2.html)

복습문제 8문항

- [문제지 PDF](../복습문제_1116_EM_Algorithm-문제.pdf)
- [해설지 PDF](../복습문제_1116_EM_Algorithm-답안.pdf)

---

출처: 정방철 교수님 강의자료(Lecture07) · 수업 녹음 전사(1116) · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* (2020) 5장·11장.
