# Q 함수와 ELBO로 보는 EM — 5살도 이해하는 정리노트

정방철 교수님 머신러닝기초 · 1125 수업 (Lecture08, MML 11장)

[복습문제 v2 문항별 안내](#s4-links) · [HTML 정리노트](../정리노트_1125_EM_ELBO.html)

**목차**

- [시작](#s0)
  - [1116에서 갱신식을 구했는데, 왜 EM을 다시 배울까요?](#s0-learning-map)
- [1. Q 함수](#s1)
  - [원핫벡터였던 z가 확률벡터로 바뀐 걸까요?](#s1-why-q)
  - [직접 미분해도 책임도가 나오는데, 왜 Q가 필요할까요?](#s1-q-function)
  - [Q를 최대화하면 1116의 갱신식이 다시 나올까요?](#s1-gmm-q)
- [2. ELBO와 단조 증가](#s2)
  - [관측 로그우도에서 Q, 엔트로피, KL은 어떻게 나올까요?](#s2-elbo-identity)
  - [E-step에서 왜 q를 책임도에 맞출까요?](#s2-kl-gap)
  - [M-step에서는 왜 Q만 비교해도 될까요?](#s2-monotone)
- [3. 일반 EM과 확장](#s3)
  - [GMM의 EM과 일반 EM은 어떻게 대응하나요?](#s3-general-em)
  - [분산을 0으로 보내면 K-means가 돼요](#s3-kmeans)
- [4. 요약 · 예고](#s4)
  - [로그우도 분해로 기억하는 EM 한 바퀴](#s4-cheatsheet)
  - [다음 수업에서 이어질 내용](#s4-next)
  - [확인문제와 관련 자료](#s4-links)

<a id="s0"></a>

## 시작

<a id="s0-learning-map"></a>

### 1116에서 갱신식을 구했는데, 왜 EM을 다시 배울까요?

*1125 수업 · L08 s7–14*

**먼저 큰 그림**

**오늘의 질문.** GMM의 로그우도를 직접 미분해도 책임도 $r_{nk}$가 나와요. 그 식에 지난번 파라미터를 넣고 반복하면 될 텐데, 왜 굳이 Q 함수를 만들까요?

**이전 수업과의 연결.** 1116에서 얻은 계산법을 1118의 원핫벡터로 다시 써 봐요. 그러면 1125에서 풀 문제가 보여요. **계산하기 쉬운 Q를 올릴 때, 정말 우리가 원한 로그우도도 올라갈까요?**

| 수업 | 질문 | 얻은 답 |
|---|---|---|
| 1116 | 평균을 어디로 옮길까요? | 각 점에 책임도만큼 가중치를 줘요. |
| 1118 | 어느 성분이 점을 만들었을까요? | 원핫벡터 $z_n$에서 1의 위치가 그 답이에요. 위치를 알면 로그 안에 한 항만 남아요. |
| 1125 | 위치를 모르는데 어떻게 계산할까요? | 각 위치를 가정해 로그를 먼저 구하고, 그 값들을 사후확률로 평균 내요. |

**한 바퀴의 결과.** E-step에서 지금의 소속 확률을 계산하고, M-step에서 그 가중치로 새 파라미터를 구해요. 한 바퀴 뒤 관측 로그우도는 적어도 출발할 때만큼 커요.

**수식의 역할.** 1장에서는 책임도로 평균을 낸 Q에서 갱신식을 구해요. 2장에서는 관측 로그우도를 $Q+H+D_{\mathrm{KL}}$로 분리해 왜 Q만 비교해도 되는지 확인해요.

**먼저 구분해요.** 한 점을 만든 성분은 하나예요. 여러 개의 확률은 그 성분이 무엇일지에 대한 우리의 판단이에요.

**페이지 요약**

1116의 갱신식을 1118의 원핫벡터로 다시 쓰고, 1125의 ELBO로 반복할 때 로그우도가 줄지 않는 이유를 확인해요.

*용어*

- **Q 함수(Q function)** — 사후분포 $p(z\mid x,\boldsymbol{\theta}^{(t)})$로 평균 낸 $\log p(x,z\mid\boldsymbol{\theta})$
- **ELBO(evidence lower bound)** — 로그우도의 하한
- **KL 발산(KL divergence)** — 로그우도와 ELBO의 차이, $D_{\mathrm{KL}}\ge 0$

*핵심 식*

- 로그우도 = ELBO + KL

  $$
  \log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)
  $$

---

<a id="s1"></a>

## 1. Q 함수

<a id="s1-why-q"></a>

### 원핫벡터였던 z가 확률벡터로 바뀐 걸까요?

*1125 수업 · L08 s7–9*

**쉽게 말하면**

가우시안 세 개 중 하나가 점 $x_n$을 만들었어요. 어느 성분인지 우리가 못 봤을 뿐, 그때 선택된 성분은 여전히 하나예요.

![가능한 원핫벡터 (1,0,0), (0,1,0), (0,0,1)의 사후확률이 차례로 0.7, 0.2, 0.1이에요.](figures_1125/fig-why-q-split.svg)

*왼쪽에서 실제로 일어난 경우는 한 줄이에요. 오른쪽 세 확률을 모으면 책임도 벡터가 돼요.*

첫 번째 칸만 볼까요? 70%의 확률로 1이고 나머지 30%는 0이니까 평균은 $1\times0.7+0\times0.3=0.7$이에요. 세 칸을 한꺼번에 계산해도 같아요.

$$
\begin{aligned} &0.7(1,0,0)+0.2(0,1,0)\\ &\quad +0.1(0,0,1)=(0.7,0.2,0.1). \end{aligned}
$$

**그래서 $r_n$을 두 가지로 읽을 수 있어요.** 각 원핫벡터가 나올 사후확률을 모은 벡터이자, 원핫벡터 자체의 조건부 기댓값이에요.

**정확히 말하면**

**$z_{nk}$는 0 또는 1이라서 기댓값이 곧 1일 확률이에요.** $e_k$를 $k$번째 칸만 1인 원핫벡터라고 쓸게요.

$$
\begin{aligned} r_{nk}(\theta)&=P(z_n=e_k\mid x_n,\theta)\\ &=P(z_{nk}=1\mid x_n,\theta)\\ &=\mathbb E[z_{nk}\mid x_n,\theta]. \end{aligned}
$$

세 경우 중 하나만 일어나고 확률의 합은 1이에요. 성분 번호의 분포를 **범주형 분포**(categorical distribution)라고 해요. 가우시안은 성분이 정해졌을 때 **관측값 $x_n$**이 따르는 분포예요. 아래에서 $z_n=k$는 $z_n=e_k$를 번호로 줄여 쓴 표현이에요.

**그런데 처음 배운 GMM 식에는 왜 $r_{nk}$가 안 보였을까요?** 성분 $k$의 밀도를 $\phi_{nk}=\mathcal N(x_n\mid\mu_k,\Sigma_k)$로 써요. 관측 전에는 혼합비 $\pi_k$로 성분을 고르고, 관측 후에는 각 성분이 이 점의 밀도에 얼마나 기여했는지 비교해요.

$$
p(x_n\mid\theta)=\sum_j\pi_j\phi_{nj},\qquad r_{nk}(\theta)=\frac{\pi_k\phi_{nk}}{\sum_j\pi_j\phi_{nj}}.
$$

왼쪽은 [관측 밀도](../../1118/정리노트_1118_Latent_Variable_EM.html#s2-marginal)예요. 오른쪽은 그 합에서 $k$번째 항이 차지하는 비율이에요. 학습을 마친 GMM에 새 점을 넣어 소속 확률을 구할 때도 이 비율을 써요.

**그럼 $r_{nk}$로 무엇을 가중평균할까요?** 1118처럼 성분을 안다고 가정하면, 원핫벡터가 아래 합에서 로그 한 개만 골라요.

$$
\log p(x_n,z_n\mid\theta)=\sum_k z_{nk}\log(\pi_k\phi_{nk}).
$$

그 위치를 모르니 현재 $\theta^{(t)}$에서 가능한 경우를 모두 평균 내요. 로그 안의 후보 $\theta$는 그대로 두고 $z_{nk}$의 기댓값만 구하면 돼요.

$$
\begin{aligned} Q_n(\theta\mid\theta^{(t)}) &=\mathbb E_{z_n\mid x_n,\theta^{(t)}}[\log p(x_n,z_n\mid\theta)]\\ &=\sum_k r_{nk}^{(t)}\log(\pi_k\phi_{nk}). \end{aligned}
$$

**0.7, 0.2, 0.1 같은 가중치는 어떻게 구할까요?** **재구성** 1118에서 다룬 두 성분으로 직접 계산해 봐요. 평균은 둘 다 0이고 분산은 각각 1과 4예요. 지금은 혼합비가 $(1/2,1/2)$예요.

점 $x_1=0$에서 두 성분이 관측 밀도에 기여한 양을 비교해요. $c=\sqrt{2\pi}$로 쓰고, 로그는 자연로그를 써요.

| 가능한 경우 | 결합밀도 | 결합 로그밀도 |
|---|---|---|
| $z_1=1$이라고 가정 | $\pi_1^{(t)}\phi_{11}=\frac12\cdot\frac1c=\frac1{2c}$ | $\approx-1.612$ |
| $z_1=2$라고 가정 | $\pi_2^{(t)}\phi_{12}=\frac12\cdot\frac1{2c}=\frac1{4c}$ | $\approx-2.305$ |

첫째 성분이 둘째의 두 배만큼 기여했어요. 두 기여의 합을 1로 맞추면 이 점의 책임도가 나와요.

$$
r_{11}^{(t)}=\frac{1/(2c)}{1/(2c)+1/(4c)}=\frac23,\qquad r_{12}^{(t)}=\frac13.
$$

같은 점, 같은 파라미터에서 두 가지 계산을 해 볼까요?

**관측 로그우도.** 가운데 열을 더한 뒤 로그를 취해요.

$$
\ell_1(\theta^{(t)})=\log\frac{3}{4c}\approx-1.2066.
$$

**Q 함수.** 오른쪽 열을 방금 구한 책임도로 평균 내요.

$$
Q_1(\theta^{(t)}\mid\theta^{(t)})=\frac23\log\frac1{2c}+\frac13\log\frac1{4c}\approx-1.8431.
$$

두 값의 차이는 약 $0.6365$예요. [이 차이가 어디서 왔는지](#s2-kl-gap) 2장에서 확인할게요.

**왜 하나만 고르지 않나요?** 가장 그럴듯한 $z_1=1$만 고르면 성분 2의 가능성 $\frac13$을 버려요([K-means 극한](#s3-kmeans)). EM은 그 가능성도 가중치로 남겨 둬요.

**교수님 말씀**

> “이게 바로 EM 알고리즘에 숨겨져 있는 철학이라는 거예요.”

$z$를 고정해 계산한 뒤 사후확률을 곱해 평균 낸다(average out)는 뜻이에요.

> “한꺼번에 최적화하기 어려우니 왔다 갔다 하면서”

사후확률을 고정하고 파라미터를 갱신하는 흐름을 coordinate descent에 비유하셨어요. 칠판 예: $\log(a+b)$를 $a$로 미분하면 $\frac1{a+b}$에 $b$가 남지만, $\log a+\log b$는 $a$로 미분할 때 $\log b$가 사라져요.

**페이지 요약**

$z_n$은 한 성분을 표시해요. 그 원핫벡터의 조건부 평균 $r_n$으로 각 경우의 완전 데이터 로그우도를 가중평균하면 $Q_n$이 돼요.

*용어*

- **혼합비와 책임도** — $\pi_k$는 관측 전, $r_{nk}$는 $x_n$을 본 뒤의 성분 확률이에요.
- **원핫벡터의 기댓값** — $\mathbb E[z_n\mid x_n,\theta]=r_n(\theta)$
- **완전 데이터 로그우도** — 성분 번호까지 안다고 가정한 $\log p(x_n,z_n\mid\boldsymbol{\theta})$ (로그 안 곱 하나)

*핵심 식*

- 관측 로그우도(로그 안의 합)

  $$
  \log p(x_n\mid\boldsymbol{\theta})=\log\sum_{k=1}^{K}\pi_k\phi_{nk}
  $$
- 사후확률(주 예시)

  $$
  p(z_1=1\mid x_1,\boldsymbol{\theta}^{(t)})=\frac{p(x_1,z_1=1\mid\boldsymbol{\theta}^{(t)})}{p(x_1\mid\boldsymbol{\theta}^{(t)})}
  $$
- 점 하나의 가중평균

  $$
  \sum_{k=1}^{2}p(z_1=k\mid x_1,\boldsymbol{\theta}^{(t)})\log p(x_1,z_1=k\mid\boldsymbol{\theta})
  $$

---

<a id="s1-q-function"></a>

### 직접 미분해도 책임도가 나오는데, 왜 Q가 필요할까요?

*1125 수업 · L08 s9*

**정확히 말하면**

**직접 미분할 수 있어요.** 문제는 미분해서 얻은 식의 오른쪽에도 우리가 구하려는 평균이 들어 있다는 거예요.

Q 함수에서는 지금의 파라미터 $\theta^{(t)}$로 가중치를 한 번 정하고, 후보 $\theta$들에 같은 가중치를 적용해요.

**1116의 미분을 한 줄씩 되짚어 볼까요?** 한 차원에서 $\phi_{nk}=\mathcal N(x_n\mid\mu_k,\sigma_k^2)$로 두고, 분산은 양수라고 해요. 먼저 모든 점의 관측 로그우도를 써요.

$$
\ell(\theta)=\sum_n\log\left(\sum_j\pi_j\phi_{nj}\right).
$$

로그를 미분하면 성분 전체의 합이 분모로 내려와요. 분자에서는 $\mu_k$에 따라 변하는 $k$번째 항만 미분하면 돼요. 가우시안의 지수를 미분한 결과가 맨 뒤에 붙어요.

$$
\frac{\partial\phi_{nk}}{\partial\mu_k} =\phi_{nk}\frac{x_n-\mu_k}{\sigma_k^2}.
$$

$$
\begin{aligned} \frac{\partial\ell}{\partial\mu_k} &=\sum_n\frac{\pi_k\phi_{nk}}{\sum_j\pi_j\phi_{nj}}\frac{x_n-\mu_k}{\sigma_k^2}\\ &=\sum_n r_{nk}(\theta)\frac{x_n-\mu_k}{\sigma_k^2}. \end{aligned}
$$

미분값을 0으로 놓고 정리하면 익숙한 가중평균이 나와요. 그런데 오른쪽의 $r_{nk}(\theta)$를 계산하려면 $\phi_{nk}$가 필요하고, 거기에 다시 $\mu_k$가 들어가요. 분모에는 다른 성분의 평균도 들어 있죠.

$$
\mu_k=\frac{\sum_n r_{nk}(\theta)x_n}{\sum_n r_{nk}(\theta)}.
$$

**그냥 이전 값을 대입해서 반복하면 되지 않나요?** 맞아요. 지금의 책임도를 구해 둔 뒤, 그 값으로 새 평균을 구하면 GMM의 EM 갱신식이 나와요. 해당 성분의 책임도 합이 양수라면 오른쪽을 바로 계산할 수 있어요.

$$
\mu_k^{(t+1)}=\frac{\sum_n r_{nk}^{(t)}x_n}{\sum_n r_{nk}^{(t)}}.
$$

다만 미분값이 0이 되는 조건만으로는 이 반복이 매번 로그우도를 높이는지 알 수 없어요. Q 함수를 쓰면 이 계산이 **무엇을 최대화하는지** 알 수 있고, ELBO로 **원래 목표도 줄지 않는 이유**를 증명할 수 있어요.

**가중합 후 로그와 로그 후 가중합은 어떻게 다를까요?** 점 하나에 대해 $\phi_k=\phi_{nk}$로 줄여 세 성분을 펼쳐 봐요.

① 관측 로그우도는 각 성분의 밀도에 혼합비를 곱해 모두 더한 뒤 로그를 취해요.

$$
\ell_n(\theta)=\log(\pi_1\phi_1+\pi_2\phi_2+\pi_3\phi_3).
$$

② Q 함수는 각각의 **결합밀도**에 먼저 로그를 취해요. 그 뒤에 현재 책임도 $(0.7,0.2,0.1)$로 평균을 내요.

$$
\begin{aligned} Q_n(\theta\mid\theta^{(t)})={}&0.7\log(\pi_1\phi_1)\\ &+0.2\log(\pi_2\phi_2)\\ &+0.1\log(\pi_3\phi_3). \end{aligned}
$$

**혼합비 $\pi_k$가 여전히 로그 안에 있어요.** $\pi_k$는 후보 모델이 그 성분을 선택할 확률이고, 바깥의 $r_{nk}^{(t)}$는 현재 모델이 이 점을 보고 정한 가중치예요. 그래서 두 식은 일반적으로 값이 달라요.

| 성분을 모를 때 | 점 하나의 식 | 하는 일 |
|---|---|---|
| 관측 로그우도 | $\log\sum_{z_n}p(x_n,z_n\mid\theta)$ | 가능한 경우를 합쳐 관측값의 밀도를 구해요. |
| Q 함수 | $\sum_{z_n}p(z_n\mid x_n,\theta^{(t)})\log p(x_n,z_n\mid\theta)$ | 각 경우의 로그를 같은 기준으로 비교해요. |

**Q 함수에 왜 두 θ가 있을까요?** [앞의 두 성분 예](#s1-why-q)에서 $x_1=0$을 그대로 두고 혼합비만 바꿔 봐요.

$$
Q_1(\theta\mid\theta^{(t)})=\frac23\log\frac{\pi_1}{c}+\frac13\log\frac{\pi_2}{2c}.
$$

| 자리 | 들어 있는 θ | 역할 | 주 예시 |
|---|---|---|---|
| 가중치 $p(z\mid x,\boldsymbol{\theta}^{(t)})$ | $\boldsymbol{\theta}^{(t)}$ | 사후분포 계산에만 쓰는 고정된 현재 추정값 | $\frac23$, $\frac13$ |
| 로그 안 $\log p(x,z\mid\boldsymbol{\theta})$ | $\boldsymbol{\theta}$ | 최적화 대상인 자유 변수 | $\pi_1$, $\pi_2$ |

**두 자리를 구분해요.** 후보마다 책임도를 다시 계산하면 비교 기준이 달라져요. 로그 안에서 $\pi_k$를 빼고 $\phi_{1k}$만 쓰면 갱신할 혼합비가 식에서 사라져요.

**일반 정의.** 관측 전체 $x$, 잠재변수 전체 $z$에 대해 **Q 함수**(기대 완전 데이터 로그우도, expected complete-data log-likelihood)는 $z$가 연속이면 적분, 이산이면 합으로 정의해요. 값은 확률이 아니라 로그우도들의 가중평균이에요.

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\mathbb{E}_{z\mid x,\boldsymbol{\theta}^{(t)}}\big[\log p(x,z\mid\boldsymbol{\theta})\big]=\int\log p(x,z\mid\boldsymbol{\theta})\,p(z\mid x,\boldsymbol{\theta}^{(t)})\,dz
$$

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{z}p(z\mid x,\boldsymbol{\theta}^{(t)})\log p(x,z\mid\boldsymbol{\theta})\quad(\text{이산 }z)
$$

**E-step과 M-step.** $\boldsymbol{\theta}^{(t)}$로 사후분포 가중치를 구하는 일이 E-step, $Q$를 $\boldsymbol{\theta}$에 대해 최대화하는 일이 M-step이며, 얻은 $\boldsymbol{\theta}^{(t+1)}$이 다음 반복의 고정값이 돼요.

$$
\boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})
$$

**교수님 말씀**

> “그냥 내가 나중에 이거 써먹기 좋으라고 정의한 거예요.”

뒤의 증명과 계산에 쓰기 좋게 도입한 대리 목표라는 뜻이에요.

> “진짜 주인공은 θ”

바꿔 볼 후보가 $\theta$예요. 후보를 평가할 때는 $x_1=0$을 보고 얻은 책임도 $(2/3,1/3)$를 써요.

**꼭 기억해요**

> “여기 이 θ^t … 요놈들은요, 일단 fixed예요, fixed.”

여기서 고정하는 값은 책임도를 구할 때 쓴 $\theta^{(t)}$예요.

GMM의 점 $N$개 전체로 $Q$를 펼치면 가중치와 로그 안은 어떻게 정리될까요?

**페이지 요약**

직접 미분하면 구할 평균이 우변의 책임도에도 들어 있어요. Q에서는 $\theta^{(t)}$로 가중치를 정해 두고 로그 안의 $\theta$만 바꿔요.

*용어*

- **Q 함수(expected complete-data log-likelihood)** — $z$의 사후분포로 평균 낸 완전 데이터 로그우도
- **$\boldsymbol{\theta}^{(t)}$ vs $\boldsymbol{\theta}$** — 앞은 사후분포 계산용 고정값, 뒤는 M-step 최적화 변수
- **결합밀도 사용 이유** — 로그 안에 $\log p(x_n,z_n=k\mid\boldsymbol{\theta})=\log(\pi_k\phi_{nk})$를 써야 혼합비 $\pi_k$까지 최적화 가능

*핵심 식*

- Q 함수

  $$
  Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\mathbb{E}_{z\mid x,\boldsymbol{\theta}^{(t)}}\big[\log p(x,z\mid\boldsymbol{\theta})\big]
  $$
- 이산 z일 때

  $$
  Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{z}p(z\mid x,\boldsymbol{\theta}^{(t)})\log p(x,z\mid\boldsymbol{\theta})
  $$
- 주 예시의 점 하나

  $$
  Q_1=\frac23\log\frac{\pi_1}{c}+\frac13\log\frac{\pi_2}{2c}
  $$
- M-step

  $$
  \boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})
  $$

---

<a id="s1-gmm-q"></a>

### Q를 최대화하면 1116의 갱신식이 다시 나올까요?

*1125 수업 · L08 s10–11*

**정확히 말하면**

**네. 이제는 책임도를 고정해도 되는 이유가 식에 보여요.** $Q=\sum_n Q_n$에서 모든 점의 가중치는 이미 $\theta^{(t)}$로 정했어요.

각 성분의 $\log(\pi_k\phi_{nk})$를 $\log\pi_k+\log\phi_{nk}$로 나누면 혼합비와 평균·공분산을 따로 최적화할 수 있어요. 아래 세 단계에서 확인해 봐요.

<a id="s1-gmm-q-resp"></a>

#### 1 / 3가중치가 책임도임을 확인하기

한 점에서 구한 $Q_n$을 모든 점에 대해 더해요. 바깥 합은 점 $n$을, 안쪽 합은 그 점을 만들 수 있는 성분 $k$를 하나씩 세요.

여기서는 $\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k$도 자유 변수이므로 결합 밀도를 $\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)$로 써요.

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})\log\big(\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
$$

<details><summary>베이즈 정리로 가중치를 다시 확인하기</summary>

$$
p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})=\frac{p(x_n,z_n=k\mid\boldsymbol{\theta}^{(t)})}{p(x_n\mid\boldsymbol{\theta}^{(t)})}
$$

↳ 조건부확률 정의(베이즈 정리)

$$
\hphantom{p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})}=\frac{\pi_k^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_k^{(t)},\boldsymbol{\Sigma}_k^{(t)})}{p(x_n\mid\boldsymbol{\theta}^{(t)})}
$$

↳ 분자에 결합 밀도 대입

$$
\hphantom{p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})}=\frac{\pi_k^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_k^{(t)},\boldsymbol{\Sigma}_k^{(t)})}{\sum_{j=1}^{K}\pi_j^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_j^{(t)},\boldsymbol{\Sigma}_j^{(t)})}
$$

↳ 분모를 주변화로 전개

$$
\hphantom{p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})}=r_{nk}^{(t)}
$$

↳ 1118의 책임도와 같은 식

</details>

각 점의 사후확률 $p(z_n=k\mid x_n,\theta^{(t)})$가 바로 $r_{nk}^{(t)}$예요. 이 값을 고정하고 로그 안을 살펴볼게요.

<a id="s1-gmm-q-split"></a>

#### 2 / 3곱의 로그를 쪼개 파라미터를 분리하기

로그 안의 곱을 합으로 쪼개 혼합비 묶음과 평균·공분산 묶음을 떨어뜨려요.

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\big(\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
$$

↳ 1단계의 사후확률을 책임도로 표기

$$
\hphantom{Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})}=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\big[\textcolor{#3182f6}{\log\pi_k+\log\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)}\big]
$$

↳ 곱의 로그 = 로그의 합

$$
\hphantom{Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})}=\textcolor{#3182f6}{\sum_{n,k}r_{nk}^{(t)}\log\pi_k}+\sum_{n,k}r_{nk}^{(t)}\log\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)
$$

↳ 분배법칙으로 두 합 분리

<details><summary>[표기] 이중합 약기</summary>

$\sum_{n,k}$는 $\sum_{n=1}^{N}\sum_{k=1}^{K}$를 짧게 쓴 표기예요.

</details>

$$
\hphantom{Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})}=\textcolor{#3182f6}{\sum_{k=1}^{K}N_k\log\pi_k}+\sum_{n,k}r_{nk}^{(t)}\log\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)
$$

↳ $n$을 먼저 더해 $N_k=\sum_n r_{nk}^{(t)}$로 묶음

<details><summary>[왜?] log π_k를 합 밖으로 꺼내는 이유</summary>

$\log\pi_k$는 $n$과 무관하므로 합 밖으로 나오고, 남은 $\sum_n r_{nk}^{(t)}$가 유효 관측 수 $N_k$예요.

</details>

**첫 묶음은 $\pi_k$만, 둘째 묶음은 $k$별 $\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k$만 담겨요.**

**점 하나로 확인해 봐요.** $x_1$의 두 가중치 $2/3,1/3$을 넣으면 혼합비 항 둘과 가우시안 항 둘이 나와요.

$$
Q_1=\tfrac23\log\pi_1+\tfrac13\log\pi_2+\tfrac23\log\mathcal{N}(x_1\mid\boldsymbol{\mu}_1,\boldsymbol{\Sigma}_1)+\tfrac13\log\mathcal{N}(x_1\mid\boldsymbol{\mu}_2,\boldsymbol{\Sigma}_2)
$$

↳ $N=1$, $K=2$의 네 항

$$
\frac{\partial Q_1}{\partial\boldsymbol{\mu}_1}=\tfrac23\,\frac{\partial}{\partial\boldsymbol{\mu}_1}\log\mathcal{N}(x_1\mid\boldsymbol{\mu}_1,\boldsymbol{\Sigma}_1)
$$

↳ $\boldsymbol{\mu}_1$이 없는 세 항은 미분하면 0

$$
\frac{\partial Q}{\partial\boldsymbol{\mu}_k}=\sum_{n=1}^{N}r_{nk}^{(t)}\,\frac{\partial}{\partial\boldsymbol{\mu}_k}\log\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)
$$

↳ 점 $N$개, 성분 $K$개일 때

그래서 $\boldsymbol{\mu}_k$로 미분하면 성분 $k$의 항만 남고 나머지는 0이 돼요.

**두 번째 점을 더하면 어떻게 될까요?** $x_2=\sqrt{8\log 2/3}\approx1.36$에서는 두 성분의 밀도가 같아요. 지금의 혼합비가 반반이라 책임도도 $(1/2,1/2)$예요. 두 점의 책임도를 성분별로 더하면 $N_1=2/3+1/2=7/6$, $N_2=1/3+1/2=5/6$이에요.

평균과 분산을 고정하고 혼합비에 따라 변하는 부분만 비교해요. $x_2$의 관측 밀도는 $\pi_1+\pi_2=1$ 덕분에 일정하지만, Q에는 두 점의 가중치가 모두 들어가요.

| 목표 함수 | 혼합비 관련 항 | $\pi_1$, $\pi_2$의 관계 |
|---|---|---|
| 관측 로그우도 ($x_1$ 항) | $\log\big(\frac{\pi_1}{c}+\frac{\pi_2}{2c}\big)$ | 한 로그 안에 섞여 있음 |
| Q의 첫 묶음 (두 점 합) | $\frac76\log\pi_1+\frac56\log\pi_2$ | 항마다 하나씩 분리됨 |

<a id="s1-gmm-q-update"></a>

#### 3 / 3묶음마다 최대화해 갱신식 얻기

분리된 두 묶음을 각각 최대화해 M-step의 갱신식을 얻어요.

**혼합비를 구할 때 가우시안 항은 어디로 갔을까요?** 앞에서 구한 두 점의 예를 두 묶음으로 다시 써 볼게요. 이번 M-step에서는 E-step에서 구한 책임도 $r_{nk}^{(t)}$를 그대로 써요. 그래서 $N_1=7/6$, $N_2=5/6$도 고정돼요.

$$
Q=\underbrace{\frac76\log\pi_1+\frac56\log\pi_2}_{Q_\pi\ \text{(혼합비 항)}}+\underbrace{C}_{\text{가우시안 항}}
$$

여기서 $C$는 앞 식의 가우시안 항 전체예요. 평균과 공분산을 그대로 두고 혼합비만 $(1/2,1/2)$에서 $(1/3,2/3)$로 바꿔 볼게요. 두 경우 모두 가우시안에 넣는 값도, 그 앞에 곱하는 책임도도 같으니 $C$는 그대로예요. 어느 쪽의 $Q$가 더 큰지는 $Q_\pi$만 비교해도 알 수 있어요.

$$
\frac{\partial Q}{\partial\pi_k}=\frac{\partial Q_\pi}{\partial\pi_k}+\underbrace{\frac{\partial C}{\partial\pi_k}}_{0}
$$

**0이 되는 건 가우시안 항을 혼합비로 편미분한 값이에요.** 나중에 평균과 공분산을 구할 때는 이 가우시안 항이 달라지므로 그때 다시 사용해요.

그럼 $Q_\pi$의 두 혼합비를 각각 편미분해서 0이 되는 곳을 찾아볼까요?

$$
\frac{\partial Q_\pi}{\partial\pi_1}=\frac{7}{6\pi_1}>0,\qquad \frac{\partial Q_\pi}{\partial\pi_2}=\frac{5}{6\pi_2}>0
$$

다른 값을 그대로 두면 어느 쪽이든 키울수록 $Q_\pi$가 커져요. 그런데 둘 다 1로 올리면 어떻게 될까요?

| $\pi_1$ | $\pi_2$ | 합 | 가능한 혼합비인가요? |
|---|---|---|---|
| 0.5 | 0.5 | 1 | 가능해요 |
| 0.7 | 0.3 | 1 | 가능해요 |
| 1 | 1 | 2 | 불가능해요 |

혼합비는 각 성분이 선택될 확률이라 합이 1이어야 해요. $\pi_1$을 0.5에서 0.7로 올리면 $\pi_2$는 0.5에서 0.3으로 내려야 해요. **로그 항은 나뉘어도 두 혼합비는 함께 움직여요.** 그래서 성분이 $K$개일 때 우리가 풀 문제는 다음과 같아요.

$$
\max_{\boldsymbol{\pi}}\sum_{k=1}^K N_k\log\pi_k \quad\text{단,}\quad \sum_{k=1}^K\pi_k=1,\quad \pi_k\ge 0
$$

**합이 1이라는 조건을 어떻게 미분에 반영할까요?** 성분이 둘이면 $\pi_2=1-\pi_1$을 대입할 수 있어요. 이때 $\pi_1$을 조금 늘려 얻는 만큼 $\pi_2$를 줄여 잃는 지점에서 두 효과가 상쇄돼요.

$$
\frac{d}{d\pi_1}Q_\pi(\pi_1,1-\pi_1)=\frac{7}{6\pi_1}-\frac{5}{6(1-\pi_1)}=0
$$

즉, 최적점에서는 두 항의 기울기 $\frac{7}{6\pi_1}$과 $\frac{5}{6\pi_2}$가 같아요. 성분이 더 많아도 어느 두 성분 사이에서 비율을 조금 옮겨 이득을 볼 수 있다면 아직 최대점이 아니에요. 여기서는 모든 $N_k>0$이라 어느 $\pi_k$든 0에 가까워지면 해당 로그 항이 $-\infty$로 가요. 따라서 모든 혼합비가 양수인 곳에서 공통 기울기를 찾으면 돼요.

**왜 여기서 $\mathcal L$이라는 함수를 만들까요?** 혼합비의 합이 1이면서 각 성분의 기울기도 같은 지점을 찾아야 해요. [1118에서 배운 라그랑주 승수법](../../1118/정리노트_1118_Latent_Variable_EM.html#s1-weight-constraint)을 쓰면 두 조건을 한 식에서 얻을 수 있어요.

합 조건을 $\sum_k\pi_k-1=0$으로 쓰고, 왼쪽에 미지수 $\lambda$를 곱한 뒤 $Q_\pi$에 더해요. 이렇게 만든 보조 함수를 **라그랑주 함수 $\mathcal L$**이라고 하고, $\lambda$를 라그랑주 승수라고 해요.

$$
\mathcal L=\underbrace{\sum_k N_k\log\pi_k}_{Q_\pi}+\underbrace{\lambda\left(\sum_k\pi_k-1\right)}_{\text{합 조건}}
$$

혼합비의 합이 1이면 추가한 항이 0이므로 $\mathcal L$의 값은 $Q_\pi$와 같아요. 이제 $\mathcal L$을 $\lambda$로 편미분해 0으로 놓으면 합 조건이 나오고, 각 $\pi_k$로 편미분해 0으로 놓으면 모든 성분의 기울기가 $-\lambda$로 같아져요.

$$
\frac{\partial\mathcal L}{\partial\lambda}=\sum_k\pi_k-1=0
$$

↳ 혼합비의 합이 1이어야 해요.

$$
\frac{\partial\mathcal L}{\partial\pi_k}=\frac{N_k}{\pi_k}+\lambda=0
$$

↳ 모든 성분의 기울기 $N_k/\pi_k$가 $-\lambda$로 같아요.

$$
N_k+\lambda\pi_k=0
$$

↳ 양변에 $\pi_k$를 곱해 분모를 없애요.

$$
\sum_k N_k+\lambda\sum_k\pi_k=0
$$

↳ 모든 성분의 식을 더해요. $\lambda$는 공통이라 합 밖으로 나와요.

$$
N+\lambda=0\quad\Rightarrow\quad\lambda=-N
$$

↳ 각 점의 책임도 합이 1이라 $\sum_k N_k=\sum_n\sum_k r_{nk}^{(t)}=N$이고, $\sum_k\pi_k=1$이에요.

$$
N_k-N\pi_k=0
$$

↳ 성분별 식에 $\lambda=-N$을 대입해요.

$$
\boxed{\pi_k^{(t+1)}=\frac{N_k}{N}}
$$

↳ 성분별 유효 관측 수를 전체 관측 수로 나눠요.

**두 점의 예로 돌아가 볼게요.** 두 성분이 나눠 맡은 관측 수는 $7/6+5/6=2$예요. 각각을 전체 관측 수 2로 나누면 새 혼합비가 돼요.

$$
\pi_1^{(t+1)}=\frac{7/6}{2}=\frac7{12},\qquad\pi_2^{(t+1)}=\frac{5/6}{2}=\frac5{12}
$$

첫째 성분이 두 점 중 절반보다 조금 더 맡았으니 혼합비도 $1/2$에서 $7/12$로 늘었어요. 둘째 성분은 그만큼 줄어서 합은 여전히 1이에요.

<details><summary>2장을 읽은 뒤 · 이 혼합비가 최대점인 이유</summary>

모든 $N_k$가 양수일 때 $w_k=N_k/N$으로 두고 다른 양의 혼합비 $\pi$와 비교해요. 로그의 차이를 묶고 $N_k=Nw_k$를 넣으면 [KL 발산의 비음성](#s2-kl-gap)을 쓸 수 있어요.

$$
\sum_k N_k\log\frac{w_k}{\pi_k}=N D_{\mathrm{KL}}(w\|\pi)\ge 0.
$$

왼쪽은 $w$와 $\pi$에서 계산한 Q의 차이예요. $\pi=w$일 때만 차이가 0이에요.

</details>

**평균·공분산 묶음.** $r_{nk}^{(t)}$를 상수로 두고 $k$번째 항을 $\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k$로 미분해 0으로 놓으면 1116과 같은 갱신식을 얻어요($D$차원일 때 $x_n$은 $\mathbf{x}_n$).

$$
\boldsymbol{\mu}_k^{(t+1)}=\frac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}x_n
$$

↳ 책임도 가중 평균

$$
\boldsymbol{\Sigma}_k^{(t+1)}=\frac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}(x_n-\boldsymbol{\mu}_k^{(t+1)})(x_n-\boldsymbol{\mu}_k^{(t+1)})^\top
$$

↳ 책임도 가중 공분산 (새 평균 사용)

$$
\pi_k^{(t+1)}=\frac{N_k}{N},\qquad N_k=\sum_{n=1}^{N}r_{nk}^{(t)}
$$

↳ 유효 관측 수 / 전체 관측 수

**계산 순서에 주의해요.** 관측값과 고정된 책임도로 새 평균을 먼저 구하고, 그 평균에서 각 점이 얼마나 떨어져 있는지로 공분산을 계산해요.

<details><summary>책임도가 작으면 분산에도 덜 기여할까요?</summary>

별도 예로 점 $1,6$의 첫째 책임도가 $0.8,0.2$라면 $N_1=1$, 새 혼합비는 $1/2$, 새 평균은 $0.8+1.2=2$예요.

$$
(\sigma_1')^2=0.8(1-2)^2+0.2(6-2)^2=0.8+3.2=4
$$

둘째 점의 책임도는 첫째의 $1/4$이지만 거리 제곱이 16배라 분산의 분자에 4배 더 보태요.

</details>

**교수님 말씀**

칠판 예($N=1, K=3$): Q를 여섯 항 $r_1^{(t)}\log\pi_1+\dots+r_3^{(t)}\log\pi_3+r_1^{(t)}\log\mathcal{N}(x\mid\boldsymbol{\mu}_1,\boldsymbol{\Sigma}_1)+\dots$로 펼쳐 $\boldsymbol{\mu}_1$ 미분 시 해당 항만 남음을 보이셨어요.

> “그게 지금 현실적으로 드러난 거예요.”

로그 안 합이 사라진 Q를 최적화하기 "아주 예쁜" 대리 함수(surrogate function)라고 부르셨어요.

> “사실 있는데 교수님이 손으로 써준 거예요.”

지난 시간의 책임도가 실제로는 사후확률에서 나오는 식이라는 설명이에요.

갱신식은 같았어요. 그런데 $\log(a+b)$와 두 로그의 가중평균은 값이 달라요. 한쪽을 올리면 왜 다른 쪽도 줄지 않을까요?

**페이지 요약**

GMM의 Q는 결합 로그밀도를 고정된 책임도 $r_{nk}^{(t)}$로 가중해 더한 값이고 곱의 로그가 두 묶음으로 분리되어, 각 묶음을 최대화하면 1116과 같은 M-step 갱신식이 나와요.

*용어*

- **책임도(responsibility)** — $\boldsymbol{\theta}^{(t)}$로 계산한 $z_n$의 사후확률 $r_{nk}^{(t)}$ (M-step에서는 상수)
- **유효 관측 수 $N_k$** — 성분 $k$가 모든 점에서 받은 책임도의 합 $\sum_n r_{nk}^{(t)}$
- **M-step** — 분리된 묶음마다 Q를 최대화해 $\boldsymbol{\theta}^{(t+1)}$을 계산

*핵심 식*

- GMM의 Q

  $$
  Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\big(\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
  $$
- 책임도

  $$
  r_{nk}^{(t)}=\frac{\pi_k^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_k^{(t)},\boldsymbol{\Sigma}_k^{(t)})}{\sum_{j=1}^{K}\pi_j^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_j^{(t)},\boldsymbol{\Sigma}_j^{(t)})}
  $$
- 분리된 Q

  $$
  Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{k=1}^{K}N_k\log\pi_k+\sum_{n,k}r_{nk}^{(t)}\log\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)
  $$
- 평균 갱신

  $$
  \boldsymbol{\mu}_k^{(t+1)}=\frac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}x_n
  $$
- 공분산 갱신

  $$
  \boldsymbol{\Sigma}_k^{(t+1)}=\frac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}(x_n-\boldsymbol{\mu}_k^{(t+1)})(x_n-\boldsymbol{\mu}_k^{(t+1)})^\top
  $$
- 혼합비 갱신

  $$
  \pi_k^{(t+1)}=\frac{N_k}{N},\qquad N_k=\sum_{n=1}^{N}r_{nk}^{(t)}
  $$

---

<a id="s2"></a>

## 2. ELBO와 단조 증가

<a id="s2-elbo-identity"></a>

### 관측 로그우도에서 Q, 엔트로피, KL은 어떻게 나올까요?

*1125 수업 · L08 s13–14*

**쉽게 말하면**

11월 18일 5번에서 성분 기록이 없을 때는 두 칸을 더한 뒤 로그를 취했어요. 그런데 11월 25일 1번의 Q는 각 칸에 먼저 로그를 취하고 책임도로 평균을 냈죠. 두 값의 차이는 어디로 갔을까요?

관측값은 $x=x_1$ 하나예요. 앞에서 원핫벡터로 쓴 잠재 상태를 여기서는 **1이 놓인 칸의 번호** $z$로 쓸게요. 성분이 둘이면 $z=1$ 또는 $2$예요. 관측 번호가 하나라서 $\sum_n$은 필요 없고, 가능한 성분에 대해서만 $\sum_z$를 써요.

**가중치는 왜 $r_{nk}$에서 $q_z$로 바뀌었을까요?** $r_{1k}(\theta)$는 모델이 $x_1$을 보고 계산한 사후확률이에요. $q$는 우리가 평균을 낼 때 쓸 확률분포예요. 일단 두 값이 달라도 되도록 두고, 언제 같게 두는 게 좋은지 찾아볼 거예요.

| 관측 하나 | $z=1$ | $z=2$ |
|---|---|---|
| 현재 책임도 (1번) | $r_{11}=3/4$ | $r_{12}=1/4$ |
| 평균에 쓸 가중치 | $q_1$ | $q_2$ |
| E-step 직후 | $q_1=3/4$ | $q_2=1/4$ |

소문자 $q$는 두 칸짜리 벡터예요. 대문자 $Q_q(\theta)$는 그 두 칸을 가중치로 써서 구한 **숫자 하나**예요. 아래에서는 자연로그를 쓰고 각 확률과 밀도가 양수이며 계산 결과가 유한하다고 가정해요.

**정확히 말하면**

**① 관측 로그우도에서 시작해요.** $x$만 관측했으니 가능한 모든 성분의 결합밀도를 더해요.

$$
\ell(\theta)=\log p(x\mid\theta) =\log\sum_z p(x,z\mid\theta).
$$

$\log(a+b)$를 $\log a+\log b$로 쪼갤 수는 없어요. 대신 로그를 취한 **결과 전체**를 한 숫자로 보고 평균을 내 볼게요.

**② 왜 갑자기 가중합을 써도 될까요?** $q$는 확률분포라서 $\sum_z q_z=1$이에요. 이 1을 곱해요.

$$
\begin{aligned} \ell(\theta)&=\left(\sum_z q_z\right)\log p(x\mid\theta)\\ &=\sum_z q_z\log p(x\mid\theta). \end{aligned}
$$

예를 들어 $q=(1/2,1/2)$이면 $\tfrac12\ell+\tfrac12\ell=\ell$이에요. 아직 두 칸에 들어간 값은 똑같아요. 이제 각 칸에서 그 숫자를 해당 성분의 정보로 다시 쓸 수 있어요.

**③ 조건부 확률에서 분모를 구해요.** 사후확률을 계산할 때 썼던 식을 $p(x\mid\theta)$에 대해 정리해요.

$$
\begin{aligned} p(z\mid x,\theta)&=\frac{p(x,z\mid\theta)}{p(x\mid\theta)}\\[4pt] p(x\mid\theta)&=\frac{p(x,z\mid\theta)}{p(z\mid x,\theta)}. \end{aligned}
$$

성분마다 분자와 분모는 달라도 그 비율은 같아요. ②의 각 항에 이 비율을 대입해요.

$$
\ell(\theta)=\sum_z q_z\log \frac{p(x,z\mid\theta)}{p(z\mid x,\theta)}.
$$

**④ 분수의 로그를 풀면 Q가 보여요.** $\log(a/b)=\log a-\log b$를 쓰고 두 합으로 나눠요.

$$
\begin{aligned} \ell(\theta) &=\underbrace{\sum_z q_z\log p(x,z\mid\theta)}_{Q_q(\theta)}\\ &\quad-\sum_z q_z\log p(z\mid x,\theta). \end{aligned}
$$

첫 줄은 성분별 결합 로그밀도의 가중평균이에요. 1번의 후보 A라면 $Q_q(\theta_A)=q_1(-1)+q_2(-5)$예요. 앞의 표에서 E-step 직후 값을 넣으면 $-2$가 돼요.

**⑤ 엔트로피는 어디서 생길까요?** 남은 항에는 모델의 사후확률이 들어 있어요. 이 확률을 우리가 정한 $q_z$와 비교하려면 두 로그의 차이가 필요해요. 그래서 같은 항을 한 번 빼고 한 번 더해요.

$$
\underbrace{-\sum_z q_z\log q_z+\sum_z q_z\log q_z}_{0}
$$

$$
\begin{aligned} \ell(\theta)&=Q_q(\theta)\\ &\quad\underbrace{-\sum_z q_z\log q_z}_{H(q)}\\ &\quad+\sum_z q_z\log q_z\\ &\quad-\sum_z q_z\log p(z\mid x,\theta). \end{aligned}
$$

두 번째 줄이 **엔트로피**예요. $q$만 보고 어느 성분인지 얼마나 불확실한지를 나타내요. 마이너스 부호까지 $H(q)$에 포함되므로 Q에는 $H(q)$를 더해요.

**⑥ 마지막 두 줄을 합쳐요.** 두 합에 공통으로 들어 있는 $q_z$를 묶고 로그의 차이를 비율의 로그로 바꿔요.

$$
\begin{aligned} &\sum_z q_z\big[\log q_z-\log p(z\mid x,\theta)\big]\\ &=\sum_z q_z\log\frac{q_z}{p(z\mid x,\theta)}\\ &=D_{\mathrm{KL}}\big(q\|p(z\mid x,\theta)\big). \end{aligned}
$$

이 값이 **KL 발산**이에요. $q$가 현재 사후분포와 얼마나 다른지 나타내요. 앞으로 이 두 분포를 비교할 때는 짧게 $D_{\mathrm{KL}}$로 쓸게요.

**⑦ 처음 두 항을 묶으면 ELBO예요.** 지금까지 1을 곱하고 0을 더했어요. 여기까지는 모든 줄에서 등호가 성립해요.

$$
\boxed{\ell(\theta)= \underbrace{Q_q(\theta)+H(q)}_{F(q,\theta)}+D_{\mathrm{KL}}}
$$

$Q_q(\theta)$, $H(q)$, $F(q,\theta)$, $D_{\mathrm{KL}}$은 각각 가능한 상태에 대해 합을 낸 스칼라예요. 관측 로그우도는 $x$와 $\theta$만 정하면 숫자 하나로 정해져요. $q$를 바꿔도 이 값은 같아요.

**왜 하한이라고 부를까요?** KL은 항상 0 이상이에요. 따라서 로그우도에서 KL을 뺀 $F$는 로그우도보다 클 수 없어요. 관측 밀도 $p(x\mid\theta)$를 evidence라고 하고, 그 로그의 하한을 ELBO라고 불러요.

$$
F(q,\theta)=\ell(\theta)-D_{\mathrm{KL}}\le\ell(\theta).
$$

Q와 엔트로피를 한 합으로 모으면 강의에서 본 분수 형태도 나와요. 어느 식을 쓰든 같은 ELBO를 계산해요.

$$
\begin{aligned} F(q,\theta)&=Q_q(\theta)+H(q)\\ &=\sum_z q_z\log\frac{p(x,z\mid\theta)}{q_z}. \end{aligned}
$$

**KL이 0이면 엔트로피도 0일까요?** 실제 사후분포가 $(1/2,1/2)$이고 $q$도 똑같다고 해 봐요. 두 분포가 일치해서 KL의 로그는 모두 $\log 1=0$이에요. 하지만 어느 성분인지 여전히 반반이에요.

$$
H(q)=-2\cdot\tfrac12\log\tfrac12=\log 2.
$$

두 성분일 때 이 값이 엔트로피의 최댓값이에요. 반대로 $q=(1,0)$이면 상태가 확실해 $H=0$이에요. 이때 $0\log 0$은 극한값 0으로 계산해요.

<details><summary>보충 · Jensen 부등식으로 같은 하한 확인하기</summary>

$a_k=p(x,z=k\mid\theta)$로 쓰고 $q_k>0$이라 할게요. 로그가 오목하므로 가중평균에 로그를 취하면 각 로그의 가중평균 이상이에요.

$$
\begin{aligned} \ell(\theta)&=\log\sum_k q_k\frac{a_k}{q_k}\\ &\ge\sum_k q_k\log\frac{a_k}{q_k}=F(q,\theta). \end{aligned}
$$

$q_k=a_k/\sum_j a_j$로 두면 모든 $a_k/q_k$가 같아져 등호가 성립해요. 이 비율로 정한 $q_k$가 바로 책임도예요.

</details>

**점이 여러 개면 가중치는 어떻게 정할까요?** 점마다 따로 정해요. 점 $x_n$에 대해 고른 분포를 $q_n$, 그중 성분 $k$에 준 확률을 $q_{nk}$라고 쓸게요. 앞에서 첫 성분에 준 확률 $q_1$은 이제 $q_{11}$이에요. 두 성분일 때 $q_1=(q_{11},q_{12})$은 첫 관측의 분포 전체를 뜻해요.

GMM에서 $\theta$가 주어지면 각 점과 성분의 쌍 $(x_n,z_n)$은 서로 독립이에요. 그래서 전체 관측 $x$를 본 뒤에도 각 점의 성분을 따로 추론할 수 있어요. 전체 잠재변수 $z=(z_1,\ldots,z_N)$의 **사후분포**는 점별 사후분포의 곱이에요.

$$
p(z\mid x,\theta)=\prod_n p(z_n\mid x_n,\theta).
$$

우리가 고르는 $q$가 항상 이렇게 분해되지는 않아요. 여기서는 E-step에서 사후분포에 정확히 맞출 수 있도록 **점별 분포를 곱해 $q$를 만들어요.**

$$
q(z)=\prod_n q_n(z_n).
$$

두 곱의 비율에 로그를 취하면 점별 로그의 합이 돼요.

$$
\log\frac{q(z)}{p(z\mid x,\theta)} =\sum_n\log\frac{q_n(z_n)}{p(z_n\mid x_n,\theta)}.
$$

양쪽의 기댓값을 구해요. 오른쪽의 각 항은 해당 점의 성분 $z_n$에만 의존하므로 $q_n$으로 평균을 내면 돼요. 그래서 **전체 틈은 점별 틈의 합**이에요.

$$
\begin{aligned} &D_{\mathrm{KL}}\big(q\|p(z\mid x,\theta)\big)\\ &=\sum_n D_{\mathrm{KL}}\big(q_n\|r_n(\theta)\big). \end{aligned}
$$

로그우도와 ELBO도 점별로 더해요. 전체 로그우도를 $\ell(\theta)=\log p(x\mid\theta)$, 전체 ELBO를 $F(q,\theta)$라고 쓰면 세 값이 이렇게 연결돼요.

$$
\ell(\theta)=F(q,\theta)+D_{\mathrm{KL}}\big(q\|p(z\mid x,\theta)\big).
$$

모든 점에 $q_{nk}^{(t)}=r_{nk}^{(t)}$를 저장하면 $Q_{q^{(t)}}(\theta)$가 1장의 $Q(\theta\mid\theta^{(t)})$가 돼요. 세로줄 오른쪽은 가중치를 만든 모수, 왼쪽은 평가할 후보예요.

$$
F(q^{(t)},\theta)=Q(\theta\mid\theta^{(t)})+H(q^{(t)}).
$$

**교수님 말씀**

> "constant 3을 uniform random variable에 대해서 expectation 취하면 … 3이지."

②에서 성분에 따라 달라지지 않는 로그우도를 평균 내도 그대로인 이유예요.

> "자 이 별표 기억해 놓으세요."

④에서 Q를 분리한 뒤 ⑤에서 $\mathbb E_q[\log q(z)]$를 빼고 더한 부분이에요.

$q(z)$를 바꿀 때 ELBO와 KL의 몫은 어떻게 달라지고, 어느 $q$에서 ELBO가 로그우도와 같아질까요?

**페이지 요약**

$\sum_z q_z=1$을 곱하고 조건부 확률로 Q를 분리해요. $\sum_z q_z\log q_z$를 빼고 더하면 엔트로피와 KL이 남아요.

$q$는 가중치 벡터예요. $Q,H,F,D_{\mathrm{KL}}$은 각각 스칼라예요. $q$가 사후분포와 같으면 KL은 0이고, H는 양수일 수도 있어요.

*용어*

- **$q_n$과 $q$** — 점별 분포 $q_n$을 정하고, 여기서는 그 곱 $q(z)=\prod_n q_n(z_n)$을 전체 분포로 써요.
- **$Q$ vs $q$** — $Q$는 $\boldsymbol{\theta}$의 함수(로그우도 가중평균), $q$는 $z$에 대한 분포
- **ELBO(evidence lower bound)** — $\mathbb E_q[\log(p(x,z\mid\theta)/q(z))]$는 관측 로그우도의 하한이에요.
- **KL 발산(KL divergence)** — $q(z)$가 사후분포 $p(z\mid x,\boldsymbol{\theta})$와 얼마나 다른지 재는 양

*핵심 식*

- 관측 로그우도 분해

  $$
  \ell=Q_q(\theta)+H(q)+D_{\mathrm{KL}}
  $$
- 같은 ELBO의 두 표현

  $$
  F=Q_q(\theta)+H(q)=\ell-D_{\mathrm{KL}}
  $$
- 엔트로피

  $$
  H(q)=-\sum_z q_z\log q_z
  $$
- KL 정의

  $$
  D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big):=\mathbb E_q\Big[\log\frac{q(z)}{p(z\mid x,\boldsymbol{\theta})}\Big]
  $$
- 출발점(사후확률이 양수인 $z$에서)

  $$
  \log p(x\mid\boldsymbol{\theta})=\log p(x,z\mid\boldsymbol{\theta})-\log p(z\mid x,\boldsymbol{\theta})
  $$

---

<a id="s2-kl-gap"></a>

### E-step에서 왜 q를 책임도에 맞출까요?

*1125 수업 · L08 s12–14*

**쉽게 말하면**

$\theta^{(t)}$를 고정하면 관측 로그우도는 그대로예요. $F=\ell-D_{\mathrm{KL}}$에서 F를 가장 크게 하려면 KL을 0으로 만들면 돼요.

**그런데 왜 책임도에 맞추면 KL이 0이 될까요?** 책임도 $r_{nk}^{(t)}$는 현재 모수로 계산한 사후확률 그 자체예요. E-step에서는 각 관측 $x_n$의 모든 성분 $k$에 대해 이 값을 $q$에 넣어요.

**그런데 왜 책임도에 맞추면 KL이 0이 될까요?** 책임도 $r_{nk}^{(t)}$는 현재 모수로 계산한 사후확률 그 자체예요. E-step에서는 각 관측 $x_n$의 모든 성분 $k$에 대해 이 값을 $q$에 넣어요.

$$
q_{nk}^{(t)}\leftarrow r_{nk}^{(t)} =p(z_n=k\mid x_n,\theta^{(t)}).
$$

**정확히 말하면**

앞의 유도처럼 관측 하나만 놓고 $x=x_n$, $\theta=\theta^{(t)}$로 쓸게요. 그러면 $q_z$는 그 관측의 성분 번호가 $z$일 때의 가중치예요. 방금 맞춘 값이 바로 **KL 식의 분모**예요.

$$
q_z=p(z\mid x,\theta).
$$

$$
\begin{aligned} D_{\mathrm{KL}}&=\sum_{z:q_z>0}q_z\log\frac{q_z}{p(z\mid x,\theta)}\\ &=\sum_{z:q_z>0}q_z\log\frac{q_z}{q_z}\\ &=\sum_{z:q_z>0}q_z\log 1=0. \end{aligned}
$$

가중치가 양수인 칸마다 분자와 분모가 같아서 로그가 0이에요. $q_z=0$인 칸은 합에 기여하지 않으므로 $0/0$을 계산하지 않아요.

**그래서 E-step 직후에는 ELBO와 관측 로그우도가 같아요.** 앞에서 분리한 세 항 중 KL이 0이 되고, 엔트로피는 그대로 식에 남아요.

$$
\begin{aligned} \log p(x\mid\theta)&=Q_q(\theta)+H(q)+\underbrace{0}_{D_{\mathrm{KL}}}\\ &=F(q,\theta). \end{aligned}
$$

처음 예로 돌아가 볼게요. 책임도는 $r_n^{(t)}=(0.7,0.2,0.1)$인데 $q=(0.3,0.3,0.4)$를 골랐다면 틈이 남아요. E-step에서 $q$를 $(0.7,0.2,0.1)$로 바꿔 KL에 직접 넣어 봐요.

$$
\begin{aligned} D_{\mathrm{KL}}(q\|r_n^{(t)}) &=0.7\log\frac{0.7}{0.7}+0.2\log\frac{0.2}{0.2}\\ &\quad+0.1\log\frac{0.1}{0.1}=0. \end{aligned}
$$

세 로그가 모두 $\log 1=0$이에요. KL은 음수가 될 수 없으니 이때가 ELBO를 최대로 만든 상태예요. **1118에서 구한 소속 확률이 1125에서 하한을 최대화하는 답**이기도 해요.

$$
\underset{q}{\arg\max}\ F_n(q,\theta^{(t)})=r_n^{(t)}.
$$

**그럼 1장에서 본 $0.6365$는 무엇일까요?** 두 성분 예에서 $x_1=0$의 책임도 $(2/3,1/3)$로 Q를 계산했어요. 그때는 로그 안에도 같은 파라미터를 넣었으니 KL이 0이에요. 따라서 **로그우도와 Q의 차이는 전부 엔트로피**예요.

$$
\underbrace{-1.2066}_{\ell_1} \approx\underbrace{-1.8431}_{Q_1} +\underbrace{0.6365}_{H(q_1)} +\underbrace{0}_{\mathrm{KL}}.
$$

<details><summary>두 확률로 엔트로피 계산하기</summary>

$$
H(q_1)=-\frac23\log\frac23-\frac13\log\frac13\approx0.6365.
$$

</details>

**직접 확인해 봐요.** 아래에서 첫 성분의 확률을 0.50과 0.90으로 옮겨 본 뒤 ‘E-step’ 버튼을 눌러 보세요. 첫 확률을 $2/3$로 맞추면 두 번째 확률은 $1/3$이 돼요.

<a id="widget-elbo-gap"></a>

#### 직접 해 보기: q를 바꾸면 갈라지는 ELBO와 KL

[HTML에서 직접 조작하기](../정리노트_1125_EM_ELBO.html#widget-elbo-gap)

가로축은 첫 성분에 준 확률이에요. 점선은 고정된 로그우도, 곡선 위의 점은 선택한 분포의 ELBO예요. 0.67은 2/3에 가까워도 작은 틈이 남아요.

ELBO = **−1.2655** · KL = **0.0589** · 합 = **−1.2066**

범례: 로그우도 log p(x₁|θ⁽ᵗ⁾) · ELBO(q) · KL 간격 · 사후분포 q=2/3

세 설정 모두 $x_1=0$과 $\boldsymbol{\theta}^{(t)}$는 같고 $q(z_1=1)$만 달라요. 읽을 값은 ELBO 점과 로그우도 점선 사이의 세로 간격(KL)이에요.

![q(z₁=1)=0.50일 때: ELBO −1.2655가 로그우도 점선 −1.2066보다 0.0589 아래에 있어요.](figures_1125/widget-elbo-gap-static-1.svg)

*q(z₁=1)=0.50 (혼합비 그대로)*

![q(z₁=1)=2/3일 때: ELBO가 −1.2066으로 로그우도 점선에 닿고 KL은 0이에요.](figures_1125/widget-elbo-gap-static-2.svg)

*q(z₁=1)=2/3 (사후분포)*

![q(z₁=1)=0.90일 때: ELBO −1.3563이 로그우도 점선보다 0.1497 아래에 있어요.](figures_1125/widget-elbo-gap-static-3.svg)

*q(z₁=1)=0.90*

| q(z₁=1) | ELBO | KL | ELBO + KL | 읽을 점 |
|---|---|---|---|---|
| 0.50 (혼합비 그대로) | −1.2655 | 0.0589 | −1.2066 | 본문 첫 식에 쓰는 값 |
| 2/3 (사후분포) | −1.2066 | 0.0000 | −1.2066 | ELBO가 로그우도에 닿아요 |
| 0.90 | −1.3563 | 0.1497 | −1.2066 | 2/3에서 오른쪽으로 0.90까지 옮기면 KL이 0.1497로 커져요 |

**두 값의 합을 보세요.** 첫 성분에 부여한 확률이 $0.50$일 때는 아래처럼 나뉘어요. $2/3$에 맞추면 오른쪽의 $0.0589$가 전부 ELBO로 옮겨 가요. 로그우도는 그대로예요.

$$
\underbrace{-1.2066}_{\ell_1}\approx\underbrace{-1.2655}_{F_1}+\underbrace{0.0589}_{\mathrm{KL}}.
$$

<details><summary>첫 확률이 0.50일 때 KL 계산하기</summary>

$$
D_{\mathrm{KL}}=\sum_{k=1}^{2}q_k\log\frac{q_k}{r_{1k}^{(t)}}
$$

↳ KL 정의를 두 값의 합으로 전개

$$
\hphantom{D_{\mathrm{KL}}}=\textcolor{#3182f6}{\tfrac12\log\frac{1/2}{2/3}+\tfrac12\log\frac{1/2}{1/3}}
$$

↳ $q=(1/2,1/2)$, 사후 $(2/3,1/3)$ 대입

$$
\hphantom{D_{\mathrm{KL}}}=\tfrac12\log\tfrac34+\tfrac12\log\tfrac32
$$

↳ 분수 정리

$$
D_{\mathrm{KL}}=\tfrac12\log\tfrac98\approx0.0589
$$

↳ 로그의 합 = 곱의 로그

</details>

**가장 가능성이 큰 성분 하나만 고르면 어떨까요?** $q=(1,0)$이면 ELBO와 KL을 각각 계산할 때 가중치가 0인 둘째 항은 건너뛰어요. 첫째 항만 남아 $D_{\mathrm{KL}}=\log(1/(2/3))=\log(3/2)\approx0.4055$예요. 가장 유력한 성분을 골라도 KL은 0이 되지 않아요.

반대로 사후확률이 0인 경우에 $q$가 양의 확률을 주면 KL은 무한대예요. 이때는 로그우도를 유한한 두 값의 합으로 계산할 수 없어요.

**교수님 말씀**

KL 발산은 동전 확률(참 $0.5:0.5$ vs 믿음 $0.6:0.4$)의 비효율(상대 엔트로피, relative entropy)로, 하한은 $x=y+2$로 비유하셨어요.

> "큰 그림은 이거예요. 스토리텔링은 이거예요."

KL 발산의 자세한 성질은 다음 학기 인공지능수학 과목으로 미뤘어요.

**보충 · 수업에서 유도하진 않았어요**

자연로그는 $u>0$에서 $\ln u\le u-1$이고 $u=1$일 때만 등호가 성립해요. 사후분포를 $p_z$로 쓰고 $q_z>0$인 항에서 $u=p_z/q_z$를 대입해요.

$$
\begin{aligned} -D_{\mathrm{KL}}(q\|p)&=\sum_{q_z>0}q_z\ln\frac{p_z}{q_z}\\ &\le\sum_{q_z>0}(p_z-q_z)\\ &\le 1-1=0. \end{aligned}
$$

$q_z$의 합은 1이고 같은 범위의 $p_z$ 합은 최대 1이에요. 두 등호가 함께 성립하려면 두 분포가 같아야 해요. $q_z>0$인데 $p_z=0$인 항이 있으면 KL은 무한대예요.

**페이지 요약**

책임도는 현재 사후확률이에요. E-step에서 모든 $q_z$를 $p(z\mid x,\theta)$에 맞추면 양의 가중치를 가진 각 항에서 $\log(q_z/q_z)=0$이에요. 따라서 KL은 0이고 $F=Q+H=\ell$이에요.

*용어*

- **하한(lower bound)** — 언제나 대상 값 이하인 양(ELBO $\le \log p$)
- **tight** — $q$를 사후분포로 골라 하한이 로그우도와 같아진 상태
- **상대 엔트로피(relative entropy)** — KL 발산의 다른 이름

*핵심 식*

- $q(z_1=1)=0.50$에서 로그우도 = ELBO + KL

  $$
  -1.2066=-1.2655+0.0589
  $$
- 그 간격의 정확한 값

  $$
  D_{\mathrm{KL}}=\tfrac12\log\tfrac98\approx0.0589
  $$
- KL이 0 이상(등호는 사후분포일 때만)이라 ELBO는 하한

  $$
  \mathrm{ELBO}(q,\boldsymbol{\theta})\le\log p(x\mid\boldsymbol{\theta})
  $$
- 보충의 부등식

  $$
  \ln u\le u-1\qquad(u\gt0)
  $$

---

<a id="s2-monotone"></a>

### M-step에서는 왜 Q만 비교해도 될까요?

*1125 수업 · L08 s12*

**정확히 말하면**

**복습문제 4번을 풀어 볼게요.** 관측 하나에 대해 $q=(1/2,1/2)$를 고정하고 두 후보의 Q 값으로 $-4,-3$을 받았어요. 이제 각 후보에 더할 엔트로피를 구해요.

$$
\begin{aligned} H(q)&=-\left(\tfrac12\log\tfrac12+\tfrac12\log\tfrac12\right)\\ &=-\log\tfrac12=\log 2. \end{aligned}
$$

| 후보 | $Q_q$ | $H(q)$ | $F=Q_q+H$ |
|---|---|---|---|
| A | $-4$ | $\log 2$ | $-4+\log 2$ |
| B | $-3$ | $\log 2$ | $-3+\log 2$ |

$$
\begin{aligned} F_B-F_A&=(-3+\log 2)-(-4+\log 2)\\ &=-3-(-4)=1. \end{aligned}
$$

B의 ELBO가 1만큼 커요. 두 후보에서 $H(q)$가 같아 뺄셈에서 사라졌어요. **ELBO 자체를 구할 때는 H를 더하고, 같은 q로 순위를 비교할 때는 Q만 봐도 돼요.**

$$
\underset{\theta}{\arg\max}\ F(q,\theta) =\underset{\theta}{\arg\max}\ Q_q(\theta).
$$

두 후보 중 $\max$로 찾는 Q 값은 $-3$이고, $\arg\max$로 찾는 모수는 $\theta_B$예요. 1번에서도 같은 원리로 $-2>-2.5$인 A를 골랐어요.

후보마다 $q$까지 다시 정하면 어떨까요? $(1/2,1/2)$에서 $(1,0)$으로 바꾸면 엔트로피가 $\log 2$에서 0으로 변해요. 가중평균의 기준도 달라지고 H도 달라질 수 있으니 일반적으로 H를 생략할 수 없어요.

**고정한 것은 지난 E-step에서 적어 둔 확률이에요.** 지금의 모델에 다시 물어보면 답이 달라질 수 있어요. 책임도 $r_n(\theta)$는 파라미터에 따라 바뀌니까요.

예를 들어 한 점에 대해 첫 성분의 사후확률이 0.7에서 0.8로 바뀌었다고 해 봐요. M-step이 끝나도 $q$의 첫 칸에는 여전히 0.7이 적혀 있어요.

| 시점 | 저장한 $q$ | 현재의 $r_n(\theta)$ | KL |
|---|---|---|---|
| E 직후 | $(0.7,0.2,0.1)$ | $(0.7,0.2,0.1)$ | 0 |
| M 직후 | $(0.7,0.2,0.1)$ | $(0.8,0.15,0.05)$ | ≈ 0.0334 |
| 다음 E 직후 | $(0.8,0.15,0.05)$ | $(0.8,0.15,0.05)$ | 0 |

<details><summary>왜 M 직후의 KL이 0.0334일까요?</summary>

옛 $q$로 가중평균하고 분모에 새 사후확률을 넣어요. 자연로그를 써요.

$$
0.7\log\frac{0.7}{0.8}+0.2\log\frac{0.2}{0.15}+0.1\log\frac{0.1}{0.05}\approx0.03338.
$$

</details>

**매번 틈이 벌어질까요?** 그 점의 사후분포가 그대로라면 그 점의 KL은 0이에요. 특히 EM이 고정점에 도달해 파라미터가 그대로면 다음 E-step에서도 모든 점의 책임도가 그대로예요.

**Q를 올리면 로그우도도 올라갈까요?** 전체 데이터에 대해 $\ell=F+D_{\mathrm{KL}}$을 각 단계에 적용해 봐요. 아래 숫자는 관계를 설명하기 위한 예시예요.

![E 직후에는 ELBO 100과 KL 0의 합이 100이고, M 직후에는 110과 5의 합이 115예요. 다음 E 직후에는 ELBO가 115이고 KL은 0이에요.](figures_1125/fig-floor-ceiling.svg)

*파란 부분은 $F=Q+H$, 주황 부분은 KL이에요. 두 길이의 합이 관측 로그우도예요. E-step에서는 전체 길이가 그대로이고 KL이 0이 돼요.*

| 시점 | 로그우도 $\ell$ | ELBO $F$ | 틈 KL |
|---|---|---|---|
| 출발 | 100 | 80 | 20 |
| E · KL = 0 | 100 | 100 | 0 |
| M · Q 증가 | 115 | 110 | 5 |
| 다음 E · KL = 0 | 115 | 115 | 0 |
| 다음 M · Q 증가 | 130 | 125 | 5 |

첫 E-step에서 KL이 0이므로 $F=\ell=100$이에요. M-step에서 Q가 10 늘면 H가 일정해서 F도 10 늘어요. 새 KL이 5라면 로그우도는 $110+5=115$예요.

$$
\underbrace{100}_{\ell_{\rm old}} =\underbrace{100}_{F_{\rm E}} \le\underbrace{110}_{F_{\rm M}} \le\underbrace{115}_{\ell_{\rm new}}.
$$

네 숫자를 각각 어떤 함수에서 얻었는지 적어 봐요. 가운데 두 하한은 **똑같은 $q^{(t)}$**를 써요.

$$
\begin{aligned} \ell(\theta^{(t)})&=F(q^{(t)},\theta^{(t)})\\ &\le F(q^{(t)},\theta^{(t+1)})\\ &\le\ell(\theta^{(t+1)}). \end{aligned}
$$

**등호**는 E-step에서 KL을 0으로 만들었기 때문이에요. **첫 부등호**는 같은 $q^{(t)}$에서 Q가 감소하지 않아 F도 감소하지 않기 때문이에요. **마지막 부등호**는 새 KL이 0 이상이기 때문이에요.

따라서 관측 로그우도는 한 바퀴 전보다 작아지지 않아요. 값이 그대로인 경우도 포함해 **단조 증가**라고 해요. 다음 E-step에서는 로그우도 115를 유지하면서 ELBO를 115로 맞춰요.

<details><summary>각 줄에 KL을 다시 넣어 증명 따라가기</summary>

$$
\log p(x\mid\boldsymbol{\theta}^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)})+D_{\mathrm{KL}}\big(q^{(t)}\,\|\,p(z\mid x,\boldsymbol{\theta}^{(t)})\big)
$$

↳ $\boldsymbol{\theta}^{(t)}$에서 항등식 적용

$$
\hphantom{\log p(x\mid\boldsymbol{\theta}^{(t)})}=\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)})
$$

↳ E-step: $q^{(t)}$가 사후분포라 KL $=0$

$$
\hphantom{\log p(x\mid\boldsymbol{\theta}^{(t)})}\le\mathrm{ELBO}(q^{(t)},\textcolor{#3182f6}{\boldsymbol{\theta}^{(t+1)}})
$$

↳ M-step: $\boldsymbol{\theta}^{(t+1)}$이 최대점

<details><summary>[왜?] 최댓값이 기존 값 이상인 이유</summary>

최댓값은 후보 중 어느 값보다도 작지 않으며, 옛 값 $\boldsymbol{\theta}^{(t)}$도 후보 중 하나예요.

</details>

$$
\hphantom{\log p(x\mid\boldsymbol{\theta}^{(t)})}\le\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)})\textcolor{#3182f6}{+D_{\mathrm{KL}}\big(q^{(t)}\,\|\,p(z\mid x,\boldsymbol{\theta}^{(t+1)})\big)}
$$

↳ $D_{\mathrm{KL}}\ge 0$을 더해도 줄지 않음

$$
\hphantom{\log p(x\mid\boldsymbol{\theta}^{(t)})}=\textcolor{#3182f6}{\log p(x\mid\boldsymbol{\theta}^{(t+1)})}
$$

↳ 같은 $q^{(t)}$로 $\boldsymbol{\theta}^{(t+1)}$에서 항등식 적용

$$
{\log p(x\mid\boldsymbol{\theta}^{(t)})\le\log p(x\mid\boldsymbol{\theta}^{(t+1)})}
$$

↳ 처음과 끝 연결(단조 증가)

</details>

**실제 GMM에서 새 틈은 어떻게 계산할까요?** [앞서 두 점으로 구한 혼합비](#s1-gmm-q-update)는 $(1/2,1/2)$에서 $(7/12,5/12)$로 바뀌었어요. 평균과 분산은 고정했어요.

$x_1=0$에서는 첫 성분의 밀도가 둘째의 두 배여서 새 책임도의 비는 $(7\times2):(5\times1)=14:5$예요. $x_2$에서는 두 밀도가 같아서 혼합비를 그대로 따라가요.

| 점 | 저장한 $q_n^{(t)}$ | 새 $r_n(\theta^{(t+1)})$ | 점별 KL |
|---|---|---|---|
| $x_1$ | $(2/3,1/3)$ | $(14/19,5/19)$ | 0.01207 |
| $x_2$ | $(1/2,1/2)$ | $(7/12,5/12)$ | 0.01409 |

**ELBO는 얼마나 올라갔을까요?** 평균과 분산을 고정했으니 Q에서 바뀌는 부분은 [혼합비 항](#s1-gmm-q-split)뿐이에요. $\frac76\log\pi_1+\frac56\log\pi_2$에 갱신 전후의 혼합비를 넣고 차이를 구해요.

$$
\begin{aligned} \Delta F=\Delta Q &\approx\underbrace{-1.3584}_{\text{갱신 후}}- (\underbrace{-1.3863}_{\text{갱신 전}})\\ &=0.0279. \end{aligned}
$$

출발할 때 틈은 0이었고, 지금은 두 점의 KL을 더한 $0.01207+0.01409\approx0.0262$만큼 벌어졌어요. 로그우도 증가량은 ELBO 증가량에 새 KL을 더한 값이에요.

$$
\underbrace{0.0541}_{\Delta\ell}\approx \underbrace{0.0279}_{\Delta F=\Delta Q}+\underbrace{0.0262}_{\mathrm{KL}}.
$$

<details><summary>점별 KL과 EM 한 바퀴의 실제 값 검산하기</summary>

분자에는 저장한 가중치를, 분모에는 새 사후확률을 넣어요.

$$
\begin{aligned} D_1&=\tfrac23\log\tfrac{19}{21}+\tfrac13\log\tfrac{19}{15}\approx0.01207,\\ D_2&=\tfrac12\log\tfrac67+\tfrac12\log\tfrac65\approx0.01409. \end{aligned}
$$

각 값을 계산한 뒤 마지막에 소수 넷째 자리까지 반올림했어요. 표시된 두 값을 더한 결과는 마지막 자리에서 다를 수 있어요.

| 시점 | 고정 | $F$ | KL | $\ell$ |
|---|---|---|---|---|
| 현재 E 직후 | 현재 모수 | $-3.0498$ | $0$ | $-3.0498$ |
| M 직후 | 현재 $q$ | $-3.0218$ | $0.0262$ | $-2.9957$ |
| 다음 E 직후 | 새 모수 | $-2.9957$ | $0$ | $-2.9957$ |

</details>

**최대점까지 못 가도 괜찮을까요?** 이미 밀착한 상태라면 같은 $q$에서 Q를 조금만 올려도 증명은 성립해요. 반면 출발할 때 틈이 남아 있으면 하한을 올려도 로그우도가 떨어질 수 있어요.

<details><summary>반례 · 출발할 때 KL이 0이 아니면 어떻게 될까요?</summary>

첫 점의 가중치만 $(1/3,2/3)$으로 뒤집고 둘째 점은 그대로 둬요. 새 혼합비는 $(5/12,7/12)$가 돼요. 이때는 출발할 때부터 틈이 있으니 마지막 틈에서 처음 틈을 빼야 해요.

$$
\begin{aligned} \Delta\ell&=\Delta F+\mathrm{KL}_{\text{새 값}}-\mathrm{KL}_{\text{출발}}\\ &\approx0.02791+0.14598-0.23105\\ &=-0.05716. \end{aligned}
$$

하한이 올라도 처음 틈을 메우지 못했어요. 실제로 두 점에서 각각 구한 새 밀도와 옛 밀도의 비를 곱하면 $17/18$이어서 로그우도는 $\log(17/18)$만큼 변해요.

</details>

[ELBO 부등식 사슬과 EM 한 바퀴](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_ELBO_%EB%B6%80%EB%93%B1%EC%8B%9D_%EC%82%AC%EC%8A%AC%EA%B3%BC_EM_%ED%95%9C%EB%B0%94%ED%80%B4.html)에서 두 단계를 직접 비교해 보세요. 앞의 슬라이더는 가로축이 $q$이고 점선이 로그우도예요. 이 실험은 가로축이 혼합비 $\pi_1$이고 실선이 로그우도, 점선이 하한이에요.

**교수님 말씀**

> "log-likelihood를 maximize 하는 것 대신에 ELBO 함수를 maximize 해도 상관이 없다"

여기서 중요한 조건은 출발점이에요. 현재 파라미터에서 두 함수가 맞닿은 뒤 같은 $q$로 하한을 올리면, 원래 로그우도는 최소한 그만큼 올라가요.

> "내가 업데이트한 세타(θ)에서 x가 더 말이 될 수밖에 없다"

부등식 사슬을 마친 뒤 남긴 한 줄 결론이에요.

**꼭 기억해요**

> "improve 된다고 해서 꼭 이 값이 이 값과 같다는 보장은 없다. 그래서 이제 그거는 좀 구별해야 돼요."

단조 증가와 전역 MLE 수렴은 다르며, 비볼록 지형에서는 국소 최댓값에 멈출 수 있어요.

다른 잠재변수 모델에서도 같은 증명을 쓸 수 있을까요?

**페이지 요약**

같은 $q$에서는 H가 일정해 Q와 F의 후보 순위가 같아요. M-step에서 고정한 $q^{(t)}$와 새 책임도가 다르면 틈이 생겨요. 로그우도는 Q가 오른 양에 새 KL까지 더한 만큼 올라요. 다음 E-step은 틈만 닫아요.

*용어*

- **단조 증가(monotone improvement)** — 반복마다 로그우도가 줄지 않는 성질
- **국소 최댓값(local maximum)** — 주변보다는 높지만 전역 최대는 아닐 수 있는 봉우리
- **단조 증가를 보이는 두 조건** — E-step에서 $q^{(t)}$를 현재 사후분포에 맞추고, M-step에서 같은 $q^{(t)}$로 Q를 낮추지 않아요.

*핵심 식*

- M-step에서 ELBO와 Q

  $$
  \mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})=Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})-\mathbb E_{q^{(t)}}[\log q^{(t)}(z)]
  $$
- 같은 최대점

  $$
  \boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\arg\max_{\boldsymbol{\theta}}\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})
  $$
- 결론

  $$
  {\log p(x\mid\boldsymbol{\theta}^{(t)})\le\log p(x\mid\boldsymbol{\theta}^{(t+1)})}
  $$

---

<a id="s3"></a>

## 3. 일반 EM과 확장

<a id="s3-general-em"></a>

### GMM의 EM과 일반 EM은 어떻게 대응하나요?

*1125 수업 · L08 s16–17*

**정확히 말하면**

**네. 앞에서 쓴 세 기호 $=,\le,\le$를 떠올려 보세요.** 어느 단계에서도 가우시안의 밀도 공식을 쓰지 않았어요.

다른 모델에서도 E-step에서 현재 사후분포로 하한을 밀착하고 M-step에서 같은 $q$로 Q를 낮추지 않으면, KL이 0 이상이므로 관측 로그우도는 줄지 않아요.

숨은 변수 $z$가 이산형이면 기댓값을 합으로, 연속형이면 적분으로 계산해요. GMM에서는 각 점마다 가능한 성분이 $K$개여서 [책임도로 가중한 합](#s1-gmm-q)을 썼어요.

| 단계 | 일반 EM | GMM의 EM |
|---|---|---|
| 숨은 변수 | 관측 $x$ 뒤의 아무 변수 $z$ (이산→합, 연속→적분) | 성분 번호 $z_n\in\{1,\dots,K\}$ |
| E-step | 사후분포 ${q^{(t)}(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})}$로 $Q$ 구성 | 책임도 ${r_{nk}^{(t)}=p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})}$와 ${N_k=\sum_n r_{nk}^{(t)}}$ 계산 |
| M-step | ${\boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})}$ | $\boldsymbol{\mu}_k$, $\boldsymbol{\Sigma}_k$, $\pi_k=N_k/N$ 닫힌 식 갱신 |
| 보장 | 로그우도 단조 증가 (전역 최대 보장 없음) | 같음 |

**어디까지 GMM에만 해당할까요?** 유한 혼합모델에서는 성분의 모양이 달라도 책임도로 가중평균할 수 있어요. 앞에서 구한 평균과 공분산의 갱신식은 가우시안의 로그밀도를 미분해서 나왔어요.

수업에서는 HMM, 요인 분석, 결측 데이터, VAE도 잠재변수 모델의 예로 들었어요. [앞의 증명](#s2-monotone)에서 요구한 두 조건을 확인해야 각 모델의 학습에도 같은 보장을 적용할 수 있어요.

**성분 수 $K$는 먼저 정해요.** $K$에 따라 구할 평균과 공분산의 개수가 달라져요. EM은 정해진 $K$ 안에서 파라미터를 갱신해요.

**교수님 말씀**

> “일반적인 어떤 믹스처 모델이나 … 임의의 … density에 대해서도 EM 알고리즘은 적용할 수 있다.”

GMM은 계산이 쉬워 대표 예로 쓸 뿐이며, 일반 EM을 알면 여러 모델에 쓸 수 있는 툴을 장착한 셈이라고 하셨어요.

> “K가 3일 때도 해 보고 5일 때도 해 보고 7일 때도 해 보고”

GMM의 공분산을 모든 성분에서 같은 아주 작은 $\sigma^2\mathbf{I}$로 보내면 책임도와 갱신식은 어떻게 바뀔까요?

**페이지 요약**

현재 사후분포를 정확히 구하고 같은 가중치에서 Q를 낮추지 않으면 단조 증가가 보장돼요. GMM에서는 두 단계를 책임도와 가중평균으로 계산할 수 있어요.

*용어*

- **잠재변수 모델(latent variable model)** — 관측 뒤에 숨은 변수 $z$를 함께 두는 확률모델
- **E-step / M-step** — 사후분포로 $Q$ 구성(GMM은 책임도) / $Q$ 최대화(GMM은 닫힌 식)
- **성분 수 $K$** — EM이 갱신하지 않으므로 바깥에서 여러 값을 비교해 선택

*핵심 식*

- 일반 E-step

  $$
  Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\mathbb{E}_{z\mid x,\boldsymbol{\theta}^{(t)}}\big[\log p(x,z\mid\boldsymbol{\theta})\big]=\int\log p(x,z\mid\boldsymbol{\theta})\,p(z\mid x,\boldsymbol{\theta}^{(t)})\,dz
  $$
- 일반 M-step

  $$
  \boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})
  $$
- GMM의 Q

  $$
  Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\big(\pi_k\,\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
  $$

---

<a id="s3-kmeans"></a>

### 분산을 0으로 보내면 K-means가 돼요

*1125 수업 · L08 s17*

**쉽게 말하면**

처음에 $z_n$은 원핫벡터이고 $r_n$은 확률벡터라고 했어요. 그런데 책임도 벡터까지 원핫벡터에 가까워지는 경우가 있어요.

한 점이 왼쪽 평균에 조금 더 가까워요. 두 가우시안의 폭을 똑같이 좁혀 가면 이 작은 거리 차이가 소속 확률에 얼마나 크게 작용할까요?

![평균 0과 2 사이의 관측점 0.8에서 공통 분산을 1, 0.25, 0.1, 0.01로 줄일수록 첫 성분의 책임도가 약 0.599에서 1에 가까워져요.](figures_1125/fig-kmeans-harden.svg)

*아래로 갈수록 공통 분산이 작아져요. 색칠한 부분은 더 가까운 평균을 가진 성분의 책임도예요.*

**정확히 말하면**

**모든 성분에 같은 공분산 $\sigma^2\mathbf I$를 쓰고 양의 혼합비를 고정해요. $\sigma^2\to0^+$일 때 최근접 평균이 하나이면 그 책임도가 1로 가요. 공동 1위가 있으면 그들끼리 혼합비에 비례해 나눠요.**

**재구성** 앞의 두 평균은 모두 0이라 어떤 점을 골라도 두 거리가 같아요. 이번에는 평균을 서로 다른 위치에 놓아요. 1차원 $\mu_1=0$, $\mu_2=2$, $\pi_1=\pi_2=\frac12$, 관측 $x=0.8$($d_1=\lvert x-\mu_1\rvert=0.8$, $d_2=1.2$)에서 공통 분산 $\sigma^2$만 줄여요.

| $\sigma^2$ | 1 | 0.25 | 0.1 | 0.01 |
|---|---|---|---|---|
| $r_1$ | 0.599 | 0.832 | 0.982 | 1.000 |
| $r_2$ | 0.401 | 0.168 | 0.018 | 0.000 |

**왜 $\sigma^2$가 작아질수록 1로 굳나요?** 1차원 가우시안 ${\mathcal{N}(x\mid\mu,\sigma^2)=\frac{1}{\sqrt{2\pi\sigma^2}}e^{-d^2/(2\sigma^2)}}$로 책임도를 거리 차 식으로 정리해요.

$$
r_1=\frac{\pi_1\mathcal{N}(x\mid\mu_1,\sigma^2)}{\pi_1\mathcal{N}(x\mid\mu_1,\sigma^2)+\pi_2\mathcal{N}(x\mid\mu_2,\sigma^2)}
$$

↳ 점 하나, 성분 둘의 책임도 정의

$$
\hphantom{r_1}=\textcolor{#3182f6}{\frac{e^{-d_1^2/(2\sigma^2)}}{e^{-d_1^2/(2\sigma^2)}+e^{-d_2^2/(2\sigma^2)}}}
$$

↳ $\pi_1=\pi_2$와 앞 상수 $1/\sqrt{2\pi\sigma^2}$ 약분

<details><summary>[조건] 앞 상수가 약분되는 이유</summary>

두 성분이 같은 $\sigma^2$를 쓰기 때문이에요. 성분마다 분산이 다르면 앞 상수가 남아요.

</details>

$$
r_1=\frac{1}{1+e^{-(d_2^2-d_1^2)/(2\sigma^2)}}
$$

↳ 분자·분모를 $e^{-d_1^2/(2\sigma^2)}$로 나눔

보조 예시($d_2^2-d_1^2=1.44-0.64=0.8$)의 $\sigma^2=1$을 넣으면 $r_1=1/(1+e^{-0.4})\approx0.599$로 표와 같아요. $\sigma^2\to 0$이면 $d_2^2-d_1^2\gt 0$인 지수가 $-\infty$로 가 $r_1\to 1$이 돼요.

**최근접 평균이 둘이면?** 다른 예로 관측 0에서 평균 $-2,2,3$까지의 제곱 거리는 $4,4,9$예요. 혼합비가 $0.2,0.6,0.2$이면 공통 인자 $0.2e^{-4/(2\sigma^2)}$를 약분할 수 있어요.

$$
r_1:r_2:r_3=1:3:e^{-5/(2\sigma^2)}
$$

분산이 0에 가까워지면 셋째만 사라져요. 남은 비를 합이 1이 되게 나누면 $(1/4,3/4,0)$이에요.

**$D$차원 $K$개 성분으로 일반화.** $\boldsymbol{\Sigma}_k=\sigma^2\mathbf{I}$이면 앞 상수 $(2\pi\sigma^2)^{-D/2}$가 모두 같아 약분돼요(반복 번호 $(t)$ 생략).

$$
r_{nk}=\frac{\pi_k\,e^{-\lVert \mathbf{x}_n-\boldsymbol{\mu}_k\rVert^2/(2\sigma^2)}}{\sum_{j=1}^{K}\pi_j\,e^{-\lVert \mathbf{x}_n-\boldsymbol{\mu}_j\rVert^2/(2\sigma^2)}}
$$

가장 가까운 평균 $k^\ast$가 유일하고 모든 $\pi_k\gt 0$이면, 분자·분모를 $k^\ast$ 항으로 나눌 때 다른 항 $(\pi_j/\pi_{k^\ast})\,e^{-(\lVert\mathbf{x}_n-\boldsymbol{\mu}_j\rVert^2-\lVert\mathbf{x}_n-\boldsymbol{\mu}_{k^\ast}\rVert^2)/(2\sigma^2)}\to 0$이므로 혼합비 크기와 무관하게 $r_{nk^\ast}\to 1$, 나머지 $r_{nk}\to 0$이에요.

**동점 조건.** 가장 가까운 평균이 여럿(모음 $S$)이면 그 성분들의 지수가 같아 약분되므로, $k\in S$는 ${r_{nk}\to\pi_k/\sum_{j\in S}\pi_j}$, $S$ 밖은 0으로 수렴해요(보조 예시 $x=1$은 $\sigma^2$와 무관하게 $r_1=1/2$).

**소프트 vs 하드 클러스터링.** 책임도가 0·1로 굳는 **하드 배정**(hard assignment)이 되면 [M-step 평균 갱신식](#s1-gmm-q) ${\boldsymbol{\mu}_k=\frac{1}{N_k}\sum_n r_{nk}\mathbf{x}_n}$은 배정된 점들의 산술평균이 돼요(공분산은 $\sigma^2\mathbf{I}$ 고정이므로 미갱신). '가장 가까운 평균에 배정(E) ↔ 배정된 점들의 평균으로 중심 이동(M)'이 곧 **K-means**(하드 클러스터링, hard clustering)이며, GMM처럼 확률로 나눠 결정을 유보하는 방식이 **소프트 클러스터링**(soft clustering)이에요.

**교수님 말씀**

> “K-means 알고리즘이 우리 스페셜 케이스로 시그마가 0인 케이스거든요.”

공분산 $\sigma^2\mathbf{I}$에서 $\sigma^2\to 0$ 극한을 뜻해요.

> “K-means 알고리즘은 하드 클러스터링이고, GMM 알고리즘은 소프트 클러스터링이에요. 결정을 유보하기 때문에.”

GMM은 한 점을 "30%는 이쪽, 50%는 이쪽, 20%는 이쪽"처럼 나눠 맡겨요.

지금까지 본 Q 함수·ELBO·단조 증가·일반 EM·K-means의 핵심 식과 조건을 한눈에 정리하면 어떻게 묶일까요?

**페이지 요약**

공통 공분산 $\sigma^2\mathbf I$를 쓰고 혼합비가 양수로 고정되면 $\sigma^2\to0^+$에서 가장 가까운 성분만 남아요. 동점이면 그 성분들의 혼합비에 비례해 나눠요.

*용어*

- **소프트 클러스터링(soft clustering)** — 책임도로 한 점을 여러 성분에 나눠 배정(GMM)
- **하드 클러스터링(hard clustering)** — 한 점을 가장 가까운 성분 하나에 통째로 배정(K-means)
- **K-means** — 최단 평균 배정과 배정된 점들의 평균 갱신을 반복

*핵심 식*

- 두 성분, 같은 분산·혼합비의 책임도

  $$
  r_1=\frac{1}{1+e^{-(d_2^2-d_1^2)/(2\sigma^2)}}
  $$
- 같은 $\sigma^2\mathbf{I}$의 책임도

  $$
  r_{nk}=\frac{\pi_k\,e^{-\lVert \mathbf{x}_n-\boldsymbol{\mu}_k\rVert^2/(2\sigma^2)}}{\sum_{j=1}^{K}\pi_j\,e^{-\lVert \mathbf{x}_n-\boldsymbol{\mu}_j\rVert^2/(2\sigma^2)}}
  $$

---

<a id="s4"></a>

## 4. 요약 · 예고

<a id="s4-cheatsheet"></a>

### 로그우도 분해로 기억하는 EM 한 바퀴

**한 식으로 떠올리기**

로그우도에 $\sum_z q_z=1$을 곱해요. 결합밀도를 사후확률로 나눠 관측 밀도를 표현하면 Q가 나타나요. $\sum_z q_z\log q_z$를 빼고 더하면 H와 KL이 분리돼요.

$$
\ell(\theta)=\underbrace{Q_q(\theta)+H(q)}_{F(q,\theta)}+D_{\mathrm{KL}}.
$$

**E-step.** $\theta^{(t)}$를 고정하고 $q_{nk}^{(t)}=r_{nk}^{(t)}$로 맞춰요. KL이 0이 되어 $F=\ell$이에요. H는 0일 필요가 없어요.

**M-step.** $q^{(t)}$를 고정하면 H가 상수예요. Q를 최대화하는 모수를 고르면 F도 최대가 돼요.

**다음 E-step.** 새 사후분포에 맞춰 다시 KL을 0으로 만들어요. 로그우도는 한 바퀴 전보다 작아지지 않지만 전역 최댓값에 도달한다는 보장은 없어요.

| 상황 | 쓸 식 | 확인할 조건 |
|---|---|---|
| E-step에서 만드는 Q 함수 | $Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\mathbb{E}_{z\mid x,\boldsymbol{\theta}^{(t)}}\bigl[\log p(x,z\mid\boldsymbol{\theta})\bigr]$<br>$=\sum_{z}p(z\mid x,\boldsymbol{\theta}^{(t)})\log p(x,z\mid\boldsymbol{\theta})$ | $\boldsymbol{\theta}^{(t)}$ 고정, $\boldsymbol{\theta}$ 최적화 변수; 연속 $z$는 적분 |
| GMM의 Q(책임도 가중합) | $r_{nk}^{(t)}=\dfrac{\pi_k^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_k^{(t)},\boldsymbol{\Sigma}_k^{(t)})}{\sum_{j}\pi_j^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_j^{(t)},\boldsymbol{\Sigma}_j^{(t)})}$<br>$Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\bigl(\pi_k\,\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\bigr)$ | 유한 혼합이면 성립; 합이 로그 밖에 있어 $\pi_k$ 묶음과 $\mathcal{N}$ 묶음 분리 |
| M-step 갱신식 | $N_k=\sum_{n=1}^{N}r_{nk}^{(t)}$<br>$\boldsymbol{\mu}_k^{(t+1)}=\dfrac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}x_n$<br>$\boldsymbol{\Sigma}_k^{(t+1)}=\dfrac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}(x_n-\boldsymbol{\mu}_k^{(t+1)})(x_n-\boldsymbol{\mu}_k^{(t+1)})^\top$<br>$\pi_k^{(t+1)}=N_k/N$ | 가우시안 성분 덕분에 닫힌 해; $\boldsymbol{\Sigma}_k$에 새 평균 대입, $\sum_k\pi_k=1$ 제약 |
| ELBO + KL 항등식 | $\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\bigl(q(z)\,\Vert \,p(z\mid x,\boldsymbol{\theta})\bigr)$<br>$\mathrm{ELBO}(q,\boldsymbol{\theta})=\mathbb{E}_{q}\Bigl[\log\dfrac{p(x,z\mid\boldsymbol{\theta})}{q(z)}\Bigr]$<br>$D_{\mathrm{KL}}\bigl(q(z)\,\Vert \,p(z\mid x,\boldsymbol{\theta})\bigr)=\mathbb{E}_{q}\Bigl[\log\dfrac{q(z)}{p(z\mid x,\boldsymbol{\theta})}\Bigr]$ | 각 항이 유한할 때 성립해요. $q(z)>0$인데 사후확률이 0이면 KL이 무한대예요. |
| KL 비음성과 등호 조건 | $D_{\mathrm{KL}}\bigl(q(z)\,\Vert \,p(z\mid x,\boldsymbol{\theta})\bigr)\ge 0$<br>등호 $\iff$ 두 분포가 같음 (이산형은 모든 $z$에서 $q(z)=p(z\mid x,\boldsymbol{\theta})$) | ELBO는 로그우도의 하한; 증명은 $\ln u\le u-1$ ([보충](#s2-kl-gap)) |
| 단조 증가 부등식 사슬 | $q^{(t)}(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})$<br>$\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})=Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})-\mathbb{E}_{q^{(t)}}\bigl[\log q^{(t)}(z)\bigr]$<br>$\log p(x\mid\boldsymbol{\theta}^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)})$<br>$\le\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)})\le\log p(x\mid\boldsymbol{\theta}^{(t+1)})$ | 등호(E-step) → 첫 $\le$(M-step) → 둘째 $\le$($D_{\mathrm{KL}}\ge 0$); 비볼록이라 국소 최댓값 정지 가능 |
| 주 예시 숫자 **재구성** | $x_1=0, x_2\approx1.36$, $\mathcal{N}(0,1), \mathcal{N}(0,4)$<br>$r_1^{(t)}=(2/3,1/3)$, $r_2^{(t)}=(1/2,1/2)$, $N_1=7/6, N_2=5/6$<br>$\pi:(1/2,1/2)\to(7/12,5/12)$, $\log p:-3.0498\to-2.9957$ | 로그우도 증가량 $\approx 0.0541$ |
| K-means 극한 | $\boldsymbol{\Sigma}_k=\sigma^2\mathbf{I}$, $\sigma^2\to0 \Rightarrow r_{nk}\in\{0,1\}$ | 최단 평균 유일 + $\pi_k\gt 0$ → 하드 배정; 보조 예시 $r_1: 0.599\to0.832\to0.982\to1.000$ |

---

<a id="s4-next"></a>

### 다음 수업에서 이어질 내용

- 이번 수업으로 EM과 GMM을 마무리했어요. 다음 주에는 SVM(서포트 벡터 머신)을 배워요.
- 밀도추정에는 분포의 모양을 정해 두지 않는 비모수 방법도 있어요. 히스토그램 추정과 커널 밀도추정(KDE)은 이름만 소개됐고, 자세한 내용은 나중으로 미뤘어요.
- 공지: 시험 범위는 12월 2일 수업까지예요.

---

<a id="s4-links"></a>

### 확인문제와 관련 자료

**복습문제 v2** · [문제지 PDF](../복습문제v2_1125_EM_ELBO-문제.pdf) · [문제해설 HTML](../문제해설v2_1125_EM_ELBO.html)

| 문항 | 본문 다시 보기 | 풀이 확인 |
|---|---|---|
| [1번](../복습문제v2_1125_EM_ELBO-문제.pdf#page=1) | [Q 비교](#s1-q-function) | [1번 해설](../문제해설v2_1125_EM_ELBO.html#p1) |
| [2번](../복습문제v2_1125_EM_ELBO-문제.pdf#page=2) | [책임도와 기여](#s1-gmm-q) | [2번 해설](../문제해설v2_1125_EM_ELBO.html#p2) |
| [3번](../복습문제v2_1125_EM_ELBO-문제.pdf#page=3) | [하한과 간격](#s2-monotone) | [3번 해설](../문제해설v2_1125_EM_ELBO.html#p3) |
| [4번](../복습문제v2_1125_EM_ELBO-문제.pdf#page=4) | [상수항 판정](#s2-monotone) | [4번 해설](../문제해설v2_1125_EM_ELBO.html#p4) |
| [5번](../복습문제v2_1125_EM_ELBO-문제.pdf#page=5) | [동점 처리](#s3-kmeans) | [5번 해설](../문제해설v2_1125_EM_ELBO.html#p5) |

- [1125 확인문제](../확인문제_1125_EM_ELBO.html)
- [1118 정리노트 · 완전 데이터 로그우도](../../1118/정리노트_1118_Latent_Variable_EM.html#s2-complete-data)
- [1116 정리노트 · E-step과 M-step](../../1116/정리노트_1116_EM_Algorithm.html#s1-em-steps)
- [1116 인터렉티브 · 로그우도 지형과 EM 발자국](../../1116/인터렉티브_01_로그우도_지형과_EM_발자국.html)
- [추가 강의 · 통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)

---

출처: 정방철 교수님 강의자료(Lecture08) · 수업 녹음 전사(1125) · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* (2020) 11장.
