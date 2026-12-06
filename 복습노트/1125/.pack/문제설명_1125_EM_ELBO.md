# 머신러닝기초 복습 1125 문제설명

주어진 조건을 읽고, 첫 줄을 쓰고, 이유를 따라가며 답을 확인해요.

문제의 첫 줄부터 검산까지 설명해요.

**목차**

- [문항별 설명](#problems)
  - [P1. 관측 하나의 책임도와 새 혼합비 구하기](#p1)
  - [P2. 표의 책임도로 평균 갱신하기](#p2)
  - [P3. 결합 밀도에서 사후확률, ELBO, KL 발산 계산하기](#p3)
  - [P4. 항등식으로 KL 발산을 구하고 E-step의 q 고르기](#p4)
  - [P5. EM 한 바퀴에서 로그우도가 커지는지 확인하기](#p5)
  - [P6. 분산을 줄일 때 책임도가 굳는 과정 계산하기](#p6)
  - [P7. 하드 배정과 소프트 배정의 평균 갱신 비교하기](#p7)

<a id="problems"></a>

## 문항별 설명

<a id="p1"></a>

### P1. 관측 하나의 책임도와 새 혼합비 구하기

자작 p1 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=1)

#### 주어진 조건

성분 $2$개짜리 GMM에 관측 하나 $x_1$을 맞추고 있어요. 평균과 분산은 고정해서 성분 밀도는 $\phi_{11}=\frac34$, $\phi_{12}=\frac14$로 정해져 있어요. 현재 혼합비는 $\pi_1^{(t)}=\pi_2^{(t)}=\frac12$이에요. 미지수는 새 혼합비 $\pi_1,\pi_2$뿐이고 $\pi_k\gt0$, $\pi_1+\pi_2=1$을 만족해요. $\log$는 자연로그예요.

$$
r_{1k}^{(t)}=\frac{\pi_k^{(t)}\phi_{1k}}{\pi_1^{(t)}\phi_{11}+\pi_2^{(t)}\phi_{12}}
$$

$$
Q_1(\boldsymbol\pi\mid\boldsymbol\pi^{(t)})=\sum_{k=1}^{2}r_{1k}^{(t)}\log\bigl(\pi_k\phi_{1k}\bigr)
$$

$a,b\gt0$이고 $a+b=1$이면 $a\log\pi_1+b\log\pi_2$는 $\pi_1=a$, $\pi_2=b$에서 가장 커요. 이 사실은 증명 없이 써도 돼요.

#### 구할 것

- (a) 책임도 $r_{11}^{(t)}$, $r_{12}^{(t)}$를 구해 보세요. $Q_1$을 $A\log\pi_1+B\log\pi_2+C$ 꼴로 쓸 때 $A$와 $B$를 구해 보세요. $C$는 $\boldsymbol\pi$와 무관한 상수라서 구하지 않아도 돼요.
- (b) (a)의 결과로 $Q_1$을 최대화하는 새 혼합비 $\boldsymbol\pi^{(t+1)}$을 구해 보세요. 최대화하는 동안 책임도를 다시 계산하지 않는 이유를 한 문장으로 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 난이도 1 문항 형식(공식 한 번 적용 뒤 한 문장 설명)에 맞춘 자작 문제예요. 수업 Lecture08 s9의 Q 함수 정의와 두 $\boldsymbol\theta$의 역할 구분, 정리노트의 "Q 함수의 두 θ"에 기대요.

</details>

#### 풀이 목표

(a) 현재 혼합비 $\left(\frac12,\frac12\right)$로 관측 $x_1$의 책임도(responsibility)를 구하고, 그 값을 가중치로 넣은 $Q_1$에서 $\log\pi_1$, $\log\pi_2$ 앞의 수 $A$, $B$를 읽어요.

(b) 주어진 사실로 $Q_1$을 가장 크게 만드는 새 혼합비를 구하고, 그동안 책임도를 다시 계산하지 않는 이유를 한 문장으로 말해요.

상황으로 보면, 먼저 "지금 생각으로는 이 점이 어느 성분일까"를 비율로 적어 두고(E-step), 그 비율은 그대로 둔 채 혼합비만 다시 골라요(M-step).

#### 풀이 단서

$Q_1$ 안에는 혼합비가 두 자리에 있어요. 가중치 $r_{1k}^{(t)}$ 속의 $\boldsymbol\pi^{(t)}$는 **고정값**이고, 로그 안의 $\boldsymbol\pi$가 **미지수**예요([Q 함수의 두 θ](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-q-function)). 그래서 책임도를 숫자로 바꾼 뒤에는 로그 안만 보면 돼요.

곱의 로그는 $\log(\pi_k\phi_{1k})=\log\pi_k+\log\phi_{1k}$로 쪼개져요. 밀도 $\phi_{1k}$는 고정이라 $\log\phi_{1k}$가 든 항은 상수 $C$로 모여요. 문제에 주어진 사실은 계수의 합이 $1$일 때만 쓸 수 있으니 $A+B=1$인지 확인해요.

#### 첫 단계

책임도의 분자 두 개를 만들어요. $\pi_1^{(t)}\phi_{11}=\frac12\cdot\frac34=\frac38$, $\pi_2^{(t)}\phi_{12}=\frac12\cdot\frac14=\frac18$이고 분모는 두 수의 합 $\frac12$이에요.

#### 핵심 풀이

#### (a) 책임도와 A, B

분자를 분모 $\frac12$로 나눠요.

$$
r_{11}^{(t)}=\frac{3/8}{1/2}=\frac34,\qquad r_{12}^{(t)}=\frac{1/8}{1/2}=\frac14
$$

이 두 수를 가중치로 넣고 로그를 쪼개요.

$$
Q_1=\tfrac34\log\bigl(\tfrac34\pi_1\bigr)+\tfrac14\log\bigl(\tfrac14\pi_2\bigr)
$$

↳ 책임도와 밀도 대입

$$
\hphantom{Q_1}=\tfrac34\log\pi_1+\tfrac14\log\pi_2+C
$$

↳ 곱의 로그 = 로그의 합

$C=\frac34\log\frac34+\frac14\log\frac14$은 $\boldsymbol\pi$가 없는 상수예요. 계수를 읽으면 $A=\frac34$, $B=\frac14$이고 책임도와 같은 수예요.

#### (b) 새 혼합비와 이유

$A+B=1$이고 둘 다 양수라서 주어진 사실을 $a=\frac34$, $b=\frac14$로 쓸 수 있어요. 상수 $C$는 어느 $\boldsymbol\pi$에서나 같은 값이라 최대점을 바꾸지 않아요.

$$
\boldsymbol\pi^{(t+1)}=\left(\tfrac34,\tfrac14\right)
$$

이유: 책임도 $\frac34$, $\frac14$은 고정된 현재 값 $\boldsymbol\pi^{(t)}$로만 계산한 수라서, 로그 안의 $\boldsymbol\pi$를 움직이는 동안에는 상수로 남아요.

#### 최종 답

(a) $(r_{11}^{(t)},r_{12}^{(t)})=\left(\frac34,\frac14\right)$이고 $A=\frac34$, $B=\frac14$이에요.

(b) $\boldsymbol\pi^{(t+1)}=\left(\frac34,\frac14\right)$이에요. 책임도는 고정된 $\boldsymbol\pi^{(t)}$로 계산한 상수이고 최대화 변수는 로그 안의 $\boldsymbol\pi$뿐이라 다시 계산하지 않아요.

#### 답 확인

#### (a) 합이 1인지

$\frac34+\frac14=1$로 책임도의 합이 $1$이에요. $A+B$도 $1$이라 (b)에서 주어진 사실을 쓸 조건이 맞아요.

#### (b) 다른 후보와 비교

혼합비 항 $\frac34\log\pi_1+\frac14\log\pi_2$는 $\left(\frac34,\frac14\right)$에서 약 $-0.562$, $\left(\frac12,\frac12\right)$에서 약 $-0.693$, $\left(\frac9{10},\frac1{10}\right)$에서 약 $-0.655$예요. $\left(\frac34,\frac14\right)$이 가장 커요.

#### 주의할 점

새 혼합비 $\left(\frac34,\frac14\right)$을 구한 뒤 그 값으로 책임도를 곧바로 다시 계산해 $Q_1$에 넣으면 안 돼요. 그러면 가중치가 $\left(\frac9{10},\frac1{10}\right)$으로 바뀌어 다른 함수 $Q_1(\boldsymbol\pi\mid\boldsymbol\pi^{(t+1)})$이 돼요. 한 번의 M-step 안에서는 가중치가 $\left(\frac34,\frac14\right)$ 그대로예요.

**페이지 요약**

#### 떠올릴 개념·공식

$Q_1=\sum_k r_{1k}^{(t)}\log(\pi_k\phi_{1k})$에서 가중치는 $\boldsymbol\pi^{(t)}$로 계산한 상수, 로그 안의 $\boldsymbol\pi$만 변수예요.

#### 첫 줄

분자 $\frac12\cdot\frac34=\frac38$, $\frac12\cdot\frac14=\frac18$과 분모 $\frac12$을 만들어요.

#### 최종 답

(a) 책임도 $\left(\frac34,\frac14\right)$, $A=\frac34$, $B=\frac14$이에요.

(b) $\boldsymbol\pi^{(t+1)}=\left(\frac34,\frac14\right)$이고, 책임도는 $\boldsymbol\pi^{(t)}$로 계산한 상수예요.

#### 검산

$A+B=1$이고, $\left(\frac34,\frac14\right)$에서 혼합비 항이 약 $-0.562$로 가장 커요.

#### 조건·구분

M-step 안에서는 책임도를 다시 계산하지 않아요.

#### 출제 근거

중간고사의 난이도 1 문항 형식(공식 한 번 적용 뒤 한 문장 설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s9. 관련 정리노트: [Q 함수의 두 θ](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-q-function)

#### 용어

- **Q 함수(Q function)** — 현재 파라미터로 계산한 사후확률을 가중치로 써서 완전 데이터 로그우도를 평균 낸 함수예요.
- **책임도(responsibility) $r_{1k}^{(t)}$** — 현재 파라미터에서 관측 $x_1$이 성분 $k$에서 나왔을 사후확률이에요. M-step에서는 상수예요.
- **혼합비(mixing weight) $\pi_k$** — 관측을 보기 전 성분 $k$가 선택될 확률이에요. 합이 $1$이에요.

---

<a id="p2"></a>

### P2. 표의 책임도로 평균 갱신하기

자작 p2 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=2)

#### 주어진 조건

$1$차원 관측 $3$개에 성분 $2$개짜리 GMM을 맞춰요. 두 성분의 분산은 $1$로 고정해요. 책임도 $r_{nk}$는 E-step에서 이미 계산한 고정된 수이고, 관측과 책임도는 다음 표와 같아요.

$Q$ 함수에서 $\mu_1$이 들어 있는 항만 모으면 아래 $J(\mu_1)$이에요. $Q$의 나머지 항에는 $\mu_1$이 없어요.

$$
J(\mu_1)=-\frac12\sum_{n=1}^{3}r_{n1}(x_n-\mu_1)^2
$$

$N_k$는 성분 $k$의 책임도 합이에요. 같은 방법으로 얻는 일반 갱신식은 그 아래 식이고, (b)에서 $\mu_2$를 구할 때 유도 없이 써도 돼요.

$$
N_k=\sum_{n=1}^{3}r_{nk}
$$

$$
\mu_k=\frac{1}{N_k}\sum_{n=1}^{3}r_{nk}x_n
$$

#### 구할 것

- (a) $N_1$, $N_2$를 구해 보세요. 표의 값을 넣어 $J(\mu_1)$을 $\mu_1$의 식으로 쓰고 $\dfrac{dJ}{d\mu_1}$을 구해 보세요.
- (b) (a)의 도함수를 $0$으로 놓아 $\mu_1$을 구하고, 갱신식으로 $\mu_2$를 구해 보세요. $\mu_1$을 구할 때 $\mu_2$의 값이 필요 없었던 이유를 한 문장으로 설명해 보세요.

| $n$ | $x_n$ | $r_{n1}$ | $r_{n2}$ |
|---|---|---|---|
| $1$ | $0$ | $1$ | $0$ |
| $2$ | $1$ | $\frac12$ | $\frac12$ |
| $3$ | $4$ | $0$ | $1$ |

<details><summary>원문 보기</summary>

중간고사의 "목적식에 수치를 넣고 미분해 추정량 구하기" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s10–11의 GMM Q 함수와 분리, 정리노트의 "GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요"에 기대요.

</details>

#### 풀이 목표

(a) 표의 책임도를 열로 더해 $N_1$, $N_2$를 구하고, $J(\mu_1)$에 표의 값을 넣어 $\mu_1$의 식으로 쓴 뒤 미분해요.

(b) 그 도함수를 $0$으로 놓아 $\mu_1$을 구하고, 주어진 갱신식으로 $\mu_2$를 구하고, $\mu_1$을 구할 때 $\mu_2$가 필요 없었던 이유를 한 문장으로 말해요.

상황으로 보면, 긴 덧셈식에서 "내 이름이 적힌 항"만 골라내는 일이에요. $\mu_1$이 적힌 항만 모은 것이 $J(\mu_1)$이에요.

#### 풀이 단서

기호 배역은 **고정값** $x_n$, $r_{nk}$, **미지수** $\mu_1$, $\mu_2$예요. 책임도는 E-step에서 이미 계산한 수라서 미분할 때 상수로 취급해요.

$Q$에서는 성분에 대한 합이 로그 바깥에 있어서 $\mu_1$이 든 항과 $\mu_2$가 든 항이 서로 다른 덧셈 항이에요([GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-gmm-q)). 미분에 쓰는 사실은 하나예요. $-\frac12(x_n-\mu_1)^2$을 $\mu_1$로 미분하면 $x_n-\mu_1$이에요.

#### 첫 단계

책임도를 열로 더해요. $N_1=1+\frac12+0=\frac32$, $N_2=0+\frac12+1=\frac32$이에요.

#### 핵심 풀이

#### (a) J에 수치 넣고 미분

$J(\mu_1)$의 세 항에 표의 값을 넣어요. $r_{31}=0$이라 $x_3=4$의 항은 사라져요.

| $n$ | $r_{n1}$ | $(x_n-\mu_1)^2$ | 미분한 항 $r_{n1}(x_n-\mu_1)$ |
|---|---|---|---|
| $1$ | $1$ | $(0-\mu_1)^2$ | $-\mu_1$ |
| $2$ | $\frac12$ | $(1-\mu_1)^2$ | $\frac12(1-\mu_1)$ |
| $3$ | $0$ | $(4-\mu_1)^2$ | $0$ |

$$
J(\mu_1)=-\tfrac12\left[\mu_1^2+\tfrac12(1-\mu_1)^2\right]
$$

표의 마지막 열을 더하면 도함수예요.

$$
\frac{dJ}{d\mu_1}=-\mu_1+\tfrac12(1-\mu_1)=\tfrac12-\tfrac32\mu_1
$$

#### (b) 두 평균과 이유

도함수를 $0$으로 놓으면 $\frac12=\frac32\mu_1$이라 $\mu_1=\frac13$이에요. 한 번 더 미분하면 $-\frac32\lt0$이라 이 점이 최댓점이에요.

$\mu_2$는 갱신식에 성분 $2$의 책임도를 넣어요.

$$
\mu_2=\frac{0\cdot0+\frac12\cdot1+1\cdot4}{3/2}=\frac{9/2}{3/2}=3
$$

이유: $\mu_1$이 든 항을 모은 $J(\mu_1)$에는 $\mu_2$가 없고 책임도는 이미 정해진 상수라서, $\mu_2$를 몰라도 $\mu_1$을 구할 수 있어요.

#### 최종 답

(a) $N_1=N_2=\frac32$, $J(\mu_1)=-\frac12\left[\mu_1^2+\frac12(1-\mu_1)^2\right]$, $\dfrac{dJ}{d\mu_1}=\frac12-\frac32\mu_1$이에요.

(b) $\mu_1=\frac13$, $\mu_2=3$이에요. $\mu_1$이 든 항에는 $\mu_2$가 없고 책임도가 상수이기 때문에 $\mu_2$의 값이 필요 없어요.

#### 답 확인

#### (a) 계수와 유효 관측 수

도함수에서 $\mu_1$의 계수 $-\frac32$는 $-N_1$과 같아요. 책임도의 합 $1+\frac12$이 그대로 계수가 된 것이라 맞아요.

#### (b) 갱신식과 비교

갱신식으로 $\mu_1$을 구해도 $\frac{1\cdot0+\frac12\cdot1+0\cdot4}{3/2}=\frac{1/2}{3/2}=\frac13$로 같아요. $\mu_2=3$은 $x_2=1$과 $x_3=4$ 사이에서 책임도가 큰 $4$ 쪽에 있어요.

#### 주의할 점

평균을 구할 때 관측 수 $N=3$으로 나누면 틀려요. $\mu_1=\frac{1/2}{3}=\frac16$이 아니라 유효 관측 수 $N_1=\frac32$로 나눈 $\frac13$이에요. 책임도가 $0$인 $x_3=4$는 $\mu_1$에 전혀 들어가지 않아요.

**페이지 요약**

#### 떠올릴 개념·공식

$Q$에서 $\mu_1$이 든 항은 $J(\mu_1)=-\frac12\sum_n r_{n1}(x_n-\mu_1)^2$뿐이에요. 책임도는 상수예요.

#### 첫 줄

$N_1=1+\frac12+0=\frac32$, $N_2=0+\frac12+1=\frac32$을 구해요.

#### 최종 답

(a) $N_1=N_2=\frac32$, $\dfrac{dJ}{d\mu_1}=\frac12-\frac32\mu_1$이에요.

(b) $\mu_1=\frac13$, $\mu_2=3$이고, $J(\mu_1)$에 $\mu_2$가 없어서 따로 구할 수 있어요.

#### 검산

갱신식으로도 $\mu_1=\frac{1/2}{3/2}=\frac13$이에요.

#### 조건·구분

나누는 수는 $N$이 아니라 $N_k$예요.

#### 출제 근거

중간고사 형식(목적식에 수치를 넣고 미분해 추정량 구하기)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s10–11. 관련 정리노트: [GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-gmm-q)

#### 용어

- **유효 관측 수 $N_k$** — 성분 $k$가 모든 관측에서 받은 책임도의 합이에요. 정수가 아니어도 돼요.
- **M-step** — 책임도를 고정한 채 $Q$를 파라미터에 대해 최대화하는 단계예요.
- **책임도 가중 평균** — 관측값에 책임도를 곱해 더한 뒤 $N_k$로 나눈 값이에요.

---

<a id="p3"></a>

### P3. 결합 밀도에서 사후확률, ELBO, KL 발산 계산하기

자작 p3 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=3)

#### 주어진 조건

성분 $3$개짜리 혼합모델과 관측 하나 $x$가 있어요. 파라미터 $\boldsymbol\theta$는 고정이고, 결합 밀도는 아래와 같아요. $\log$는 자연로그예요.

$$
p(x,z{=}1\mid\boldsymbol\theta)=\tfrac14
$$

$$
p(x,z{=}2\mid\boldsymbol\theta)=\tfrac18
$$

$$
p(x,z{=}3\mid\boldsymbol\theta)=\tfrac18
$$

$z$에 대한 분포 $q$의 ELBO와 KL 발산은 다음과 같이 정의해요. $q(k)=0$인 항은 합에서 빼요.

$$
\mathrm{ELBO}(q)=\sum_{k}q(k)\log\frac{p(x,z{=}k\mid\boldsymbol\theta)}{q(k)}
$$

$$
D_{\mathrm{KL}}(q)=\sum_{k}q(k)\log\frac{q(k)}{p(z{=}k\mid x,\boldsymbol\theta)}
$$

#### 구할 것

- (a) $p(x\mid\boldsymbol\theta)$와 사후확률 $p(z{=}k\mid x,\boldsymbol\theta)$ $(k=1,2,3)$를 구해 보세요. $\log p(x\mid\boldsymbol\theta)$를 $\log2$로 나타내 보세요.
- (b) $q_A=(1,0,0)$의 $\mathrm{ELBO}$와 $D_{\mathrm{KL}}$을 $\log2$로 나타내 보세요. 두 값의 합이 (a)의 $\log p(x\mid\boldsymbol\theta)$와 같은지 확인해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "계산 뒤 확인" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s12–14의 ELBO 항등식, 정리노트의 "q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?"에 기대요.

</details>

#### 풀이 목표

(a) 세 결합 밀도로 $p(x\mid\boldsymbol\theta)$와 사후확률을 구하고, 로그우도를 $\log2$로 나타내요.

(b) $q_A=(1,0,0)$의 ELBO와 KL 발산을 계산해 합이 (a)의 로그우도와 같은지 확인해요.

상황으로 보면, 천장(로그우도)은 그대로 있고 짐작 $q$에 따라 바닥(ELBO)이 정해져요. 바닥과 천장 사이의 틈이 KL 발산이에요.

#### 풀이 단서

기호 배역은 **고정값** 결합 밀도 $\frac14,\frac18,\frac18$, **주어진 분포** $q_A$예요. 결합 밀도를 모두 더하면 $p(x\mid\boldsymbol\theta)$이고, 각각을 그 합으로 나누면 사후확률이에요.

두 정의는 로그 안에 넣는 수가 달라요. ELBO에는 결합 밀도, KL 발산에는 사후확률이 들어가요. 어떤 $q$를 골라도 두 값의 합은 로그우도예요([로그우도 = ELBO + KL](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-elbo-identity)).

#### 첫 단계

결합 밀도를 더해요. $p(x\mid\boldsymbol\theta)=\frac14+\frac18+\frac18=\frac12$이에요.

#### 핵심 풀이

#### (a) 사후확률과 로그우도

결합 밀도를 $\frac12$로 나누면 사후확률이에요.

| $k$ | 결합 밀도 | 결합 ÷ $\frac12$ | 사후확률 |
|---|---|---|---|
| $1$ | $\frac14$ | $\frac{1/4}{1/2}$ | $\frac12$ |
| $2$ | $\frac18$ | $\frac{1/8}{1/2}$ | $\frac14$ |
| $3$ | $\frac18$ | $\frac{1/8}{1/2}$ | $\frac14$ |

로그우도는 $\log p(x\mid\boldsymbol\theta)=\log\frac12=-\log2$예요.

#### (b) q_A의 ELBO와 KL 발산

$q_A=(1,0,0)$은 $q_A(2)=q_A(3)=0$이라 $k=1$ 항 하나만 남아요. ELBO에는 결합 밀도 $\frac14$, KL 발산에는 사후확률 $\frac12$을 넣어요.

$$
\mathrm{ELBO}(q_A)=1\cdot\log\frac{1/4}{1}=-2\log2
$$

$$
D_{\mathrm{KL}}(q_A)=1\cdot\log\frac{1}{1/2}=\log2
$$

합은 $-2\log2+\log2=-\log2$로 (a)의 $\log p(x\mid\boldsymbol\theta)$와 같아요.

#### 최종 답

(a) $p(x\mid\boldsymbol\theta)=\frac12$, 사후확률은 $\left(\frac12,\frac14,\frac14\right)$, $\log p(x\mid\boldsymbol\theta)=-\log2$예요.

(b) $\mathrm{ELBO}(q_A)=-2\log2$, $D_{\mathrm{KL}}(q_A)=\log2$이고 합은 $-\log2$로 $\log p(x\mid\boldsymbol\theta)$와 같아요.

#### 답 확인

#### (a) 사후확률의 합

$\frac12+\frac14+\frac14=1$이에요.

#### (b) 부호와 크기

$D_{\mathrm{KL}}(q_A)=\log2$는 양수이고, $\mathrm{ELBO}(q_A)=-2\log2$는 로그우도 $-\log2$보다 작아요. ELBO가 하한이라는 사실과 맞아요.

#### 주의할 점

KL 발산의 분모에 사후확률 대신 결합 밀도를 넣으면 틀려요. $q_A$에서 $\log\frac{1}{1/4}=2\log2$가 나오는데, 그러면 합이 $0$이 되어 $-\log2$와 맞지 않아요. ELBO에는 결합 밀도, KL 발산에는 사후확률이 들어가요.

**페이지 요약**

#### 떠올릴 개념·공식

결합 밀도의 합이 $p(x\mid\boldsymbol\theta)$, 결합 밀도를 그 합으로 나눈 값이 사후확률이에요. $\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q)+D_{\mathrm{KL}}(q)$예요.

#### 첫 줄

$p(x\mid\boldsymbol\theta)=\frac14+\frac18+\frac18=\frac12$을 구해요.

#### 최종 답

(a) $p(x\mid\boldsymbol\theta)=\frac12$, 사후확률 $\left(\frac12,\frac14,\frac14\right)$, 로그우도 $-\log2$예요.

(b) $\mathrm{ELBO}(q_A)=-2\log2$, $D_{\mathrm{KL}}(q_A)=\log2$, 합 $-\log2$예요.

#### 검산

사후확률의 합이 $1$이고, ELBO가 로그우도보다 작아요.

#### 조건·구분

ELBO에는 결합 밀도, KL 발산에는 사후확률이 들어가요.

#### 출제 근거

중간고사 형식(계산 뒤 확인)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s12–14. 관련 정리노트: [q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-kl-gap)

#### 용어

- **ELBO(evidence lower bound)** — 분포 $q$로 만든 로그우도의 하한이에요. 로그우도보다 클 수 없어요.
- **KL 발산(KL divergence)** — $q$와 사후분포가 얼마나 다른지 재는 값이에요. $0$ 이상이고 두 분포가 같을 때만 $0$이에요.
- **사후확률(posterior probability)** — 관측 $x$를 본 뒤 $z$가 각 성분이었을 확률이에요.

---

<a id="p4"></a>

### P4. 항등식으로 KL 발산을 구하고 E-step의 q 고르기

자작 p4 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=4)

#### 주어진 조건

성분 $3$개짜리 혼합모델과 관측 하나 $x$가 있어요. 파라미터 $\boldsymbol\theta$는 고정이고, 결합 밀도는 아래와 같아요. $\log$는 자연로그예요.

$$
p(x,z{=}1\mid\boldsymbol\theta)=\tfrac18
$$

$$
p(x,z{=}2\mid\boldsymbol\theta)=\tfrac1{16}
$$

$$
p(x,z{=}3\mid\boldsymbol\theta)=\tfrac1{16}
$$

세 값을 더하면 $p(x\mid\boldsymbol\theta)=\frac14$이에요. $z$에 대한 분포 $q$의 ELBO는 다음과 같이 정의해요. $q(k)=0$인 항은 합에서 빼요.

$$
\mathrm{ELBO}(q)=\sum_{k}q(k)\log\frac{p(x,z{=}k\mid\boldsymbol\theta)}{q(k)}
$$

KL 발산 $D_{\mathrm{KL}}(q)$는 $q$와 사후분포 $p(z\mid x,\boldsymbol\theta)$가 얼마나 다른지 재는 값이고 $0$ 이상이에요. 어떤 $q$에서도 아래 항등식이 성립하고, 증명 없이 써도 돼요.

$$
\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q)+D_{\mathrm{KL}}(q)
$$

#### 구할 것

- (a) $\log p(x\mid\boldsymbol\theta)$를 $\log2$로 나타내 보세요. $q_A=\left(\frac12,\frac14,\frac14\right)$의 $\mathrm{ELBO}$를 구하고, 항등식으로 $D_{\mathrm{KL}}(q_A)$를 구해 보세요.
- (b) $q_B=\left(0,\frac12,\frac12\right)$의 $\mathrm{ELBO}$를 구하고, 항등식으로 $D_{\mathrm{KL}}(q_B)$를 구해 보세요. $q_A$와 $q_B$ 중 EM의 E-step이 고르는 분포를 근거 한 문장과 함께 말해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "주어진 공식을 증명 없이 써서 계산한 뒤 판정" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s12–14의 ELBO 항등식과 tight 조건, 정리노트의 "로그우도 = ELBO + KL"에 기대요.

</details>

#### 풀이 목표

(a) 로그우도를 $\log2$로 쓰고, $q_A=\left(\frac12,\frac14,\frac14\right)$의 ELBO를 정의로 계산한 뒤 항등식으로 KL 발산을 구해요.

(b) $q_B=\left(0,\frac12,\frac12\right)$에서도 같은 순서로 ELBO와 KL 발산을 구하고, 두 분포 중 E-step이 고르는 쪽을 근거 한 문장과 함께 판정해요.

상황으로 보면, 천장(로그우도)은 $q$와 상관없이 한 자리에 있고 바닥(ELBO)만 $q$에 따라 오르내려요. 천장에서 바닥을 빼면 틈(KL 발산)이에요.

#### 풀이 단서

기호 배역은 **고정값** 결합 밀도 $\frac18,\frac1{16},\frac1{16}$과 $p(x\mid\boldsymbol\theta)=\frac14$, **고르는 도구** $q$예요. 이 문제는 KL 발산의 정의를 주지 않았으니, 항등식을 옮긴 $D_{\mathrm{KL}}(q)=\log p(x\mid\boldsymbol\theta)-\mathrm{ELBO}(q)$로 구해요([로그우도 = ELBO + KL](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-elbo-identity)).

판정의 기준은 KL 발산이에요. KL 발산이 $0$이면 ELBO가 로그우도에 닿고, $0$보다 크면 그만큼 틈이 남아요. E-step은 틈이 $0$인 $q$를 골라요([q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-kl-gap)).

#### 첫 단계

로그우도를 $\log2$로 써요. $\log p(x\mid\boldsymbol\theta)=\log\frac14=-2\log2$예요.

#### 핵심 풀이

#### (a) q_A의 ELBO와 KL 발산

ELBO의 로그 안에 들어가는 비 $\frac{p(x,z{=}k\mid\boldsymbol\theta)}{q_A(k)}$를 항마다 구해요.

| $k$ | 결합 밀도 | $q_A(k)$ | 결합 ÷ $q_A$ |
|---|---|---|---|
| $1$ | $\frac18$ | $\frac12$ | $\frac14$ |
| $2$ | $\frac1{16}$ | $\frac14$ | $\frac14$ |
| $3$ | $\frac1{16}$ | $\frac14$ | $\frac14$ |

세 항 모두 로그 안이 $\frac14$이라 $\log\frac14$을 묶어 낼 수 있어요.

$$
\mathrm{ELBO}(q_A)=\left(\tfrac12+\tfrac14+\tfrac14\right)\log\tfrac14=-2\log2
$$

$$
D_{\mathrm{KL}}(q_A)=-2\log2-(-2\log2)=0
$$

#### (b) q_B와 E-step의 선택

$q_B(1)=0$이라 $k=2,3$ 두 항만 남아요. 두 항 모두 로그 안의 비가 $\frac{1/16}{1/2}=\frac18$이에요.

$$
\mathrm{ELBO}(q_B)=\left(\tfrac12+\tfrac12\right)\log\tfrac18=-3\log2
$$

$$
D_{\mathrm{KL}}(q_B)=-2\log2-(-3\log2)=\log2
$$

판정: E-step이 고르는 분포는 $q_A$예요. $D_{\mathrm{KL}}(q_A)=0$이라 ELBO가 로그우도 $-2\log2$에 닿기 때문이에요. $q_B$는 틈 $\log2$가 남아요.

#### 최종 답

(a) $\log p(x\mid\boldsymbol\theta)=-2\log2$, $\mathrm{ELBO}(q_A)=-2\log2$, $D_{\mathrm{KL}}(q_A)=0$이에요.

(b) $\mathrm{ELBO}(q_B)=-3\log2$, $D_{\mathrm{KL}}(q_B)=\log2$예요. E-step은 $q_A$를 골라요. KL 발산이 $0$이라 ELBO가 로그우도에 닿기 때문이에요.

#### 답 확인

#### (a) q_A가 사후분포인지

결합 밀도를 $p(x\mid\boldsymbol\theta)=\frac14$로 나누면 사후확률이 $\left(\frac12,\frac14,\frac14\right)$이에요. $q_A$와 같아서 KL 발산이 $0$인 것이 맞아요.

#### (b) 부호와 크기

$D_{\mathrm{KL}}(q_B)=\log2$는 $0$ 이상이라는 조건과 맞아요. 두 ELBO를 비교하면 $-3\log2\lt-2\log2$로 $q_B$ 쪽이 더 낮아요.

#### 주의할 점

$q_B$의 ELBO에서 $q_B(1)=0$인 항을 빼지 않고 로그 안의 비를 결합 밀도만으로 쓰면 틀려요. 예를 들어 $\frac12\log\frac1{16}+\frac12\log\frac1{16}=-4\log2$로 두면 $q_B(k)$로 나누는 것을 빠뜨린 값이에요. 로그 안은 결합 밀도를 $q_B(k)=\frac12$로 나눈 $\frac18$이에요.

**페이지 요약**

#### 떠올릴 개념·공식

$D_{\mathrm{KL}}(q)=\log p(x\mid\boldsymbol\theta)-\mathrm{ELBO}(q)$예요. E-step은 KL 발산이 $0$인 $q$를 골라요.

#### 첫 줄

$\log p(x\mid\boldsymbol\theta)=\log\frac14=-2\log2$를 써요.

#### 최종 답

(a) 로그우도 $-2\log2$, $\mathrm{ELBO}(q_A)=-2\log2$, $D_{\mathrm{KL}}(q_A)=0$이에요.

(b) $\mathrm{ELBO}(q_B)=-3\log2$, $D_{\mathrm{KL}}(q_B)=\log2$이고 E-step은 $q_A$를 골라요.

#### 검산

결합 밀도를 $\frac14$로 나눈 사후확률이 $q_A$와 같아요.

#### 조건·구분

ELBO의 로그 안은 결합 밀도를 $q(k)$로 나눈 비예요.

#### 출제 근거

중간고사 형식(주어진 공식을 증명 없이 써서 계산한 뒤 판정)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s12–14. 관련 정리노트: [로그우도 = ELBO + KL](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-elbo-identity)

#### 용어

- **ELBO(evidence lower bound)** — 분포 $q$로 만든 로그우도의 하한이에요. 로그우도보다 클 수 없어요.
- **KL 발산(KL divergence)** — $q$와 사후분포가 얼마나 다른지 재는 값이에요. $0$ 이상이고 두 분포가 같을 때만 $0$이에요.
- **E-step** — $q$를 현재 파라미터의 사후분포로 정해 ELBO를 로그우도에 붙이는 단계예요.

---

<a id="p5"></a>

### P5. EM 한 바퀴에서 로그우도가 커지는지 확인하기

자작 p5 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=5)

#### 주어진 조건

성분 $2$개짜리 혼합모델과 관측 하나 $x$가 있어요. 성분 밀도는 $\phi_1=1$, $\phi_2=\frac12$로 고정이고 파라미터는 혼합비 $\boldsymbol\pi=(\pi_1,\pi_2)$뿐이에요. $\log$는 자연로그예요. 현재 혼합비, 관측 우도, ELBO는 아래와 같아요.

$$
\boldsymbol\pi^{(t)}=\left(\tfrac13,\tfrac23\right)
$$

$$
p(x\mid\boldsymbol\pi)=\pi_1\phi_1+\pi_2\phi_2
$$

$$
\mathrm{ELBO}(q,\boldsymbol\pi)=\sum_{k=1}^{2}q(k)\log\frac{\pi_k\phi_k}{q(k)}
$$

E-step은 현재 혼합비의 사후확률을 $q^{(t)}$로 두어요. 이 문제의 M-step 결과는 그 아래 식이고, 유도 없이 써도 돼요.

$$
q^{(t)}(k)=p(z{=}k\mid x,\boldsymbol\pi^{(t)})
$$

$$
\pi_k^{(t+1)}=q^{(t)}(k)
$$

로그우도와 ELBO의 값은 $\log\frac23$처럼 로그 하나로 써요. $\frac12\log\frac12=\log\frac{1}{\sqrt2}$이고 $\frac{1}{\sqrt2}\approx0.71$이에요. 로그 안의 수가 크면 로그 값도 커요.

#### 구할 것

- (a) $q^{(t)}$와 $\log p(x\mid\boldsymbol\pi^{(t)})$를 구해 보세요. $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})$를 계산해 $\log p(x\mid\boldsymbol\pi^{(t)})$와 같은지 확인해 보세요.
- (b) $\boldsymbol\pi^{(t+1)}$을 써서 $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})$과 $\log p(x\mid\boldsymbol\pi^{(t+1)})$을 구해 보세요. 이 두 값과 (a)의 $\log p(x\mid\boldsymbol\pi^{(t)})$를 작은 것부터 늘어놓고, EM 한 바퀴 뒤에 로그우도가 커졌는지 말해 보세요.

<details><summary>원문 보기</summary>

중간고사의 난이도 3 문항 형식(앞 결과를 이어 쓰는 계산 뒤 판정)에 맞춘 자작 문제예요. 수업 Lecture08 s12의 단조 증가 사슬, 정리노트의 "E-step과 M-step이 로그우도를 올리는 이유"에 기대요.

</details>

#### 풀이 목표

(a) 현재 혼합비 $\left(\frac13,\frac23\right)$로 사후분포 $q^{(t)}$와 로그우도를 구하고, ELBO가 로그우도와 같은 값인지 확인해요.

(b) 새 혼합비로 ELBO와 로그우도를 다시 구하고, 출발 로그우도와 함께 세 값을 크기순으로 놓아 로그우도가 커졌는지 판정해요.

상황으로 보면, 바닥을 천장에 딱 붙이고(E-step), 바닥을 밀어 올리면(M-step), 천장은 바닥보다 아래일 수 없으니 함께 올라가요.

#### 풀이 단서

기호 배역은 **고정값** $\phi_1=1$, $\phi_2=\frac12$, **바뀌는 값** 혼합비 $\boldsymbol\pi^{(t)}\to\boldsymbol\pi^{(t+1)}$예요. $q^{(t)}$는 E-step에서 한 번 정한 뒤 (b)에서도 그대로 써요.

$q^{(t)}(k)=p(z{=}k\mid x,\boldsymbol\pi^{(t)})$는 1번(P1)에서 구한 책임도 $r_{1k}^{(t)}$와 완전히 같은 베이즈 사후확률이에요. 각 성분의 결합 밀도 $\pi_k^{(t)}\phi_k$를 그 합 $p(x\mid\boldsymbol\pi^{(t)})$로 나눠 구해요.

$$
q^{(t)}(k)=\frac{\pi_k^{(t)}\phi_k}{\pi_1^{(t)}\phi_1+\pi_2^{(t)}\phi_2}
$$

확인할 사슬은 $\log p(x\mid\boldsymbol\pi^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})\le\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})\le\log p(x\mid\boldsymbol\pi^{(t+1)})$예요([E-step과 M-step이 로그우도를 올리는 이유](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-monotone)). 로그 값의 크기는 로그 안의 수로 비교하면 돼요.

#### 첫 단계

현재 혼합비로 분자 두 개(결합 밀도)를 먼저 만들어요. $\pi_1^{(t)}\phi_1=\frac13\cdot1=\frac13$, $\pi_2^{(t)}\phi_2=\frac23\cdot\frac12=\frac13$이에요. 두 값을 더하면 분모 $p(x\mid\boldsymbol\pi^{(t)})$가 되고, 각 분자를 그 합으로 나누면 $q^{(t)}$예요.

#### 핵심 풀이

#### (a) E-step과 틈 없는 하한

두 결합 밀도를 더하면 분모 $p(x\mid\boldsymbol\pi^{(t)})=\frac13+\frac13=\frac23$이고, 로그우도는 $\log\frac23$이에요. 각 분자를 분모 $\frac23$로 나누면 사후분포 $q^{(t)}$가 나와요.

$$
q^{(t)}(1)=\frac{1/3}{2/3}=\frac12,\qquad q^{(t)}(2)=\frac{1/3}{2/3}=\frac12
$$

따라서 $q^{(t)}=\left(\frac12,\frac12\right)$이에요. ELBO는 두 항의 로그 안이 모두 $\frac{1/3}{1/2}=\frac23$이에요.

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})=\left(\tfrac12+\tfrac12\right)\log\tfrac23=\log\tfrac23
$$

두 값이 같아요. $q^{(t)}$가 사후분포라서 틈이 없어요.

#### (b) M-step과 세 값의 순서

M-step 결과는 $\boldsymbol\pi^{(t+1)}=q^{(t)}=\left(\frac12,\frac12\right)$이에요. 새 결합 밀도는 $\frac12\cdot1=\frac12$, $\frac12\cdot\frac12=\frac14$이에요. ELBO에서는 $q^{(t)}$를 그대로 두고 혼합비만 바꿔요.

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})=\tfrac12\log\frac{1/2}{1/2}+\tfrac12\log\frac{1/4}{1/2}=\tfrac12\log\tfrac12
$$

첫 항은 $\log1=0$이에요. 조건의 $\frac12\log\frac12=\log\frac{1}{\sqrt2}$로 로그 하나로 써요. 새 로그우도는 새 결합 밀도의 합에 로그를 씌워요.

$$
\log p(x\mid\boldsymbol\pi^{(t+1)})=\log\left(\tfrac12+\tfrac14\right)=\log\tfrac34
$$

| 값 | 로그 하나로 | 로그 안의 수 |
|---|---|---|
| 출발 로그우도 | $\log\frac23$ | $\frac23\approx0.67$ |
| M-step 뒤 ELBO | $\log\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}\approx0.71$ |
| 새 로그우도 | $\log\frac34$ | $\frac34=0.75$ |

로그 안의 수가 위에서 아래로 커지므로 로그 값도 같은 순서예요. 판정: 로그우도는 $\log\frac23$에서 $\log\frac34$로 커졌어요.

#### 최종 답

(a) $q^{(t)}=\left(\frac12,\frac12\right)$이고 $\log p(x\mid\boldsymbol\pi^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})=\log\frac23$이에요.

(b) $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})=\log\frac{1}{\sqrt2}$, $\log p(x\mid\boldsymbol\pi^{(t+1)})=\log\frac34$예요. 순서는 $\log\frac23\lt\log\frac{1}{\sqrt2}\lt\log\frac34$이고, 로그우도는 커졌어요.

#### 답 확인

#### (a) 사후분포

$\frac{1/3}{2/3}=\frac12$이 두 성분 모두에서 나오고 합이 $1$이에요.

#### (b) 사슬과 비교

가운데 값이 출발 로그우도보다 큰 것은 M-step이 같은 $q^{(t)}$에서 ELBO를 키웠기 때문이고, 새 로그우도보다 작은 것은 ELBO가 하한이기 때문이에요. 구한 순서 $0.67\lt0.71\lt0.75$가 풀이 단서의 사슬과 같은 방향이에요.

#### 주의할 점

(b)의 ELBO를 구할 때 $q$까지 새 사후분포 $\left(\frac23,\frac13\right)$로 바꾸면 ELBO가 새 로그우도 $\log\frac34$와 같아져서 가운데 값이 사라져요. 사슬의 가운데 값은 $q^{(t)}=\left(\frac12,\frac12\right)$을 그대로 둔 채 혼합비만 바꾼 값이에요.

**페이지 요약**

#### 떠올릴 개념·공식

$q^{(t)}(k)=\frac{\pi_k^{(t)}\phi_k}{\pi_1^{(t)}\phi_1+\pi_2^{(t)}\phi_2}$(P1 책임도와 같은 사후확률)이고, $\log p(x\mid\boldsymbol\pi^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})\le\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})\le\log p(x\mid\boldsymbol\pi^{(t+1)})$예요.

#### 첫 줄

결합 밀도 $\frac13\cdot1=\frac13$, $\frac23\cdot\frac12=\frac13$을 구해 합 $\frac23$로 나눠 $q^{(t)}$를 만들어요.

#### 최종 답

(a) $q^{(t)}=\left(\frac12,\frac12\right)$, 로그우도와 ELBO 모두 $\log\frac23$이에요.

(b) $\log\frac{1}{\sqrt2}$, $\log\frac34$이고 $\log\frac23\lt\log\frac{1}{\sqrt2}\lt\log\frac34$라서 로그우도가 커졌어요.

#### 검산

로그 안의 수가 $0.67\lt0.71\lt0.75$예요.

#### 조건·구분

가운데 값은 $q^{(t)}$를 그대로 두고 혼합비만 바꾼 ELBO예요.

#### 출제 근거

중간고사의 난이도 3 문항 형식(앞 결과를 이어 쓰는 계산 뒤 판정)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s12. 관련 정리노트: [E-step과 M-step이 로그우도를 올리는 이유](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-monotone)

#### 용어

- **E-step** — $q$를 현재 파라미터의 사후분포로 정해 ELBO를 로그우도에 붙이는 단계예요.
- **M-step** — $q$를 고정한 채 ELBO(같은 뜻으로 $Q$)를 파라미터에 대해 최대화하는 단계예요.
- **단조 증가(monotone improvement)** — 반복마다 관측 로그우도가 줄지 않는 성질이에요.

---

<a id="p6"></a>

### P6. 분산을 줄일 때 책임도가 굳는 과정 계산하기

자작 p6 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=6)

#### 주어진 조건

$1$차원에서 성분 $2$개짜리 GMM을 생각해요. 평균은 $\mu_1=0$, $\mu_2=2$이고 두 성분의 분산은 같은 값 $\sigma^2$이에요. 혼합비는 $\pi_1=\pi_2=\frac12$이에요. $\ln$은 자연로그예요.

관측 $x$가 성분 $1$에서 나왔을 사후확률인 책임도 $r_1(x)$는 이 조건에서 아래 식으로 정리돼요. 이 식은 증명 없이 써도 돼요.

$$
r_1(x)=\frac{1}{1+e^{(2x-2)/\sigma^2}}
$$

#### 구할 것

- (a) 관측 $x=1-\frac12\ln3$에서 $2x-2$를 구하고, $\sigma^2=1$일 때와 $\sigma^2=\frac12$일 때의 $r_1(x)$를 구해 보세요.
- (b) 같은 관측에서 $\sigma^2\to0$일 때 $r_1(x)$의 극한을 구해 보세요. 이 극한에서 E-step이 어떤 배정 규칙이 되는지 한 문장으로 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "주어진 공식에 수치를 넣어 계산한 뒤 한 문장 설명" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s17의 K-means 특수 경우($\sigma^2\to0$), 정리노트의 "분산을 0으로 보내면 K-means가 돼요"에 기대요.

</details>

#### 풀이 목표

(a) 관측 $x=1-\frac12\ln3$에서 지수의 분자 $2x-2$를 구하고, 분산이 $1$일 때와 $\frac12$일 때의 책임도 $r_1(x)$를 주어진 식으로 계산해요.

(b) 같은 관측에서 분산이 $0$으로 갈 때의 극한을 구하고, 그때 E-step이 어떤 배정 규칙이 되는지 한 문장으로 말해요.

상황으로 보면, 두 모둠 사이에 선 아이를 처음에는 두 모둠에 나눠 세다가, 기준을 엄격하게 할수록 더 가까운 모둠에 통째로 넣게 돼요.

#### 풀이 단서

기호 배역은 **고정값** 관측 $x$와 $2x-2$, **바꾸는 값** $\sigma^2$예요. 주어진 식에서 $\sigma^2$은 지수를 나누는 자리에만 있어서, $2x-2$를 한 번 구해 두면 분산마다 지수만 바꾸면 돼요.

관측의 $\ln3$은 지수항이 $3$의 거듭제곱으로 떨어지게 하려는 단서예요. $e^{-\ln3}=\frac13$이에요. 극한의 방향은 $2x-2$의 부호가 정해요. 음수면 지수항이 $0$으로 가서 $r_1\to1$, 양수면 지수항이 커져서 $r_1\to0$이에요([분산을 0으로 보내면 K-means가 돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s3-kmeans)).

#### 첫 단계

관측을 넣어 지수의 분자를 구해요. $2x-2=2\left(1-\frac12\ln3\right)-2=-\ln3$이에요.

#### 핵심 풀이

#### (a) 두 분산에서의 책임도

지수는 $\frac{-\ln3}{\sigma^2}$이에요. $\sigma^2=1$을 대표로 넣으면 지수항이 $e^{-\ln3}=\frac13$이고 $r_1(x)=\frac{1}{1+1/3}=\frac34$이에요.

| $\sigma^2$ | 지수 | 지수항 | $r_1(x)$ |
|---|---|---|---|
| $1$ | $-\ln3$ | $\frac13$ | $\frac{1}{1+1/3}=\frac34$ |
| $\frac12$ | $-2\ln3$ | $\frac19$ | $\frac{1}{1+1/9}=\frac9{10}$ |

분산을 절반으로 줄이면 지수가 두 배가 되어 지수항이 $\frac13$의 제곱 $\frac19$이 돼요.

#### (b) 극한과 배정 규칙

$-\ln3$이 음수라서 $\sigma^2\to0$이면 지수 $\frac{-\ln3}{\sigma^2}$이 $-\infty$로 가고 지수항이 $0$으로 가요.

$$
\lim_{\sigma^2\to0}r_1(x)=\frac{1}{1+0}=1
$$

설명: 극한에서 E-step은 관측을 가장 가까운 평균의 성분 하나에 통째로 넣는 하드 배정(hard assignment)이 되고, 이것이 K-means의 배정 단계예요. 이 관측은 $x\lt1$이라 $\mu_1=0$에 더 가까워서 성분 $1$에 들어가요.

#### 최종 답

(a) $2x-2=-\ln3$이고, $\sigma^2=1$이면 $r_1=\frac34$, $\sigma^2=\frac12$이면 $r_1=\frac9{10}$이에요.

(b) 극한은 $1$이에요. 극한에서 E-step은 가장 가까운 평균의 성분에 통째로 넣는 하드 배정이 되어 K-means의 배정 단계와 같아요.

#### 답 확인

#### (a) 한가운데와 비교

$x=1$은 두 평균의 한가운데라 식에 넣으면 $\frac{1}{1+e^{0}}=\frac12$이에요. 이 관측은 $x\approx0.45$로 $1$보다 작아 $\mu_1$ 쪽이니 책임도가 $\frac12$보다 커야 하고, $\frac34$과 $\frac9{10}$ 모두 그래요.

#### (b) 방향 확인

$\frac34\lt\frac9{10}\lt1$로 분산을 줄일수록 책임도가 극한값 $1$ 쪽으로 커져요.

#### 주의할 점

$\sigma^2=\frac12$일 때 지수를 $\frac12$배로 줄이면 틀려요. 그러면 지수항이 $e^{-\frac12\ln3}=\frac{1}{\sqrt3}$이 되어 책임도가 $\frac34$보다 작아지고, 분산을 줄일수록 책임도가 굳는 방향과 반대가 돼요. $\sigma^2$은 지수를 나누는 수라서 $\frac12$로 나누면 지수가 두 배예요.

**페이지 요약**

#### 떠올릴 개념·공식

$r_1(x)=\dfrac{1}{1+e^{(2x-2)/\sigma^2}}$에서 $\sigma^2$은 지수를 나눠요. $2x-2$의 부호가 극한의 방향을 정해요.

#### 첫 줄

$2x-2=-\ln3$을 구해요.

#### 최종 답

(a) $2x-2=-\ln3$, $r_1=\frac34$($\sigma^2=1$), $r_1=\frac9{10}$($\sigma^2=\frac12$)이에요.

(b) 극한 $1$이고, 극한에서 E-step은 가장 가까운 평균에 넣는 하드 배정이에요.

#### 검산

$x=1$에서 $r_1=\frac12$이고, 이 관측은 $x\lt1$이라 $\frac12$보다 커요.

#### 조건·구분

분산을 $\frac12$로 나누면 지수가 두 배예요.

#### 출제 근거

중간고사 형식(주어진 공식에 수치를 넣어 계산한 뒤 한 문장 설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s17. 관련 정리노트: [분산을 0으로 보내면 K-means가 돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s3-kmeans)

#### 용어

- **하드 배정(hard assignment)** — 한 관측을 성분 하나에 책임도 $1$로 통째로 넣는 배정이에요.
- **K-means** — 가장 가까운 평균에 배정하고, 배정된 관측의 평균으로 중심을 옮기는 일을 반복하는 방법이에요.
- **책임도(responsibility)** — 관측이 각 성분에서 나왔을 사후확률이에요.

---

<a id="p7"></a>

### P7. 하드 배정과 소프트 배정의 평균 갱신 비교하기

자작 p7 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=7)

#### 주어진 조건

$1$차원 관측 $4$개와 현재 평균 $\mu_1=2$, $\mu_2=6$이 있어요. 평균 갱신식은 다음과 같아요.

$$
\mu_k^{\text{new}}=\frac{1}{N_k}\sum_{n=1}^{4}r_{nk}x_n
$$

$$
N_k=\sum_{n=1}^{4}r_{nk}
$$

하드 배정은 가장 가까운 평균의 성분에 $r_{nk}=1$, 다른 성분에 $0$을 줘요. 소프트 배정의 책임도는 아래 표에 주어져 있고 $r_{n2}=1-r_{n1}$이에요.

#### 구할 것

- (a) 하드 배정으로 네 관측의 $(r_{n1},r_{n2})$를 정하고 새 평균 $\mu_1^{\text{new}}$, $\mu_2^{\text{new}}$를 구해 보세요.
- (b) 표의 소프트 책임도로 새 평균 $\mu_1^{\text{new}}$, $\mu_2^{\text{new}}$를 구해 보세요. 소프트 배정의 $\mu_1^{\text{new}}$가 하드 배정의 값보다 큰 이유를 한 문장으로 설명해 보세요.

| $n$ | $x_n$ | 소프트 $r_{n1}$ |
|---|---|---|
| $1$ | $0$ | $1$ |
| $2$ | $1$ | $\frac9{10}$ |
| $3$ | $5$ | $\frac1{10}$ |
| $4$ | $8$ | $0$ |

<details><summary>원문 보기</summary>

중간고사의 난이도 1 문항 형식(공식 한 번 적용 뒤 비교·설명)에 맞춘 자작 문제예요. 수업 Lecture08 s17의 소프트 배정과 하드 배정 구분, 정리노트의 "분산을 0으로 보내면 K-means가 돼요"에 기대요.

</details>

#### 풀이 목표

(a) 네 관측을 가장 가까운 평균에 통째로 배정하고(하드 배정), 배정된 관측으로 새 평균을 구해요.

(b) 표의 소프트 책임도로 새 평균을 구하고, 소프트 배정의 $\mu_1^{\text{new}}$가 하드 배정의 값보다 큰 이유를 설명해요.

상황으로 보면, 하드 배정은 아이마다 모둠 하나에만 이름을 올리고, 소프트 배정은 한 아이가 두 모둠에 몫을 나눠 올려요.

#### 풀이 단서

평균 갱신식은 두 배정에서 같아요. 달라지는 것은 책임도 $r_{nk}$뿐이에요. 하드 배정에서는 책임도가 $0$ 또는 $1$이라 갱신식이 배정된 관측의 산술평균이 돼요([분산을 0으로 보내면 K-means가 돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s3-kmeans)).

하드 배정의 기준은 거리 $|x_n-\mu_k|$예요. 소프트 배정에서는 책임도가 $0$이 아닌 모든 관측이 책임도만큼 그 성분의 평균에 들어가요.

#### 첫 단계

$x_1=0$에서 두 평균까지의 거리를 비교해요. $|0-2|=2$, $|0-6|=6$이라 성분 $1$이에요.

#### 핵심 풀이

#### (a) 하드 배정

| $x_n$ | $\vert x_n-2\vert $ | $\vert x_n-6\vert $ | $(r_{n1},r_{n2})$ |
|---|---|---|---|
| $0$ | $2$ | $6$ | $(1,0)$ |
| $1$ | $1$ | $5$ | $(1,0)$ |
| $5$ | $3$ | $1$ | $(0,1)$ |
| $8$ | $6$ | $2$ | $(0,1)$ |

$N_1=N_2=2$이고 새 평균은 배정된 관측의 산술평균이에요.

$$
\mu_1^{\text{new}}=\frac{0+1}{2}=\frac12,\qquad\mu_2^{\text{new}}=\frac{5+8}{2}=\frac{13}{2}
$$

#### (b) 소프트 배정과 차이의 이유

소프트 책임도를 열로 더하면 $N_1=1+\frac9{10}+\frac1{10}+0=2$, $N_2=2$예요.

$$
\mu_1^{\text{new}}=\frac{0+\frac9{10}+\frac5{10}+0}{2}=\frac7{10}
$$

$$
\mu_2^{\text{new}}=\frac{0+\frac1{10}+\frac{45}{10}+8}{2}=\frac{63}{10}
$$

이유: 소프트 배정에서는 멀리 있는 $x_3=5$도 책임도 $\frac1{10}$만큼 성분 $1$의 평균에 들어가요. 분자에 $\frac1{10}\cdot5=\frac12$이 더해지고, $x_2=1$의 몫은 $1$에서 $\frac9{10}$으로 $\frac1{10}$만 줄어요. 분자가 $1$에서 $\frac75$로 커지고 $N_1$은 $2$로 같아서 평균이 $\frac12$에서 $\frac7{10}$으로 커져요. 하드 배정은 $x_3$을 성분 $1$에서 완전히 빼기 때문에 이 끌림이 없어요.

#### 최종 답

(a) $(r_{n1},r_{n2})$는 $n=1,2$에서 $(1,0)$, $n=3,4$에서 $(0,1)$이고 $\mu_1^{\text{new}}=\frac12$, $\mu_2^{\text{new}}=\frac{13}{2}$예요.

(b) $\mu_1^{\text{new}}=\frac7{10}$, $\mu_2^{\text{new}}=\frac{63}{10}$이에요. 소프트 배정에서는 $x_3=5$가 책임도 $\frac1{10}$만큼 성분 $1$의 평균을 오른쪽으로 끌어당기기 때문에 하드 배정의 값보다 커요.

#### 답 확인

#### (a) 동점 여부

두 평균의 한가운데는 $x=4$예요. 네 관측 중 $4$는 없어서 동점이 없고 배정이 하나로 정해져요.

#### (b) 전체 합 보존

$N_1\mu_1^{\text{new}}+N_2\mu_2^{\text{new}}$는 관측값의 합 $0+1+5+8=14$와 같아야 해요. 소프트 배정은 $2\cdot\frac7{10}+2\cdot\frac{63}{10}=14$, 하드 배정은 $2\cdot\frac12+2\cdot\frac{13}{2}=14$예요.

#### 주의할 점

소프트 배정에서 책임도가 큰 관측만 골라 산술평균을 내면 하드 배정과 같은 $\frac12$이 나와요. 소프트 배정은 책임도가 $\frac1{10}$뿐인 관측도 빼지 않고 가중치로 넣어요. 또 나누는 수는 관측 개수가 아니라 책임도의 합 $N_k$예요.

**페이지 요약**

#### 떠올릴 개념·공식

$\mu_k^{\text{new}}=\frac{1}{N_k}\sum_n r_{nk}x_n$이에요. 하드 배정은 $r_{nk}\in\{0,1\}$, 소프트 배정은 $0$과 $1$ 사이 값이에요.

#### 첫 줄

$|0-2|=2$, $|0-6|=6$을 비교해요.

#### 최종 답

(a) $n=1,2$는 $(1,0)$, $n=3,4$는 $(0,1)$, $\mu^{\text{new}}=\left(\frac12,\frac{13}{2}\right)$예요.

(b) $\mu^{\text{new}}=\left(\frac7{10},\frac{63}{10}\right)$이고, $x_3=5$가 책임도 $\frac1{10}$만큼 성분 $1$의 평균을 끌어당겨요.

#### 검산

두 배정 모두 $N_1\mu_1^{\text{new}}+N_2\mu_2^{\text{new}}=14$예요.

#### 조건·구분

소프트 배정은 책임도가 작은 관측도 가중치로 넣어요.

#### 출제 근거

중간고사의 난이도 1 문항 형식(공식 한 번 적용 뒤 비교·설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s17. 관련 정리노트: [분산을 0으로 보내면 K-means가 돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s3-kmeans)

#### 용어

- **하드 배정(hard assignment)** — 한 관측을 가장 가까운 성분 하나에 책임도 $1$로 넣는 배정이에요.
- **소프트 배정(soft assignment)** — 한 관측을 책임도만큼 여러 성분에 나눠 넣는 배정이에요.
- **유효 관측 수 $N_k$** — 성분 $k$가 모든 관측에서 받은 책임도의 합이에요.

---
