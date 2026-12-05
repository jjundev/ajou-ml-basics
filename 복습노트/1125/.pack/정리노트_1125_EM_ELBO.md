# Q 함수와 ELBO로 보는 EM — 5살도 이해하는 정리노트

정방철 교수님 머신러닝기초 · 1125 수업 (Lecture08, MML 11장)

>
 
`
정
리
노
트
_
1
1
2
5
_
E
M
_
E
L
B
O
.
h
t
m
l
`
를
 
마
크
다
운
으
로
 
옮
겼
어
요
.
 
그
림
은
 
`
f
i
g
u
r
e
s
_
1
1
2
5
/
`
 
폴
더
의
 
S
V
G
,
 
위
젯
은
 
대
표
 
설
정
의
 
정
적
 
그
림
으
로
 
바
꿨
어
요
.
 
수
식
은
 
`
$
…
$
`
 
/
 
`
$
$
…
$
$
`
라
서
 
G
i
t
H
u
b
,
 
O
b
s
i
d
i
a
n
,
 
T
y
p
o
r
a
에
서
 
보
여
요
.

**목차**

- [시작](#s0)
  - [성분을 모르는데 어떻게 로그우도를 올리나요?](#s0-learning-map)
- [1. Q 함수](#s1)
  - [모르는 성분을 사후확률로 평균 내기](#s1-why-q)
  - [Q 함수의 두 θ](#s1-q-function)
  - [GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요](#s1-gmm-q)
- [2. ELBO와 단조 증가](#s2)
  - [로그우도 = ELBO + KL](#s2-elbo-identity)
  - [q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?](#s2-kl-gap)
  - [E-step과 M-step이 로그우도를 올리는 이유](#s2-monotone)
- [3. 일반 EM과 확장](#s3)
  - [GMM의 EM과 일반 EM은 어떻게 대응하나요?](#s3-general-em)
  - [분산을 0으로 보내면 K-means가 돼요](#s3-kmeans)
- [4. 요약 · 예고](#s4)
  - [Q 함수 · ELBO · 단조 증가 한눈에](#s4-cheatsheet)
  - [다음 수업에서 이어질 내용](#s4-next)
  - [확인문제와 관련 자료](#s4-links)

<a id="s0"></a>

## 시작

<a id="s0-learning-map"></a>

### 성분을 모르는데 어떻게 로그우도를 올리나요?

*1125 수업 · L08 s7–14*

**먼저 큰 그림**

**오늘의 질문.** 관측 $x$만으로 로그우도 $\log p(x\mid\boldsymbol{\theta})$를 키우고 싶지만, 로그 안에 성분 합 $\sum_k\pi_k\phi_{nk}$(${\phi_{nk}=\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)}$)가 있어 미분 시 모든 파라미터가 얽혀요. 대신 다루기 쉬운 대리 목표인 Q 함수와 ELBO를 올려 원래 로그우도도 줄지 않음을 보여요.

**이전 수업과의 연결.** 1118의 완전 데이터 로그우도 ${\log p(x_n,z_n\mid\boldsymbol{\theta})}$에서 모르는 $z_n$을 사후분포(책임도 $r_{nk}^{(t)}$)로 평균 내요. 1116의 EM 갱신식은 그대로이고, 그 반복이 왜 로그우도를 올리는지를 증명해요.

| 무엇을 바꾸나 | $z$를 아는 경우(완전 데이터) | $z$를 모르는 경우(1125) |
|---|---|---|
| 목표 함수 | $\log p(x,z\mid\boldsymbol{\theta})$ (로그 안 합 없음) | $Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})$ (사후분포로 평균 낸 완전 데이터 로그우도) |
| $z$의 역할 | 관측값 | 사후분포 $p(z\mid x,\boldsymbol{\theta}^{(t)})$, 곧 책임도 $r_{nk}^{(t)}$ |
| 올라간다는 보장 | 직접 MLE로 바로 최대화 | 로그우도 = ELBO + KL ($D_{\mathrm{KL}}\ge 0$)이라 단조 증가 |

**결과의 종류.** 한 번 반복으로 새 파라미터 $\boldsymbol{\theta}^{(t+1)}$과 로그우도가 줄지 않는다는 부등식 보장을 얻고, E-step의 분포 $q(z)$는 가중치로 쓰여요.

**수식의 역할.** Q 함수에서 GMM 갱신식을 분리한 뒤, 아무 분포 $q(z)$에서 성립하는 항등식으로 E-step과 M-step을 잇는 부등식 사슬을 세워요.

$$
\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)
$$

**주요 혼동.** 단조 증가는 전역 최대(MLE) 보장이 아니라 비볼록(non-convex) 지형의 국소 최댓값에 멈출 수 있어요. 또 Q 안의 $\boldsymbol{\theta}^{(t)}$는 고정된 현재 값이고 $\boldsymbol{\theta}$만 최적화 변수예요.

**페이지 요약**

성분 번호를 모르면 완전 데이터 로그우도를 사후분포로 평균 낸 Q 함수를 올리고, 로그우도 = ELBO + KL 항등식으로 단조 증가(전역 최대 보장 없음)를 증명해요.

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

### 모르는 성분을 사후확률로 평균 내기

*1125 수업 · L08 s7–9*

**쉽게 말하면**

어느 반에서 온 학생인지 모를 때는, 그 반일 가능성만큼 점수를 나눠 매겨요.

![가운데 색칠된 점에서 왼쪽 '가 반' 테두리 상자로 굵은 선이, 오른쪽 '나 반' 테두리 상자로 가는 선이 이어진 그림. 굵은 선 옆에는 3분의 2, 가는 선 옆에는 3분의 1이 적혀 있다.](figures_1125/fig-why-q-split.svg)

*가 반일 가능성이 더 크니 그쪽에 더 많이 나눠 줘요.*

**정확히 말하면**

**성분 번호 $z_n$을 모를 때는 각 가정의 완전 데이터 로그우도 $\log p(x_n,z_n=k\mid\boldsymbol{\theta})$를 사후확률 $p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})$로 가중평균해요.**

**핵심 이점.** 성분에 대한 합이 로그 바깥으로 나와, 로그 안에 곱 $\pi_k\phi_{nk}$(${\phi_{nk}=\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)}$) 하나만 남아요.

**왜 직접 미분이 막히나요?** 성분을 모르면 [주변 밀도](../../1118/정리노트_1118_Latent_Variable_EM.html#s2-marginal)에 로그를 씌워야 해요. 이를 $\pi_1$로 편미분하면 $\phi_{n1}/\sum_j\pi_j\phi_{nj}$가 되어 분모의 합에 다른 성분의 파라미터가 모두 얽혀요.

$$
\log p(x_n\mid\boldsymbol{\theta})=\log\sum_{k=1}^{K}\pi_k\phi_{nk}
$$

**재구성** 1118의 두 성분 예를 이어 써요. 두 성분은 $\mathcal{N}(x\mid0,1)$, $\mathcal{N}(x\mid0,4)$, 현재 혼합비는 $\pi_1^{(t)}=\pi_2^{(t)}=\frac12$이고(평균·분산 고정, $\log$는 자연로그), 관측은 $x_1=0$과 두 밀도가 같아지는 $x_2\approx1.36$이에요. $c=\sqrt{2\pi}$로 두고 $x_1=0$에서 로그 안에도 현재 값 $\boldsymbol{\theta}^{(t)}$를 넣어 세 태도를 비교해요.

| $z_1$에 대한 태도 | 로그 안에 넣는 값 | 로그 값 |
|---|---|---|
| $z_1=1$이라고 가정 | $\pi_1^{(t)}\phi_{11}=\frac12\cdot\frac1c=\frac1{2c}$ | $\approx-1.612$ |
| $z_1=2$라고 가정 | $\pi_2^{(t)}\phi_{12}=\frac12\cdot\frac1{2c}=\frac1{4c}$ | $\approx-2.305$ |
| 사후확률로 가중평균 | 아래 사후확률 $\frac23$, $\frac13$을 각 로그 값에 곱해 합산 | $\approx-1.843$ |

**사후확률 가중평균.** $x_1$을 본 뒤 각 성분이었을 확률이 $z_1$의 **사후분포**(posterior distribution, 1118의 책임도)예요. 결합 밀도를 두 기여의 합 $\frac1{2c}+\frac1{4c}=\frac3{4c}$로 나눠 구해요.

$$
p(z_1=1\mid x_1,\boldsymbol{\theta}^{(t)})=\frac{p(x_1,z_1=1\mid\boldsymbol{\theta}^{(t)})}{p(x_1\mid\boldsymbol{\theta}^{(t)})}=\frac{1/(2c)}{3/(4c)}=\frac23
$$

같은 방식으로 $p(z_1=2\mid x_1,\boldsymbol{\theta}^{(t)})=\frac13$이에요. 이 사후확률로 아직 정하지 않은 $\boldsymbol{\theta}$의 완전 데이터 로그우도를 평균 내면, 합이 **로그 바깥**에 놓여 로그를 쪼갤 수 있어요.

$$
\sum_{k=1}^{2}p(z_1=k\mid x_1,\boldsymbol{\theta}^{(t)})\log p(x_1,z_1=k\mid\boldsymbol{\theta})
$$

<details><summary>[검산] x₁=0의 가중평균과 관측 로그우도 차이</summary>

$\frac23\times(-1.612)+\frac13\times(-2.305)\approx-1.075-0.768=-1.843$이에요. 두 가정의 차이는 $0.693$이에요.

관측 로그우도는 $\log\frac3{4c}\approx-1.207$이고, 가중평균 $-1.843$과의 차이는 가중치 $q=(\frac23,\frac13)$의 엔트로피 $-\mathbb{E}_q[\log q]=-\frac23\log\frac23-\frac13\log\frac13\approx0.6365$예요($-1.8431+0.6365=-1.2066$, [로그우도 = ELBO + KL](#s2-elbo-identity)).

</details>

**왜 하나만 고르지 않나요?** 가장 그럴듯한 $z_1=1$만 고르면 성분 2의 가능성 $\frac13$을 버려요([K-means 극한](#s3-kmeans)). EM은 그 가능성도 가중치로 남겨 둬요.

**교수님 말씀**

> “이게 바로 EM 알고리즘에 숨겨져 있는 철학이라는 거예요.”

$z$를 고정해 계산한 뒤 사후확률을 곱해 평균 낸다(average out)는 뜻이에요.

> “한꺼번에 최적화하기 어려우니 왔다 갔다 하면서”

사후확률을 고정하고 파라미터를 갱신하는 흐름을 coordinate descent에 비유하셨어요. 칠판 예: $\log(a+b)$를 $a$로 미분하면 $\frac1{a+b}$에 $b$가 남지만, $\log a+\log b$는 $a$로 미분할 때 $\log b$가 사라져요.

가중치 속의 $\boldsymbol{\theta}^{(t)}$와 로그 속의 $\boldsymbol{\theta}$는 각각 어떤 역할을 할까요?

**페이지 요약**

모르는 성분 번호 $z_n$은 하나를 확정하지 않고 사후확률로 완전 데이터 로그우도를 가중평균해 합을 로그 바깥으로 꺼내요.

*용어*

- **사후분포(posterior distribution)** — $x_n$을 본 뒤 $z_n$이 각 성분이었을 확률(책임도)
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

### Q 함수의 두 θ

*1125 수업 · L08 s9*

**정확히 말하면**

**$Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})$에서 앞 가중치의 $\boldsymbol{\theta}^{(t)}$는 고정된 현재 추정값, 뒤 로그 안의 $\boldsymbol{\theta}$는 최대화할 자유 변수예요.**

**성립 구조.** 곱셈법칙이 아니라 사후분포에 대한 기댓값이므로, 로그 안에 반드시 **결합확률** $\log p(x,z\mid\boldsymbol{\theta})$를 넣어요.

<details><summary>[예시 설정] 주 예시(x₁=0, 사후확률 2/3·1/3, 평균·분산 고정)</summary>

[앞 토픽](#s1-why-q)에서 구한 $x_1=0$의 사후확률 $(\frac23,\frac13)$과 고정된 밀도 $\phi_{11}=\frac1c$, $\phi_{12}=\frac1{2c}$를 써요. 점 하나짜리 Q를 임시로 $Q_1$이라 불러요.

</details>

$$
Q_1(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{k=1}^{2}p(z_1=k\mid x_1,\boldsymbol{\theta}^{(t)})\log p(x_1,z_1=k\mid\boldsymbol{\theta})=\frac23\log\frac{\pi_1}{c}+\frac13\log\frac{\pi_2}{2c}
$$

**두 θ의 역할 분리.** $\pi_1,\pi_2$를 바꿔도 $\boldsymbol{\theta}^{(t)}$로 이미 계산한 가중치 $\frac23,\frac13$은 움직이지 않아요($\pi_1=\pi_2=\frac12$이면 $-1.843$ 복원).

| 자리 | 들어 있는 θ | 역할 | 주 예시 |
|---|---|---|---|
| 가중치 $p(z\mid x,\boldsymbol{\theta}^{(t)})$ | $\boldsymbol{\theta}^{(t)}$ | 사후분포 계산에만 쓰는 고정된 현재 추정값 | $\frac23$, $\frac13$ |
| 로그 안 $\log p(x,z\mid\boldsymbol{\theta})$ | $\boldsymbol{\theta}$ | 최적화 대상인 자유 변수 | $\pi_1$, $\pi_2$ |

**주의.** 로그 안에 조건부 $p(x_1\mid z_1=k,\boldsymbol{\theta})=\phi_{1k}$만 넣으면 고정 가중치 밖에 $\pi_k$가 사라져 혼합비를 갱신할 수 없어요. $p(x_1,z_1=k\mid\boldsymbol{\theta})=\pi_k\phi_{1k}$처럼 결합확률을 넣어야 모든 파라미터가 남아요.

| 식 | 의미 | $z$의 위치 |
|---|---|---|
| $\sum_k p(z=k\mid\boldsymbol{\theta})\,p(x\mid z=k,\boldsymbol{\theta})$ | 전체 확률 법칙 ($=p(x\mid\boldsymbol{\theta})$) | 앞 $p(z)$와 뒤 $p(x\mid z)$가 곱해져 결합확률 생성 |
| $\sum_k p(z=k\mid x,\boldsymbol{\theta}^{(t)})\,\log p(x,z=k\mid\boldsymbol{\theta})$ | $Q$ 함수 (기댓값) | 앞은 고정 가중치, 뒤는 이미 완성된 결합확률의 로그 |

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

**왜 사전분포가 아니라 사후분포인가요?** 사전분포 $(\frac12,\frac12)$만 쓰면 관측 $x_1=0$의 정보를 버려요. 사후분포 $(\frac23,\frac13)$로 평균 낼 때만 뒤에서 만들 하한이 $\boldsymbol{\theta}^{(t)}$에서 로그우도에 딱 맞닿아요([q에 따른 ELBO와 KL](#s2-kl-gap)).

**교수님 말씀**

> “그냥 내가 나중에 이거 써먹기 좋으라고 정의한 거예요.”

뒤의 증명과 계산에 쓰기 좋게 도입한 대리 목표라는 뜻이에요.

> “진짜 주인공은 θ”

최적화 대상은 로그 안의 $\boldsymbol{\theta}$이며, 사후확률로 평균 내는 이유는 데이터를 무시하지 않기 위해서라고 강조하셨어요.

**꼭 기억해요**

> “여기 이 θ^t … 요놈들은요, 일단 fixed예요, fixed.”

가중치 속 $\boldsymbol{\theta}^{(t)}$는 고정값, 로그 속 $\boldsymbol{\theta}$만 최적화 변수예요.

GMM의 점 $N$개 전체로 $Q$를 펼치면 가중치와 로그 안은 어떻게 정리될까요?

**페이지 요약**

Q 함수는 사후분포로 평균 낸 완전 데이터 로그우도이며, 가중치의 $\boldsymbol{\theta}^{(t)}$는 고정값이고 로그 안의 $\boldsymbol{\theta}$만 최적화해요.

*용어*

- **Q 함수(expected complete-data log-likelihood)** — $z$의 사후분포로 평균 낸 완전 데이터 로그우도
- **$\boldsymbol{\theta}^{(t)}$ vs $\boldsymbol{\theta}$** — 앞은 사후분포 계산용 고정값, 뒤는 M-step 최적화 변수
- **결합확률 사용 이유** — 로그 안에 $\log p(x,z\mid\boldsymbol{\theta})=\log(\pi_k\phi_{nk})$를 써야 혼합비 $\pi_k$까지 최적화 가능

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

### GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요

*1125 수업 · L08 s10–11*

**정확히 말하면**

**GMM의 Q 함수는 가중치가 고정된 책임도 $r_{nk}^{(t)}$이고, 곱의 로그를 합으로 쪼개면 혼합비 묶음과 평균·공분산 묶음이 완전히 분리돼요.**

**결과.** 분리된 묶음을 각각 최대화하면 1116에서 유도한 $\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k, \pi_k$ 갱신식이 그대로 나와요.

<a id="s1-gmm-q-resp"></a>

#### 1 / 3가중치가 책임도임을 확인하기

점들이 독립이면 완전 데이터 로그우도가 점별 합으로 갈라져, 각 점 $n$의 가중치를 베이즈 정리로 풀면 1118의 책임도가 나와요.

여기서는 $\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k$도 자유 변수이므로 결합 밀도를 $\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)$로 써요.

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})\log\big(\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
$$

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

**가중치는 곧 책임도 $r_{nk}^{(t)}$예요.** $\boldsymbol{\theta}^{(t)}$만으로 계산해 M-step에서는 상수이며, 모든 $r_{nk}^{(t)}$를 구하는 단계가 GMM의 E-step이에요.

<details><summary>[검산] 주 예시 두 점의 책임도</summary>

$x_1=0$은 $r_{11}^{(t)}=\frac23$, $r_{12}^{(t)}=\frac13$이고, 두 밀도가 같은 $x_2\approx1.36$은 $r_{21}^{(t)}=r_{22}^{(t)}=\frac12$예요.

</details>

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\big(\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
$$

<a id="s1-gmm-q-split"></a>

#### 2 / 3곱의 로그를 쪼개 파라미터를 분리하기

로그 안의 곱을 합으로 쪼개 혼합비 묶음과 평균·공분산 묶음을 떨어뜨려요.

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\big(\pi_k\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)
$$

↳ 1단계에서 얻은 GMM의 Q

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

**네 항으로 확인.** 주 예시의 점 하나($x_1$, $r_{11}^{(t)}=\frac23$, $r_{12}^{(t)}=\frac13$)만 두면 이중합이 네 항으로 펼쳐져요. 점 하나짜리 Q를 앞처럼 $Q_1$이라 불러요(평균·분산을 고정하면 앞의 $Q_1$).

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

주 예시($N_1=\frac23+\frac12=\frac76$, $N_2=\frac13+\frac12=\frac56$, $x_2$ 항은 두 밀도가 같아 $\pi_1+\pi_2=1$일 때 상수)에서 혼합비 부분의 차이를 비교해요.

| 목표 함수 | 혼합비 관련 항 | $\pi_1$, $\pi_2$의 관계 |
|---|---|---|
| 관측 로그우도 ($x_1$ 항) | $\log\big(\frac{\pi_1}{c}+\frac{\pi_2}{2c}\big)$ | 한 로그 안에 섞여 있음 |
| Q의 첫 묶음 (두 점 합) | $\frac76\log\pi_1+\frac56\log\pi_2$ | 항마다 하나씩 분리됨 |

<a id="s1-gmm-q-update"></a>

#### 3 / 3묶음마다 최대화해 갱신식 얻기

분리된 두 묶음을 각각 최대화해 M-step의 갱신식을 얻어요.

**혼합비 묶음.** $\sum_k N_k\log\pi_k$에 제약 $\lambda(\sum_k\pi_k-1)$을 붙여 $\pi_k$로 편미분하면 $N_k/\pi_k+\lambda=0$, 양변에 $\pi_k$를 곱해 [1118의 성분식](../../1118/정리노트_1118_Latent_Variable_EM.html#s1-weight-constraint)과 같은 계산을 밟아요. Q에서는 $r_{nk}^{(t)}$가 처음부터 상수라 별도 고정이 필요 없어요.

$$
N_k+\lambda\pi_k=0
$$

↳ 성분 $k$의 정지점 조건

$$
\sum_kN_k+\lambda\sum_k\pi_k=0
$$

↳ 모든 성분 $k$에 대해 합산

$$
N+\lambda=0
$$

↳ $\sum_k N_k=N$ (행 합 1), $\sum_k\pi_k=1$

$$
\pi_k=\frac{N_k}{N}
$$

↳ $\lambda=-N$을 성분식에 대입

**정지점이 최댓값인지 확인.** 라그랑주 조건은 정지점만 알려 줘요. 여기서 $N_k\gt0$과 $N$은 E-step이 정한 고정값, 합이 1인 $\pi_k$가 찾을 미지수이고, [KL 보충](#s2-kl-gap)의 부등식 $\ln u\le u-1$($u\gt0$, 등호는 $u=1$뿐)을 도구로 빌려 상한을 세워요.

$$
\sum_kN_k\log\pi_k-\sum_kN_k\log\frac{N_k}{N}=\sum_kN_k\log\frac{N\pi_k}{N_k}
$$

↳ 로그의 차 = 비의 로그

$$
\hphantom{\sum_kN_k\log\pi_k-\sum_kN_k\log\frac{N_k}{N}}\le\sum_kN_k\Big(\frac{N\pi_k}{N_k}-1\Big)
$$

↳ 항마다 $u=N\pi_k/N_k$로 $\ln u\le u-1$

$$
\hphantom{\sum_kN_k\log\pi_k-\sum_kN_k\log\frac{N_k}{N}}=N\sum_k\pi_k-\sum_kN_k=N-N=0
$$

↳ $\sum_k\pi_k=1$, $\sum_kN_k=N$

$$
\sum_kN_k\log\pi_k\le\sum_kN_k\log\frac{N_k}{N}
$$

↳ 등호는 모든 $k$에서 $u=1$, 곧 $\pi_k=N_k/N$

등호 조건을 원래 미지수 $\pi_k$에 돌려 넣으면 상한에 닿는 후보는 $\pi_k=N_k/N$ 하나뿐이라, 정지점이 곧 최댓점이에요. 주 예시($N=2$, $N_1=\frac76$, $N_2=\frac56$)에 대입하면 새 혼합비는 다음과 같아요.

$$
\pi_1^{(t+1)}=\frac{7/6}{2}=\frac7{12},\qquad\pi_2^{(t+1)}=\frac{5/6}{2}=\frac5{12}
$$

<details><summary>[검산] 혼합비 갱신으로 인한 Q 증가량</summary>

$\frac76\log\pi_1+\frac56\log\pi_2$는 $(\frac12,\frac12)$에서 $2\log\frac12\approx-1.3863$, $(\frac7{12},\frac5{12})$에서 $\approx-1.3584$로 $0.0279$만큼 커져요(평균·분산 고정이므로 Q 전체 증가량도 $0.0279$). $-1.3584$가 상한값이라 $(0.7,0.3)$처럼 다른 후보는 $\approx-1.4194$로 더 낮아요.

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

**세 식 모두 E-step의 고정된 $r_{nk}^{(t)}$와 $N_k$만으로 바로 계산돼요.**

**교수님 말씀**

칠판 예($N=1, K=3$): Q를 여섯 항 $r_1^{(t)}\log\pi_1+\dots+r_3^{(t)}\log\pi_3+r_1^{(t)}\log\mathcal{N}(x\mid\boldsymbol{\mu}_1,\boldsymbol{\Sigma}_1)+\dots$로 펼쳐 $\boldsymbol{\mu}_1$ 미분 시 해당 항만 남음을 보이셨어요.

> “그게 지금 현실적으로 드러난 거예요.”

로그 안 합이 사라진 Q를 최적화하기 "아주 예쁜" 대리 함수(surrogate function)라고 부르셨어요.

> “사실 있는데 교수님이 손으로 써준 거예요.”

지난 시간의 책임도가 실제로는 사후확률에서 나오는 식이라는 설명이에요.

$Q$ 함수를 올렸다는 사실이 원래 관측 로그우도 $\log p(x\mid\boldsymbol{\theta})$도 올라간다는 보장이 되는 이유는 무엇일까요?

**페이지 요약**

GMM의 Q는 가중치가 고정된 책임도 $r_{nk}^{(t)}$이고 곱의 로그가 두 묶음으로 분리되어, 각 묶음을 최대화하면 1116과 같은 M-step 갱신식이 나와요.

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

### 로그우도 = ELBO + KL

*1125 수업 · L08 s13–14*

**정확히 말하면**

**$z$에 대한 아무 분포 $q(z)$를 골라도 관측 로그우도는 항상 $\mathrm{ELBO}(q,\boldsymbol{\theta})$와 $D_{\mathrm{KL}}(q\,\|\,p(z\mid x,\boldsymbol{\theta}))$의 합으로 정확히 나뉘어요.**

**조건·연결.** 근사가 아닌 항등식이며, $q$를 현재 사후분포 $p(z\mid x,\boldsymbol{\theta}^{(t)})$로 두면 ELBO의 첫 항이 바로 $Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})$가 돼요.

$$
\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)
$$

**기호 배역.** 이 유도에서 관측 $x$와 파라미터 $\boldsymbol{\theta}$는 고정값이고, $q(z)$는 우리가 마음대로 고르는 도구 분포이며, 사후분포 $p(z\mid x,\boldsymbol{\theta})$는 $x$와 $\boldsymbol{\theta}$가 정해 두는 비교 기준이에요.

**기호 정의.** $q(z)$는 값마다 0 이상이고 합이 1인 아무 분포예요(사후분포일 필요 없음). $\mathbb E_q[f(z)]=\sum_z q(z)f(z)$($z$가 연속이면 적분)로 두고, 두 항을 다음처럼 정의해요. ELBO(evidence lower bound)의 evidence는 로그우도, KL 발산(KL divergence)은 $q$와 사후분포의 차이예요.

$$
\mathrm{ELBO}(q,\boldsymbol{\theta}):=\mathbb E_q[\log p(x,z\mid\boldsymbol{\theta})]-\mathbb E_q[\log q(z)]=\mathbb E_q\Big[\log\frac{p(x,z\mid\boldsymbol{\theta})}{q(z)}\Big]
$$

$$
D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big):=\mathbb E_q\Big[\log\frac{q(z)}{p(z\mid x,\boldsymbol{\theta})}\Big]
$$

**유도 출발점.** 두 사실만 써요. 첫째, $\log p(x\mid\boldsymbol{\theta})$는 $z$와 무관해 $q$로 평균 내도 그대로예요. 둘째, 곱셈 규칙 ${p(x,z\mid\boldsymbol{\theta})=p(z\mid x,\boldsymbol{\theta})\,p(x\mid\boldsymbol{\theta})}$에 로그를 취하면 모든 $z$에서 ${\log p(x\mid\boldsymbol{\theta})=\log p(x,z\mid\boldsymbol{\theta})-\log p(z\mid x,\boldsymbol{\theta})}$예요.

$$
\log p(x\mid\boldsymbol{\theta})=\mathbb E_q[\log p(x\mid\boldsymbol{\theta})]
$$

↳ $z$와 무관한 상수는 평균 내도 그대로

$$
\hphantom{\log p(x\mid\boldsymbol{\theta})}=\mathbb E_q[\textcolor{#3182f6}{\log p(x,z\mid\boldsymbol{\theta})-\log p(z\mid x,\boldsymbol{\theta})}]
$$

↳ 곱셈 규칙의 로그 변형 대입

<details><summary>[왜?] 모든 z에서 성립하는 등식 대입</summary>

모든 $z$에서 성립하는 등식이라 기댓값 안의 값을 $z$마다 바꿔 넣어도 평균은 같아요.

</details>

$$
\hphantom{\log p(x\mid\boldsymbol{\theta})}=\mathbb E_q[\log p(x,z\mid\boldsymbol{\theta})]\textcolor{#3182f6}{-\mathbb E_q[\log p(z\mid x,\boldsymbol{\theta})]}
$$

↳ 기댓값의 선형성(차의 평균 = 평균의 차)

$$
\hphantom{\log p(x\mid\boldsymbol{\theta})}=\mathbb E_q[\log p(x,z\mid\boldsymbol{\theta})]\textcolor{#3182f6}{-\mathbb E_q[\log q(z)]+\mathbb E_q[\log q(z)]}-\mathbb E_q[\log p(z\mid x,\boldsymbol{\theta})]
$$

↳ $\mathbb E_q[\log q(z)]$를 빼고 더함(합 0)

<details><summary>[왜?] log q(z)를 빼고 더하는 이유</summary>

두 묶음을 모두 $q(z)$와의 비율 로그로 만들기 위한 log q 트릭이에요. $q(z)=0$인 $z$는 평균에 기여하지 않으므로 $q(z)\gt0$인 $z$만 더해요.

</details>

$$
\hphantom{\log p(x\mid\boldsymbol{\theta})}=\textcolor{#3182f6}{\mathbb E_q\Big[\log\frac{p(x,z\mid\boldsymbol{\theta})}{q(z)}\Big]}+\textcolor{#3182f6}{\mathbb E_q\Big[\log\frac{q(z)}{p(z\mid x,\boldsymbol{\theta})}\Big]}
$$

↳ 앞 두 항, 뒤 두 항을 로그 나눗셈으로 묶음

$$
\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)
$$

↳ ELBO와 KL 발산 정의

**근사가 아닌 정확한 항등식이에요.** $q$를 바꾸면 로그우도는 그대로이고, 두 항으로 나뉘는 몫만 달라져요.

**Q 함수와의 다리.** $q(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})$로 고르면 ELBO의 첫 항 $\mathbb E_q[\log p(x,z\mid\boldsymbol{\theta})]$가 바로 [Q 함수](#s1-q-function)와 같아요. 같은 글자라도 대문자 $Q$는 $\boldsymbol{\theta}$를 넣으면 로그우도들의 가중평균(숫자)을 내는 함수이고, 소문자 $q$는 $z$ 값마다 확률을 매기는 분포예요. Q의 가중치였던 사후분포를 아무 분포로 넓힌 것이 $q$예요.

<details><summary>[검산] 주 예시(x₁=0)에서 항등식 수치 확인</summary>

$\mathcal{N}(0,1),\mathcal{N}(0,4)$, $\pi^{(t)}=(1/2,1/2)$, $x_1=0$에서 결합 밀도는 $k=1$: $0.19947$(사후 $2/3$), $k=2$: $0.09974$(사후 $1/3$)이고 관측 로그우도는 $\log(0.19947+0.09974)\approx-1.2066$이에요.

$q=(1/2,1/2)$이면 $\mathrm{ELBO}=\tfrac12\log\frac{0.19947}{1/2}+\tfrac12\log\frac{0.09974}{1/2}=-1.2655$, $D_{\mathrm{KL}}=-1.2066-(-1.2655)=0.0589$예요.

$q=(2/3,1/3)$이면 $\mathbb E_q[\log p(x_1,z_1\mid\boldsymbol{\theta}^{(t)})]=-1.8431$, 엔트로피 $-\mathbb E_q[\log q]=0.6365$이므로 $\mathrm{ELBO}=-1.8431+0.6365=-1.2066=\log p(x_1\mid\boldsymbol{\theta}^{(t)})$, KL은 0이에요.

</details>

**교수님 말씀**

> "constant 3을 uniform random variable에 대해서 expectation 취하면 … 3이지."

첫째 사실(상수의 기댓값)의 직관이에요.

> "자 이 별표 기억해 놓으세요."

기댓값을 두 항으로 나눈 셋째 줄에 별표를 쳐 두고, $\mathbb E_q[\log q(z)]$를 빼고 더하는 "하나마나 한 짓"으로 항등식을 완성하셨어요.

$q(z)$를 바꿀 때 ELBO와 KL의 몫은 어떻게 달라지고, 어느 $q$에서 ELBO가 로그우도와 같아질까요?

**페이지 요약**

아무 분포 $q(z)$에서도 로그우도는 ELBO와 KL 발산의 합으로 정확히 나뉘며, $q$를 사후분포로 두면 ELBO 첫 항이 Q 함수가 돼요.

*용어*

- **$q(z)$** — $z$에 대한 아무 분포(0 이상, 합 1), 우리가 고르는 도구
- **$Q$ vs $q$** — $Q$는 $\boldsymbol{\theta}$의 함수(로그우도 가중평균), $q$는 $z$에 대한 분포
- **ELBO(evidence lower bound)** — $\mathbb E_q[\log(p(x,z\mid\boldsymbol{\theta})/q(z))]$ (evidence = 로그우도)
- **KL 발산(KL divergence)** — $q(z)$가 사후분포 $p(z\mid x,\boldsymbol{\theta})$와 얼마나 다른지 재는 양

*핵심 식*

- 로그우도 = ELBO + KL

  $$
  \log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)
  $$
- ELBO 정의

  $$
  \mathrm{ELBO}(q,\boldsymbol{\theta})=\mathbb E_q\Big[\log\frac{p(x,z\mid\boldsymbol{\theta})}{q(z)}\Big]
  $$
- KL 정의

  $$
  D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big):=\mathbb E_q\Big[\log\frac{q(z)}{p(z\mid x,\boldsymbol{\theta})}\Big]
  $$
- 출발점(모든 $z$에서)

  $$
  \log p(x\mid\boldsymbol{\theta})=\log p(x,z\mid\boldsymbol{\theta})-\log p(z\mid x,\boldsymbol{\theta})
  $$

---

<a id="s2-kl-gap"></a>

### q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?

*1125 수업 · L08 s12–14*

**쉽게 말하면**

짐작이 진짜 답에서 멀수록 바닥과 천장 사이의 틈이 커져요.

![가로로 그은 천장 선 아래에 위로 볼록한 바닥 곡선이 있어요. 곡선 꼭대기의 색칠된 점에서 바닥이 천장에 닿고, 왼쪽에서는 세로 선만큼 틈이 벌어져 있어요.](figures_1125/fig-floor-ceiling.svg)

*짐작을 바꾸면 바닥만 오르내리고, 짐작이 진짜 답과 같을 때만 바닥이 천장에 닿아요.*

**정확히 말하면**

**KL 발산은 항상 0 이상이고 모든 $z$에서 $q(z)=p(z\mid x,\boldsymbol{\theta})$일 때만 0이므로, ELBO는 언제나 로그우도의 하한이에요.**

**E-step의 역할.** $q$를 현재 사후분포로 선택해 틈($D_{\mathrm{KL}}$)을 0으로 만들어 하한을 로그우도에 딱 붙여요(tight).

**관찰 설정.** 주 예시의 $x_1=0$과 $\boldsymbol{\theta}^{(t)}$를 고정하고 $q(z_1=1)$만 바꿔 봐요(${q(z_1=2)=1-q(z_1=1)}$).

<a id="widget-elbo-gap"></a>

#### 직접 해 보기: q를 바꾸면 갈라지는 ELBO와 KL *(정적 스냅샷 — 직접 조작은 HTML 버전)*

q(z₁=1)을 움직이면 ELBO 곡선 위의 점이 움직이고, 그 점에서 로그우도 점선까지의 세로 간격이 KL이에요.

ELBO = **−1.2655** · KL = **0.0589** · 합 = **−1.2066**

범례: 로그우도 log p(x₁|θ⁽ᵗ⁾) · ELBO(q) · KL 간격 · 사후분포 q=2/3

세 설정 모두 $x_1=0$과 $\boldsymbol{\theta}^{(t)}$는 같고 $q(z_1=1)$만 달라요. 읽을 값은 ELBO 점과 로그우도 점선 사이의 세로 간격(KL)이에요.

![q(z₁=1)=0.50일 때: ELBO −1.2655가 로그우도 점선 −1.2066보다 0.0589 아래에 있어요.](figures_1125/widget-elbo-gap-static-1.svg)

*q(z₁=1)=0.50 (혼합비 그대로)*

![q(z₁=1)=2/3일 때: ELBO가 −1.2066으로 로그우도 점선에 닿고 KL은 0이에요.](figures_1125/widget-elbo-gap-static-2.svg)

*q(z₁=1)=0.67 (=2/3, 사후분포)*

![q(z₁=1)=0.90일 때: ELBO −1.3563이 로그우도 점선보다 0.1497 아래에 있어요.](figures_1125/widget-elbo-gap-static-3.svg)

*q(z₁=1)=0.90*

| q(z₁=1) | ELBO | KL | ELBO + KL | 읽을 점 |
|---|---|---|---|---|
| 0.50 (혼합비 그대로) | −1.2655 | 0.0589 | −1.2066 | 본문 첫 식에 쓰는 값 |
| 0.67 (=2/3, 사후분포) | −1.2066 | 0.0000 | −1.2066 | ELBO가 로그우도에 닿아요 |
| 0.90 | −1.3563 | 0.1497 | −1.2066 | 사후분포에서 멀어질수록 KL이 커져요 |

**관찰 결과.** 로그우도 수평선 ${\log p(x_1\mid\boldsymbol{\theta}^{(t)})\approx-1.2066}$은 $q$와 무관해 고정이고, ELBO 곡선은 사후분포 $q(z_1=1)=2/3$(책임도 $r_{11}^{(t)}$)에서만 수평선에 닿아요. $q=0.50$에서 읽은 세 값을 항등식에 놓으면 다음과 같아요.

$$
\log p(x_1\mid\boldsymbol{\theta}^{(t)})=\mathrm{ELBO}(q,\boldsymbol{\theta}^{(t)})+D_{\mathrm{KL}}\big(q(z_1)\,\|\,p(z_1\mid x_1,\boldsymbol{\theta}^{(t)})\big)
$$

$$
-1.2066=-1.2655+0.0589
$$

$$
D_{\mathrm{KL}}=\sum_{k=1}^{2}q(z_1=k)\log\frac{q(z_1=k)}{p(z_1=k\mid x_1,\boldsymbol{\theta}^{(t)})}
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

**일반 성질.** 어떤 분포 $q$에서도 KL 발산은 0 이상이고, 모든 $z$에서 $q(z)=p(z\mid x,\boldsymbol{\theta})$일 때만 0이에요(증명은 아래 보충). 이를 항등식에 넣으면 ELBO가 로그우도의 하한(lower bound)임이 바로 나와요.

$$
D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)\ge0,\qquad \mathrm{ELBO}(q,\boldsymbol{\theta})\le\log p(x\mid\boldsymbol{\theta})
$$

**보장과 선택의 구분.** $D_{\mathrm{KL}}\ge 0$과 사후분포에서만 0이라는 사실은 $q$와 무관한 수학적 **보장**이에요. 반면 E-step은 $q(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})$를 직접 **선택**해 틈을 0으로 만들어 하한을 로그우도에 딱 붙여요(tight).

**단순 대안과 비교.** 사후분포 대신 상식적인 두 $q$를 쓰면 $x_1=0$에서 틈이 남아요. 혼합비를 그대로 쓰는 $q=(\frac12,\frac12)$는 위에서 구한 KL만큼 틈이 남고, 가장 그럴듯한 성분 하나에 몰아주는 $q=(1,0)$은 ELBO가 $\log\frac1{2c}\approx-1.6121$이라 KL이 $\log\frac32\approx0.4055$예요. 사후분포 $(\frac23,\frac13)$만 틈이 0이라, M-step이 올린 ELBO가 출발 로그우도 위에 그대로 쌓여요.

**교수님 말씀**

KL 발산은 동전 확률(참 $0.5:0.5$ vs 믿음 $0.6:0.4$)의 비효율(상대 엔트로피, relative entropy)로, 하한은 $x=y+2$로 비유하셨어요.

> "큰 그림은 이거예요. 스토리텔링은 이거예요."

KL 발산의 자세한 성질은 다음 학기 인공지능수학 과목으로 미뤘어요.

**보충 · 수업에서 유도하진 않았어요**

**출발 부등식.** 양수 $u\gt 0$에 대해 $\ln u\le u-1$이고 등호는 $u=1$뿐이에요($g(u)=u-1-\ln u$는 $u=1$에서 유일한 최솟값 0, $\ln$은 자연로그).

$$
\ln u\le u-1\qquad(u\gt0)
$$

$u=p(z\mid x,\boldsymbol{\theta})/q(z)$로 두고 $q(z)\gt 0$인 $z$만 합해요(사후분포가 0인 곳에 $q\gt 0$이면 KL이 무한대라 자명, GMM은 양의 밀도·양의 혼합비에서 사후분포가 항상 양수, 연속 $z$는 합 대신 적분).

$$
-D_{\mathrm{KL}}=\sum_z q(z)\ln\frac{p(z\mid x,\boldsymbol{\theta})}{q(z)}
$$

↳ KL 정의의 분수를 뒤집어 부호 반전

$$
\hphantom{-D_{\mathrm{KL}}}\le\sum_z q(z)\Big(\frac{p(z\mid x,\boldsymbol{\theta})}{q(z)}-1\Big)
$$

↳ 항마다 $\ln u\le u-1$ ($q(z)\gt 0$)

$$
\hphantom{-D_{\mathrm{KL}}}=\sum_z p(z\mid x,\boldsymbol{\theta})-\sum_z q(z)
$$

↳ $q(z)$ 분배

$$
\hphantom{-D_{\mathrm{KL}}}\le1-1=0
$$

↳ 앞 합은 사후분포 일부라 $\le 1$, 뒤 합 $=1$

$$
D_{\mathrm{KL}}\big(q(z)\,\|\,p(z\mid x,\boldsymbol{\theta})\big)\ge0
$$

↳ $-1$ 곱해 부등호 반전

**등호 조건.** 둘째 줄 등호는 $q(z)\gt 0$인 모든 $z$에서 $q(z)=p(z\mid x,\boldsymbol{\theta})$, 넷째 줄 등호는 사후분포 확률이 모두 $q\gt 0$ 안에 있을 때이므로, 모든 $z$에서 두 분포가 같을 때만 $D_{\mathrm{KL}}=0$이에요.

E-step으로 틈을 0으로 만든 뒤 M-step에서 $\boldsymbol{\theta}$를 바꾸면, 관측 로그우도도 함께 올라갈까요?

**페이지 요약**

KL 발산은 항상 0 이상이고 $q$가 사후분포일 때만 0이므로 ELBO는 로그우도의 하한이며, E-step이 틈을 0으로 붙여요.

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

### E-step과 M-step이 로그우도를 올리는 이유

*1125 수업 · L08 s12*

**정확히 말하면**

**E-step($D_{\mathrm{KL}}=0$), M-step($\mathrm{ELBO}$ 증가), $D_{\mathrm{KL}}\ge 0$ 세 고리를 이으면 한 바퀴 뒤 관측 로그우도는 절대 줄지 않아요.**

**핵심 연결.** $q^{(t)}$를 고정하면 $\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})$는 $Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})$와 $\boldsymbol{\theta}$에 무관한 상수 차이뿐이라 최대점이 같아요.

<details><summary>[예시 설정] 두 점(x₁=0, x₂≈1.36)에서 EM 한 바퀴</summary>

$x_2=\sqrt{8\log 2/3}\approx1.36$은 두 밀도가 같아 책임도가 $(1/2,1/2)$이에요. $q^{(t)}$는 $x_1:(2/3,1/3)$, $x_2:(1/2,1/2)$이고, [앞 절 M-step](#s1-gmm-q)으로 혼합비가 $(1/2,1/2)\to(7/12,5/12)$로 갱신돼요. 출발 로그우도는 ${L_0=\log p(x\mid\boldsymbol{\theta}^{(t)})\approx-3.0498}$이에요.

</details>

**관찰.** $q^{(t)}$를 고정하고 $\boldsymbol{\theta}^{(t)}\to\boldsymbol{\theta}^{(t+1)}$로 한 바퀴 돌리면 네 값이 줄지 않고 올라가요.

| 값 | 크기 | 어느 단계 뒤 |
|---|---|---|
| $\log p(x\mid\boldsymbol{\theta}^{(t)})$ | $L_0$ | 출발 |
| $\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)})$ | $L_0$ | E-step |
| $\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)})$ | $L_0+0.0279$ | M-step |
| $\log p(x\mid\boldsymbol{\theta}^{(t+1)})$ | $L_0+0.0541\approx-2.9957$ | 한 바퀴 끝 |

$$
\underbrace{\log p(x\mid\boldsymbol{\theta}^{(t)})}_{L_0}=\underbrace{\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)})}_{L_0}\le\underbrace{\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)})}_{L_0+0.0279}\le\underbrace{\log p(x\mid\boldsymbol{\theta}^{(t+1)})}_{L_0+0.0541}
$$

**ELBO와 Q의 최대점 일치.** ${q^{(t)}(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})}$로 고정하면 빼는 엔트로피 항이 자유 변수 $\boldsymbol{\theta}$와 무관한 상수예요.

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})=\mathbb E_{q^{(t)}}[\log p(x,z\mid\boldsymbol{\theta})]-\mathbb E_{q^{(t)}}[\log q^{(t)}(z)]
$$

↳ ELBO 정의에 $q=q^{(t)}$ 대입

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})=Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})-\mathbb E_{q^{(t)}}[\log q^{(t)}(z)]
$$

↳ 첫 항이 곧 Q 함수, 둘째 항은 $\boldsymbol{\theta}$에 무관한 상수

$$
\boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\arg\max_{\boldsymbol{\theta}}\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})
$$

**단조 증가 증명.** 항등식과 위 최대점 일치로 세 고리를 세워요. 사슬 내내 $q^{(t)}$는 E-step에서 정해 고정한 분포이고, 바뀌는 것은 $\boldsymbol{\theta}^{(t)}\to\boldsymbol{\theta}^{(t+1)}$뿐이에요.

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

**두 간격의 의미.** 첫 간격 $0.0279$는 M-step이 Q(와 ELBO)를 올린 몫, 둘째 간격 $0.0262$는 파라미터가 바뀌며 옛 $q^{(t)}$와 새 사후분포 사이에 생긴 새 KL 틈이에요(다음 E-step에서 다시 0으로 닫힘).

<details><summary>[검산] 두 간격(0.0279 + 0.0262 = 0.0541) 수치 확인</summary>

첫 간격(혼합비 항 변화): $\Delta Q=\tfrac76\log\tfrac76+\tfrac56\log\tfrac56=0.1798-0.1519=0.0279$.

로그우도 증가($x_2$ 항은 두 밀도가 같아 상수, $x_1$에서 $\phi_{11}=2\phi_{12}$): $\log\frac{p(x_1\mid\boldsymbol{\theta}^{(t+1)})}{p(x_1\mid\boldsymbol{\theta}^{(t)})}=\log\frac{14/12+5/12}{1+1/2}=\log\tfrac{19}{18}\approx0.0541$.

둘째 간격(새 사후분포 $x_1:(14/19,5/19)$, $x_2:(7/12,5/12)$와의 KL 합): $x_1$에서 $\tfrac23\log\tfrac{19}{21}+\tfrac13\log\tfrac{19}{15}=0.0121$, $x_2$에서 $\tfrac12\log\tfrac{36}{35}=0.0141$, 합 $0.0262=0.0541-0.0279$.

</details>

**주의.** 단조 증가는 전역 최대(MLE) 수렴을 보장하지 않아요. 목적함수가 비볼록(non-convex)해 출발점에 따라 국소 최댓값(local maximum)에 멈출 수 있어요.

**재구성** **고리가 깨지면?** 사슬이 실제로 쓴 조건은 E-step의 등호와 사슬의 첫 $\le$(M-step) 두 가지예요($D_{\mathrm{KL}}\ge0$은 언제나 성립). 어느 쪽이 약해지느냐에 따라 결과가 갈려요.

| 조건 | 사슬의 첫 두 고리 | 로그우도 | 하한의 모양 |
|---|---|---|---|
| E-step 정확 + M-step 최대화(EM) | $=$, $\le$ | 줄지 않음 | 현재 $\boldsymbol{\theta}^{(t)}$에서 로그우도에 닿은 하한을 최대한 올림 |
| E-step 정확 + M-step은 증가만 | $=$, $\le$ (옛 값 이상이면 충분) | 줄지 않음 | 닿은 하한을 조금만 올림 |
| E-step 부정확($q\ne$ 사후분포) | 첫 등호가 $\gt$로 깨짐 | 내려갈 수 있음 | 하한이 현재 점에서 떠 있어, 올린 몫 + 새 틈이 출발 틈보다 작으면 내려감 |

주 예시에서 $x_1$의 책임도를 뒤바꾼 $q=(\frac13,\frac23)$으로 M-step을 하면 혼합비가 $(\frac5{12},\frac7{12})$가 돼요. 출발 틈은 $0.23105$, M-step이 올린 ELBO는 $0.02791$, 새 $\boldsymbol{\theta}$에서 다시 생긴 KL은 $0.14598$이라, 로그우도 변화는 $0.02791+0.14598-0.23105=-0.05716$, 곧 $\log\frac{17}{18}\approx-0.0572$만큼 내려가요.

**복원 순서.** $\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}+D_{\mathrm{KL}}$에서 출발해, E-step($D_{\mathrm{KL}}=0$) → M-step($\mathrm{ELBO}$ 증가) → $D_{\mathrm{KL}}\ge 0$ 추가 순으로 세 고리를 이어요.

[ELBO 부등식 사슬과 EM 한 바퀴](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_ELBO_%EB%B6%80%EB%93%B1%EC%8B%9D_%EC%82%AC%EC%8A%AC%EA%B3%BC_EM_%ED%95%9C%EB%B0%94%ED%80%B4.html)에서 부등식 세 줄을 완성하고, 각 단계에서 혼합비와 하한이 어떻게 바뀌는지 확인해 보세요.

**교수님 말씀**

> "log-likelihood를 maximize 하는 것 대신에 ELBO 함수를 maximize 해도 상관이 없다"

원함수 $A(\boldsymbol{\theta})$ 아래의 다루기 쉬운 하한 $A'(\boldsymbol{\theta})$을 올리면 $A$도 함께 올라가는 그림으로 설명하셨어요.

> "내가 업데이트한 세타(θ)에서 x가 더 말이 될 수밖에 없다"

부등식 사슬을 마친 뒤 남긴 한 줄 결론이에요.

**꼭 기억해요**

> "improve 된다고 해서 꼭 이 값이 이 값과 같다는 보장은 없다. 그래서 이제 그거는 좀 구별해야 돼요."

단조 증가와 전역 MLE 수렴은 다르며, 비볼록 지형에서는 국소 최댓값에 멈출 수 있어요.

이 증명에는 가우시안 모양이 한 번도 쓰이지 않았는데, 다른 잠재변수 모델에서도 같은 EM 틀을 쓸 수 있을까요?

**페이지 요약**

E-step($D_{\mathrm{KL}}=0$), M-step($\mathrm{ELBO}$ 최대화), $D_{\mathrm{KL}}\ge 0$ 세 고리로 로그우도의 단조 증가가 보장되지만, 전역 최대(MLE)가 아닌 국소 최댓값에 멈출 수 있어요.

*용어*

- **단조 증가(monotone improvement)** — 반복마다 로그우도가 줄지 않는 성질
- **국소 최댓값(local maximum)** — 주변보다는 높지만 전역 최대는 아닐 수 있는 봉우리
- **보장에 필요한 조건** — E-step의 $q^{(t)}$가 정확한 사후분포여야 해요(아니면 로그우도가 내려갈 수 있음)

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

**EM은 숨은 변수 $z$의 사후분포로 $Q$를 만들고(E-step) $Q$를 최대화하는(M-step) 잠재변수 모델의 일반 틀이며, GMM은 그중 닫힌 해가 나오는 한 사례예요.**

**적용 경계.** 단조 증가 보장은 모든 잠재변수 모델에, 책임도·Q 분리는 유한 혼합모델에, $\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k$ 닫힌 식은 가우시안 성분에 해당해요.

**잠재변수 모델(latent variable model)의 일반 EM.** 관측 전체 $x$ 뒤에 숨은 변수 전체 $z$를 두는 모델이면 어떤 분포든 같은 두 단계를 적용해요(GMM은 $z_n\in\{1,\dots,K\}$가 이산이고 점들이 독립이라 적분이 책임도 $r_{nk}^{(t)}$ 가중합으로 바뀌어요, [GMM의 Q](#s1-gmm-q)).

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\mathbb{E}_{z\mid x,\boldsymbol{\theta}^{(t)}}\big[\log p(x,z\mid\boldsymbol{\theta})\big]=\int\log p(x,z\mid\boldsymbol{\theta})\,p(z\mid x,\boldsymbol{\theta}^{(t)})\,dz
$$

$$
\boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})
$$

$$
Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\big(\pi_k\,\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\big)\quad(\text{GMM})
$$

| 단계 | 일반 EM | GMM의 EM |
|---|---|---|
| 숨은 변수 | 관측 $x$ 뒤의 아무 변수 $z$ (이산→합, 연속→적분) | 성분 번호 $z_n\in\{1,\dots,K\}$ |
| E-step | 사후분포 ${q^{(t)}(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})}$로 $Q$ 구성 | 책임도 ${r_{nk}^{(t)}=p(z_n=k\mid x_n,\boldsymbol{\theta}^{(t)})}$와 ${N_k=\sum_n r_{nk}^{(t)}}$ 계산 |
| M-step | ${\boldsymbol{\theta}^{(t+1)}=\arg\max_{\boldsymbol{\theta}}Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})}$ | $\boldsymbol{\mu}_k$, $\boldsymbol{\Sigma}_k$, $\pi_k=N_k/N$ 닫힌 식 갱신 |
| 보장 | 로그우도 단조 증가 (전역 최대 보장 없음) | 같음 |

**공통과 GMM 전용의 경계.** [단조 증가 증명](#s2-monotone)은 $\log p=\mathrm{ELBO}+D_{\mathrm{KL}}$과 $D_{\mathrm{KL}}\ge 0$만 썼으므로 가우시안이 아니어도 성립해요. 책임도 공식과 $Q$의 분리는 유한 혼합모델이면 성분 밀도와 무관하게 성립하고, $\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k$의 닫힌 식이 가우시안 덕분이에요. 슬라이드는 대표 잠재변수 모델로 HMM(hidden Markov model), factor analysis, 결측 데이터(missing data), VAE(variational autoencoder)를 들었어요.

**주의.** 성분 수 $K$는 $\boldsymbol{\theta}$의 차원 자체를 정하므로 $Q$ 최대화로 바뀌지 않아요. 수업에서는 $K=3,5,7$처럼 여러 값으로 EM을 각각 돌려 비교한다고 안내했어요(선택 기준은 이번 수업 범위 밖).

**교수님 말씀**

> “일반적인 어떤 믹스처 모델이나 … 임의의 … density에 대해서도 EM 알고리즘은 적용할 수 있다.”

GMM은 계산이 쉬워 대표 예로 쓸 뿐이며, 일반 EM을 알면 여러 모델에 쓸 수 있는 툴을 장착한 셈이라고 하셨어요.

> “K가 3일 때도 해 보고 5일 때도 해 보고 7일 때도 해 보고”

$K$는 EM 바깥에서 따로 정해야 하는 하이퍼파라미터예요.

GMM의 공분산을 모든 성분에서 같은 아주 작은 $\sigma^2\mathbf{I}$로 보내면 책임도와 갱신식은 어떻게 바뀔까요?

**페이지 요약**

EM은 모든 잠재변수 모델에 단조 증가를 보장하는 일반 틀이고, GMM은 책임도 E-step과 가우시안 닫힌 식 M-step을 갖는 한 사례예요.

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

두 모둠 사이에 선 아이를, 기준이 느슨할 때는 두 모둠에 나눠서 세어요.

기준을 엄격하게 할수록 조금이라도 더 가까운 모둠에 통째로 넣어요.

![위쪽 가로선 위 왼쪽과 오른쪽에 테두리 원 두 개가 있고, 왼쪽 원에 더 가까운 자리에 색칠된 점 하나가 있어요. 아래에는 같은 길이의 테두리 막대 네 개가 있고, 아래 막대일수록 왼쪽부터 색칠된 부분이 길어져 마지막 막대는 끝까지 채워져 있어요. 막대들 가운데에 절반을 표시한 점선이 있어요.](figures_1125/fig-kmeans-harden.svg)

*아래 막대일수록 기준이 엄격하고, 색칠된 부분이 가까운 모둠에 넣는 몫이에요.*

**정확히 말하면**

**모든 성분의 공분산을 같은 $\boldsymbol{\Sigma}_k=\sigma^2\mathbf{I}$로 두고 $\sigma^2\to 0$ 극한을 취하면, GMM의 책임도가 0·1 하드 배정으로 굳어 K-means가 돼요.**

**성립 조건.** 가장 가까운 평균 $k^\ast$가 유일하고 모든 $\pi_k\gt 0$이면 혼합비와 무관하게 $r_{nk^\ast}\to 1$이에요(동점이면 혼합비 비로 분배).

**재구성** 주 예시는 두 평균이 모두 0이라 거리 비교가 불가능하므로 보조 예시를 써요. 1차원 $\mu_1=0$, $\mu_2=2$, $\pi_1=\pi_2=\frac12$, 관측 $x=0.8$($d_1=\lvert x-\mu_1\rvert=0.8$, $d_2=1.2$)에서 분산 $\sigma^2$만 줄여 책임도 $r_1, r_2$를 관찰해요.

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

<details><summary>[검산] σ²별 지수와 r₁ 수치 확인</summary>

| $\sigma^2$ | $(d_2^2-d_1^2)/(2\sigma^2)$ | $e^{-(d_2^2-d_1^2)/(2\sigma^2)}$ | $r_1$ |
|---|---|---|---|
| 1 | 0.4 | 0.6703 | $1/1.6703\approx0.5987$ |
| 0.25 | 1.6 | 0.2019 | $1/1.2019\approx0.8320$ |
| 0.1 | 4 | 0.0183 | $1/1.0183\approx0.9820$ |
| 0.01 | 40 | $\approx4.2\times10^{-18}$ | $\approx1.0000$ |

</details>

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

모든 성분이 같은 $\boldsymbol{\Sigma}_k=\sigma^2\mathbf{I}$에서 $\sigma^2\to 0$이면(최단 평균 유일, $\pi_k\gt 0$) 책임도가 0·1 하드 배정으로 굳어 K-means가 돼요.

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

### Q 함수 · ELBO · 단조 증가 한눈에

| 상황 | 쓸 식 | 확인할 조건 |
|---|---|---|
| E-step 목표(Q 함수) | $Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\mathbb{E}_{z\mid x,\boldsymbol{\theta}^{(t)}}\bigl[\log p(x,z\mid\boldsymbol{\theta})\bigr]$<br>$=\sum_{z}p(z\mid x,\boldsymbol{\theta}^{(t)})\log p(x,z\mid\boldsymbol{\theta})$ | $\boldsymbol{\theta}^{(t)}$ 고정, $\boldsymbol{\theta}$ 최적화 변수; 연속 $z$는 적분 |
| GMM의 Q(책임도 가중합) | $r_{nk}^{(t)}=\dfrac{\pi_k^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_k^{(t)},\boldsymbol{\Sigma}_k^{(t)})}{\sum_{j}\pi_j^{(t)}\mathcal{N}(x_n\mid\boldsymbol{\mu}_j^{(t)},\boldsymbol{\Sigma}_j^{(t)})}$<br>$Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})=\sum_{n=1}^{N}\sum_{k=1}^{K}r_{nk}^{(t)}\log\bigl(\pi_k\,\mathcal{N}(x_n\mid\boldsymbol{\mu}_k,\boldsymbol{\Sigma}_k)\bigr)$ | 유한 혼합이면 성립; 합이 로그 밖에 있어 $\pi_k$ 묶음과 $\mathcal{N}$ 묶음 분리 |
| M-step 갱신식 | $N_k=\sum_{n=1}^{N}r_{nk}^{(t)}$<br>$\boldsymbol{\mu}_k^{(t+1)}=\dfrac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}x_n$<br>$\boldsymbol{\Sigma}_k^{(t+1)}=\dfrac{1}{N_k}\sum_{n=1}^{N}r_{nk}^{(t)}(x_n-\boldsymbol{\mu}_k^{(t+1)})(x_n-\boldsymbol{\mu}_k^{(t+1)})^\top$<br>$\pi_k^{(t+1)}=N_k/N$ | 가우시안 성분 덕분에 닫힌 해; $\boldsymbol{\Sigma}_k$에 새 평균 대입, $\sum_k\pi_k=1$ 제약 |
| ELBO + KL 항등식 | $\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}(q,\boldsymbol{\theta})+D_{\mathrm{KL}}\bigl(q(z)\,\Vert \,p(z\mid x,\boldsymbol{\theta})\bigr)$<br>$\mathrm{ELBO}(q,\boldsymbol{\theta})=\mathbb{E}_{q}\Bigl[\log\dfrac{p(x,z\mid\boldsymbol{\theta})}{q(z)}\Bigr]$<br>$D_{\mathrm{KL}}\bigl(q(z)\,\Vert \,p(z\mid x,\boldsymbol{\theta})\bigr)=\mathbb{E}_{q}\Bigl[\log\dfrac{q(z)}{p(z\mid x,\boldsymbol{\theta})}\Bigr]$ | 아무 분포 $q(z)$($\ge 0$, 합 1)와 모든 $\boldsymbol{\theta}$에서 정확한 등식 |
| KL 비음성과 등호 조건 | $D_{\mathrm{KL}}\bigl(q(z)\,\Vert \,p(z\mid x,\boldsymbol{\theta})\bigr)\ge 0$<br>등호 $\iff$ 모든 $z$에서 $q(z)=p(z\mid x,\boldsymbol{\theta})$ | ELBO는 로그우도의 하한; 증명은 $\ln u\le u-1$ ([보충](#s2-kl-gap)) |
| 단조 증가 부등식 사슬 | $q^{(t)}(z)=p(z\mid x,\boldsymbol{\theta}^{(t)})$<br>$\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta})=Q(\boldsymbol{\theta}\mid\boldsymbol{\theta}^{(t)})-\mathbb{E}_{q^{(t)}}\bigl[\log q^{(t)}(z)\bigr]$<br>$\log p(x\mid\boldsymbol{\theta}^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)})$<br>$\le\mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)})\le\log p(x\mid\boldsymbol{\theta}^{(t+1)})$ | 등호(E-step) → 첫 $\le$(M-step) → 둘째 $\le$($D_{\mathrm{KL}}\ge 0$); 비볼록이라 국소 최댓값 정지 가능 |
| 주 예시 숫자 **재구성** | $x_1=0, x_2\approx1.36$, $\mathcal{N}(0,1), \mathcal{N}(0,4)$<br>$r_{1k}^{(t)}=(2/3,1/3)$, $r_{2k}^{(t)}=(1/2,1/2)$, $N_1=7/6, N_2=5/6$<br>$\pi:(1/2,1/2)\to(7/12,5/12)$, $\log p:-3.0498\to-2.9957$ | 증가분 $\log(19/18)\approx0.0541 = 0.0279(\text{ELBO}) + 0.0262(\text{새 KL})$ |
| K-means 극한 | $\boldsymbol{\Sigma}_k=\sigma^2\mathbf{I}$, $\sigma^2\to0 \Rightarrow r_{nk}\in\{0,1\}$ | 최단 평균 유일 + $\pi_k\gt 0$ → 하드 배정; 보조 예시 $r_1: 0.599\to0.832\to0.982\to1.000$ |

**복원 순서.** $\log p(x\mid\boldsymbol{\theta})=\mathrm{ELBO}+D_{\mathrm{KL}}$ 하나에서 출발해 E-step은 $D_{\mathrm{KL}}=0$, M-step은 $\mathrm{ELBO}$ 증가, 끝에서 $D_{\mathrm{KL}}\ge 0$을 더하면 전체 사슬이 복원돼요(일반 잠재변수 모델 공통).

---

<a id="s4-next"></a>

### 다음 수업에서 이어질 내용

- 이번 수업으로 EM과 GMM을 마무리했어요. 다음 주에는 SVM(서포트 벡터 머신)을 배워요.
- 밀도추정에는 분포의 모양을 정해 두지 않는 비모수 방법도 있어요. 히스토그램 추정과 커널 밀도추정(KDE)은 이름만 소개됐고, 자세한 내용은 나중으로 미뤘어요.
- 공지: 시험 범위는 12월 2일 수업까지예요.

---

<a id="s4-links"></a>

### 확인문제와 관련 자료

- [1125 확인문제](../확인문제_1125_EM_ELBO.html)
- [1118 정리노트 · 완전 데이터 로그우도](../../1118/정리노트_1118_Latent_Variable_EM.html#s2-complete-data)
- [1116 정리노트 · E-step과 M-step](../../1116/정리노트_1116_EM_Algorithm.html#s1-em-steps)
- [1116 인터렉티브 · 로그우도 지형과 EM 발자국](../../1116/인터렉티브_01_로그우도_지형과_EM_발자국.html)
- [추가 강의 · 통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)

이번 범위는 교과서에서 새로 낼 문제가 없어 복습문제를 만들지 않았어요.

---

출처: 정방철 교수님 강의자료(Lecture08) · 수업 녹음 전사(1125) · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* (2020) 11장.
