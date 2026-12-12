# GMM 혼합비 갱신과 잠재변수

정방철 교수님 머신러닝기초 · 1118 수업 (Lecture07–08, MML 11장)

[복습문제 v2 문항별 안내](#s3-links) · [HTML 정리노트](../정리노트_1118_Latent_Variable_EM.html)

**목차**

- [시작](#s0)
  - [성분이 보이지 않을 때 혼합비를 어떻게 고치나요?](#s0-learning-map)
- [혼합비 갱신](#s1)
  - [책임도를 모으면 무엇을 세나요?](#s1-responsibility)
  - [혼합비의 합을 1로 맞춰 갱신하기](#s1-weight-constraint)
- [잠재변수와 우도](#s2)
  - [어느 성분에서 뽑혔는지 어떻게 표현하나요?](#s2-latent)
  - [성분을 모를 때는 왜 더하나요?](#s2-marginal)
  - [성분을 아는 순간 로그 안의 합이 왜 사라지나요?](#s2-complete-data)
- [요약 · 예고](#s3)
  - [혼합비 갱신과 두 로그우도](#s3-cheatsheet)
  - [다음 수업에서 풀 질문](#s3-next)
  - [확인문제와 관련 자료](#s3-links)

<a id="s0"></a>

## 시작

<a id="s0-learning-map"></a>

### 성분이 보이지 않을 때 혼합비를 어떻게 고치나요?

*1118 수업 · L07 s21–22 · L08 s5–8*

**먼저 큰 그림**

**오늘의 질문.** 관측점만으로 합이 $1$인 혼합비 $\pi_k$를 어떻게 갱신하고, 숨은 성분 번호 $z_n$을 알면 로그우도 식이 어떻게 달라질까요?

**이전 수업과의 연결.** 지난 수업에서 구한 점별 책임도 $r_{nk}$를 성분별로 모아, 다음 반복에서 관측 전에 적용할 혼합비 $\pi_k$를 정해요.

| 풀 질문 | 관찰과 계산 |
|---|---|
| 각 성분의 몫 세기 | 행 합이 $1$인 책임도를 성분(열)별로 더해 유효 관측 수 $N_k$를 구해요. |
| 새 혼합비 갱신 | 합 $=1$ 제약을 라그랑주 승수로 넣으면 $\pi_k=N_k/N$이 나와요. |
| 잠재변수와 로그우도 | 성분을 모르면 결합 밀도를 더하고(주변화), 알면 해당 항 하나만 남겨요. |

**결과의 종류.** 혼합비 점추정 갱신식 $\pi_k^{(t+1)}=N_k(\boldsymbol{\theta}^{(t)})/N$과 관측·완전 데이터 로그우도의 구조 차이를 얻어요.

**수식의 역할.** 라그랑주 승수법으로 합 제약을 갱신식에 연결하고, 주변화로 잠재변수 $z_n$이 로그 안 합을 만드는 이유를 확인해요.

**주요 혼동.** 혼합비 $\pi_k$는 관측 전(사전) 성분 확률이고, 책임도 $r_{nk}$는 점 $x_n$을 본 뒤(사후) 성분 확률이에요.

**페이지 요약**

책임도의 열 합으로 새 혼합비를 갱신하고, 성분 관측 여부에 따라 관측·완전 로그우도의 합 구조가 어떻게 달라지는지 비교해요.

---

<a id="s1"></a>

## 혼합비 갱신

<a id="s1-responsibility"></a>

### 책임도를 모으면 무엇을 세나요?

*1118 수업 · L07 s10–12, s21*

**정확히 말하면**

**책임도 표의 행 합은 항상 $1$이고, 성분별 열 합 $N_k(\boldsymbol{\theta})=\sum_n r_{nk}(\boldsymbol{\theta})$이 그 성분의 유효 관측 수예요.** 모든 성분의 유효 관측 수를 합하면 전체 관측 수 $N$이 돼요.

**재구성** 평균 $0$, 분산 $1, 4$인 두 가우시안($\pi_1=\pi_2=\frac12$)에 $x_1=0$(밀도비 $2:1$)과 두 밀도가 같은 $x_2$를 놓고 행 합과 열 합을 비교해요.

기여량을 관측마다 합이 1이 되게 나눈 책임도

| 관측 | 성분 1 | 성분 2 | 행 합 |
|---|---|---|---|
| $x_1=0$ | $\frac23$ | $\frac13$ | $1$ |
| $x_2$ | $\frac12$ | $\frac12$ | $1$ |
| 열 합 | $\frac76$ | $\frac56$ | $2$ |

빈칸은 행에서 찾아요. 가령 첫 행의 둘째 값이 가려졌다면 $1-2/3=1/3$이에요. 이제 첫 열을 세로로 더하면 $N_1=2/3+1/2=7/6$이에요.

**가장 큰 값만 남기면?** 각 행에서 최대인 성분에 1을 주고 나머지를 0으로 바꿔요. 위 표의 둘째 점은 동점이므로 첫째 성분을 택하면 $N_1=2$, 둘째를 택하면 $N_1=1$이에요. 두 경우 모두 원래와 달라요. 다른 표에서는 바뀐 몫이 상쇄될 수도 있으니 열 합을 확인해요.

일반적으로 관측 번호 $n$, 성분 번호 $k$, 현재 파라미터 묶음 $\boldsymbol{\theta}$, 성분 $k$(평균 $\mu_k$, 공분산 $\Sigma_k$)의 밀도 $\phi_{nk}$에 대해 **책임도** $r_{nk}(\boldsymbol{\theta})$는 $x_n$을 본 뒤 성분 $k$였을 확률이에요.

$$
r_{nk}(\boldsymbol{\theta})=\frac{\pi_k\phi_{nk}}{\sum_j\pi_j\phi_{nj}},\qquad N_k(\boldsymbol{\theta})=\sum_{n=1}^N r_{nk}(\boldsymbol{\theta})
$$

관측마다 $\sum_k r_{nk}(\boldsymbol{\theta})=1$이므로 전체 몫의 합은 $\sum_k N_k(\boldsymbol{\theta})=N$이에요.

**주의.** $N_k(\boldsymbol{\theta})$는 확률의 합이므로 $\frac76$처럼 정수가 아니어도 되고 $1$보다 클 수 있어요.

각 성분이 모은 유효 관측 수 $N_k$는 어떻게 합이 $1$인 새 혼합비로 바뀔까요?

**페이지 요약**

책임도 표의 행 합은 $1$, 성분별 열 합은 유효 관측 수 $N_k$이며 모든 성분의 합은 전체 관측 수 $N$이에요.

*용어*

- **책임도(responsibility)** — 관측 $x_n$을 본 뒤 성분 $k$에서 나왔을 확률이에요.
- **유효 관측 수** — 같은 성분이 여러 관측에서 받은 몫의 합이에요.

*핵심 식*

- 유효 관측 수

  $$
  N_k(\boldsymbol{\theta})=\sum_{n=1}^N r_{nk}(\boldsymbol{\theta})
  $$
- 모든 몫의 합

  $$
  \sum_k N_k(\boldsymbol{\theta})=N
  $$

---

<a id="s1-weight-constraint"></a>

### 혼합비의 합을 1로 맞춰 갱신하기

*1118 수업 · L07 s21–22*

**정확히 말하면**

**합 제약 $\sum_j\pi_j=1$ 아래 로그우도의 내부 정상점($\pi_k\gt 0$)을 풀면 $\pi_k=N_k(\boldsymbol{\theta})/N$이 나와요.** 우변에도 미지 $\boldsymbol{\theta}$가 남아 있으므로 EM은 이전 $\boldsymbol{\theta}^{(t)}$로 $N_k$를 고정해 갱신해요.

[1. 합 제약과 미분](#s1-weight-constraint-setup) · [2. 성분 합과 갱신](#s1-weight-constraint-sum)

<a id="s1-weight-constraint-setup"></a>

#### 1 / 2 · 합 제약을 넣고 혼합비별로 미분하기

평균·공분산을 고정하고, 열벡터 $\boldsymbol{\pi}=(\pi_1,\ldots,\pi_K)^\top$($\pi_k\gt 0$, $\sum_j\pi_j=1$)의 내부 정상점 조건을 세워요.

**기호의 배역.** 관측 $x_n$과 평균·공분산이 고정이라 성분 밀도 $\phi_{nk}$는 이미 정해진 숫자이고, 찾을 미지수는 혼합비 $\pi_k$뿐이에요. $\lambda$는 합 제약을 목적식에 붙이려고 빌려 온 도구라 끝에서 값이 정해져 소거돼요. 1102 PCA에서 고윳값(분산)을 뜻하던 $\lambda_i$와는 이름만 같아요.

독립 관측 $N$개의 혼합 밀도 $f_n(\boldsymbol{\pi})=\sum_j\pi_j\phi_{nj}$에 로그를 취한 $L(\boldsymbol{\pi})=\sum_{n=1}^N\log f_n(\boldsymbol{\pi})$에 공통 라그랑주 승수 $\lambda$로 합 제약을 붙여요. $K=2$이면 $f_n=\pi_1\phi_{n1}+\pi_2\phi_{n2}$를 $\pi_1$로 미분할 때 $\pi_2\phi_{n2}$는 상수라 사라지고 $\phi_{n1}$만 남아요. 일반적으로 $\frac{\partial f_n}{\partial\pi_k}=\phi_{nk}$예요.

$$
\widetilde L=L(\boldsymbol{\pi})+\lambda\left(\sum_j\pi_j-1\right)
$$

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
\frac{\partial\widetilde L}{\partial \pi_k}=\sum_n\frac{\partial\log f_n}{\partial\pi_k}+\lambda
$$

↳ 제약 항 미분은 관측 합 바깥에 남음

$$
\hphantom{\frac{\partial\widetilde L}{\partial \pi_k}}=\sum_n\textcolor{#3182f6}{\frac{1}{f_n}\frac{\partial f_n}{\partial\pi_k}}+\lambda
$$

↳ 로그에 연쇄법칙 적용

$$
\hphantom{\frac{\partial\widetilde L}{\partial \pi_k}}=\sum_n\frac{\textcolor{#3182f6}{\phi_{nk}}}{f_n}+\lambda
$$

↳ $\frac{\partial f_n}{\partial\pi_k}=\phi_{nk}$ 대입

**행벡터 미분.** 편미분 $K$개를 모은 행벡터 $\frac{\partial\widetilde L}{\partial\boldsymbol{\pi}}=(\partial_{\pi_1}\widetilde L,\ldots,\partial_{\pi_K}\widetilde L)$는 내부 정상점에서 $\mathbf{0}^\top$이에요.

**제약 없이 풀면?** $\lambda$ 항이 없으면 $\sum_n\phi_{nk}/f_n$은 밀도가 양수라 항상 $0$보다 커서 정상점이 없어요. 모든 $\pi_j$를 $2$배 하면 $f_n$이 모두 $2$배가 되어 $L$이 $N\log 2$만큼 커지므로, $\pi$를 키울수록 $L$이 끝없이 커져 최댓값이 없어요. 합을 $1$로 묶어야 $\lambda$가 정해지고 새 혼합비가 유효 관측 수의 비율로 읽혀요.

<a id="s1-weight-constraint-sum"></a>

#### 2 / 2 · 책임도를 찾아 성분별 식을 더하기

내부 정상점의 성분식에 $\pi_k$를 곱해 [책임도](#s1-responsibility)의 분자 $\pi_k\phi_{nk}$를 만들고 $\lambda$를 소거해요.

$$
\sum_n\frac{\phi_{nk}}{f_n}+\lambda=0
$$

↳ $k$번째 편미분을 $0$으로 놓음

$$
\sum_n\frac{\textcolor{#3182f6}{\pi_k}\phi_{nk}}{f_n}+\lambda\textcolor{#3182f6}{\pi_k}=0
$$

↳ 양변에 $\pi_k\gt 0$ 곱함(해는 그대로)

$$
\textcolor{#3182f6}{N_k(\boldsymbol{\theta})}+\lambda\pi_k=0
$$

↳ $\frac{\pi_k\phi_{nk}}{f_n}=r_{nk}$의 합 = $N_k(\boldsymbol{\theta})$

$$
\textcolor{#3182f6}{\sum_k}N_k(\boldsymbol{\theta})+\lambda\textcolor{#3182f6}{\sum_k}\pi_k=0
$$

↳ 모든 성분 $k$에 대해 더함

$$
\textcolor{#3182f6}{N}+\lambda=0
$$

↳ $\sum_k N_k(\boldsymbol{\theta})=N$, $\sum_k\pi_k=1$ 대입

$$
\pi_k=\frac{N_k(\boldsymbol{\theta})}{\textcolor{#3182f6}{N}}
$$

↳ $\lambda=-N$을 3번째 식에 대입해 정리

$$
\pi_k^{(t+1)}=\frac{N_k(\boldsymbol{\theta}^{(t)})}{N}
$$

앞 표에서는 $N_1=7/6$, $N_2=5/6$을 관측 수 2로 나눠 새 혼합비 $(7/12,5/12)$를 얻어요.

**크기가 다른 묶음 합치기.** 같은 모수로 E-step을 한 두 묶음에서 첫 성분이 3점 중 2점, 7점 중 1점만큼 맡았다고 해 봐요. 따로 갱신하면 $2/3$과 $1/7$이에요. 합칠 때는 관측 한 점씩 같은 비중을 줘야 해요.

$$
\pi_1'=\frac{2+1}{3+7}=\frac3{10},\qquad \frac{2/3+1/7}{2}=\frac{17}{42}
$$

단순 평균은 작은 묶음에 너무 큰 비중을 줘요. 성분이 둘이면 나머지 혼합비는 $1-3/10=7/10$이에요.

각 점이 어느 성분에서 뽑혔는지를 변수로 직접 쓰면, 성분을 모를 때와 알 때의 우도는 어떻게 달라질까요?

**페이지 요약**

같은 모수로 계산한 책임도를 묶음마다 합친 뒤 전체 관측 수로 나눠요. $\sum_k N_k=N$이므로 혼합비 합은 1이에요.

*용어*

- **라그랑주 승수** — 혼합비의 합이 $1$이라는 제약식을 로그우도에 넣는 데 쓰는 공통 계수 $\lambda$예요.

*핵심 식*

- 제약을 넣은 목적식

  $$
  \widetilde L=L(\boldsymbol{\pi})+\lambda\left(\sum_j\pi_j-1\right)
  $$
- 혼합비 갱신

  $$
  \pi_k^{(t+1)}=\frac{N_k(\boldsymbol{\theta}^{(t)})}{N}
  $$

---

<a id="s2"></a>

## 잠재변수와 우도

<a id="s2-latent"></a>

### 어느 성분에서 뽑혔는지 어떻게 표현하나요?

*1118 수업 · L08 s5–6*

**정확히 말하면**

**관측값 $x_n$을 생성한 숨은 성분 번호 $z_n$을 잠재변수(latent variable)라고 하며, 원핫 열벡터 $\mathbf z_n$으로 쓰면 선택 확률을 $p(\mathbf z_n\mid\boldsymbol{\theta})=\prod_{j=1}^K\pi_j^{(\mathbf z_n)_j}$로 묶을 수 있어요.**

**[예시 설정] 두 가우시안 모형 ($\mu=0$, $\sigma^2=1, 4$, $\pi=\frac12$)**

<details><summary>설명 보기</summary>

성분 1·2의 평균은 모두 $0$, 분산은 각각 $1, 4$이고 관측 전 선택 확률은 $\pi_1=\pi_2=\frac12$예요.

</details>

GMM은 점 $x_n$을 만들 때 기록되지 않는 **잠재변수** $z_n$을 먼저 고른 뒤 값을 뽑아요. 1102 PCA의 $\mathbf z_n=\mathbf B^\top\mathbf x_n$은 $\mathbf x_n$에서 계산하는 연속 좌표였지만, 여기 $z_n$은 $x_n$보다 먼저 정해지고 기록되지 않는 이산 성분 번호예요.

1. **성분 번호 선택.** $z_n\in\{1,\ldots,K\}$에서 $\Pr(z_n=k\mid\boldsymbol{\theta})=\pi_k$로 골라요($\pi_k\ge 0$, $\sum_k\pi_k=1$).
2. **선택된 성분에서 점 생성.** $z_n=k$이면 $k$번째 가우시안에서 $x_n$을 뽑아요.

선택된 자리만 $1$인 **원핫**(one-hot) 열벡터 $\mathbf z_n$을 쓰면, 모든 $\pi_j\gt 0$일 때 지수가 $1$인 항 하나만 남아 선택 확률이 곱으로 표현돼요.

$$
p(\mathbf z_n\mid\boldsymbol{\theta})=\prod_{j=1}^K\pi_j^{(\mathbf z_n)_j}
$$

앞 예시에서 $\mathbf z_n=(0,1)^\top$이면 성분 2를 골랐어요. 선택 확률은 $\pi_1^0\pi_2^1=\pi_2=1/2$예요.

선택 번호 $z_n$이 기록되지 않고 $x_n$만 남았을 때, 숨은 생성 경로들은 관측 밀도에 어떻게 합쳐질까요?

**페이지 요약**

GMM은 혼합비 $\pi_k$로 숨은 잠재변수 $z_n$을 고른 뒤 해당 가우시안에서 $x_n$을 뽑으며, 원핫 벡터 $\mathbf z_n$으로 선택 확률을 하나의 곱으로 써요.

*용어*

- **잠재변수** — 관측값을 생성한 성분의 선택 번호예요.
- **원핫** — 선택된 성분의 자리만 $1$인 열벡터예요.

*핵심 식*

- 원핫 상태의 확률 (혼합비가 양수일 때)

  $$
  p(\mathbf z_n\mid\boldsymbol{\theta})=\prod_{j=1}^K\pi_j^{(\mathbf z_n)_j}
  $$

---

<a id="s2-marginal"></a>

### 성분을 모를 때는 왜 더하나요?

*1118 수업 · L08 s8*

**정확히 말하면**

**결합 밀도는 선택 확률과 조건부 밀도의 곱 $p(x_n,z_n=k\mid\boldsymbol{\theta})=\pi_k\phi_{nk}$이고, 성분을 모를 때는 배타적인 모든 성분 경로를 더하는 주변화(marginalization)로 관측 밀도 $p(x_n\mid\boldsymbol{\theta})=\sum_{k=1}^K\pi_k\phi_{nk}$를 얻어요.**

**[예시 설정] 첫 점 $x_1=0$과 두 가우시안 ($\mu=0$, $\sigma^2=1, 4$, $\pi=\frac12$)**

<details><summary>설명 보기</summary>

평균 위치에서 가우시안 밀도 높이는 $1/(c\sigma)$이므로 성분 1($\sigma=1$)은 $1/c$, 성분 2($\sigma=2$)는 $1/(2c)$예요.

</details>

원주율 $\pi$를 혼합비 $\pi_k$와 헷갈리지 않게 $c=\sqrt{2\pi}$로 묶고, $x_1=0$에서 점만 기록했을 때와 성분 2까지 기록했을 때의 밀도를 비교해요.

| 기록 | 성분 1의 기여 | 성분 2의 기여 | 밀도 |
|---|---|---|---|
| $x_1=0$ | $1/(2c)$ | $1/(4c)$ | $3/(4c)$ |
| $x_1=0,\ z_1=2$ | 해당 없음 | $1/(4c)$ | $1/(4c)$ |

성분 2의 기록이 있다면 그 경로의 결합 밀도 $1/(4c)$만 읽어요. 기록이 사라지면 두 경로를 더해 $3/(4c)$를 얻어요. 이때 둘째 성분의 [책임도](#s1-responsibility)는 두 값의 비 $1/3$이에요.

**관측이 두 개라면?** 독립인 두 점의 가중 밀도가 각각 $(a,b)=(0.1,0.2)$, $(c',d)=(0.3,0.4)$라면 각 점에서 성분을 하나씩 고르는 경로는 네 개예요.

$$
\begin{aligned} (a+b)(c'+d)&=ac'+ad+bc'+bd\\ &=0.03+0.04+0.06+0.08=0.21 \end{aligned}
$$

왼쪽은 점마다 성분을 더한 뒤 곱한 값이고 오른쪽은 경로 $(1,1),(1,2),(2,1),(2,2)$의 우도를 더한 값이에요. 분배법칙 때문에 두 계산이 같아요.

성분 번호를 모를 때와 알 때의 밀도 차이는 $N$개 관측의 로그우도 식을 어떻게 바꿔 놓을까요?

**페이지 요약**

결합 밀도는 $\pi_k\phi_{nk}$이고, 성분을 모를 때는 모든 성분 경로를 더하는 주변화로 관측 밀도 $\sum_k\pi_k\phi_{nk}$를 구해요.

*용어*

- **결합 밀도** — 성분 선택 확률과 그 성분에서의 조건부 밀도를 곱한 값이에요.
- **주변화** — 숨은 성분 번호의 모든 경우를 더해 관측값의 밀도를 구하는 연산이에요.

*핵심 식*

- 결합

  $$
  p(x_n,z_n=k\mid\boldsymbol{\theta})=\pi_k\phi_{nk}
  $$
- 주변화

  $$
  p(x_n\mid\boldsymbol{\theta})=\sum_{k=1}^K\pi_k\phi_{nk}
  $$

---

<a id="s2-complete-data"></a>

### 성분을 아는 순간 로그 안의 합이 왜 사라지나요?

*1118 수업 · L08 s7–8*

**정확히 말하면**

**관측 데이터($\mathbf X$)의 로그우도는 $\log$ 안에 성분 합이 남아 파라미터가 얽히지만, 성분 번호까지 아는 완전 데이터($\mathbf X,\mathbf z$)는 점마다 단일 결합 밀도만 남아 $\log\pi_{z_n}+\log\phi_{n,z_n}$으로 갈라져요.**

[앞의 첫 점](#s2-marginal)에서 $\log p(x_1)=\log(3/(4c))$, $\log p(x_1,z_1=2)=\log(1/(4c))$예요. 빼면 로그 안에서는 나눗셈이 돼요.

$$
\log p(x_1)-\log p(x_1,z_1=2)=\log 3=-\log r_{12}
$$

선택한 경로의 책임도가 작을수록 이 차이가 커져요. 로그 밑이 2라면 차이도 $\log_2 3$으로 써요. 독립인 여러 관측에서는 점마다 계산한 로그를 더해요.

$$
\log p(\mathbf X\mid\boldsymbol{\theta})=\sum_{n=1}^N\log\!\left(\sum_{k=1}^K\pi_k\phi_{nk}\right)
$$

성분이 기록되면 점마다 그 번호 $z_n$에 해당하는 곱 하나만 남아요.

$$
\log p(\mathbf X,\mathbf z\mid\boldsymbol{\theta})=\log\prod_{n=1}^N\pi_{z_n}\phi_{n,z_n}
$$

↳ 독립인 각 쌍의 결합 밀도 곱($\pi_{z_n}\phi_{n,z_n}\gt 0$)

$$
\hphantom{\log p(\mathbf X,\mathbf z\mid\boldsymbol{\theta})}=\textcolor{#3182f6}{\sum_{n=1}^N\log}(\pi_{z_n}\phi_{n,z_n})
$$

↳ 곱의 로그를 관측별 합으로 변환

$$
\hphantom{\log p(\mathbf X,\mathbf z\mid\boldsymbol{\theta})}=\sum_{n=1}^N\textcolor{#3182f6}{[\log\pi_{z_n}+\log\phi_{n,z_n}]}
$$

↳ 한 관측 안의 곱을 두 로그의 합으로 분리

일반적으로 $p(x,z)=p(x)p(z\mid x)$예요. 이 식에 로그를 취하면 관측·완전 로그우도의 차이를 언제든 복원할 수 있어요.

$$
\log p(x)-\log p(x,z)=-\log p(z\mid x)
$$

양쪽 밀도가 양수이고 로그 밑이 1보다 크면 오른쪽은 항상 0 이상이에요. 따라서 특정 경로의 로그우도가 모든 경로를 합한 관측 로그우도보다 크게 나오면 합산 순서와 뺄셈 방향을 다시 확인해요.

실제로는 성분 번호 $\mathbf z$가 숨겨져 있는데, 완전 데이터 로그우도를 실제 EM 최적화에 쓰려면 어떻게 평균을 낼까요?

**페이지 요약**

관측 로그우도는 모든 경로를 합친 뒤 로그를 취해요. 선택된 경로의 완전 로그우도를 빼면 그 경로의 사후확률에 음의 로그를 취한 값이 돼요.

*용어*

- **관측 데이터** — 점들만 기록한 데이터예요.
- **완전 데이터** — 각 점과 그 점을 생성한 성분 번호까지 담은 데이터예요.

*핵심 식*

- 관측 로그우도

  $$
  \log p(\mathbf X\mid\boldsymbol{\theta})=\sum_{n=1}^N\log\!\left(\sum_{k=1}^K\pi_k\phi_{nk}\right)
  $$
- 완전 로그우도에서 관측별 항

  $$
  \log(\pi_{z_n}\phi_{n,z_n})
  $$

---

<a id="s3"></a>

## 요약 · 예고

<a id="s3-cheatsheet"></a>

### 혼합비 갱신과 두 로그우도

| 상황 | 쓸 식 | 확인할 조건 |
|---|---|---|
| 혼합비 한 번 갱신 | $N_k=\sum_n r_{nk}(\boldsymbol{\theta}^{(t)})$<br>$\pi_k^{(t+1)}=N_k/N$ | 이전 모델로 책임도 고정, 행 합 $=1$. |
| 점 하나만 관측 | $p(x_n\mid\boldsymbol{\theta})=\sum_k\pi_k\phi_{nk}$ | 모든 숨은 성분을 더한 뒤 로그. |
| 점과 성분 번호 관측 | $p(x_n,z_n=k\mid\boldsymbol{\theta})=\pi_k\phi_{nk}$ | 선택된 성분 하나의 결합 밀도에 로그. |

미리 정한 작은 기준값 $\varepsilon\gt 0$에 대해 연속된 두 모델의 관측 로그우도 변화량이 아래 조건을 만족하면 반복을 멈춰요.

$$
\bigl|L(\boldsymbol{\theta}^{(t)})-L(\boldsymbol{\theta}^{(t-1)})\bigr|\lt\varepsilon
$$

**주의.** 이 조건은 로그우도 변화량만 판정하므로 출발점을 바꾸면 다른 국소 해에 도달할 수 있어요.

---

<a id="s3-next"></a>

### 다음 수업에서 풀 질문

- 성분 번호를 관측하지 못했다면, 완전 데이터 로그우도를 사후확률로 평균 낸 Q 함수를 어떻게 만들까요?
- EM을 반복하면 관측 로그우도가 감소하지 않아요. 그 이유를 ELBO와 KL 발산으로 증명하는 부분이 이어져요.

---

<a id="s3-links"></a>

### 확인문제와 관련 자료

**복습문제 v2** · [문제지 PDF](../복습문제v2_1118_Latent_EM-문제.pdf) · [문제해설 HTML](../문제해설v2_1118_Latent_EM.html)

| 문항 | 본문 다시 보기 | 풀이 확인 |
|---|---|---|
| [1번](../복습문제v2_1118_Latent_EM-문제.pdf#page=1) | [책임도 표](#s1-responsibility) | [1번 해설](../문제해설v2_1118_Latent_EM.html#p1) |
| [2번](../복습문제v2_1118_Latent_EM-문제.pdf#page=2) | [묶음별 표본 수](#s1-weight-constraint) | [2번 해설](../문제해설v2_1118_Latent_EM.html#p2) |
| [3번](../복습문제v2_1118_Latent_EM-문제.pdf#page=3) | [성분 번호와 우도](#s2-latent) | [3번 해설](../문제해설v2_1118_Latent_EM.html#p3) |
| [4번](../복습문제v2_1118_Latent_EM-문제.pdf#page=4) | [잠재 경로](#s2-marginal) | [4번 해설](../문제해설v2_1118_Latent_EM.html#p4) |
| [5번](../복습문제v2_1118_Latent_EM-문제.pdf#page=5) | [로그 안의 항](#s2-complete-data) | [5번 해설](../문제해설v2_1118_Latent_EM.html#p5) |

- [1118 확인문제 2개](../확인문제_1118_Latent_Variable_EM.html)
- [1116 정리노트 · E-step과 M-step](../../1116/정리노트_1116_EM_Algorithm.html#s1-em-steps)
- [추가 강의 · 통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)
- [추가 강의 · 통계적 추론 2](../../../강의노트/추가%20강의/eli5_lecture11_statistical_inference_part2.html)
- [추가 강의 · 통계적 추론 3](../../../강의노트/추가%20강의/eli5_lecture12_statistical_inference_part3.html)

---

출처 · 정방철 교수님 머신러닝기초 Lecture07–08 및 1118 수업 · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* (2020) 11장.
