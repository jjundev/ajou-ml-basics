# 머신러닝기초 복습 1202 문제설명

주어진 조건을 읽고, 첫 줄을 쓰고, 이유를 따라가며 답을 확인해요.

문제의 첫 줄부터 검산까지 설명해요.

**목차**

- [문항별 설명](#problems)
  - [P1. 3차원 초평면의 법선과 반공간 판정하기](#p1)
  - [P2. 부호 점수로 정분류 판정하고 경계 위의 점 다루기](#p2)
  - [P3. 평행한 두 직선 사이의 최단 거리 구하기](#p3)
  - [P4. D차원 평행 초평면 사이의 최단 거리 증명하기](#p4)
  - [P5. 배율을 바꿔도 변하지 않는 점과 경계 사이 거리](#p5)
  - [P6. Formulation 1의 마진 상한을 세우고 최적해 확정하기](#p6)
  - [P7. Formulation 1을 볼록 QP로 바꾸고 해를 옮기기](#p7)

<a id="problems"></a>

## 문항별 설명

<a id="p1"></a>

### P1. 3차원 초평면의 법선과 반공간 판정하기

자작 p1 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=1)

#### 주어진 조건

$\mathbb R^3$에서 법선 벡터 $\mathbf w=(2,-1,2)^\top$와 편향 $b=-3$으로 초평면 $H$를 정해요. 다섯 점 $\mathbf a=(1,1,1)^\top$, $\mathbf c=(0,-3,0)^\top$, $\mathbf p=(3,0,0)^\top$, $\mathbf q=(0,0,0)^\top$, $\mathbf s=(2,1,0)^\top$이 주어져 있어요.

$$
H=\{\mathbf x\in\mathbb R^3\mid\mathbf w^\top\mathbf x+b=0\}
$$

#### 구할 것

- (a) $\mathbf a$와 $\mathbf c$가 $H$ 위의 점임을 확인하고 $\mathbf w^\top(\mathbf a-\mathbf c)$를 계산해 보세요. 이 결과를 써서 $H$를 $\mathbf w^\top(\mathbf x-\mathbf a)=0$ 꼴로 쓸 수 있음을 보이고, $\mathbf w$가 $H$와 어떤 관계인지 설명해 보세요.
- (b) $\mathbf p$, $\mathbf q$, $\mathbf s$에서 $\mathbf w^\top\mathbf x+b$의 값을 구해 각 점이 반공간 $\{\mathbf x\mid\mathbf w^\top\mathbf x+b\ge0\}$과 $\{\mathbf x\mid\mathbf w^\top\mathbf x+b\lt0\}$ 중 어디에 속하는지 판정해 보세요. 초평면의 정의에 $\mathbf w\neq\mathbf 0$ 조건이 필요한 이유를 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "계산 뒤 판정·설명" 형식에 맞춘 자작 문제예요. 수업 Lecture09 s10의 초평면 정의와 반공간 분할, 정리노트의 "직선에서 D차원 초평면과 반공간 분리까지"에 기대요.

</details>

#### 풀이 목표

(a) 두 점 $\mathbf a$, $\mathbf c$가 초평면 $H$ 위에 있는지 확인하고, 두 점을 이은 차벡터와 $\mathbf w$의 내적을 구해요. 그 결과로 $H$를 $\mathbf w^\top(\mathbf x-\mathbf a)=0$ 꼴로 바꿔 쓰고 $\mathbf w$의 역할을 설명해요.

(b) 세 점 $\mathbf p$, $\mathbf q$, $\mathbf s$에서 $\mathbf w^\top\mathbf x+b$의 값을 구해 어느 반공간인지 판정하고, $\mathbf w\neq\mathbf 0$ 조건이 필요한 이유를 설명해요.

상황으로 보면, 방 안에 세운 칸막이 하나예요. 칸막이 위에서 어느 쪽으로 걸어도 $\mathbf w$와는 직각이고, 칸막이의 어느 편인지는 숫자 하나의 부호로 정해요.

#### 풀이 단서

기호 배역은 **고정값** $\mathbf w=(2,-1,2)^\top$, $b=-3$, **넣어 볼 점** $\mathbf a$, $\mathbf c$, $\mathbf p$, $\mathbf q$, $\mathbf s$예요. 초평면 위의 점은 $\mathbf w^\top\mathbf x+b=0$, 곧 $\mathbf w^\top\mathbf x=3$을 만족해요.

초평면 위의 두 점을 빼면 편향 $b$가 사라져서 $\mathbf w$와 차벡터의 내적이 $0$이 돼요([직선에서 D차원 초평면과 반공간 분리까지](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s1-hyperplane-def)). 반공간은 $\mathbf w^\top\mathbf x+b$의 부호만으로 나눠요.

#### 첫 단계

$\mathbf a$를 좌변에 넣어요. $\mathbf w^\top\mathbf a+b=2\cdot1-1\cdot1+2\cdot1-3=0$이에요.

#### 핵심 풀이

#### (a) 초평면 위의 점과 법선

$\mathbf c$도 좌변에 넣어요.

$$
\mathbf w^\top\mathbf c+b=0+3+0-3=0
$$

두 점 모두 $H$ 위에 있어요. 차벡터를 만들어 $\mathbf w$와 내적해요.

$$
\mathbf a-\mathbf c=(1,4,1)^\top
$$

$$
\mathbf w^\top(\mathbf a-\mathbf c)=2-4+2=0
$$

$\mathbf w^\top\mathbf a=3=-b$이므로 $b$ 자리에 $-\mathbf w^\top\mathbf a$를 넣을 수 있어요.

$$
\mathbf w^\top\mathbf x+b=\mathbf w^\top\mathbf x-\mathbf w^\top\mathbf a
$$

↳ $b=-\mathbf w^\top\mathbf a$

$$
\hphantom{\mathbf w^\top\mathbf x+b}=\mathbf w^\top(\mathbf x-\mathbf a)
$$

↳ $\mathbf w^\top$로 묶음

그래서 $H=\{\mathbf x\mid\mathbf w^\top(\mathbf x-\mathbf a)=0\}$이에요. 설명: $H$ 위의 어떤 점 $\mathbf x$를 잡아도 $\mathbf x-\mathbf a$는 $H$ 위에 놓인 방향이고 $\mathbf w$와 내적이 $0$이에요. $\mathbf w$는 $H$ 위의 모든 방향과 수직인 법선 벡터예요.

#### (b) 반공간 판정과 조건의 이유

| 점 | $\mathbf w^\top\mathbf x+b$ | 판정 |
|---|---|---|
| $\mathbf p=(3,0,0)^\top$ | $6-3=3$ | $\ge0$ 쪽 |
| $\mathbf q=(0,0,0)^\top$ | $0-3=-3$ | $\lt0$ 쪽 |
| $\mathbf s=(2,1,0)^\top$ | $4-1+0-3=0$ | 경계 위, $\ge0$ 쪽 |

$\mathbf s$는 값이 $0$이라 $H$ 위에 있고, 집합의 정의에서 등호가 붙은 $\ge0$ 쪽에 속해요.

이유: $\mathbf w=\mathbf 0$이면 모든 $\mathbf x$에서 좌변이 상수 $b$예요. $b=0$이면 조건을 만족하는 점이 공간 전체이고, $b\neq0$이면 하나도 없어요. 어느 경우에도 공간을 둘로 가르는 경계가 생기지 않아서 $\mathbf w\neq\mathbf 0$이 필요해요.

#### 최종 답

(a) $\mathbf a$, $\mathbf c$ 모두 좌변이 $0$이고 $\mathbf w^\top(\mathbf a-\mathbf c)=0$이에요. $\mathbf w^\top\mathbf a=-b$라서 $H=\{\mathbf x\mid\mathbf w^\top(\mathbf x-\mathbf a)=0\}$이고, $\mathbf w$는 $H$에 수직인 법선 벡터예요.

(b) 값은 $\mathbf p$에서 $3$, $\mathbf q$에서 $-3$, $\mathbf s$에서 $0$이에요. $\mathbf p$와 $\mathbf s$는 $\ge0$ 쪽($\mathbf s$는 경계 위), $\mathbf q$는 $\lt0$ 쪽이에요. $\mathbf w=\mathbf 0$이면 좌변이 상수 $b$라 경계가 생기지 않아요.

#### 답 확인

#### (a) 다른 점으로 확인

$\mathbf s=(2,1,0)^\top$도 $H$ 위의 점이에요. $\mathbf s-\mathbf a=(1,0,-1)^\top$이고 $\mathbf w$와의 내적은 $2+0-2=0$이에요. 새 꼴 $\mathbf w^\top(\mathbf x-\mathbf a)=0$을 $\mathbf s$가 만족해요.

#### (b) 새 꼴로 다시 계산

$\mathbf p-\mathbf a=(2,-1,-1)^\top$이고 $\mathbf w^\top(\mathbf p-\mathbf a)=4+1-2=3$이에요. $\mathbf q-\mathbf a=(-1,-1,-1)^\top$이고 내적은 $-2+1-2=-3$이에요. 표의 값과 같아요.

#### 주의할 점

$\mathbf w$를 초평면 위에 놓인 방향으로 읽으면 틀려요. $\mathbf w=(2,-1,2)^\top$ 자체를 차벡터 자리에 넣으면 $\mathbf w^\top\mathbf w=9\neq0$이라 $H$ 위의 방향이 아니에요. 또 $3$차원 이상에서는 "위쪽·아래쪽"으로 구분하지 않고 $\mathbf w^\top\mathbf x+b$의 부호로만 두 쪽을 나눠요.

**페이지 요약**

#### 떠올릴 개념·공식

초평면 위의 점은 $\mathbf w^\top\mathbf x+b=0$을 만족하고, 두 점을 빼면 $\mathbf w^\top(\mathbf a-\mathbf c)=0$이에요.

#### 첫 줄

$\mathbf w^\top\mathbf a+b=2-1+2-3=0$을 확인해요.

#### 최종 답

(a) $\mathbf w^\top(\mathbf a-\mathbf c)=0$, $H=\{\mathbf x\mid\mathbf w^\top(\mathbf x-\mathbf a)=0\}$, $\mathbf w$는 법선 벡터예요.

(b) 값 $3$, $-3$, $0$이고 $\mathbf p$, $\mathbf s$는 $\ge0$ 쪽, $\mathbf q$는 $\lt0$ 쪽이에요. $\mathbf w=\mathbf 0$이면 경계가 없어요.

#### 검산

$\mathbf w^\top(\mathbf s-\mathbf a)=2+0-2=0$이에요.

#### 조건·구분

$\mathbf w$는 $H$ 위의 방향이 아니라 $H$에 수직인 방향이에요.

#### 출제 근거

중간고사 형식(계산 뒤 판정·설명)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s10. 관련 정리노트: [직선에서 D차원 초평면과 반공간 분리까지](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s1-hyperplane-def)

#### 용어

- **초평면(hyperplane)** — $\mathbf w^\top\mathbf x+b=0$($\mathbf w\neq\mathbf 0$)을 만족하는 점들의 집합이에요.
- **법선 벡터(normal vector)** — 초평면 위의 모든 방향과 내적이 $0$인 벡터 $\mathbf w$예요.
- **반공간(halfspace)** — $\mathbf w^\top\mathbf x+b$의 부호에 따라 나뉘는 두 영역이에요.

---

<a id="p2"></a>

### P2. 부호 점수로 정분류 판정하고 경계 위의 점 다루기

자작 p2 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=2)

#### 주어진 조건

점수 함수 $g(\mathbf x)=x_1-2x_2+1$로 이진 분류를 해요. 예측 규칙은 $g(\mathbf x)\gt0$이면 $+1$, $g(\mathbf x)\lt0$이면 $-1$이고, 동점 $g(\mathbf x)=0$은 $+1$로 배정해요. 부호 점수는 $t_n=y_ng(\mathbf x_n)$이에요. 훈련 데이터는 다음 표와 같아요.

#### 구할 것

- (a) 네 점의 $g(\mathbf x_n)$과 $t_n$을 구하고, 예측 규칙에 따라 각 점이 정분류인지 오분류인지 판정해 보세요.
- (b) (a)의 결과에서 $t_n\ge0$인데도 오분류인 점을 찾아, "$t_n\ge0$이면 정분류"가 성립하지 않는 이유를 설명해 보세요. 또 예측 규칙은 그대로 두고 $(\mathbf w,b)$를 $(-\mathbf w,-b)$로 바꾼 점수 함수 $-g$에서 네 점의 부호 점수를 구하고, 초평면 $g(\mathbf x)=0$과 네 점의 분류 결과가 각각 달라지는지 그대로인지 설명해 보세요.

| $n$ | $\mathbf x_n$ | $y_n$ |
|---|---|---|
| $1$ | $(3,1)^\top$ | $+1$ |
| $2$ | $(1,2)^\top$ | $-1$ |
| $3$ | $(1,1)^\top$ | $-1$ |
| $4$ | $(0,2)^\top$ | $+1$ |

<details><summary>원문 보기</summary>

중간고사의 "표의 값을 계산한 뒤 판정·설명" 형식에 맞춘 자작 문제예요. 수업 Lecture09 s6–7, s9–10의 점수 함수와 부호 점수, 정리노트의 "점수 함수와 부호 점수로 정분류 판정하기"에 기대요.

</details>

#### 풀이 목표

(a) 네 점의 점수 $g(\mathbf x_n)$과 부호 점수 $t_n=y_ng(\mathbf x_n)$을 구하고, 예측 규칙에 따라 정분류인지 오분류인지 판정해요.

(b) $t_n\ge0$인데 오분류인 점을 찾아 그 이유를 설명하고, 점수 함수를 $-g$로 바꿨을 때 부호 점수, 초평면, 분류 결과가 어떻게 되는지 설명해요.

상황으로 보면, 자기 편 구역에 들어간 점에는 가산점을, 반대쪽에 들어간 점에는 감점을 주는 채점이에요. 금 위에 선 점은 $0$점이라 따로 규칙이 필요해요.

#### 풀이 단서

기호 배역은 **고정값** $g(\mathbf x)=x_1-2x_2+1$과 표의 네 점, **구하는 값** $g(\mathbf x_n)$, $t_n$이에요. 점수의 부호가 예측 라벨이고, 정답 라벨 $y_n$을 곱하면 두 클래스의 판정이 한 줄로 합쳐져요([점수 함수와 부호 점수로 정분류 판정하기](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s1-score-signed)).

$g(\mathbf x_n)\neq0$일 때는 $t_n\gt0$이 정분류, $t_n\lt0$이 오분류예요. $g(\mathbf x_n)=0$이면 $t_n=0$이고 판정은 동점 규칙이 정해요.

#### 첫 단계

$\mathbf x_1=(3,1)^\top$을 넣어요. $g(\mathbf x_1)=3-2\cdot1+1=2$예요.

#### 핵심 풀이

#### (a) 점수, 부호 점수, 판정

| 점 | $y_n$ | $g(\mathbf x_n)$ | $t_n$ | 예측 | 판정 |
|---|---|---|---|---|---|
| $\mathbf x_1=(3,1)^\top$ | $+1$ | $3-2+1=2$ | $2$ | $+1$ | 정분류 |
| $\mathbf x_2=(1,2)^\top$ | $-1$ | $1-4+1=-2$ | $2$ | $-1$ | 정분류 |
| $\mathbf x_3=(1,1)^\top$ | $-1$ | $1-2+1=0$ | $0$ | $+1$ (동점) | 오분류 |
| $\mathbf x_4=(0,2)^\top$ | $+1$ | $0-4+1=-3$ | $-3$ | $-1$ | 오분류 |

$\mathbf x_3$은 점수가 $0$이라 동점 규칙으로 $+1$이 되는데 정답이 $-1$이에요. $\mathbf x_4$는 점수가 음수라 $-1$로 예측되는데 정답이 $+1$이에요.

#### (b) 경계 위의 점과 부호를 뒤집은 점수

$t_n\ge0$인데 오분류인 점은 $\mathbf x_3$이에요. 이유: 경계 위에서는 $g=0$이라 라벨이 $+1$이든 $-1$이든 곱이 $0$이에요. 정분류이면 $t_n\ge0$이지만, 거꾸로 $t_n\ge0$이라고 정분류라고 할 수는 없어요. 모든 점을 확실히 정분류하려면 $t_n\gt0$이 필요해요.

점수 함수를 $-g$로 바꾸면 부호 점수는 $y_n\bigl(-g(\mathbf x_n)\bigr)=-t_n$이에요.

$$
(-t_1,-t_2,-t_3,-t_4)=(-2,-2,0,3)
$$

설명: $-g(\mathbf x)=0$과 $g(\mathbf x)=0$은 같은 점들의 집합이라 초평면은 그대로예요. 달라지는 것은 양쪽 반공간에 붙는 예측 라벨이에요. $\mathbf x_1$, $\mathbf x_2$는 오분류가 되고 $\mathbf x_4$는 정분류가 돼요. $\mathbf x_3$은 여전히 경계 위라 동점 규칙으로 $+1$이 되어 오분류예요.

#### 최종 답

(a) $g=(2,-2,0,-3)$, $t=(2,2,0,-3)$이에요. $\mathbf x_1$, $\mathbf x_2$는 정분류, $\mathbf x_3$, $\mathbf x_4$는 오분류예요.

(b) $\mathbf x_3$은 경계 위라 $t_3=0\ge0$이지만 동점 규칙으로 $+1$이 되어 오분류예요. 확실한 정분류 조건은 $t_n\gt0$이에요. $-g$의 부호 점수는 $(-2,-2,0,3)$이고, 초평면은 같지만 두 반공간의 예측 라벨이 뒤바뀌어요.

#### 답 확인

#### (a) 부호 일치로 확인

정분류인 $\mathbf x_1$, $\mathbf x_2$는 $g$의 부호와 $y_n$의 부호가 같아요($+,+$와 $-,-$). $\mathbf x_4$는 $g\lt0$, $y_4=+1$로 부호가 달라요. 표의 $t_n$ 부호와 맞아요.

#### (b) 합으로 확인

$g$의 부호 점수 합은 $2+2+0-3=1$이고 $-g$의 부호 점수 합은 $-2-2+0+3=-1$이에요. 모든 값의 부호만 바뀌었어요. $\mathbf x_3$의 $0$은 뒤집어도 $0$이에요.

#### 주의할 점

원점수 $g$의 부호만 보고 "음수면 오분류"라고 판정하면 틀려요. $\mathbf x_2$는 $g=-2\lt0$이지만 정답이 $-1$이라 정분류이고 $t_2=+2$예요. 판정은 $g$가 아니라 라벨을 곱한 $t_n$으로 해요.

**페이지 요약**

#### 떠올릴 개념·공식

$t_n=y_ng(\mathbf x_n)$이고, 경계 밖에서는 $t_n\gt0$이 정분류예요.

#### 첫 줄

$g(\mathbf x_1)=3-2+1=2$를 구해요.

#### 최종 답

(a) $g=(2,-2,0,-3)$, $t=(2,2,0,-3)$, 정분류는 $\mathbf x_1$, $\mathbf x_2$예요.

(b) $\mathbf x_3$은 $t_3=0$인데 오분류예요. $-g$에서는 $(-2,-2,0,3)$이고 초평면은 같아요.

#### 검산

정분류인 두 점은 $g$와 $y_n$의 부호가 같아요.

#### 조건·구분

판정은 $g$가 아니라 $t_n$의 부호로 해요.

#### 출제 근거

중간고사 형식(표의 값을 계산한 뒤 판정·설명)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s6–7, s9–10. 관련 정리노트: [점수 함수와 부호 점수로 정분류 판정하기](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s1-score-signed)

#### 용어

- **점수 함수(score function)** — $g(\mathbf x)=\mathbf w^\top\mathbf x+b$예요. 부호가 예측 라벨이에요.
- **부호 점수(signed score) $t_n$** — 정답 라벨을 곱한 $y_ng(\mathbf x_n)$이에요. 경계 밖에서 양수면 정분류예요.
- **동점(tie)** — $g(\mathbf x)=0$으로 경계 위에 놓인 경우예요. 배정 규칙을 미리 정해요.

---

<a id="p3"></a>

### P3. 평행한 두 직선 사이의 최단 거리 구하기

자작 p3 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=3)

#### 주어진 조건

$\mathbb R^2$에서 법선 벡터 $\mathbf w=(5,12)^\top$를 함께 쓰는 평행한 두 직선이 있어요. 두 식의 우변 차이를 상수항 차이 $r$이라 불러요. $H_0$ 위의 기준점은 $\mathbf x_0=(0,1)^\top$이에요.

$$
H_0:\;5x_1+12x_2-12=0
$$

$$
H_r:\;5x_1+12x_2-12=13
$$

#### 구할 것

- (a) 상수항 차이 $r$과 $\|\mathbf w\|$를 구하고, 두 직선의 $x_2$절편 사이 길이와 $x_1$절편 사이 길이를 구해 보세요.
- (b) $\mathbf x_1^*=\mathbf x_0+\dfrac{r}{\|\mathbf w\|^2}\mathbf w$를 계산해 이 점이 $H_r$ 위에 있음을 확인하고 $\|\mathbf x_1^*-\mathbf x_0\|$를 구해 보세요. (a)의 세 값 $r$, $x_2$절편 차, $x_1$절편 차가 두 직선 사이의 최단 거리가 아닌 이유를 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "계산 뒤 설명" 형식에 맞춘 자작 문제예요. 수업 Lecture09 s8, s11의 평행 초평면 거리, 정리노트의 "2차원 평행 직선으로 확인하는 최단 거리 r/‖w‖"에 기대요.

</details>

#### 풀이 목표

(a) 두 평행 직선의 상수항 차이 $r$, 법선의 길이 $\|\mathbf w\|$, 두 직선의 $x_2$절편 사이 길이와 $x_1$절편 사이 길이를 구해요.

(b) 기준점 $\mathbf x_0$에서 법선 방향으로 옮긴 점 $\mathbf x_1^*$을 구해 $H_r$ 위에 있는지 확인하고 그 선분의 길이를 구해요. (a)의 세 값이 최단 거리가 아닌 이유를 설명해요.

상황으로 보면, 나란히 기울어진 두 길을 건너는 일이에요. 세로나 가로로 건너면 비스듬해져서 길어지고, 길과 직각으로 건널 때 가장 짧아요.

#### 풀이 단서

기호 배역은 **고정값** $\mathbf w=(5,12)^\top$, 두 직선, 기준점 $\mathbf x_0=(0,1)^\top$, **구하는 값** 세 길이와 $\mathbf x_1^*$이에요. 절편은 다른 좌표에 $0$을 넣어 구해요.

같은 법선을 쓰고 상수항이 $r$만큼 다른 두 직선의 최단 거리는 $\frac{r}{\|\mathbf w\|}$예요([2차원 평행 직선으로 확인하는 최단 거리 r/‖w‖](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s2-distance-2d)). 비스듬한 선분의 길이에 법선과 이루는 각의 코사인을 곱하면 이 값이 나와요.

#### 첫 단계

두 식의 우변을 비교해요. 좌변이 같고 우변이 $0$과 $13$이라 $r=13$이에요.

#### 핵심 풀이

#### (a) 상수항 차이, 노름, 절편 차

$$
\|\mathbf w\|=\sqrt{25+144}=13
$$

$H_0$는 $5x_1+12x_2=12$, $H_r$은 $5x_1+12x_2=25$예요. 한 좌표에 $0$을 넣어 절편을 구해요.

| 절편 | $H_0$ | $H_r$ | 사이 길이 |
|---|---|---|---|
| $x_2$절편 ($x_1=0$) | $1$ | $\frac{25}{12}$ | $\frac{13}{12}$ |
| $x_1$절편 ($x_2=0$) | $\frac{12}{5}$ | $5$ | $\frac{13}{5}$ |

#### (b) 법선 방향으로 건너기

계수는 $\frac{r}{\|\mathbf w\|^2}=\frac{13}{169}=\frac1{13}$이에요.

$$
\mathbf x_1^*=(0,1)^\top+\tfrac1{13}(5,12)^\top=\left(\tfrac5{13},\tfrac{25}{13}\right)^\top
$$

$H_r$의 좌변에 넣어요.

$$
5\cdot\tfrac5{13}+12\cdot\tfrac{25}{13}-12=\tfrac{325}{13}-12=13
$$

좌변이 $13$이라 $\mathbf x_1^*$은 $H_r$ 위의 점이에요. 차벡터가 $\frac1{13}\mathbf w$이므로 길이는 다음과 같아요.

$$
\|\mathbf x_1^*-\mathbf x_0\|=\tfrac1{13}\|\mathbf w\|=1
$$

이 값은 $\frac{r}{\|\mathbf w\|}=\frac{13}{13}$과 같아요.

이유: $r=13$은 점수의 차이일 뿐 길이가 아니에요. 두 식에 같은 양수를 곱하면 직선은 그대로인데 $r$만 달라져요. 두 절편 선분은 직선에 수직이 아니라 비스듬히 건너는 선분이에요. 세로 선분 $(0,\frac{13}{12})^\top$과 법선이 이루는 각의 코사인은 $\frac{12}{13}$, 가로 선분 $(\frac{13}{5},0)^\top$과는 $\frac5{13}$이에요.

$$
\tfrac{13}{12}\cdot\tfrac{12}{13}=1,\qquad\tfrac{13}{5}\cdot\tfrac5{13}=1
$$

길이에 코사인을 곱하면 둘 다 $1$로 돌아와요. 코사인이 $1$보다 작은 만큼 비스듬한 선분이 더 길어요.

#### 최종 답

(a) $r=13$, $\|\mathbf w\|=13$, $x_2$절편 사이 길이 $\frac{13}{12}$, $x_1$절편 사이 길이 $\frac{13}{5}$예요.

(b) $\mathbf x_1^*=\left(\frac5{13},\frac{25}{13}\right)^\top$은 $H_r$ 위에 있고 $\|\mathbf x_1^*-\mathbf x_0\|=1=\frac{r}{\|\mathbf w\|}$예요. $r$은 $\mathbf w$의 크기에 따라 달라지는 점수 차이이고, 축 방향 선분은 직선에 수직이 아니라서 $1$보다 길어요.

#### 답 확인

#### (a) 절편을 식에 대입

$\left(0,\frac{25}{12}\right)^\top$을 넣으면 $12\cdot\frac{25}{12}-12=13$, $(5,0)^\top$을 넣으면 $25-12=13$이에요. 두 점 모두 $H_r$ 위에 있어요.

#### (b) 성분으로 길이 계산

$\mathbf x_1^*-\mathbf x_0=\left(\frac5{13},\frac{12}{13}\right)^\top$이고 길이는 $\sqrt{\frac{25+144}{169}}=1$이에요. 세 값과 비교하면 $1\lt\frac{13}{12}\lt\frac{13}{5}\lt13$으로 $1$이 가장 작아요.

#### 주의할 점

상수항 차이를 그대로 거리로 읽어 "거리 $13$"이라고 답하면 틀려요. 두 식을 $13$으로 나누면 같은 두 직선이 $\frac5{13}x_1+\frac{12}{13}x_2-\frac{12}{13}=0$과 $=1$이 되어 상수항 차이가 $1$로 바뀌어요. 거리는 언제나 $\|\mathbf w\|$로 나눈 $\frac{r}{\|\mathbf w\|}$예요.

**페이지 요약**

#### 떠올릴 개념·공식

평행한 두 초평면의 최단 거리는 $\frac{r}{\|\mathbf w\|}$이고, 달성점은 $\mathbf x_0+\frac{r}{\|\mathbf w\|^2}\mathbf w$예요.

#### 첫 줄

우변의 차이로 $r=13$을 읽어요.

#### 최종 답

(a) $r=13$, $\|\mathbf w\|=13$, 절편 차 $\frac{13}{12}$, $\frac{13}{5}$예요.

(b) $\mathbf x_1^*=\left(\frac5{13},\frac{25}{13}\right)^\top$, 최단 거리 $1$이에요. 축 방향 선분은 직선에 수직이 아니에요.

#### 검산

$\frac{13}{12}\cdot\frac{12}{13}=1$, $\frac{13}{5}\cdot\frac5{13}=1$이에요.

#### 조건·구분

$r$은 점수 차이, 거리는 $\frac{r}{\|\mathbf w\|}$예요.

#### 출제 근거

중간고사 형식(계산 뒤 설명)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s8, s11. 관련 정리노트: [2차원 평행 직선으로 확인하는 최단 거리 r/‖w‖](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s2-distance-2d)

#### 용어

- **평행 초평면(parallel hyperplanes)** — 같은 법선 벡터를 쓰고 상수항만 다른 두 초평면이에요.
- **수직 거리(perpendicular distance)** — 법선 방향으로 잰 길이예요. 두 평행 초평면 사이에서 가장 짧아요.
- **절편(intercept)** — 직선이 좌표축과 만나는 점의 좌표예요.

---

<a id="p4"></a>

### P4. D차원 평행 초평면 사이의 최단 거리 증명하기

자작 p4 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=4)

#### 주어진 조건

$\mathbf w\in\mathbb R^D$, $\mathbf w\neq\mathbf 0$, $b\in\mathbb R$, $r\gt0$이 고정되어 있고, 두 초평면 $H_0$, $H_r$은 아래 식을 만족하는 점 $\mathbf x\in\mathbb R^D$의 집합이에요. $\mathbf x_0$는 $H_0$ 위의 임의의 점, $\mathbf x_1$은 $H_r$ 위의 임의의 점이에요. 두 벡터 $\mathbf u$, $\mathbf v$의 사잇각을 $\alpha$라 하면 $\mathbf u^\top\mathbf v=\|\mathbf u\|\|\mathbf v\|\cos\alpha$이고 $\cos\alpha\le1$이에요.

$$
H_0:\;\mathbf w^\top\mathbf x+b=0
$$

$$
H_r:\;\mathbf w^\top\mathbf x+b=r
$$

#### 구할 것

- (a) $\mathbf w^\top(\mathbf x_1-\mathbf x_0)=r$임을 보이고, 이를 써서 $\|\mathbf x_1-\mathbf x_0\|\ge\dfrac{r}{\|\mathbf w\|}$를 증명해 보세요.
- (b) $\mathbf x_1^*=\mathbf x_0+\dfrac{r}{\|\mathbf w\|^2}\mathbf w$가 $H_r$ 위의 점이고 $\|\mathbf x_1^*-\mathbf x_0\|=\dfrac{r}{\|\mathbf w\|}$임을 보여 최단 거리를 확정해 보세요. $\mathbf w=(2,-1,2)^\top$, $b=-3$, $r=6$, $\mathbf x_0=(1,1,1)^\top$일 때 $\mathbf x_1^*$과 최단 거리를 구하고, 증명에서 $r\gt0$과 $\mathbf w\neq\mathbf 0$이 쓰인 곳을 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 증명형 형식(정의에서 출발해 부등식을 보이고 등호 조건 확인)에 맞춘 자작 문제예요. 수업 Lecture09 s11의 거리 증명, 정리노트의 "일반 D차원에서 두 평행 초평면 사이의 최단 거리 증명"에 기대요.

</details>

#### 풀이 목표

(a) 두 초평면 위에서 아무렇게나 잡은 두 점 $\mathbf x_0$, $\mathbf x_1$에 대해 $\mathbf w^\top(\mathbf x_1-\mathbf x_0)=r$을 보이고, 두 점 사이의 거리가 $\frac{r}{\|\mathbf w\|}$보다 작을 수 없음을 증명해요.

(b) 그 하한에 정확히 닿는 점 $\mathbf x_1^*$이 있음을 보여 최단 거리를 확정하고, $3$차원 수치 예로 계산한 뒤 두 조건 $r\gt0$, $\mathbf w\neq\mathbf 0$이 쓰인 곳을 설명해요.

상황으로 보면, "이보다 짧을 수는 없다"는 바닥을 먼저 깔고, 그 바닥을 실제로 밟는 길 하나를 보여 주는 두 단계 증명이에요.

#### 풀이 단서

기호 배역은 **고정값** $\mathbf w$, $b$, $r$, **아무렇게나 잡은 점** $\mathbf x_0\in H_0$, $\mathbf x_1\in H_r$이에요. 아래에서는 차벡터를 $\mathbf d=\mathbf x_1-\mathbf x_0$로 줄여 써요.

쓸 사실은 두 가지예요. 두 초평면 식을 빼면 $b$가 사라져요. 내적은 $\mathbf w^\top\mathbf d=\|\mathbf w\|\|\mathbf d\|\cos\alpha$이고 $\cos\alpha\le1$이에요([일반 D차원에서 두 평행 초평면 사이의 최단 거리 증명](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s2-distance-proof)). 최솟값을 확정하려면 하한과 달성점이 둘 다 필요해요.

#### 첫 단계

두 점이 놓인 초평면의 식을 써요. $\mathbf w^\top\mathbf x_1+b=r$, $\mathbf w^\top\mathbf x_0+b=0$이에요.

#### 핵심 풀이

#### (a) 하한 증명

두 식을 변끼리 빼면 $b$가 사라져요. $\mathbf d=\mathbf x_1-\mathbf x_0$예요.

$$
\mathbf w^\top\mathbf d=r
$$

↳ 두 초평면 식의 차

$$
\|\mathbf w\|\|\mathbf d\|\cos\alpha=r
$$

↳ 내적을 코사인으로 씀

$$
r\le\|\mathbf w\|\|\mathbf d\|
$$

↳ $\cos\alpha\le1$, 두 노름은 양수

$$
\|\mathbf d\|\ge\frac{r}{\|\mathbf w\|}
$$

↳ $\|\mathbf w\|\gt0$으로 나눔

둘째 줄에서 우변이 $r\gt0$이고 노름은 음수가 아니므로, 두 노름과 $\cos\alpha$가 모두 양수예요. 그래서 셋째 줄에서 $\cos\alpha$를 $1$로 바꿔도 부등호 방향이 맞아요.

#### (b) 달성점, 수치 예, 조건의 쓰임

$\mathbf x_1^*=\mathbf x_0+\frac{r}{\|\mathbf w\|^2}\mathbf w$를 $H_r$의 좌변에 넣어요. $\mathbf w^\top\mathbf w=\|\mathbf w\|^2$이에요.

$$
\mathbf w^\top\mathbf x_1^*+b=(\mathbf w^\top\mathbf x_0+b)+\frac{r}{\|\mathbf w\|^2}\|\mathbf w\|^2
$$

$$
\mathbf w^\top\mathbf x_1^*+b=0+r=r
$$

그래서 $\mathbf x_1^*\in H_r$이에요. 차벡터는 $\frac{r}{\|\mathbf w\|^2}\mathbf w$이므로 길이는 다음과 같아요.

$$
\|\mathbf x_1^*-\mathbf x_0\|=\frac{r}{\|\mathbf w\|^2}\|\mathbf w\|=\frac{r}{\|\mathbf w\|}
$$

어떤 두 점도 $\frac{r}{\|\mathbf w\|}$보다 가까울 수 없고 이 값에 닿는 점이 있으므로, 최단 거리는 $\frac{r}{\|\mathbf w\|}$예요.

수치를 넣어요. $\|\mathbf w\|^2=4+1+4=9$이고 계수는 $\frac69=\frac23$이에요.

$$
\mathbf x_1^*=(1,1,1)^\top+\tfrac23(2,-1,2)^\top=\left(\tfrac73,\tfrac13,\tfrac73\right)^\top
$$

$$
\frac{r}{\|\mathbf w\|}=\frac63=2
$$

설명: $\mathbf w\neq\mathbf 0$은 $\|\mathbf w\|\gt0$으로 나누는 곳과 $\mathbf x_1^*$의 분모에 쓰여요. $r\gt0$은 $\cos\alpha\gt0$을 보장해서 $\cos\alpha\le1$을 적용한 부등호의 방향을 지켜 줘요.

#### 최종 답

(a) 두 초평면 식을 빼면 $\mathbf w^\top(\mathbf x_1-\mathbf x_0)=r$이에요. 이를 $\|\mathbf w\|\|\mathbf x_1-\mathbf x_0\|\cos\alpha=r$로 쓰고 $\cos\alpha\le1$을 적용하면 $\|\mathbf x_1-\mathbf x_0\|\ge\frac{r}{\|\mathbf w\|}$예요.

(b) $\mathbf x_1^*$은 $H_r$ 위에 있고 $\|\mathbf x_1^*-\mathbf x_0\|=\frac{r}{\|\mathbf w\|}$라서 최단 거리는 $\frac{r}{\|\mathbf w\|}$예요. 수치 예에서는 $\mathbf x_1^*=\left(\frac73,\frac13,\frac73\right)^\top$, 최단 거리 $2$예요. $\mathbf w\neq\mathbf 0$은 나눗셈에, $r\gt0$은 $\cos\alpha\gt0$에 쓰여요.

#### 답 확인

#### (a) 비스듬한 점으로 확인

수치 예에서 $H_r$ 위의 다른 점 $(4,-1,0)^\top$을 잡으면 $8+1+0-3=6$으로 조건을 만족해요. $\mathbf x_0=(1,1,1)^\top$과의 차벡터는 $(3,-2,-1)^\top$이고 길이는 $\sqrt{14}\approx3.74$로 하한 $2$보다 커요. 내적은 $6+2-2=6=r$로 그대로예요.

#### (b) 달성점 대입

$\mathbf x_1^*=\left(\frac73,\frac13,\frac73\right)^\top$을 넣으면 $\frac{14}{3}-\frac13+\frac{14}{3}-3=9-3=6$이에요. 차벡터 $\left(\frac43,-\frac23,\frac43\right)^\top$의 길이는 $\sqrt{\frac{16+4+16}{9}}=2$예요.

#### 주의할 점

(a)의 부등식만 보이고 "그래서 최단 거리는 $\frac{r}{\|\mathbf w\|}$"라고 끝내면 증명이 덜 됐어요. 부등식은 "이보다 작지 않다"만 말해요. 예를 들어 $\|\mathbf d\|\ge0$도 참인 하한이지만 최단 거리는 $0$이 아니에요. 하한에 닿는 점 $\mathbf x_1^*$을 보여야 최솟값이 정해져요.

**페이지 요약**

#### 떠올릴 개념·공식

$\mathbf w^\top(\mathbf x_1-\mathbf x_0)=\|\mathbf w\|\|\mathbf x_1-\mathbf x_0\|\cos\alpha=r$이고 $\cos\alpha\le1$이에요.

#### 첫 줄

$\mathbf w^\top\mathbf x_1+b=r$과 $\mathbf w^\top\mathbf x_0+b=0$을 써요.

#### 최종 답

(a) $\|\mathbf x_1-\mathbf x_0\|\ge\frac{r}{\|\mathbf w\|}$예요.

(b) $\mathbf x_1^*\in H_r$이고 길이가 하한과 같아요. 수치 예는 $\left(\frac73,\frac13,\frac73\right)^\top$, 거리 $2$예요.

#### 검산

$\frac{14}{3}-\frac13+\frac{14}{3}-3=6$이에요.

#### 조건·구분

최솟값은 하한과 달성점을 둘 다 보여야 확정돼요.

#### 출제 근거

중간고사의 증명형 형식(부등식을 보이고 등호 조건 확인)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s11. 관련 정리노트: [일반 D차원에서 두 평행 초평면 사이의 최단 거리 증명](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s2-distance-proof)

#### 용어

- **차벡터 $\mathbf x_1-\mathbf x_0$** — $H_0$ 위의 점에서 $H_r$ 위의 점으로 가는 벡터예요. $\mathbf w$와의 내적이 항상 $r$이에요.
- **사잇각 $\alpha$** — $\mathbf w$와 차벡터가 이루는 각이에요. $\cos\alpha=1$이면 법선 방향으로 건너요.
- **하한(lower bound)** — 언제나 대상 값 이하인 양이에요. 닿는 점이 있으면 최솟값이에요.

---

<a id="p5"></a>

### P5. 배율을 바꿔도 변하지 않는 점과 경계 사이 거리

자작 p5 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=5)

#### 주어진 조건

$\mathbb R^2$의 훈련 데이터 네 점과 경계 후보 $g(\mathbf x)=\mathbf w^\top\mathbf x+b$가 있어요. $\mathbf w=(3,4)^\top$, $b=-1$이에요. 정분류된 점 $\mathbf x_n$과 경계 사이의 거리는 $\dfrac{y_n(\mathbf w^\top\mathbf x_n+b)}{\|\mathbf w\|}$예요.

#### 구할 것

- (a) 네 점의 부호 점수 $t_n=y_n(\mathbf w^\top\mathbf x_n+b)$와 경계까지의 거리를 구하고, 가장 작은 부호 점수와 가장 작은 거리를 적어 보세요.
- (b) $(\mathbf w,b)$를 $(c\mathbf w,cb)$로 바꿀 때 $c=2$와 $c=\frac15$ 각각에서 $\|c\mathbf w\|$, 가장 작은 부호 점수, 가장 작은 거리를 구해 보세요. 이 결과로 Formulation 1에서 $\|\mathbf w\|=1$을 제약으로 두는 이유를 설명해 보세요.

| $n$ | $\mathbf x_n$ | $y_n$ |
|---|---|---|
| $1$ | $(3,1)^\top$ | $+1$ |
| $2$ | $(2,4)^\top$ | $+1$ |
| $3$ | $(-1,-2)^\top$ | $-1$ |
| $4$ | $(-4,-3)^\top$ | $-1$ |

<details><summary>원문 보기</summary>

중간고사의 "계산 뒤 판정·설명" 형식에 맞춘 자작 문제예요. 수업 Lecture09 s12–14의 스케일 문제와 Formulation 1, 정리노트의 "단위 법선 벡터로 마진 r을 직접 키우기"에 기대요.

</details>

#### 풀이 목표

(a) 경계 후보 $3x_1+4x_2-1=0$에서 네 점의 부호 점수와 경계까지의 거리를 구하고, 각각의 최솟값을 적어요.

(b) $(\mathbf w,b)$에 배율 $c=2$, $c=\frac15$을 곱했을 때 노름, 가장 작은 부호 점수, 가장 작은 거리가 어떻게 되는지 구하고, Formulation 1이 $\|\mathbf w\|=1$을 제약으로 두는 이유를 설명해요.

상황으로 보면, 같은 길이를 센티미터로 재느냐 밀리미터로 재느냐의 차이예요. 숫자는 단위를 따라 달라지지만 실제 길이는 그대로예요.

#### 풀이 단서

기호 배역은 **고정값** 네 점과 라벨, 경계 후보 $\mathbf w=(3,4)^\top$, $b=-1$, **바꿔 보는 값** 배율 $c\gt0$이에요. 부호 점수는 $t_n=y_n(\mathbf w^\top\mathbf x_n+b)$, 거리는 $\frac{t_n}{\|\mathbf w\|}$예요.

$(c\mathbf w,cb)$로 바꾸면 부호 점수도 노름도 $c$배가 돼요. 거리는 둘의 비라서 $c$가 약분돼요([단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s3-formulation-1)).

#### 첫 단계

노름을 구해요. $\|\mathbf w\|=\sqrt{9+16}=5$예요.

#### 핵심 풀이

#### (a) 부호 점수와 거리

| 점 | $y_n$ | $3x_1+4x_2-1$ | $t_n$ | 거리 $\frac{t_n}{5}$ |
|---|---|---|---|---|
| $\mathbf x_1=(3,1)^\top$ | $+1$ | $9+4-1=12$ | $12$ | $\frac{12}{5}$ |
| $\mathbf x_2=(2,4)^\top$ | $+1$ | $6+16-1=21$ | $21$ | $\frac{21}{5}$ |
| $\mathbf x_3=(-1,-2)^\top$ | $-1$ | $-3-8-1=-12$ | $12$ | $\frac{12}{5}$ |
| $\mathbf x_4=(-4,-3)^\top$ | $-1$ | $-12-12-1=-25$ | $25$ | $5$ |

네 점 모두 $t_n\gt0$이라 정분류예요. 가장 작은 부호 점수는 $12$, 가장 작은 거리는 $\frac{12}{5}$이고 둘 다 $\mathbf x_1$, $\mathbf x_3$에서 나와요.

#### (b) 배율을 바꾼 결과와 제약의 이유

| 배율 | $\Vert c\mathbf w\Vert $ | 최소 부호 점수 | 최소 거리 |
|---|---|---|---|
| $c=1$ | $5$ | $12$ | $\frac{12}{5}$ |
| $c=2$ | $10$ | $24$ | $\frac{24}{10}=\frac{12}{5}$ |
| $c=\frac15$ | $1$ | $\frac{12}{5}$ | $\frac{12/5}{1}=\frac{12}{5}$ |

부호 점수와 노름이 똑같이 $c$배가 되므로 거리에서는 $c$가 약분돼요.

$$
\frac{c\,t_n}{\|c\mathbf w\|}=\frac{c\,t_n}{c\|\mathbf w\|}=\frac{t_n}{\|\mathbf w\|}
$$

이유: 경계는 움직이지 않았는데 가장 작은 부호 점수는 $12$, $24$, $\frac{12}{5}$로 달라졌고 거리는 $\frac{12}{5}$ 그대로예요. 노름을 묶어 두지 않으면 $c$를 키우는 것만으로 부호 점수의 하한 $r$을 끝없이 키울 수 있어서 "$r$ 최대화"가 뜻을 잃어요. $\|\mathbf w\|=1$로 고정하면 $c=\frac15$인 줄처럼 $r$이 실제 거리와 같아져서, $r$을 키우는 일이 마진을 키우는 일이 돼요.

#### 최종 답

(a) $t=(12,21,12,25)$, 거리는 $\left(\frac{12}{5},\frac{21}{5},\frac{12}{5},5\right)$예요. 가장 작은 부호 점수는 $12$, 가장 작은 거리는 $\frac{12}{5}$예요.

(b) $c=2$이면 노름 $10$, 최소 부호 점수 $24$, 최소 거리 $\frac{12}{5}$예요. $c=\frac15$이면 노름 $1$, 최소 부호 점수 $\frac{12}{5}$, 최소 거리 $\frac{12}{5}$예요. 부호 점수는 배율에 따라 달라지고 거리는 그대로라서, $\|\mathbf w\|=1$로 고정해야 $r$이 실제 마진이 돼요.

#### 답 확인

#### (a) 경계 위의 점으로 확인

두 클래스에서 가장 가까운 $\mathbf x_1$, $\mathbf x_3$의 중점은 $\left(1,-\frac12\right)^\top$이에요. 넣으면 $3-2-1=0$이라 경계 위에 있어요. 경계가 두 점의 한가운데를 지나서 두 거리가 $\frac{12}{5}$로 같아요.

#### (b) 한 점을 직접 계산

$c=2$이면 점수 함수는 $6x_1+8x_2-2$예요. $\mathbf x_1$에서 $18+8-2=24$이고 노름은 $\sqrt{36+64}=10$이라 거리는 $\frac{24}{10}=\frac{12}{5}$예요.

#### 주의할 점

부호 점수가 큰 쪽이 더 좋은 경계라고 판단하면 틀려요. $c=2$의 최소 부호 점수 $24$는 $c=1$의 $12$보다 크지만 두 식은 같은 경계이고 마진도 $\frac{12}{5}$로 같아요. 경계를 비교할 때는 노름으로 나눈 거리를 봐요.

**페이지 요약**

#### 떠올릴 개념·공식

정분류 점의 거리는 $\frac{y_n(\mathbf w^\top\mathbf x_n+b)}{\|\mathbf w\|}$이고 배율 $c\gt0$에 변하지 않아요.

#### 첫 줄

$\|\mathbf w\|=\sqrt{9+16}=5$를 구해요.

#### 최종 답

(a) $t=(12,21,12,25)$, 최소 거리 $\frac{12}{5}$예요.

(b) 최소 부호 점수는 $24$, $\frac{12}{5}$로 달라지고 최소 거리는 $\frac{12}{5}$ 그대로예요. $\|\mathbf w\|=1$이면 $r$이 실제 마진이에요.

#### 검산

$6x_1+8x_2-2$에서 $\mathbf x_1$은 $\frac{24}{10}=\frac{12}{5}$예요.

#### 조건·구분

부호 점수는 배율을 따라가고 거리는 그대로예요.

#### 출제 근거

중간고사 형식(계산 뒤 판정·설명)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s12–14. 관련 정리노트: [단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s3-formulation-1)

#### 용어

- **마진(margin)** — 경계에서 가장 가까운 훈련 점까지의 거리예요.
- **스케일 불변성(scale invariance)** — $(\mathbf w,b)$에 양수를 곱해도 경계와 거리가 변하지 않는 성질이에요.
- **부호 점수(signed score) $t_n$** — $y_n(\mathbf w^\top\mathbf x_n+b)$예요. 배율을 곱하면 같은 배율로 달라져요.

---

<a id="p6"></a>

### P6. Formulation 1의 마진 상한을 세우고 최적해 확정하기

자작 p6 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=6)

#### 주어진 조건

$+1$ 클래스 $\mathbf x_1=(3,1)^\top$, $\mathbf x_2=(2,4)^\top$과 $-1$ 클래스 $\mathbf x_3=(-1,-2)^\top$, $\mathbf x_4=(-4,-3)^\top$에 Hard SVM Formulation 1을 적용해요. 제약은 네 점 $n=1,\dots,4$ 모두에 걸려요. 임의의 두 벡터에서 $\mathbf u^\top\mathbf v\le\|\mathbf u\|\|\mathbf v\|$이고, 등호는 두 벡터가 같은 방향일 때 성립해요.

$$
\max_{\mathbf w,b,r}\;r
$$

$$
\text{subject to}\quad y_n(\mathbf w^\top\mathbf x_n+b)\ge r
$$

$$
\|\mathbf w\|=1,\qquad r\gt0
$$

#### 구할 것

- (a) $+1$ 점 $\mathbf x_i$와 $-1$ 점 $\mathbf x_j$의 제약 두 개에서 $2r\le\|\mathbf x_i-\mathbf x_j\|$를 유도해 보세요. 네 쌍의 거리를 구해 $r$의 가장 작은 상한을 구해 보세요.
- (b) 그 상한에서 등호가 성립하도록 $\mathbf w$와 $b$를 정하고, 나머지 두 점의 제약을 확인해 최적해 $(\mathbf w^*,b^*,r^*)$를 확정해 보세요. 나머지 점의 확인이 필요한 이유를 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "부등식으로 한계를 세운 뒤 등호 조건으로 답 확정" 형식에 맞춘 자작 문제예요. 수업 Lecture09 s12–14의 Formulation 1, 정리노트의 "단위 법선 벡터로 마진 r을 직접 키우기"에 기대요.

</details>

#### 풀이 목표

(a) 서로 다른 클래스의 두 점 $\mathbf x_i$, $\mathbf x_j$의 제약에서 $2r\le\|\mathbf x_i-\mathbf x_j\|$를 유도하고, 네 쌍의 거리로 $r$의 가장 작은 상한을 구해요.

(b) 그 상한에 닿도록 $\mathbf w$, $b$를 정하고 나머지 두 점의 제약을 확인해 최적해를 확정해요. 나머지 점의 확인이 필요한 이유를 설명해요.

상황으로 보면, 두 편 사이에 낼 수 있는 길의 폭이에요. 서로 가장 가까운 두 사람 사이 간격의 절반보다 넓게는 낼 수 없으니, 그 폭이 실제로 나오는지만 확인하면 돼요.

#### 풀이 단서

기호 배역은 **고정값** 네 훈련 점과 라벨, **미지수** $\mathbf w$, $b$, $r$이에요. $\|\mathbf w\|=1$이라 부호 점수의 하한 $r$이 실제 거리예요.

$+1$ 점의 제약과 $-1$ 점의 제약을 더하면 $b$가 사라지고, 내적 부등식 $\mathbf u^\top\mathbf v\le\|\mathbf u\|\|\mathbf v\|$로 상한이 나와요([단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s3-formulation-1)). 상한이 최댓값이 되려면 그 값에 닿는 실행가능해가 있어야 해요.

#### 첫 단계

라벨을 넣어 두 제약을 써요. $\mathbf w^\top\mathbf x_i+b\ge r$, $-(\mathbf w^\top\mathbf x_j+b)\ge r$이에요.

#### 핵심 풀이

#### (a) 상한 유도와 네 쌍의 거리

차벡터를 $\mathbf d=\mathbf x_i-\mathbf x_j$로 줄여 써요. 두 제약을 더하면 $b$가 사라져요.

$$
\mathbf w^\top\mathbf d\ge2r
$$

↳ 두 제약의 합

$$
2r\le\mathbf w^\top\mathbf d\le\|\mathbf w\|\|\mathbf d\|
$$

↳ 내적 부등식

$$
2r\le\|\mathbf d\|
$$

↳ $\|\mathbf w\|=1$

| 쌍 | 차벡터 | 거리 |
|---|---|---|
| $\mathbf x_1,\mathbf x_3$ | $(4,3)^\top$ | $5$ |
| $\mathbf x_1,\mathbf x_4$ | $(7,4)^\top$ | $\sqrt{65}$ |
| $\mathbf x_2,\mathbf x_3$ | $(3,6)^\top$ | $3\sqrt5$ |
| $\mathbf x_2,\mathbf x_4$ | $(6,7)^\top$ | $\sqrt{85}$ |

제곱으로 비교하면 $25\lt45\lt65\lt85$라서 가장 작은 거리는 $5$예요. 가장 빡빡한 상한은 $r\le\frac52$예요.

#### (b) 등호 조건과 나머지 점 확인

내적 부등식의 등호는 $\mathbf w$가 $\mathbf x_1-\mathbf x_3$과 같은 방향일 때 성립해요.

$$
\mathbf w=\frac{(4,3)^\top}{5}=\tfrac15(4,3)^\top
$$

$2r=5$가 되려면 더한 두 제약도 모두 등호여야 해요. $\mathbf x_1$의 제약을 $\frac52$로 놓아 $b$를 구해요.

$$
\tfrac{12+3}{5}+b=\tfrac52\;\Rightarrow\;b=-\tfrac12
$$

| 점 | $\mathbf w^\top\mathbf x_n+b$ | 부호 점수 | $\frac52$와 비교 |
|---|---|---|---|
| $\mathbf x_1$ | $3-\frac12=\frac52$ | $\frac52$ | 등호 |
| $\mathbf x_2$ | $4-\frac12=\frac72$ | $\frac72$ | 더 큼 |
| $\mathbf x_3$ | $-2-\frac12=-\frac52$ | $\frac52$ | 등호 |
| $\mathbf x_4$ | $-5-\frac12=-\frac{11}{2}$ | $\frac{11}{2}$ | 더 큼 |

네 제약을 모두 지키므로 이 해는 실행가능해요. 상한 $\frac52$에 닿았으므로 $r^*=\frac52$가 최댓값이에요.

이유: 상한을 세울 때 $\mathbf x_1$, $\mathbf x_3$의 제약만 썼어요. 이 후보가 $\mathbf x_2$나 $\mathbf x_4$의 제약을 어기면 실행가능해가 아니라서 상한 $\frac52$에 닿는 해가 없고, 최댓값은 $\frac52$보다 작아져요. 그래서 나머지 점을 확인해야 해요.

#### 최종 답

(a) 두 제약을 더하면 $\mathbf w^\top(\mathbf x_i-\mathbf x_j)\ge2r$이고, 내적 부등식과 $\|\mathbf w\|=1$로 $2r\le\|\mathbf x_i-\mathbf x_j\|$예요. 네 쌍의 거리는 $5$, $\sqrt{65}$, $3\sqrt5$, $\sqrt{85}$이고 $r\le\frac52$예요.

(b) $\mathbf w^*=\frac15(4,3)^\top$, $b^*=-\frac12$, $r^*=\frac52$예요. $\mathbf x_2$, $\mathbf x_4$의 부호 점수 $\frac72$, $\frac{11}{2}$가 $\frac52$ 이상이라 실행가능해요. 상한은 두 점의 제약만으로 세웠으므로 나머지 제약을 지키는지 확인해야 해요.

#### 답 확인

#### (a) 다른 경계와 비교

단위 법선 $\frac15(3,4)^\top$를 쓰면 네 점의 $\mathbf w^\top\mathbf x_n$은 $\frac{13}{5}$, $\frac{22}{5}$, $-\frac{11}{5}$, $-\frac{24}{5}$예요. 두 클래스 사이 간격은 $\frac{13}{5}+\frac{11}{5}=\frac{24}{5}$이고 마진은 그 절반인 $\frac{12}{5}$예요. 상한 $\frac52$를 넘지 않아요.

#### (b) 노름과 중점

$\|\mathbf w^*\|=\frac15\sqrt{16+9}=1$이에요. $\mathbf x_1$, $\mathbf x_3$의 중점 $\left(1,-\frac12\right)^\top$을 넣으면 $\frac{4-3/2}{5}-\frac12=0$이라 경계가 두 점의 한가운데를 지나요.

#### 주의할 점

"가장 가까운 쌍 거리의 절반"을 확인 없이 답으로 쓰면 틀릴 수 있어요. 예를 들어 $+1$ 점 $(0,0)^\top$과 $-1$ 점 $(2,0)^\top$, $(0,2)^\top$에서는 가장 가까운 쌍의 거리가 $2$라 상한이 $1$이에요. 등호 후보 $\mathbf w=(-1,0)^\top$, $b=1$은 $(0,2)^\top$에서 부호 점수가 $-1$이라 제약을 어겨요. 이 데이터의 실제 최대 마진은 $\frac1{\sqrt2}$로 상한보다 작아요.

**페이지 요약**

#### 떠올릴 개념·공식

$+1$ 점과 $-1$ 점의 제약을 더하면 $2r\le\mathbf w^\top(\mathbf x_i-\mathbf x_j)\le\|\mathbf x_i-\mathbf x_j\|$예요.

#### 첫 줄

$\mathbf w^\top\mathbf x_i+b\ge r$, $-(\mathbf w^\top\mathbf x_j+b)\ge r$을 써요.

#### 최종 답

(a) 거리 $5$, $\sqrt{65}$, $3\sqrt5$, $\sqrt{85}$, $r\le\frac52$예요.

(b) $\mathbf w^*=\frac15(4,3)^\top$, $b^*=-\frac12$, $r^*=\frac52$이고 나머지 점은 $\frac72$, $\frac{11}{2}$예요.

#### 검산

중점 $\left(1,-\frac12\right)^\top$에서 점수가 $0$이에요.

#### 조건·구분

상한은 나머지 점의 제약을 확인해야 최댓값이 돼요.

#### 출제 근거

중간고사 형식(부등식으로 한계를 세운 뒤 등호 조건으로 답 확정)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s12–14. 관련 정리노트: [단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s3-formulation-1)

#### 용어

- **Hard SVM Formulation 1** — $\|\mathbf w\|=1$ 아래에서 모든 점의 부호 점수 하한 $r$을 최대화하는 문제예요.
- **실행가능해(feasible solution)** — 모든 제약을 지키는 $(\mathbf w,b,r)$이에요.
- **상한(upper bound)** — 언제나 대상 값 이상인 양이에요. 닿는 실행가능해가 있으면 최댓값이에요.

---

<a id="p7"></a>

### P7. Formulation 1을 볼록 QP로 바꾸고 해를 옮기기

자작 p7 · [원 문제 보기](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1202_SVM_Part1-%EB%AC%B8%EC%A0%9C.pdf#page=7)

#### 주어진 조건

Hard SVM Formulation 1은 $\|\mathbf w\|=1$, $r\gt0$ 아래에서 제약 $y_n(\mathbf w^\top\mathbf x_n+b)\ge r$을 지키며 $r$을 최대화해요. 새 변수를 $\mathbf w''=\dfrac{\mathbf w}{r}$, $b''=\dfrac{b}{r}$로 정해요. 제약 $y_n(\mathbf w''^\top\mathbf x_n+b'')\ge1$ 아래에서 $\dfrac12\|\mathbf w''\|^2$을 최소화하는 문제를 Formulation 2라 불러요. $+1$ 클래스 $\mathbf x_1=(3,1)^\top$, $\mathbf x_2=(2,4)^\top$과 $-1$ 클래스 $\mathbf x_3=(-1,-2)^\top$, $\mathbf x_4=(-4,-3)^\top$에서 Formulation 1의 최적해는 다음과 같아요.

$$
\mathbf w^*=\tfrac15(4,3)^\top
$$

$$
b^*=-\tfrac12
$$

$$
r^*=\tfrac52
$$

#### 구할 것

- (a) 제약이 $y_n(\mathbf w''^\top\mathbf x_n+b'')\ge1$로 바뀌고 $\|\mathbf w''\|=\dfrac1r$임을 보여, $r$의 최대화가 $\dfrac12\|\mathbf w''\|^2$의 최소화와 같음을 보여 보세요.
- (b) 주어진 최적해를 $(\mathbf w'',b'')$로 옮겨 목적함수 값 $\dfrac12\|\mathbf w''\|^2$과 네 점의 제약값 $y_n(\mathbf w''^\top\mathbf x_n+b'')$를 구해 보세요. 제약값이 $1$인 점을 찾고, Formulation 2가 Formulation 1보다 풀기 쉬운 이유를 $\|\mathbf w\|=1$ 제약의 성질로 설명해 보세요.

<details><summary>원문 보기</summary>

중간고사의 "식을 변형해 동치를 보인 뒤 수치로 확인·설명" 형식에 맞춘 자작 문제예요. 수업 Lecture09 s15–16의 Formulation 2, 정리노트의 "단위벡터 제약을 없애 볼록 이차 계획법(QP)으로 바꾸기"에 기대요.

</details>

#### 풀이 목표

(a) Formulation 1의 제약을 새 변수 $\mathbf w''=\frac{\mathbf w}{r}$, $b''=\frac{b}{r}$로 바꿔 쓰고, $\|\mathbf w''\|=\frac1r$을 보여 $r$의 최대화가 $\frac12\|\mathbf w''\|^2$의 최소화와 같음을 보여요.

(b) 주어진 최적해를 새 변수로 옮겨 목적함수 값과 네 점의 제약값을 구하고, 제약값이 $1$인 점을 찾아요. Formulation 2가 더 풀기 쉬운 이유를 설명해요.

상황으로 보면, 자의 눈금을 바꾸는 일이에요. "가장 가까운 점의 점수가 정확히 $1$"이 되도록 눈금을 맞추면, 마진이 클수록 $\mathbf w$가 짧아져요.

#### 풀이 단서

기호 배역은 **옛 변수** $(\mathbf w,b,r)$($\|\mathbf w\|=1$, $r\gt0$), **새 변수** $(\mathbf w'',b'')$예요. 양수로 나누면 부등호 방향이 그대로이고, 벡터를 양수 $r$로 나누면 노름도 $r$로 나뉘어요.

양수끼리는 제곱해도 크기 순서가 같아요. 그래서 $r$을 키우는 일, $\|\mathbf w''\|$를 줄이는 일, $\frac12\|\mathbf w''\|^2$을 줄이는 일이 같은 해를 골라요([단위벡터 제약을 없애 볼록 이차 계획법(QP)으로 바꾸기 (Formulation 2)](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s3-formulation-2)).

#### 첫 단계

제약 $y_n(\mathbf w^\top\mathbf x_n+b)\ge r$의 양변을 $r\gt0$으로 나눠요.

#### 핵심 풀이

#### (a) 제약과 목적함수의 변환

$$
y_n(\mathbf w^\top\mathbf x_n+b)\ge r
$$

↳ Formulation 1의 제약

$$
y_n\!\left(\frac{\mathbf w^\top}{r}\mathbf x_n+\frac{b}{r}\right)\ge1
$$

↳ 양변을 $r\gt0$으로 나눔

$$
y_n(\mathbf w''^\top\mathbf x_n+b'')\ge1
$$

↳ 새 변수의 정의

$\|\mathbf w\|=1$을 써서 새 변수의 노름을 구해요.

$$
\|\mathbf w''\|=\frac{\|\mathbf w\|}{r}=\frac1r
$$

그래서 $r=\frac{1}{\|\mathbf w''\|}$이에요. $r$을 키우는 것은 양수 $\|\mathbf w''\|$를 줄이는 것과 같아요. 양수에서는 제곱해도 크기 순서가 같고 양수 $\frac12$을 곱해도 최소점이 같으므로, $r$의 최대화는 $\frac12\|\mathbf w''\|^2$의 최소화와 같아요.

#### (b) 해 옮기기와 풀기 쉬운 이유

주어진 해를 $r^*=\frac52$로 나눠요. 나누는 것은 $\frac25$을 곱하는 것과 같아요.

$$
\mathbf w''=\tfrac25\cdot\tfrac15(4,3)^\top=\left(\tfrac8{25},\tfrac6{25}\right)^\top
$$

$$
b''=\tfrac25\cdot\left(-\tfrac12\right)=-\tfrac15
$$

$$
\tfrac12\|\mathbf w''\|^2=\tfrac12\cdot\tfrac{64+36}{625}=\tfrac2{25}
$$

점수는 $\mathbf w''^\top\mathbf x+b''=\frac{8x_1+6x_2-5}{25}$로 묶어 계산해요.

| 점 | $y_n$ | $8x_1+6x_2-5$ | 제약값 |
|---|---|---|---|
| $\mathbf x_1=(3,1)^\top$ | $+1$ | $25$ | $1$ |
| $\mathbf x_2=(2,4)^\top$ | $+1$ | $35$ | $\frac75$ |
| $\mathbf x_3=(-1,-2)^\top$ | $-1$ | $-25$ | $1$ |
| $\mathbf x_4=(-4,-3)^\top$ | $-1$ | $-55$ | $\frac{11}{5}$ |

제약값이 $1$인 점은 $\mathbf x_1$, $\mathbf x_3$이에요. 경계에 가장 가까운 두 점이에요.

이유: $\|\mathbf w\|=1$은 볼록하지 않은 등식 제약이에요. 예를 들어 $(1,0)^\top$과 $(0,1)^\top$은 제약을 지키지만 중점 $\left(\frac12,\frac12\right)^\top$의 노름은 $\frac1{\sqrt2}$이라 제약을 어겨요. Formulation 2에는 이 제약이 없어요. 목적함수 $\frac12\|\mathbf w\|^2$은 볼록한 이차함수이고 제약은 $(\mathbf w,b)$의 일차 부등식이라, 표준 QP 해법으로 전역 최적해를 구할 수 있어요.

#### 최종 답

(a) 제약을 $r\gt0$으로 나누면 $y_n(\mathbf w''^\top\mathbf x_n+b'')\ge1$이고 $\|\mathbf w''\|=\frac1r$이에요. $r=\frac1{\|\mathbf w''\|}$이라 $r$의 최대화는 $\frac12\|\mathbf w''\|^2$의 최소화와 같아요.

(b) $\mathbf w''=\left(\frac8{25},\frac6{25}\right)^\top$, $b''=-\frac15$, 목적함수 값 $\frac2{25}$, 제약값 $\left(1,\frac75,1,\frac{11}{5}\right)$이에요. $\mathbf x_1$, $\mathbf x_3$에서 $1$이에요. $\|\mathbf w\|=1$은 비볼록 등식 제약인데 Formulation 2는 볼록 이차 목적함수와 일차 부등식 제약만 있어 QP로 풀 수 있어요.

#### 답 확인

#### (a) 수치로 확인

주어진 해에서 $\|\mathbf w''\|=\sqrt{\frac{4}{25}}=\frac25$이고 $\frac1{r^*}=\frac25$로 같아요.

#### (b) 마진 되돌리기와 경계

$\frac1{\|\mathbf w''\|}=\frac52=r^*$로 마진이 돌아와요. Formulation 1의 경계 $\frac{4x_1+3x_2}{5}-\frac12=0$에 $10$을 곱해도, 새 경계 $\frac{8x_1+6x_2-5}{25}=0$에 $25$를 곱해도 $8x_1+6x_2-5=0$이라 같은 직선이에요.

#### 주의할 점

Formulation 2의 해에서 $\|\mathbf w''\|$를 마진으로 읽으면 틀려요. 여기서 $\|\mathbf w''\|=\frac25$이지만 마진은 그 역수인 $\frac52$예요. Formulation 2의 $\mathbf w$는 단위벡터가 아니에요.

**페이지 요약**

#### 떠올릴 개념·공식

$\mathbf w''=\frac{\mathbf w}{r}$, $b''=\frac{b}{r}$이면 제약은 $\ge1$, 노름은 $\|\mathbf w''\|=\frac1r$이에요.

#### 첫 줄

제약의 양변을 $r\gt0$으로 나눠요.

#### 최종 답

(a) $r$의 최대화는 $\frac12\|\mathbf w''\|^2$의 최소화와 같아요.

(b) $\mathbf w''=\left(\frac8{25},\frac6{25}\right)^\top$, $b''=-\frac15$, 목적함수 값 $\frac2{25}$, 제약값 $\left(1,\frac75,1,\frac{11}{5}\right)$이에요.

#### 검산

$\frac1{\|\mathbf w''\|}=\frac52=r^*$예요.

#### 조건·구분

마진은 $\|\mathbf w''\|$가 아니라 그 역수예요.

#### 출제 근거

중간고사 형식(식을 변형해 동치를 보인 뒤 수치로 확인·설명)에 맞춘 자작 문제예요. 수업: 1202 Lecture09 s15–16. 관련 정리노트: [단위벡터 제약을 없애 볼록 이차 계획법(QP)으로 바꾸기 (Formulation 2)](../%EC%A0%95%EB%A6%AC%EB%85%B8%ED%8A%B8_1202_SVM_Part1.html#s3-formulation-2)

#### 용어

- **재스케일링(rescaling)** — 제약의 양변을 $r\gt0$으로 나눠 우변을 $1$로 맞추는 변수 바꾸기예요.
- **이차 계획법(Quadratic Programming, QP)** — 볼록 이차 목적함수와 일차 제약으로 이루어진 최적화 문제예요.
- **비볼록 제약(non-convex constraint)** — 제약을 지키는 두 점의 중점이 제약을 어길 수 있는 조건이에요.

---
