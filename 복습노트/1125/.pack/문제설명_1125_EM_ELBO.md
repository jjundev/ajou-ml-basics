# 머신러닝기초 복습 1125 문제설명

주어진 조건을 읽고, 첫 줄을 쓰고, 이유를 따라가며 답을 확인해요.

문제의 첫 줄부터 검산까지 설명해요.

**목차**

- [문항별 설명](#problems)
  - [P1. 관측 하나의 Q 함수를 쓰고 최대화하기](#p1)
  - [P2. GMM의 Q를 쪼개 평균 갱신식 유도하기](#p2)
  - [P3. 두 분포 q에서 ELBO와 KL 발산 계산하기](#p3)
  - [P4. 로그우도 = ELBO + KL 항등식 유도하기](#p4)
  - [P5. EM 한 바퀴에서 부등식 사슬 확인하기](#p5)
  - [P6. 분산을 줄이면 책임도가 굳는 과정 보이기](#p6)
  - [P7. 하드 배정과 소프트 배정의 평균 갱신 비교하기](#p7)

<a id="problems"></a>

## 문항별 설명

<a id="p1"></a>

### P1. 관측 하나의 Q 함수를 쓰고 최대화하기

자작 p1 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=1)

#### 주어진 조건

성분 $2$개짜리 GMM에 관측 하나 $x_1$을 맞추고 있어요. 평균과 분산은 고정해서 성분 밀도는 $\phi_{11}=\frac34$, $\phi_{12}=\frac14$로 정해져 있어요. 현재 혼합비는 $\pi_1^{(t)}=\pi_2^{(t)}=\frac12$이에요. 미지수는 새 혼합비 $\pi_1,\pi_2$뿐이고 $\pi_k\gt0$, $\pi_1+\pi_2=1$을 만족해요. $\log$는 자연로그예요.

$$
r_{1k}^{(t)}=\frac{\pi_k^{(t)}\phi_{1k}}{\pi_1^{(t)}\phi_{11}+\pi_2^{(t)}\phi_{12}}
$$

$$
Q_1(\boldsymbol\pi\mid\boldsymbol\pi^{(t)})=\sum_{k=1}^{2}r_{1k}^{(t)}\log\bigl(\pi_k\phi_{1k}\bigr)
$$

#### 구할 것

- (a) 책임도 $r_{11}^{(t)}$, $r_{12}^{(t)}$를 구하고, $Q_1$을 $A\log\pi_1+B\log\pi_2+C$ 꼴로 정리해 보세요. $C$는 $\log2$와 $\log3$으로 나타내 보세요.
- (b) $Q_1$을 최대화하는 새 혼합비 $\boldsymbol\pi^{(t+1)}$을 구해 보세요. 증가량 $Q_1(\boldsymbol\pi^{(t+1)}\mid\boldsymbol\pi^{(t)})-Q_1(\boldsymbol\pi^{(t)}\mid\boldsymbol\pi^{(t)})$을 $\log2$와 $\log3$으로 나타내 부호를 판정하고, 최대화하는 동안 책임도를 다시 계산하지 않는 이유를 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "계산 뒤 판정·설명" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s9의 Q 함수 정의와 두 $\boldsymbol\theta$의 역할 구분, 정리노트의 "Q 함수의 두 θ"에 기대요.

</details>

#### 풀이 목표

(a) 현재 혼합비 $\left(\frac12,\frac12\right)$로 관측 $x_1$의 책임도(responsibility)를 구하고, 그 값을 가중치로 넣은 $Q_1$을 $A\log\pi_1+B\log\pi_2+C$ 꼴로 정리해요.

(b) $\pi_1+\pi_2=1$ 안에서 $Q_1$을 가장 크게 만드는 새 혼합비를 구하고, $Q_1$이 얼마나 커졌는지 부호를 판정하고, 그동안 책임도를 다시 계산하지 않는 이유를 설명해요.

상황으로 보면, 먼저 "지금 생각으로는 이 점이 어느 성분일까"를 비율로 적어 두고(E-step), 그 비율은 그대로 둔 채 혼합비만 다시 골라요(M-step).

#### 풀이 단서

$Q_1$ 안에는 혼합비가 두 자리에 있어요. 가중치 $r_{1k}^{(t)}$ 속의 $\boldsymbol\pi^{(t)}$는 **고정값**이고, 로그 안의 $\boldsymbol\pi$가 **미지수**예요([Q 함수의 두 θ](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-q-function)). 그래서 책임도를 숫자로 바꾼 뒤에는 로그 안만 보면 돼요.

곱의 로그는 $\log(\pi_k\phi_{1k})=\log\pi_k+\log\phi_{1k}$로 쪼개져요. 밀도 $\phi_{1k}$는 고정이라 상수 $C$로 모여요. 제약 $\pi_1+\pi_2=1$은 $\pi_2=1-\pi_1$을 넣어 변수 하나로 줄이면 돼요.

#### 첫 단계

책임도의 분자 두 개를 만들어요. $\pi_1^{(t)}\phi_{11}=\frac12\cdot\frac34=\frac38$, $\pi_2^{(t)}\phi_{12}=\frac12\cdot\frac14=\frac18$이고 분모는 $\frac12$이에요.

#### 핵심 풀이

#### (a) 책임도와 Q의 정리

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

여기서 상수 $C$는 밀도에서 나온 두 항을 모은 값이에요.

$$
C=\tfrac34\log\tfrac34+\tfrac14\log\tfrac14
$$

$$
C=\tfrac34(\log3-2\log2)-\tfrac12\log2
$$

$$
C=\tfrac34\log3-2\log2
$$

#### (b) 최대화, 증가량, 이유

$\pi_2=1-\pi_1$을 넣으면 변수는 $\pi_1$ 하나예요.

$$
\frac{dQ_1}{d\pi_1}=\frac{3}{4\pi_1}-\frac{1}{4(1-\pi_1)}=0
$$

↳ $\pi_1$로 미분

$$
3(1-\pi_1)=\pi_1
$$

↳ 양변에 $4\pi_1(1-\pi_1)$을 곱함

$$
\pi_1=\tfrac34
$$

↳ $\pi_1$에 대해 풂

두 번 미분한 값 $-\frac{3}{4\pi_1^2}-\frac{1}{4(1-\pi_1)^2}$이 항상 음수라서 이 점이 최댓점이고, $\boldsymbol\pi^{(t+1)}=\left(\frac34,\frac14\right)$이에요.

증가량에서는 상수 $C$가 빼면서 사라져요.

$$
\tfrac34\log\tfrac34+\tfrac14\log\tfrac14-\log\tfrac12=\tfrac34\log3-\log2
$$

$\frac34\log3-\log2=\frac14(\log27-\log16)$이고 $27\gt16$이라 양수예요.

이유: 책임도 $\frac34$, $\frac14$은 고정된 현재 값 $\boldsymbol\pi^{(t)}$로만 계산한 수예요. 최대화에서 움직이는 것은 로그 안의 $\boldsymbol\pi$뿐이라 책임도는 상수로 남아요. 책임도는 다음 반복에서 $\boldsymbol\pi^{(t+1)}$을 현재 값으로 삼을 때 다시 계산해요.

#### 최종 답

(a) $(r_{11}^{(t)},r_{12}^{(t)})=\left(\frac34,\frac14\right)$이고 $Q_1=\frac34\log\pi_1+\frac14\log\pi_2+\frac34\log3-2\log2$예요.

(b) $\boldsymbol\pi^{(t+1)}=\left(\frac34,\frac14\right)$이고 증가량은 $\frac34\log3-\log2=\frac14\log\frac{27}{16}\gt0$이에요. 책임도는 고정된 $\boldsymbol\pi^{(t)}$로 계산한 상수이고 최대화 변수는 로그 안의 $\boldsymbol\pi$뿐이라 다시 계산하지 않아요.

#### 답 확인

#### (a) 합과 대입

$\frac34+\frac14=1$로 책임도의 합이 $1$이에요. $\pi_1=\pi_2=\frac12$을 넣으면 $Q_1=\log\frac12+\frac34\log3-2\log2=\frac34\log3-3\log2$이고, 정의에 바로 넣은 $\frac34\log\frac38+\frac14\log\frac18$과 같아요.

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

(a) $\left(\frac34,\frac14\right)$, $Q_1=\frac34\log\pi_1+\frac14\log\pi_2+\frac34\log3-2\log2$예요.

(b) $\boldsymbol\pi^{(t+1)}=\left(\frac34,\frac14\right)$, 증가량 $\frac34\log3-\log2\gt0$이고, 책임도는 $\boldsymbol\pi^{(t)}$로 계산한 상수예요.

#### 검산

$27\gt16$이라 $\frac14\log\frac{27}{16}\gt0$이에요.

#### 조건·구분

M-step 안에서는 책임도를 다시 계산하지 않아요.

#### 출제 근거

중간고사 형식(계산 뒤 판정·설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s9. 관련 정리노트: [Q 함수의 두 θ](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-q-function)

#### 용어

- **Q 함수(Q function)** — 현재 파라미터로 계산한 사후확률을 가중치로 써서 완전 데이터 로그우도를 평균 낸 함수예요.
- **책임도(responsibility) $r_{1k}^{(t)}$** — 현재 파라미터에서 관측 $x_1$이 성분 $k$에서 나왔을 사후확률이에요. M-step에서는 상수예요.
- **혼합비(mixing weight) $\pi_k$** — 관측을 보기 전 성분 $k$가 선택될 확률이에요. 합이 $1$이에요.

---

<a id="p2"></a>

### P2. GMM의 Q를 쪼개 평균 갱신식 유도하기

자작 p2 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=2)

#### 주어진 조건

$1$차원 관측 $x_1,\dots,x_N$에 성분 $2$개짜리 GMM을 맞춰요. 두 성분의 분산은 $1$로 고정하고, 미지수는 혼합비 $\pi_k$와 평균 $\mu_k$예요. 책임도 $r_{nk}$는 E-step에서 이미 계산한 고정된 수이고 $r_{n1}+r_{n2}=1$이에요. $c$는 $\mu$와 무관한 양의 상수예요.

$$
\mathcal N(x\mid\mu,1)=\frac1c\exp\!\left(-\frac{(x-\mu)^2}{2}\right)
$$

$$
Q=\sum_{n=1}^{N}\sum_{k=1}^{2}r_{nk}\log\bigl(\pi_k\,\mathcal N(x_n\mid\mu_k,1)\bigr)
$$

$$
N_k=\sum_{n=1}^{N}r_{nk}
$$

(b)에서 쓸 관측과 책임도는 다음 표와 같아요.

#### 구할 것

- (a) $Q=\sum_{k}N_k\log\pi_k+\sum_{n}\sum_{k}r_{nk}\log\mathcal N(x_n\mid\mu_k,1)$임을 보이고, $\dfrac{\partial Q}{\partial\mu_k}$를 구해 보세요.
- (b) (a)의 결과를 $0$으로 놓아 $\mu_k=\dfrac{1}{N_k}\sum_{n}r_{nk}x_n$을 유도하고, 표의 값으로 $\mu_1$, $\mu_2$를 구해 보세요. $\mu_1$을 구할 때 $\mu_2$와 혼합비가 필요 없는 이유를 설명해 보세요.

| $n$ | $x_n$ | $r_{n1}$ | $r_{n2}$ |
|---|---|---|---|
| $1$ | $0$ | $1$ | $0$ |
| $2$ | $1$ | $\frac12$ | $\frac12$ |
| $3$ | $4$ | $0$ | $1$ |

<details><summary>원문 보기</summary>

중간고사의 "목적식을 쓰고 미분해 추정량 구하기, 유도 뒤 설명" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s10–11의 GMM Q 함수와 분리, 정리노트의 "GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요"에 기대요.

</details>

#### 풀이 목표

(a) GMM의 $Q$를 혼합비만 든 묶음과 평균만 든 묶음으로 쪼개고, $Q$를 $\mu_k$로 미분한 식을 구해요.

(b) 그 미분을 $0$으로 놓아 평균 갱신식을 유도하고, 표의 세 관측과 책임도로 $\mu_1$, $\mu_2$를 계산하고, $\mu_1$을 구할 때 $\mu_2$와 혼합비가 필요 없는 이유를 설명해요.

상황으로 보면, 긴 덧셈식에서 "내 이름이 적힌 항"만 골라내는 일이에요. $\mu_1$이 적힌 항만 남기면 나머지는 미분할 때 사라져요.

#### 풀이 단서

기호 배역은 **고정값** $x_n$, $r_{nk}$, $N_k$, **미지수** $\pi_k$, $\mu_k$예요. 책임도는 E-step에서 이미 계산한 수라서 미분할 때 상수로 취급해요.

도구는 두 가지예요. 곱의 로그는 로그의 합으로 쪼개지고, 합 안에서 $n$과 무관한 인수는 합 밖으로 나와요([GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-gmm-q)). 밀도의 로그는 $\log\mathcal N(x_n\mid\mu_k,1)=-\log c-\frac{(x_n-\mu_k)^2}{2}$예요.

#### 첫 단계

로그 안의 곱을 쪼개요. $\log\bigl(\pi_k\,\mathcal N(x_n\mid\mu_k,1)\bigr)=\log\pi_k+\log\mathcal N(x_n\mid\mu_k,1)$이에요.

#### 핵심 풀이

#### (a) Q의 분리와 미분

쪼갠 로그를 넣고 두 합으로 나눠요. 아래에서 $\mathcal N_{nk}$는 $\mathcal N(x_n\mid\mu_k,1)$을 줄여 쓴 표기이고, $B=\sum_{n}\sum_{k}r_{nk}\log\mathcal N_{nk}$는 평균만 든 묶음이에요.

$$
Q=\sum_{n}\sum_{k}r_{nk}\log\pi_k+B
$$

↳ 곱의 로그 = 로그의 합

$$
\hphantom{Q}=\sum_{k}\log\pi_k\sum_{n}r_{nk}+B
$$

↳ $\log\pi_k$는 $n$과 무관

$$
\hphantom{Q}=\sum_{k}N_k\log\pi_k+B
$$

↳ $\sum_n r_{nk}=N_k$

$\mu_k$가 들어 있는 항은 둘째 묶음에서 성분 $k$의 항뿐이에요. 그 항은 $r_{nk}\left[-\log c-\frac{(x_n-\mu_k)^2}{2}\right]$이고, $\mu_k$로 미분하면 $r_{nk}(x_n-\mu_k)$예요.

$$
\frac{\partial Q}{\partial\mu_k}=\sum_{n=1}^{N}r_{nk}(x_n-\mu_k)
$$

#### (b) 갱신식, 수치, 이유

$$
\sum_{n}r_{nk}(x_n-\mu_k)=0
$$

↳ 미분을 $0$으로 놓음

$$
\sum_{n}r_{nk}x_n=\mu_kN_k
$$

↳ $\mu_k$는 $n$과 무관, $\sum_n r_{nk}=N_k$

$$
\mu_k=\frac{1}{N_k}\sum_{n}r_{nk}x_n
$$

↳ $N_k\gt0$으로 나눔

한 번 더 미분하면 $-N_k\lt0$이라 이 점이 최댓점이에요. 표의 값을 넣어요.

| 성분 | $N_k$ | $\sum_n r_{nk}x_n$ | $\mu_k$ |
|---|---|---|---|
| $k=1$ | $1+\frac12+0=\frac32$ | $0+\frac12+0=\frac12$ | $\frac13$ |
| $k=2$ | $0+\frac12+1=\frac32$ | $0+\frac12+4=\frac92$ | $3$ |

이유: $Q$에서는 성분에 대한 합이 로그 바깥에 있어서 $\mu_1$이 든 항, $\mu_2$가 든 항, $\pi_k$가 든 항이 서로 다른 덧셈 항이에요. $\mu_1$로 미분하면 다른 항은 모두 $0$이 되고, 책임도는 이미 정해진 상수라서 $\mu_1$의 식에 $\mu_2$와 혼합비가 나타나지 않아요.

#### 최종 답

(a) 곱의 로그를 쪼개고 $\sum_n r_{nk}=N_k$로 묶으면 주어진 식이 돼요. $\dfrac{\partial Q}{\partial\mu_k}=\sum_n r_{nk}(x_n-\mu_k)$예요.

(b) $\mu_k=\dfrac{1}{N_k}\sum_n r_{nk}x_n$이고 $\mu_1=\frac13$, $\mu_2=3$이에요. 합이 로그 바깥에 있어 $\mu_1$이 든 항이 다른 파라미터의 항과 분리되고, 책임도가 상수이기 때문이에요.

#### 답 확인

#### (a) 작은 경우로 확인

표의 값에서 첫 묶음은 $\frac32\log\pi_1+\frac32\log\pi_2$예요. 원래 식에서 $\log\pi_1$의 계수를 직접 모아도 $1+\frac12+0=\frac32$로 같아요.

#### (b) 미분에 대입

$\mu_1=\frac13$을 넣으면 $1\cdot\left(0-\frac13\right)+\frac12\left(1-\frac13\right)+0=-\frac13+\frac13=0$이에요. $\mu_2=3$을 넣으면 $\frac12(1-3)+1\cdot(4-3)=-1+1=0$이에요.

#### 주의할 점

평균을 구할 때 관측 수 $N=3$으로 나누면 틀려요. $\mu_1=\frac{1/2}{3}=\frac16$이 아니라 유효 관측 수 $N_1=\frac32$로 나눈 $\frac13$이에요. 책임도가 $0$인 $x_3=4$는 $\mu_1$에 전혀 들어가지 않아요.

**페이지 요약**

#### 떠올릴 개념·공식

$Q=\sum_kN_k\log\pi_k+\sum_{n}\sum_{k}r_{nk}\log\mathcal N(x_n\mid\mu_k,1)$로 쪼개져요. 책임도는 상수예요.

#### 첫 줄

$\log(\pi_k\,\mathcal N)=\log\pi_k+\log\mathcal N$으로 쪼개요.

#### 최종 답

(a) $\dfrac{\partial Q}{\partial\mu_k}=\sum_n r_{nk}(x_n-\mu_k)$예요.

(b) $\mu_k=\dfrac{1}{N_k}\sum_n r_{nk}x_n$, $\mu_1=\frac13$, $\mu_2=3$이고, 합이 로그 바깥에 있어 항이 분리돼요.

#### 검산

$\mu_1=\frac13$에서 $-\frac13+\frac13=0$, $\mu_2=3$에서 $-1+1=0$이에요.

#### 조건·구분

나누는 수는 $N$이 아니라 $N_k$예요.

#### 출제 근거

중간고사 형식(목적식을 미분해 추정량 구하기, 유도 뒤 설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s10–11. 관련 정리노트: [GMM의 Q에서 책임도가 나오고 갱신식이 분리돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s1-gmm-q)

#### 용어

- **유효 관측 수 $N_k$** — 성분 $k$가 모든 관측에서 받은 책임도의 합이에요. 정수가 아니어도 돼요.
- **M-step** — 책임도를 고정한 채 $Q$를 파라미터에 대해 최대화하는 단계예요.
- **책임도 가중 평균** — 관측값에 책임도를 곱해 더한 뒤 $N_k$로 나눈 값이에요.

---

<a id="p3"></a>

### P3. 두 분포 q에서 ELBO와 KL 발산 계산하기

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

- (a) $p(x\mid\boldsymbol\theta)$와 사후확률 $p(z{=}k\mid x,\boldsymbol\theta)$를 구해 보세요. $q_A=(1,0,0)$의 $\mathrm{ELBO}$와 $D_{\mathrm{KL}}$을 $\log2$로 나타내고, 두 값의 합이 $\log p(x\mid\boldsymbol\theta)$와 같은지 확인해 보세요.
- (b) $q_B=\left(\frac12,\frac14,\frac14\right)$의 $\mathrm{ELBO}$와 $D_{\mathrm{KL}}$을 구해 보세요. $q_A$와 $q_B$ 중 EM의 E-step이 고르는 분포를 근거와 함께 말해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "계산 뒤 확인·판정" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s12–14의 ELBO 항등식과 tight 조건, 정리노트의 "q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?"에 기대요.

</details>

#### 풀이 목표

(a) 세 결합 밀도로 $p(x\mid\boldsymbol\theta)$와 사후확률을 구하고, $q_A=(1,0,0)$의 ELBO와 KL 발산을 계산해 합이 로그우도와 같은지 확인해요.

(b) $q_B=\left(\frac12,\frac14,\frac14\right)$의 ELBO와 KL 발산을 구하고, 두 분포 중 E-step이 고르는 쪽을 근거와 함께 판정해요.

상황으로 보면, 천장(로그우도)은 그대로 있고 짐작 $q$에 따라 바닥(ELBO)만 오르내려요. 바닥과 천장 사이의 틈이 KL 발산이에요.

#### 풀이 단서

기호 배역은 **고정값** 결합 밀도 $\frac14,\frac18,\frac18$, **고르는 도구** $q$예요. 결합 밀도를 모두 더하면 $p(x\mid\boldsymbol\theta)$이고, 각각을 그 합으로 나누면 사후확률이에요.

어떤 $q$를 골라도 $\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q)+D_{\mathrm{KL}}(q)$가 성립해요([로그우도 = ELBO + KL](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-elbo-identity)). KL 발산은 $q$가 사후분포와 같을 때만 $0$이에요([q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-kl-gap)).

#### 첫 단계

결합 밀도를 더해요. $p(x\mid\boldsymbol\theta)=\frac14+\frac18+\frac18=\frac12$이고 $\log p(x\mid\boldsymbol\theta)=-\log2$예요.

#### 핵심 풀이

#### (a) 사후확률과 q_A

결합 밀도를 $\frac12$로 나누면 사후확률이에요.

$$
p(z{=}k\mid x,\boldsymbol\theta)=\left(\tfrac12,\tfrac14,\tfrac14\right)
$$

$q_A=(1,0,0)$은 $k=1$ 항 하나만 남아요.

$$
\mathrm{ELBO}(q_A)=1\cdot\log\frac{1/4}{1}=-2\log2
$$

$$
D_{\mathrm{KL}}(q_A)=1\cdot\log\frac{1}{1/2}=\log2
$$

합은 $-2\log2+\log2=-\log2$로 $\log p(x\mid\boldsymbol\theta)$와 같아요.

#### (b) q_B와 E-step의 선택

| $k$ | 결합 밀도 | $q_B(k)$ | 결합 ÷ $q_B$ | 사후 ÷ $q_B$ |
|---|---|---|---|---|
| $1$ | $\frac14$ | $\frac12$ | $\frac12$ | $1$ |
| $2$ | $\frac18$ | $\frac14$ | $\frac12$ | $1$ |
| $3$ | $\frac18$ | $\frac14$ | $\frac12$ | $1$ |

ELBO의 로그 안은 세 항 모두 $\frac12$이고, KL 발산의 로그 안은 세 항 모두 $1$이에요.

$$
\mathrm{ELBO}(q_B)=\left(\tfrac12+\tfrac14+\tfrac14\right)\log\tfrac12=-\log2
$$

$$
D_{\mathrm{KL}}(q_B)=0
$$

판정: E-step이 고르는 분포는 $q_B$예요. $q_B$는 현재 파라미터의 사후분포라서 KL 발산이 $0$이고 ELBO가 로그우도 $-\log2$와 같아요. $q_A$는 가장 그럴듯한 성분에 확률을 모두 준 분포라서 틈 $\log2$가 남아요.

#### 최종 답

(a) $p(x\mid\boldsymbol\theta)=\frac12$, 사후확률은 $\left(\frac12,\frac14,\frac14\right)$이에요. $\mathrm{ELBO}(q_A)=-2\log2$, $D_{\mathrm{KL}}(q_A)=\log2$이고 합은 $-\log2=\log p(x\mid\boldsymbol\theta)$예요.

(b) $\mathrm{ELBO}(q_B)=-\log2$, $D_{\mathrm{KL}}(q_B)=0$이에요. E-step은 사후분포인 $q_B$를 골라요. KL 발산이 $0$이라 ELBO가 로그우도에 닿기 때문이에요.

#### 답 확인

#### (a) 사후확률의 합

$\frac12+\frac14+\frac14=1$이에요. $q_A$의 합 $-\log2$는 약 $-0.693$이고 $\log\frac12$와 같아요.

#### (b) 항등식

$\mathrm{ELBO}(q_B)+D_{\mathrm{KL}}(q_B)=-\log2+0=-\log2$로 $q_A$ 때와 같은 로그우도가 나와요. 두 ELBO를 비교하면 $-2\log2\lt-\log2$로 $q_A$ 쪽이 더 낮아요.

#### 주의할 점

KL 발산의 분모에 사후확률 대신 결합 밀도를 넣으면 틀려요. $q_A$에서 $\log\frac{1}{1/4}=2\log2$가 나오는데, 그러면 합이 $0$이 되어 $-\log2$와 맞지 않아요. ELBO에는 결합 밀도, KL 발산에는 사후확률이 들어가요.

**페이지 요약**

#### 떠올릴 개념·공식

$\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q)+D_{\mathrm{KL}}(q)$예요. KL 발산은 $q$가 사후분포일 때만 $0$이에요.

#### 첫 줄

$p(x\mid\boldsymbol\theta)=\frac14+\frac18+\frac18=\frac12$을 구해요.

#### 최종 답

(a) 사후확률 $\left(\frac12,\frac14,\frac14\right)$, $\mathrm{ELBO}(q_A)=-2\log2$, $D_{\mathrm{KL}}(q_A)=\log2$, 합 $-\log2$예요.

(b) $\mathrm{ELBO}(q_B)=-\log2$, $D_{\mathrm{KL}}(q_B)=0$이고 E-step은 $q_B$를 골라요.

#### 검산

두 $q$ 모두 합이 $-\log2$예요.

#### 조건·구분

ELBO에는 결합 밀도, KL 발산에는 사후확률이 들어가요.

#### 출제 근거

중간고사 형식(계산 뒤 확인·판정)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s12–14. 관련 정리노트: [q를 바꾸면 ELBO와 KL이 어떻게 나뉘나요?](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-kl-gap)

#### 용어

- **ELBO(evidence lower bound)** — 분포 $q$로 만든 로그우도의 하한이에요. 로그우도보다 클 수 없어요.
- **KL 발산(KL divergence)** — $q$와 사후분포가 얼마나 다른지 재는 값이에요. $0$ 이상이고 두 분포가 같을 때만 $0$이에요.
- **사후분포(posterior distribution)** — 관측 $x$를 본 뒤 $z$가 각 성분이었을 확률이에요.

---

<a id="p4"></a>

### P4. 로그우도 = ELBO + KL 항등식 유도하기

자작 p4 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=4)

#### 주어진 조건

관측 $x$와 이산 잠재변수 $z\in\{1,\dots,K\}$가 있는 모델이에요. $q(z)$는 $z$에 대한 임의의 분포이고 모든 $z$에서 $q(z)\gt0$, $\sum_z q(z)=1$이에요. 모든 $\boldsymbol\theta$와 모든 $z$에서 $p(z\mid x,\boldsymbol\theta)\gt0$이에요.

$$
\mathrm{ELBO}(q,\boldsymbol\theta)=\sum_{z}q(z)\log\frac{p(x,z\mid\boldsymbol\theta)}{q(z)}
$$

$$
D_{\mathrm{KL}}(q,\boldsymbol\theta)=\sum_{z}q(z)\log\frac{q(z)}{p(z\mid x,\boldsymbol\theta)}
$$

$$
Q(\boldsymbol\theta\mid\boldsymbol\theta^{(t)})=\sum_{z}p(z\mid x,\boldsymbol\theta^{(t)})\log p(x,z\mid\boldsymbol\theta)
$$

#### 구할 것

- (a) 곱셈 규칙 $p(x,z\mid\boldsymbol\theta)=p(z\mid x,\boldsymbol\theta)\,p(x\mid\boldsymbol\theta)$에서 출발해 $\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q,\boldsymbol\theta)+D_{\mathrm{KL}}(q,\boldsymbol\theta)$를 유도해 보세요.
- (b) $D_{\mathrm{KL}}\ge0$을 사실로 써서 $\mathrm{ELBO}(q,\boldsymbol\theta)\le\log p(x\mid\boldsymbol\theta)$를 보여 보세요. $q^{(t)}(z)=p(z\mid x,\boldsymbol\theta^{(t)})$로 고정하면 $\mathrm{ELBO}(q^{(t)},\boldsymbol\theta)=Q(\boldsymbol\theta\mid\boldsymbol\theta^{(t)})-\sum_z q^{(t)}(z)\log q^{(t)}(z)$임을 보이고, $q^{(t)}$를 고정했을 때 $\boldsymbol\theta$에 대한 $Q$의 최대점과 ELBO의 최대점이 같은 이유를 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 증명형(주어진 정의에서 출발해 결론까지 유도한 뒤 설명) 형식에 맞춘 자작 문제예요. 수업 Lecture08 s12–14의 ELBO 항등식 유도, 정리노트의 "로그우도 = ELBO + KL"에 기대요.

</details>

#### 풀이 목표

(a) 곱셈 규칙 한 줄에서 출발해 $\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q,\boldsymbol\theta)+D_{\mathrm{KL}}(q,\boldsymbol\theta)$를 유도해요.

(b) $D_{\mathrm{KL}}\ge0$을 써서 ELBO가 로그우도 이하임을 보이고, $q$를 현재 사후분포 $q^{(t)}$로 고정하면 ELBO가 $Q$에서 상수를 뺀 것임을 보인 뒤, 두 함수의 최대점이 같은 이유를 설명해요.

상황으로 보면, 로그우도라는 한 덩어리를 "우리가 올릴 수 있는 부분(ELBO)"과 "짐작이 빗나간 만큼의 틈(KL)"으로 나누는 일이에요.

#### 풀이 단서

기호 배역은 **고정값** $x$, **도구** $q(z)$(합이 $1$인 아무 분포), **자유 변수** $\boldsymbol\theta$예요. 아래에서는 $\sum_z q(z)f(z)$를 $\mathbb E_q[f(z)]$로 줄여 써요.

쓸 사실은 두 가지예요. $z$와 무관한 값은 $q$로 평균 내도 그대로예요. 곱셈 규칙에 로그를 취한 식은 모든 $z$에서 성립하므로 평균 안에 넣을 수 있어요([로그우도 = ELBO + KL](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-elbo-identity)). (b)에서는 가중치가 $p(z\mid x,\boldsymbol\theta^{(t)})$인 평균이 $Q$의 정의와 같다는 점을 써요([E-step과 M-step이 로그우도를 올리는 이유](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-monotone)).

#### 첫 단계

곱셈 규칙의 양변에 로그를 취해요. 모든 $z$에서 $\log p(x\mid\boldsymbol\theta)=\log p(x,z\mid\boldsymbol\theta)-\log p(z\mid x,\boldsymbol\theta)$예요.

#### 핵심 풀이

#### (a) 항등식 유도

식을 짧게 쓰려고 $z$의 함수 세 개를 $J=\log p(x,z\mid\boldsymbol\theta)$, $P=\log p(z\mid x,\boldsymbol\theta)$, $g=\log q(z)$로 두고, $L=\log p(x\mid\boldsymbol\theta)$로 두어요. 첫 단계의 식은 $L=J-P$예요.

$$
L=\mathbb E_q[L]
$$

↳ $L$은 $z$와 무관, $\sum_z q(z)=1$

$$
\hphantom{L}=\mathbb E_q[J-P]
$$

↳ 모든 $z$에서 $L=J-P$

$$
\hphantom{L}=\mathbb E_q[J-g]+\mathbb E_q[g-P]
$$

↳ $g$를 빼고 더함

$$
\hphantom{L}=\mathrm{ELBO}+D_{\mathrm{KL}}
$$

↳ 로그의 차 = 비의 로그

마지막 줄에서 $J-g=\log\frac{p(x,z\mid\boldsymbol\theta)}{q(z)}$이고 $g-P=\log\frac{q(z)}{p(z\mid x,\boldsymbol\theta)}$라서 두 평균이 각각 $\mathrm{ELBO}(q,\boldsymbol\theta)$와 $D_{\mathrm{KL}}(q,\boldsymbol\theta)$의 정의예요.

#### (b) 하한, Q와의 관계, 최대점

항등식에서 ELBO를 옮기고 $D_{\mathrm{KL}}\ge0$을 써요.

$$
L-\mathrm{ELBO}(q,\boldsymbol\theta)=D_{\mathrm{KL}}(q,\boldsymbol\theta)\ge0
$$

그래서 $\mathrm{ELBO}(q,\boldsymbol\theta)\le\log p(x\mid\boldsymbol\theta)$예요. 다음으로 ELBO의 로그를 차로 쪼개고 $q=q^{(t)}$를 넣어요.

빼는 항을 $H=\sum_z q^{(t)}(z)\log q^{(t)}(z)$로 두어요. 비의 로그를 로그의 차로 쪼개면 ELBO는 두 평균의 차예요.

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol\theta)=\mathbb E_{q^{(t)}}[J]-H
$$

첫 평균은 가중치가 $q^{(t)}(z)=p(z\mid x,\boldsymbol\theta^{(t)})$이므로 $Q$의 정의와 같아요.

$$
\mathbb E_{q^{(t)}}[J]=Q(\boldsymbol\theta\mid\boldsymbol\theta^{(t)})
$$

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol\theta)=Q(\boldsymbol\theta\mid\boldsymbol\theta^{(t)})-H
$$

이유: 빼는 항 $H$는 고정된 $\boldsymbol\theta^{(t)}$로만 정해지고 자유 변수 $\boldsymbol\theta$가 들어 있지 않아요. $\boldsymbol\theta$의 함수로 보면 ELBO와 $Q$는 상수만큼만 차이 나므로, 한쪽을 가장 크게 만드는 $\boldsymbol\theta$가 다른 쪽도 가장 크게 만들어요.

#### 최종 답

(a) 로그를 취한 곱셈 규칙을 $q$로 평균 내고 $\sum_z q(z)\log q(z)$를 빼고 더하면 $\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q,\boldsymbol\theta)+D_{\mathrm{KL}}(q,\boldsymbol\theta)$예요.

(b) $\log p(x\mid\boldsymbol\theta)-\mathrm{ELBO}=D_{\mathrm{KL}}\ge0$이라 ELBO는 로그우도 이하예요. $q^{(t)}$를 넣으면 첫 항이 $Q(\boldsymbol\theta\mid\boldsymbol\theta^{(t)})$이고, 빼는 항은 $\boldsymbol\theta$와 무관한 상수라서 $\boldsymbol\theta$에 대한 두 함수의 최대점이 같아요.

#### 답 확인

#### (a) 숫자로 확인

결합 밀도가 $\left(\frac13,\frac16\right)$인 두 성분 예에서 $p(x)=\frac12$, 사후확률은 $\left(\frac23,\frac13\right)$이에요. $q=\left(\frac12,\frac12\right)$이면 ELBO는 $\frac12\log\frac23+\frac12\log\frac13\approx-0.752$, KL 발산은 $\frac12\log\frac34+\frac12\log\frac32\approx0.059$이고 합은 약 $-0.693=\log\frac12$이에요.

#### (b) 같은 예에서 하한 확인

위 예에서 ELBO $-0.752$는 로그우도 $-0.693$보다 작아요. $q$를 사후확률 $\left(\frac23,\frac13\right)$로 바꾸면 로그 안이 두 항 모두 $\frac12$이라 ELBO가 $\log\frac12$로 로그우도와 같아져요.

#### 주의할 점

(b)에서 빼는 항을 $\sum_z p(z\mid x,\boldsymbol\theta)\log p(z\mid x,\boldsymbol\theta)$처럼 자유 변수 $\boldsymbol\theta$로 쓰면 상수가 아니게 되어 결론이 무너져요. $q^{(t)}$ 안의 파라미터는 고정된 $\boldsymbol\theta^{(t)}$예요. 또 이 항등식은 근사가 아니라 모든 $q$에서 정확히 성립하는 등식이에요.

**페이지 요약**

#### 떠올릴 개념·공식

$\log p(x\mid\boldsymbol\theta)=\log p(x,z\mid\boldsymbol\theta)-\log p(z\mid x,\boldsymbol\theta)$를 $q$로 평균 내고 $\log q(z)$를 빼고 더해요.

#### 첫 줄

곱셈 규칙의 양변에 로그를 취해요.

#### 최종 답

(a) $\log p(x\mid\boldsymbol\theta)=\mathrm{ELBO}(q,\boldsymbol\theta)+D_{\mathrm{KL}}(q,\boldsymbol\theta)$예요.

(b) $D_{\mathrm{KL}}\ge0$이라 ELBO는 하한이고, $\mathrm{ELBO}(q^{(t)},\boldsymbol\theta)=Q(\boldsymbol\theta\mid\boldsymbol\theta^{(t)})-\sum_z q^{(t)}(z)\log q^{(t)}(z)$에서 빼는 항이 상수라 최대점이 같아요.

#### 검산

결합 밀도 $\left(\frac13,\frac16\right)$, $q=\left(\frac12,\frac12\right)$에서 $-0.752+0.059\approx-0.693$이에요.

#### 조건·구분

$q^{(t)}$ 안의 파라미터는 고정된 $\boldsymbol\theta^{(t)}$, 최대화 변수는 $\boldsymbol\theta$예요.

#### 출제 근거

중간고사의 증명형 형식(정의에서 출발해 유도한 뒤 설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s12–14. 관련 정리노트: [로그우도 = ELBO + KL](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-elbo-identity)

#### 용어

- **ELBO(evidence lower bound)** — $\sum_z q(z)\log\frac{p(x,z\mid\boldsymbol\theta)}{q(z)}$예요. 로그우도의 하한이에요.
- **KL 발산(KL divergence)** — $q(z)$와 사후분포 $p(z\mid x,\boldsymbol\theta)$의 차이를 재는 값이에요. $0$ 이상이에요.
- **하한(lower bound)** — 언제나 대상 값 이하인 양이에요.

---

<a id="p5"></a>

### P5. EM 한 바퀴에서 부등식 사슬 확인하기

자작 p5 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=5)

#### 주어진 조건

성분 $2$개짜리 혼합모델과 관측 하나 $x$가 있어요. 성분 밀도는 $\phi_1=1$, $\phi_2=\frac12$로 고정이고 파라미터는 혼합비 $\boldsymbol\pi=(\pi_1,\pi_2)$뿐이에요. 현재 혼합비는 $\boldsymbol\pi^{(t)}=\left(\frac13,\frac23\right)$이에요. $\log$는 자연로그예요.

$$
p(x\mid\boldsymbol\pi)=\pi_1\phi_1+\pi_2\phi_2
$$

$$
\mathrm{ELBO}(q,\boldsymbol\pi)=\sum_{k=1}^{2}q(k)\log\frac{\pi_k\phi_k}{q(k)}
$$

E-step은 $q^{(t)}(k)=p(z{=}k\mid x,\boldsymbol\pi^{(t)})$로 두어요. 이 문제의 M-step 결과는 $\pi_k^{(t+1)}=q^{(t)}(k)$이고, 유도 없이 써도 돼요.

#### 구할 것

- (a) $q^{(t)}$를 구하고, $\log p(x\mid\boldsymbol\pi^{(t)})$와 $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})$를 $\log2$와 $\log3$으로 나타내 두 값이 같은지 확인해 보세요.
- (b) $\boldsymbol\pi^{(t+1)}$, $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})$, $\log p(x\mid\boldsymbol\pi^{(t+1)})$를 구해 보세요. $\log p(x\mid\boldsymbol\pi^{(t)})$와 방금 구한 ELBO, 로그우도 두 값을 작은 것부터 늘어놓고, 두 부등호가 각각 성립하는 근거를 말해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "앞 결과를 이어 쓰는 계산 뒤 판정·설명" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s12의 단조 증가 사슬, 정리노트의 "E-step과 M-step이 로그우도를 올리는 이유"에 기대요.

</details>

#### 풀이 목표

(a) 현재 혼합비 $\left(\frac13,\frac23\right)$로 사후분포 $q^{(t)}$를 구하고, 로그우도와 ELBO가 같은 값인지 확인해요.

(b) M-step으로 새 혼합비를 정한 뒤 ELBO와 로그우도를 다시 구하고, 출발 로그우도와 함께 세 값을 크기순으로 놓아 두 부등호의 근거를 말해요.

상황으로 보면, 바닥을 천장에 딱 붙이고(E-step), 바닥을 밀어 올리면(M-step), 천장은 바닥보다 아래일 수 없으니 함께 올라가요.

#### 풀이 단서

기호 배역은 **고정값** $\phi_1=1$, $\phi_2=\frac12$, **바뀌는 값** 혼합비 $\boldsymbol\pi^{(t)}\to\boldsymbol\pi^{(t+1)}$예요. $q^{(t)}$는 E-step에서 한 번 정한 뒤 (b)에서도 그대로 써요.

확인할 사슬은 $\log p(x\mid\boldsymbol\pi^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})\le\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})\le\log p(x\mid\boldsymbol\pi^{(t+1)})$예요([E-step과 M-step이 로그우도를 올리는 이유](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-monotone)). 로그 값의 크기 비교는 로그를 벗겨 안의 수를 비교하면 돼요.

#### 첫 단계

현재 혼합비로 결합 밀도를 만들어요. $\pi_1^{(t)}\phi_1=\frac13\cdot1=\frac13$, $\pi_2^{(t)}\phi_2=\frac23\cdot\frac12=\frac13$이에요.

#### 핵심 풀이

#### (a) E-step과 틈 없는 하한

두 결합 밀도의 합은 $p(x\mid\boldsymbol\pi^{(t)})=\frac23$이고, 두 값이 같아서 $q^{(t)}=\left(\frac12,\frac12\right)$이에요.

$$
\log p(x\mid\boldsymbol\pi^{(t)})=\log\tfrac23=\log2-\log3
$$

ELBO는 두 항의 로그 안이 모두 $\frac{1/3}{1/2}=\frac23$이에요.

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})=\left(\tfrac12+\tfrac12\right)\log\tfrac23=\log2-\log3
$$

두 값이 같아요. $q^{(t)}$가 사후분포라서 틈이 없어요.

#### (b) M-step과 세 값의 순서

M-step 결과는 $\boldsymbol\pi^{(t+1)}=q^{(t)}=\left(\frac12,\frac12\right)$이에요. 새 결합 밀도는 $\frac12\cdot1=\frac12$, $\frac12\cdot\frac12=\frac14$이에요.

$$
\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})=\tfrac12\log\frac{1/2}{1/2}+\tfrac12\log\frac{1/4}{1/2}=-\tfrac12\log2
$$

$$
\log p(x\mid\boldsymbol\pi^{(t+1)})=\log\left(\tfrac12+\tfrac14\right)=\log3-2\log2
$$

세 값을 로그 안의 수로 바꿔 비교해요.

| 값 | 정확한 식 | 로그 안 | 제곱 | 근삿값 |
|---|---|---|---|---|
| 출발 로그우도 | $\log2-\log3$ | $\frac23$ | $\frac49$ | $-0.405$ |
| M-step 뒤 ELBO | $-\frac12\log2$ | $\frac{1}{\sqrt2}$ | $\frac12$ | $-0.347$ |
| 새 로그우도 | $\log3-2\log2$ | $\frac34$ | $\frac9{16}$ | $-0.288$ |

$\frac49\lt\frac12$은 $8\lt9$, $\frac12\lt\frac9{16}$도 $8\lt9$라서 위에서 아래로 커져요.

근거: 첫 부등호는 M-step이에요. (a)에서 출발 로그우도가 $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})$와 같았고, M-step은 같은 $q^{(t)}$에서 ELBO를 가장 크게 만드는 혼합비를 골랐어요. 둘째 부등호는 KL 발산이 $0$ 이상이라는 사실이에요. 어떤 $q$에서도 ELBO는 로그우도 이하이므로 새 혼합비에서도 성립해요.

#### 최종 답

(a) $q^{(t)}=\left(\frac12,\frac12\right)$이고 $\log p(x\mid\boldsymbol\pi^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})=\log2-\log3$이에요.

(b) $\boldsymbol\pi^{(t+1)}=\left(\frac12,\frac12\right)$, $\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})=-\frac12\log2$, $\log p(x\mid\boldsymbol\pi^{(t+1)})=\log3-2\log2$예요. 순서는 $\log2-\log3\lt-\frac12\log2\lt\log3-2\log2$이고, 첫 부등호는 M-step의 ELBO 최대화, 둘째 부등호는 $D_{\mathrm{KL}}\ge0$에서 나와요.

#### 답 확인

#### (a) 사후분포

$\frac{1/3}{2/3}=\frac12$이 두 성분 모두에서 나오고 합이 $1$이에요.

#### (b) 새 틈의 크기

새 혼합비에서 사후분포는 $\left(\frac{1/2}{3/4},\frac{1/4}{3/4}\right)=\left(\frac23,\frac13\right)$이에요. $q^{(t)}=\left(\frac12,\frac12\right)$과의 KL 발산은 $\frac12\log\frac34+\frac12\log\frac32=\frac12\log\frac98\approx0.059$이고, 둘째 간격 $-0.288-(-0.347)=0.059$와 같아요.

#### 주의할 점

(b)의 ELBO를 구할 때 $q$까지 새 사후분포 $\left(\frac23,\frac13\right)$로 바꾸면 ELBO가 새 로그우도 $\log\frac34$와 같아져서 가운데 값이 사라져요. 사슬의 가운데 값은 $q^{(t)}=\left(\frac12,\frac12\right)$을 그대로 둔 채 혼합비만 바꾼 값이에요.

**페이지 요약**

#### 떠올릴 개념·공식

$\log p(x\mid\boldsymbol\pi^{(t)})=\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t)})\le\mathrm{ELBO}(q^{(t)},\boldsymbol\pi^{(t+1)})\le\log p(x\mid\boldsymbol\pi^{(t+1)})$예요.

#### 첫 줄

결합 밀도 $\frac13\cdot1=\frac13$, $\frac23\cdot\frac12=\frac13$을 만들어요.

#### 최종 답

(a) $q^{(t)}=\left(\frac12,\frac12\right)$, 두 값 모두 $\log2-\log3$이에요.

(b) $\boldsymbol\pi^{(t+1)}=\left(\frac12,\frac12\right)$, $-\frac12\log2$, $\log3-2\log2$이고, 첫 부등호는 M-step, 둘째는 $D_{\mathrm{KL}}\ge0$이에요.

#### 검산

제곱하면 $\frac49\lt\frac12\lt\frac9{16}$이에요.

#### 조건·구분

가운데 값은 $q^{(t)}$를 그대로 두고 혼합비만 바꾼 ELBO예요.

#### 출제 근거

중간고사 형식(앞 결과를 이어 쓰는 계산 뒤 판정·설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s12. 관련 정리노트: [E-step과 M-step이 로그우도를 올리는 이유](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s2-monotone)

#### 용어

- **E-step** — $q$를 현재 파라미터의 사후분포로 정해 ELBO를 로그우도에 붙이는 단계예요.
- **M-step** — $q$를 고정한 채 ELBO(같은 뜻으로 $Q$)를 파라미터에 대해 최대화하는 단계예요.
- **단조 증가(monotone improvement)** — 반복마다 관측 로그우도가 줄지 않는 성질이에요.

---

<a id="p6"></a>

### P6. 분산을 줄이면 책임도가 굳는 과정 보이기

자작 p6 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1125_EM_ELBO-%EB%AC%B8%EC%A0%9C.pdf#page=6)

#### 주어진 조건

$1$차원에서 성분 $2$개짜리 GMM을 생각해요. 평균은 $\mu_1=0$, $\mu_2=2$이고 두 성분의 분산은 같은 값 $\sigma^2$이에요. 혼합비는 $\pi_1=\pi_2=\frac12$이에요. $c$는 양의 상수이고 $\ln$은 자연로그예요.

$$
\mathcal N(x\mid\mu,\sigma^2)=\frac{1}{c\,\sigma}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right)
$$

$$
r_1(x)=\frac{\pi_1\,\mathcal N(x\mid\mu_1,\sigma^2)}{\pi_1\,\mathcal N(x\mid\mu_1,\sigma^2)+\pi_2\,\mathcal N(x\mid\mu_2,\sigma^2)}
$$

#### 구할 것

- (a) $r_1(x)=\dfrac{1}{1+e^{(2x-2)/\sigma^2}}$임을 보여 보세요.
- (b) 관측 $x=1-\frac12\ln3$에서 $\sigma^2=1$일 때와 $\sigma^2=\frac12$일 때의 $r_1(x)$를 구해 보세요. 같은 관측에서 $\sigma^2\to0$일 때 $r_1(x)$의 극한을 구하고, 이 극한에서 E-step이 어떤 배정 규칙이 되는지 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "가우시안 지수 정리, 앞 결과로 계산한 뒤 설명" 형식에 맞춘 자작 문제예요. 수업 Lecture08 s17의 K-means 특수 경우($\sigma^2\to0$), 정리노트의 "분산을 0으로 보내면 K-means가 돼요"에 기대요.

</details>

#### 풀이 목표

(a) 평균이 $0$, $2$이고 분산이 같은 두 가우시안에서 책임도 $r_1(x)$를 지수함수 하나가 든 식으로 정리해요.

(b) 관측 $x=1-\frac12\ln3$에서 분산을 $1$, $\frac12$로 줄일 때의 책임도를 구하고, 분산이 $0$으로 갈 때의 극한과 그때 E-step이 어떤 배정 규칙이 되는지 설명해요.

상황으로 보면, 두 모둠 사이에 선 아이를 처음에는 두 모둠에 나눠 세다가, 기준을 엄격하게 할수록 더 가까운 모둠에 통째로 넣게 돼요.

#### 풀이 단서

기호 배역은 **고정값** $\mu_1=0$, $\mu_2=2$, $\pi_1=\pi_2=\frac12$, **바꾸는 값** $\sigma^2$예요. 두 성분의 혼합비와 앞 상수 $\frac{1}{c\sigma}$가 같아서 책임도의 분자·분모에서 약분돼요.

남은 지수항끼리의 비는 분자·분모를 한쪽 지수항으로 나누면 지수의 차로 정리돼요([분산을 0으로 보내면 K-means가 돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s3-kmeans)). (b)의 $\ln3$은 지수가 $3$의 거듭제곱으로 떨어지게 하려는 단서예요.

#### 첫 단계

공통 인수 $\frac12\cdot\frac{1}{c\sigma}$를 약분해요. 분자에는 $e^{-x^2/(2\sigma^2)}$, 분모에는 $e^{-x^2/(2\sigma^2)}+e^{-(x-2)^2/(2\sigma^2)}$이 남아요.

#### 핵심 풀이

#### (a) 책임도 식

식을 짧게 쓰려고 $a=e^{-x^2/(2\sigma^2)}$, $b=e^{-(x-2)^2/(2\sigma^2)}$으로 두어요.

$$
r_1(x)=\frac{a}{a+b}
$$

↳ 혼합비와 앞 상수 약분

$$
\hphantom{r_1(x)}=\frac{1}{1+b/a}
$$

↳ 분자·분모를 $a$로 나눔

$$
\hphantom{r_1(x)}=\frac{1}{1+e^{(4x-4)/(2\sigma^2)}}
$$

↳ $x^2-(x-2)^2=4x-4$

$$
\hphantom{r_1(x)}=\frac{1}{1+e^{(2x-2)/\sigma^2}}
$$

↳ 지수 약분

셋째 줄에서 $b/a$의 지수는 $\frac{-(x-2)^2+x^2}{2\sigma^2}$이에요.

#### (b) 수치, 극한, 배정 규칙

$x=1-\frac12\ln3$이면 $2x-2=-\ln3$이에요. 지수항은 $e^{-\ln3/\sigma^2}$이에요.

| $\sigma^2$ | 지수 | 지수항 | $r_1(x)$ |
|---|---|---|---|
| $1$ | $-\ln3$ | $\frac13$ | $\frac{1}{1+1/3}=\frac34$ |
| $\frac12$ | $-2\ln3$ | $\frac19$ | $\frac{1}{1+1/9}=\frac9{10}$ |
| $\to0$ | $\to-\infty$ | $\to0$ | $\to1$ |

$-\ln3$이 음수라서 $\sigma^2$을 줄일수록 지수가 $-\infty$로 가고 지수항이 $0$으로 가요. 그래서 극한은 $1$이에요.

설명: 이 관측은 $x\lt1$이라 $\mu_1=0$에 더 가까워요. 분산을 줄일수록 더 가까운 평균의 책임도가 $1$로, 다른 성분의 책임도가 $0$으로 굳어요. 극한에서 E-step은 관측을 가장 가까운 평균의 성분 하나에 통째로 넣는 하드 배정(hard assignment)이 되고, 이것이 K-means의 배정 단계예요.

#### 최종 답

(a) 혼합비와 앞 상수를 약분하고 분자·분모를 $e^{-x^2/(2\sigma^2)}$으로 나누면 지수에 $\frac{4x-4}{2\sigma^2}=\frac{2x-2}{\sigma^2}$이 남아 $r_1(x)=\dfrac{1}{1+e^{(2x-2)/\sigma^2}}$이에요.

(b) $\sigma^2=1$이면 $r_1=\frac34$, $\sigma^2=\frac12$이면 $r_1=\frac9{10}$, 극한은 $1$이에요. 극한에서 E-step은 가장 가까운 평균에 통째로 넣는 하드 배정이 되어 K-means의 배정 단계와 같아요.

#### 답 확인

#### (a) 한가운데 대입

$x=1$은 두 평균의 한가운데라 책임도가 $\frac12$이어야 해요. 식에 넣으면 $\frac{1}{1+e^{0}}=\frac12$로 맞고, $\sigma^2$이 무엇이든 그대로예요.

#### (b) 방향 확인

$x=1-\frac12\ln3\approx0.451$은 $1$보다 작아 $\mu_1$ 쪽이에요. $\frac34\lt\frac9{10}\lt1$로 분산을 줄일수록 책임도가 커져요.

#### 주의할 점

지수의 부호를 거꾸로 써서 $e^{(2-2x)/\sigma^2}$으로 두면 $\sigma^2=1$에서 $r_1=\frac{1}{1+3}=\frac14$이 되고 극한이 $0$이 돼요. 그러면 더 먼 평균에 배정하는 결과가 나와서 방향이 틀렸음을 알 수 있어요. 또 두 성분의 분산이 다르면 앞 상수가 약분되지 않아 이 식을 쓸 수 없어요.

**페이지 요약**

#### 떠올릴 개념·공식

분산과 혼합비가 같으면 공통 인수가 약분되고, 책임도는 지수의 차 하나로 정해져요.

#### 첫 줄

$\frac12\cdot\frac{1}{c\sigma}$를 약분해 지수항만 남겨요.

#### 최종 답

(a) $r_1(x)=\dfrac{1}{1+e^{(2x-2)/\sigma^2}}$이에요.

(b) $\frac34$, $\frac9{10}$, 극한 $1$이고, 극한에서 E-step은 가장 가까운 평균에 넣는 하드 배정이에요.

#### 검산

$x=1$에서 $r_1=\frac12$이에요.

#### 조건·구분

두 성분의 분산이 같아야 앞 상수가 약분돼요.

#### 출제 근거

중간고사 형식(가우시안 지수 정리, 앞 결과로 계산한 뒤 설명)에 맞춘 자작 문제예요. 수업: 1125 Lecture08 s17. 관련 정리노트: [분산을 0으로 보내면 K-means가 돼요](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1125_EM_ELBO.html#s3-kmeans)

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
- (b) 표의 소프트 책임도로 새 평균 $\mu_1^{\text{new}}$, $\mu_2^{\text{new}}$를 구해 보세요. 소프트 배정의 $\mu_1^{\text{new}}$가 하드 배정의 값보다 큰 이유를 설명해 보세요.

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
