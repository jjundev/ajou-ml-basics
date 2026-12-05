# 초평면 거리와 Hard-Margin SVM 정식화 — 5살도 이해하는 정리노트

정방철 교수님 머신러닝기초 · 1202 수업 (Lecture09, MML 12장)

> `정리노트_1202_SVM_Part1.html`를 마크다운으로 옮겼어요. 그림은 `figures_1202/` 폴더의 SVG, 위젯은 대표 설정의 정적 그림으로 바꿨어요. 수식은 `$…$` / `$$…$$`라서 GitHub, Obsidian, Typora에서 보여요.

**목차**

- [시작](#s0)
  - [초평면 하나로 두 클래스를 가장 안전하게 가르는 법](#s0-learning-map)
- [1. 초평면과 부호 점수](#s1)
  - [직선에서 D차원 초평면과 반공간 분리까지](#s1-hyperplane-def)
  - [점수 함수와 부호 점수로 정분류 판정하기](#s1-score-signed)
- [2. 평행 초평면과 최단 거리](#s2)
  - [2차원 평행 직선으로 확인하는 최단 거리 r/‖w‖](#s2-distance-2d)
  - [일반 D차원에서 두 평행 초평면 사이의 최단 거리 증명](#s2-distance-proof)
- [3. Hard-Margin SVM 주문제](#s3)
  - [단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)](#s3-formulation-1)
  - [단위벡터 제약을 없애 볼록 이차 계획법(QP)으로 바꾸기 (Formulation 2)](#s3-formulation-2)
- [4. 요약 · 예고](#s4)
  - [초평면 · 최단 거리 · Hard SVM 한눈에](#s4-cheatsheet)
  - [다음 수업 일정과 이번 학기 범위 안내](#s4-next)
  - [관련 자료](#s4-links)

<a id="s0"></a>

## 시작

<a id="s0-learning-map"></a>

### 초평면 하나로 두 클래스를 가장 안전하게 가르는 법

*1202 수업 · L09 s6–16*

**먼저 큰 그림**

**선형 분리 가능한 두 클래스를 오류 0으로 가르는 초평면(hyperplane)은 무수히 많아서, 아직 보지 못한 새 데이터(unseen data)에도 가장 안전한 경계 하나를 고를 기준이 필요해요.** Hard-Margin SVM은 양쪽 데이터에서 가장 가까운 점까지의 최단 여유 거리인 마진(margin)이 최대가 되는 초평면을 최적화로 찾아요.

**앞선 회귀·확률 모델처럼 목적함수를 최적화해 파라미터를 찾지만, 확률분포 가정 대신 고차원 공간의 기하학적 거리와 내적만으로 결정 경계를 설계해요.** 모든 훈련 데이터를 오류 0으로 가를 수 있으면 Hard SVM을, 데이터가 섞여 일부 오류를 허용해야 하면 다음 수업의 Soft SVM을 써요.

| 단계 · 정식화 | 핵심 식과 대상 | 구하는 결과 (종류) | 다음 계산 용도와 성립 조건 |
|---|---|---|---|
| 1. 초평면 · 부호 점수 | 점수 함수 ${g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b}$, 부호 점수(signed score) $t_n=y_n g(\mathbf{x}_n)$ | 정분류 판정 부호 (스칼라, $t_n\gt 0$) | 입력 $\mathbf{x}_n\in\mathbb{R}^D$와 라벨 $y_n\in\{+1,-1\}$ ($n=1,\dots,N$)의 정분류 조건을 한 줄로 통합 ($\mathbf{w}\neq\mathbf{0}$) |
| 2. 평행 초평면 거리 | 평행 초평면 $H_0:\mathbf{w}^\top\mathbf{x}+b=0$, $H_r:\mathbf{w}^\top\mathbf{x}+b=r$ | 두 초평면 사이 최단 유클리드 거리 $\frac{r}{\Vert \mathbf{w}\Vert }$ (양수 스칼라) | 점수 상수항 차이 $r\gt 0$을 실제 기하학적 마진으로 환산 |
| 3. Hard SVM (Formulation 1) | $\max_{\mathbf{w},b,r} r$, 제약 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r$, $\Vert \mathbf{w}\Vert =1$, $r\gt 0$ | 단위 법선·편향·최대 마진 $(\mathbf{w}^*, b^*, r^*)$ | $\Vert \mathbf{w}\Vert =1$로 스케일을 고정해 마진 직접 최대화 (단, 비볼록 제약) |
| 4. Hard SVM (Formulation 2 · QP) | $\min_{\mathbf{w},b}\frac{1}{2}\Vert \mathbf{w}\Vert ^2$, 제약 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$ | $(\mathbf{w}, b)$ ($\Vert \mathbf{w}\Vert =\frac{1}{r^*}$, 재스케일된 최적 파라미터) | 볼록 이차함수와 아핀 제약의 QP 표준형으로 전역 최적해 계산 (선형 분리 가능) |

**결정 경계 초평면 $\mathbf{w}^\top\mathbf{x}+b=0$을 하나로 확정하는 파라미터 한 쌍 $(\mathbf{w}, b)$을 구해요.** $D$차원 특징 열벡터 $\mathbf{x}\in\mathbb{R}^D$에 수직인 법선 가중치 열벡터 $\mathbf{w}\in\mathbb{R}^D$($\mathbf{w}\neq\mathbf{0}$)가 경계의 방향을, 평행이동 편향 스칼라 $b\in\mathbb{R}$가 경계의 위치를 정해요.

**핵심은 비볼록 단위벡터 제약을 변수 재스케일링으로 없애 볼록 이차 계획법(Quadratic Programming, QP)으로 바꾸는 거예요.** 마진 거리 $\frac{r}{\|\mathbf{w}\|}$를 직접 키우는 대신, 훈련 데이터 $N$개 모두의 부호 점수 $t_n$ 하한을 1로 맞춰 아래 표준형에서 전역 최적해를 구해요.

$$
\min_{\mathbf{w}, b}\;\frac{1}{2}\|\mathbf{w}\|^2 \quad \text{subject to} \quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1 \;\; (\forall n=1,\dots,N)
$$

**상수항 차이 $r$이나 부호 점수 $t_n$의 크기를 곧바로 실제 유클리드 거리로 읽으면 안 돼요.** 같은 초평면이라도 $(\mathbf{w}, b)$에 양수 배율 $c\gt 0$을 곱하면 $r$과 $t_n$은 그 배율만큼 달라지지만, 실제 최단 거리는 법선 노름으로 나눈 $\frac{r}{\|\mathbf{w}\|}$로 변하지 않아요.

눈에 보이지 않는 4차원 이상의 공간에서는 두 클래스를 가르는 경계인 초평면과 두 영역을 어떻게 정의할까요?

**페이지 요약**

Hard-Margin SVM은 선형 분리 가능한 두 클래스의 부호 점수 $t_n$과 평행 초평면 최단 거리 $\frac{r}{\|\mathbf{w}\|}$를 결합해, 볼록 QP인 $\min_{\mathbf{w},b}\frac{1}{2}\|\mathbf{w}\|^2$로 최대 마진 초평면 $\mathbf{w}^\top\mathbf{x}+b=0$을 구해요.

*용어*

- **초평면(hyperplane)** — $D$차원 공간에서 $\mathbf{w}^\top\mathbf{x}+b=0$ ($\mathbf{w}\neq\mathbf{0}$)으로 두 영역을 가르는 결정 경계.
- **마진(margin)** — 결정 경계에서 양쪽 클래스의 가장 가까운 훈련 데이터까지의 최단 유클리드 여유 거리.
- **부호 점수(signed score)** — 점수 함수 $g(\mathbf{x}_n)$에 정답 라벨 $y_n\in\{+1,-1\}$을 곱한 $t_n=y_n g(\mathbf{x}_n)$로, $t_n\gt 0$이면 정분류.
- **Hard SVM / Soft SVM** — 선형 분리 가능(오류 0 가능)이면 Hard SVM, 데이터가 섞여 일부 오류를 허용해야 하면 Soft SVM을 적용.
- **이차 계획법(Quadratic Programming, QP)** — 볼록 이차 목적함수와 아핀 제약으로 이루어져 전역 최적해를 구할 수 있는 최적화 표준형.

*핵심 식*

- 결정 경계 초평면

  $$
  \mathbf{w}^\top\mathbf{x}+b=0 \quad (\mathbf{w}\neq\mathbf{0})
  $$
- 점수 함수와 부호 점수

  $$
  g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b,\quad t_n=y_n g(\mathbf{x}_n)
  $$
- 평행 초평면 최단 거리

  $$
  \frac{r}{\|\mathbf{w}\|} \quad (r\gt 0,\;\mathbf{w}\neq\mathbf{0})
  $$
- Hard SVM Formulation 2 (QP)

  $$
  \min_{\mathbf{w}, b}\;\frac{1}{2}\|\mathbf{w}\|^2 \quad \text{subject to} \quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1 \;\; (\forall n=1,\dots,N)
  $$

---

<a id="s1"></a>

## 1. 초평면과 부호 점수

<a id="s1-hyperplane-def"></a>

### 직선에서 D차원 초평면과 반공간 분리까지

*1202 수업 · L09 s10*

**쉽게 말하면**

평평한 칸막이 하나로 공간을 딱 두 구역으로 갈라요.

![대각선 경계선 하나가 공간을 두 구역으로 나누고, 한쪽에는 색칠된 점들이, 반대쪽에는 테두리만 있는 원들이 모여 있으며 경계선에 수직인 기준 방향 화살표가 그려진 그림](figures_1202/fig-hyperplane-halfspace.svg)

*종이에서는 선, 방에서는 벽이 경계가 되듯 칸막이 하나로 두 편을 나눠요.*

**정확히 말하면**

**눈에 보이지 않는 $D$차원 초평면은 일차 내적 방정식 $\mathbf{w}^\top\mathbf{x}+b=0$을 만족하는 점들의 집합으로 정의해요.**

특징 열벡터 $\mathbf{x}\in\mathbb{R}^D$, 법선 벡터(가중치) $\mathbf{w}\in\mathbb{R}^D$($\mathbf{w}\neq\mathbf{0}$), 편향 스칼라 $b\in\mathbb{R}$이며, $\mathbf{w}^\top\mathbf{x}+b$의 부호(내적과 상수의 대소)만으로 $\mathbb{R}^D$를 두 반공간으로 나눠요.

3차원을 넘어 눈으로 그릴 수 없는 $D$차원 공간에서 두 영역을 가르는 경계인 초평면(hyperplane)과 두 구역은 어떻게 정의할까요? 익숙한 2차원 직선과 3차원 평면을 벡터 내적 방정식 하나로 통일한 뒤, 4차원 이상에서는 그림 대신 그 방정식을 만족하는 점들의 집합으로 정의해요.

$$
y = ax + b
$$

↳ 익숙한 2차원 직선의 방정식에서 출발해요

$$
ax_1 - x_2 + b = 0
$$

↳ $x$를 $x_1$, $y$를 $x_2$로 두고 한쪽으로 이항해요

$$
\mathbf{w}^\top\mathbf{x}+b=0
$$

↳ $\mathbf{w}=(a,-1)^\top$, $\mathbf{x}=(x_1,x_2)^\top$의 내적으로 묶어요

$$
\{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{w}^\top\mathbf{x}+b=0\} \quad (\mathbf{w}\neq\mathbf{0})
$$

↳ $D$차원 초평면의 집합 정의예요

**차원이 늘어나도 내적 꼴은 그대로예요.** 3차원 평면 $w_1 x_1 + w_2 x_2 + w_3 x_3 + b = 0$도 같은 내적 식이므로, 4차원 이상에서는 기하학적 그림 대신 위 집합을 초평면으로 정의해요. 만약 $\mathbf{w}=\mathbf{0}$이면 모든 $\mathbf{x}$에 대해 좌변이 상수 $b$로 고정되어 공간을 가르는 경계가 사라지므로 $\mathbf{w}\neq\mathbf{0}$ 조건이 꼭 필요해요.

그렇다면 계수 벡터 $\mathbf{w}$는 초평면과 어떤 기하학적 관계를 가질까요? **우변 상수 표기와 법선 벡터.** 같은 초평면을 우변 상수 꼴 $\mathbf{a}^\top\mathbf{x}=c$($\mathbf{a}\in\mathbb{R}^D$, $\mathbf{a}\neq\mathbf{0}$, $c\in\mathbb{R}$)로 적으면 $\mathbf{a}\leftrightarrow\mathbf{w}$, $c\leftrightarrow -b$가 정확히 대응해요. 이때 초평면 위의 기준점 $\mathbf{x}_0$($\mathbf{a}^\top\mathbf{x}_0=c$)을 대입해 양변에서 빼면 계수 벡터의 방향이 바로 드러나요.

$$
\{\mathbf{x}\mid\mathbf{a}^\top\mathbf{x}=c\}=\{\mathbf{x}\mid\mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0\} \qquad (\mathbf{a}\neq\mathbf{0},\; \mathbf{a}^\top\mathbf{x}_0=c)
$$

초평면 위 임의의 점 $\mathbf{x}$와 기준점 $\mathbf{x}_0$의 차벡터 $\mathbf{x}-\mathbf{x}_0$은 평면 위에 놓인 방향 벡터인데, $\mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0$이므로 계수 벡터 $\mathbf{a}$(즉 $\mathbf{w}$)는 초평면 위의 모든 방향과 수직인 **법선 벡터(normal vector)**예요(이 노트에서는 이후 $\mathbf{w}^\top\mathbf{x}+b=0$으로 표기를 통일해요). PCA에서 굵은 $\mathbf{b}$는 사영할 방향 벡터였지만, 여기서 굵지 않은 $b$는 경계를 평행이동하는 스칼라 편향이고 방향 역할은 $\mathbf{w}$가 맡아요.

**기준 직선으로 확인해요.** 2차원 직선 $H_0:\; x_1+2x_2-2=0$은 법선 벡터 $\mathbf{w}_0=(1,2)^\top$, 편향 $b_0=-2$인 초평면이에요(우변 상수 표기 $\mathbf{a}^\top\mathbf{x}=2$와 같아요).

<details><summary>[검산] 기준 직선 $H_0$ 위의 두 점으로 법선 수직성 확인</summary>

$H_0: x_1+2x_2-2=0$ 위의 두 점 $\mathbf{x}_0=(0,1)^\top$, $\mathbf{p}=(2,0)^\top$을 잡으면 차벡터는 다음과 같아요.

$$
\mathbf{p}-\mathbf{x}_0 = \begin{bmatrix}2\\0\end{bmatrix}-\begin{bmatrix}0\\1\end{bmatrix}=\begin{bmatrix}2\\-1\end{bmatrix}
$$

법선 벡터 $\mathbf{w}_0=(1,2)^\top$와 내적하면 $0$이 되어 $\mathbf{w}_0$는 직선 $H_0$에 수직이에요.

$$
\mathbf{w}_0^\top(\mathbf{p}-\mathbf{x}_0)=1\cdot 2 + 2\cdot(-1)=0
$$

</details>

그렇다면 그림이 없는 고차원 공간에서 어떤 점이 경계의 어느 쪽에 있는지는 어떻게 구분할까요? **실수 값 $\mathbf{w}^\top\mathbf{x}+b$의 부호로 두 반공간(halfspace)을 나눠요.** 임의의 $\mathbf{x}\in\mathbb{R}^D$에 대해 $\mathbf{w}^\top\mathbf{x}+b$는 실수 하나이므로, $0$ 이상이거나 $0$보다 작거나 둘 중 하나에 반드시 속해요.

$$
\{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{w}^\top\mathbf{x}+b\ge 0\} \qquad \text{vs.} \qquad \{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{w}^\top\mathbf{x}+b\lt 0\}
$$

우변 상수 표기 $\mathbf{a}^\top\mathbf{x}=c$에서는 같은 분할이 $\{\mathbf{x}\mid\mathbf{a}^\top\mathbf{x}\le c\}$와 $\{\mathbf{x}\mid\mathbf{a}^\top\mathbf{x}\gt c\}$(내적과 상수 $c$의 대소)에 대응해요. 고차원에서는 중력에 묶인 "위·아래"라는 방향을 정의할 수 없으므로, 오직 $\mathbf{w}^\top\mathbf{x}+b$의 부호(내적과 상수의 대소)만으로 두 영역을 구분해요.

**복원 순서.** 2차원 직선 $y=ax+b$를 $\mathbf{w}^\top\mathbf{x}+b=0$으로 고쳐 $D$차원 초평면으로 확장하고, 기준점 $\mathbf{x}_0$를 뺀 $\mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0$에서 법선 수직성을, $\mathbf{w}^\top\mathbf{x}+b$의 부호에서 두 반공간 분할을 읽어요.

**교수님 말씀**

> "편의상 내가 위아래, 위아래 뭐 이렇게 얘기한 거지, 그건 이제 잊어라."

땅과 하늘이 있는 지구 중력 때문에 평면을 위·아래로 떠올리기 쉽지만, 방을 나누는 벽이나 고차원 초평면에는 위·아래가 없으니 $\mathbf{w}^\top\mathbf{x}+b$의 부호(내적과 상수의 대소)로만 두 쪽을 구분하라는 강조예요.

초평면이 공간을 두 반공간으로 가른다면, 정답 라벨이 $+1$인 점과 $-1$인 점이 모두 올바른 쪽에 놓였는지 식 한 줄로 어떻게 판정할까요?

**페이지 요약**

$D$차원 초평면은 $\mathbf{w}^\top\mathbf{x}+b=0$($\mathbf{w}\neq\mathbf{0}$)을 만족하는 점들의 집합이며, $\mathbf{w}^\top\mathbf{x}+b$의 부호(내적과 상수의 대소)만으로 공간 전체를 두 반공간으로 나눠요.

*용어*

- **초평면(hyperplane)** — $\mathbf{w}^\top\mathbf{x}+b=0$($\mathbf{w}\neq\mathbf{0}$)을 만족하는 $D$차원 공간의 경계 점 집합
- **법선 벡터(normal vector)** — 초평면 위의 모든 차벡터 $\mathbf{x}-\mathbf{x}_0$과 내적이 $0$이 되어 경계에 수직인 계수 벡터 $\mathbf{w}$(또는 $\mathbf{a}$)
- **반공간(halfspace)** — 초평면을 경계로 $\mathbf{w}^\top\mathbf{x}+b\ge 0$과 $\lt 0$(우변 표기 $\mathbf{a}^\top\mathbf{x}\le c$와 $\gt c$)에 따라 나뉘는 두 영역

*핵심 식*

- 초평면 정의 (SVM 표기)

  $$
  \{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{w}^\top\mathbf{x}+b=0\}\quad(\mathbf{w}\neq\mathbf{0})
  $$
- 법선 직교 표현

  $$
  \{\mathbf{x}\mid\mathbf{a}^\top\mathbf{x}=c\}=\{\mathbf{x}\mid\mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0\}\quad(\mathbf{a}\leftrightarrow\mathbf{w},\; c\leftrightarrow -b,\; \mathbf{a}^\top\mathbf{x}_0=c)
  $$
- 반공간 분할

  $$
  \{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{w}^\top\mathbf{x}+b\ge 0\},\qquad \{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{w}^\top\mathbf{x}+b\lt 0\}
  $$

---

<a id="s1-score-signed"></a>

### 점수 함수와 부호 점수로 정분류 판정하기

*1202 수업 · L09 s6–7, s9–10*

**쉽게 말하면**

자기 편 구역에 들어가면 가산점, 반대쪽에 들어가면 감점을 줘서 맞혔는지 한눈에 확인해요.

![왼쪽 그림은 파란 경계선 양쪽으로 색칠된 점 둘과 테두리 원 둘이 각자 구역에 나뉜 모습이고, 오른쪽 그림은 빨간 경계선 때문에 색칠된 점 하나와 테두리 원 하나가 반대쪽 구역에 놓여 빨간 점선 테두리로 표시된 그림](figures_1202/fig-signed-score-1202.svg)

*어느 편이든 자기 구역에 있으면 통과, 반대쪽에 있으면 오답으로 똑같이 판정해요.*

**정확히 말하면**

**점수 함수 $g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b$에 정답 라벨 $y_n\in\{+1,-1\}$을 곱한 부호 점수 $t_n=y_n g(\mathbf{x}_n)$을 쓰면, 두 클래스의 정분류 조건이 $t_n\gt 0$ 한 줄로 통일돼요.**

훈련 데이터 $\{(\mathbf{x}_n,y_n)\}_{n=1}^N$($\mathbf{x}_n\in\mathbb{R}^D$, $\mathbf{w}\neq\mathbf{0}$)을 오류 $0$으로 가를 수 있으면 Hard SVM, 불가능하면 Soft SVM을 선택해요.

지도학습 이진 분류(binary classification)는 정답 라벨이 붙은 훈련 데이터 $\{(\mathbf{x}_n, y_n)\}_{n=1}^N$($\mathbf{x}_n\in\mathbb{R}^D$, $y_n\in\{+1,-1\}$)로 새 데이터를 분류하는 함수 $f:\mathbb{R}^D\to\{+1,-1\}$을 배워요. 그런데 $+1$ 클래스는 점수 $\mathbf{w}^\top\mathbf{x}+b$가 양수여야, $-1$ 클래스는 음수여야 정분류인데, 클래스마다 조건을 따로 쓰지 않고 한 줄로 정분류·오분류를 판정하려면 어떤 점수를 써야 할까요?

**재구성** 앞의 기준 직선 $H_0:\; g_0(\mathbf{x})=x_1+2x_2-2$와 오분류가 생기는 대조 경계 $g_{\text{bad}}(\mathbf{x})=x_1-x_2+1$에 2차원 4점을 대입해, 원점수 $g(\mathbf{x}_n)$만 볼 때와 라벨 $y_n$을 곱한 값 $y_n g(\mathbf{x}_n)$을 볼 때의 차이를 비교해 보세요.

| 점 · 라벨 ($y_n$) | $H_0$ 원점수 $g_0$ | $H_0$ 부호 점수 $t_n$ | $g_{\text{bad}}$ 원점수 | $g_{\text{bad}}$ 부호 점수 | $g_{\text{bad}}$ 판정 |
|---|---|---|---|---|---|
| $\mathbf{x}_1=(1,3)^\top,\; y_1=+1$ | $+5$ | $+5$ | $-1$ | $-1$ | 오분류 |
| $\mathbf{x}_2=(3,3)^\top,\; y_2=+1$ | $+7$ | $+7$ | $+1$ | $+1$ | 정분류 |
| $\mathbf{x}_3=(-1,-1)^\top,\; y_3=-1$ | $-5$ | $+5$ | $+1$ | $-1$ | 오분류 |
| $\mathbf{x}_4=(-3,-1)^\top,\; y_4=-1$ | $-7$ | $+7$ | $-1$ | $+1$ | 정분류 |

**원점수 $g$는 클래스마다 원하는 부호가 반대지만, $y_n$을 곱하면 정분류는 항상 양수, 오분류는 항상 음수로 통일돼요.** 예를 들어 $-1$ 클래스인 $\mathbf{x}_3=(-1,-1)^\top$에 $t_n=y_n g(\mathbf{x}_n)$을 대입하면, 올바른 경계 $H_0$에서는 $t_3=(-1)(-5)=+5\gt 0$이 되고 오분류한 $g_{\text{bad}}$에서는 $(-1)(+1)=-1\lt 0$이 돼요.

<details><summary>[검산] 나머지 세 점의 $g$와 $t_n$ 대입 확인</summary>

기준 경계 $g_0(\mathbf{x})=x_1+2x_2-2$에 대입해요.

$$
g_0(\mathbf{x}_1)=1+2(3)-2=+5,\qquad t_1=(+1)(+5)=+5\gt 0
$$

$$
g_0(\mathbf{x}_2)=3+2(3)-2=+7,\qquad t_2=(+1)(+7)=+7\gt 0
$$

$$
g_0(\mathbf{x}_4)=-3+2(-1)-2=-7,\qquad t_4=(-1)(-7)=+7\gt 0
$$

대조 경계 $g_{\text{bad}}(\mathbf{x})=x_1-x_2+1$에 대입해요.

$$
g_{\text{bad}}(\mathbf{x}_1)=1-3+1=-1,\qquad t_1=(+1)(-1)=-1\lt 0
$$

$$
g_{\text{bad}}(\mathbf{x}_2)=3-3+1=+1,\qquad t_2=(+1)(+1)=+1\gt 0
$$

$$
g_{\text{bad}}(\mathbf{x}_4)=-3-(-1)+1=-1,\qquad t_4=(-1)(-1)=+1\gt 0
$$

</details>

**실수 점수 함수(score function)와 예측 규칙.** 초평면 방정식의 좌변을 그대로 실수 함수로 정의하면 경계 위는 $g(\mathbf{x})=0$, 두 반공간은 $g(\mathbf{x})\gt 0$과 $g(\mathbf{x})\lt 0$이 돼요.

$$
g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b \qquad (\mathbf{w}\neq\mathbf{0})
$$

새 입력 $\mathbf{x}$를 예측할 때는 $g(\mathbf{x})\gt 0$이면 $+1$, $g(\mathbf{x})\lt 0$이면 $-1$을 선택해요. 우연히 경계 위에 놓여 $g(\mathbf{x})=0$이 되는 동점(tie) 상황은 결정을 유보하거나 한쪽 클래스(또는 랜덤)로 배정하는 규칙을 미리 고정해야 해요.

**부호 점수(signed score)와 한 줄 분류 조건.** 학습 단계에서는 정답 라벨 $y_n\in\{+1,-1\}$을 알고 있으므로 원점수에 $y_n$을 곱해 부호 점수를 정의해요.

$$
t_n=y_n g(\mathbf{x}_n)=y_n(\mathbf{w}^\top\mathbf{x}_n+b)
$$

정답과 원점수의 부호가 일치하면 $t_n\gt 0$(정분류), 반대면 $t_n\lt 0$(오분류)이에요. 반공간 분리에서 $y_n=+1$일 때 $\mathbf{w}^\top\mathbf{x}_n+b\ge 0$, $y_n=-1$일 때 $\mathbf{w}^\top\mathbf{x}_n+b\lt 0$을 요구하면 두 조건은 모두 아래 부등식을 함의해요.

$$
y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0
$$

그렇다면 모든 훈련 데이터에서 $t_n\gt 0$을 만족하는 초평면이 항상 존재할까요? **데이터의 선형 분리 가능 여부에 따라 두 가지 SVM으로 갈라져요.**

- **Hard SVM**: 데이터가 **선형 분리 가능(linearly separable)**해 훈련 오류 $0$으로 완전히 갈라지는 경우에 써요. 모든 점에서 $t_n\gt 0$인 초평면이 무수히 많으므로, 아직 보지 못한 새 데이터(unseen data)에도 안전하도록 데이터와의 여유 폭인 마진(margin)이 최대인 경계를 찾아요.
- **Soft SVM**: 데이터가 **선형 분리 불가능(non-linearly separable)**해 어떤 초평면으로도 오류 $0$이 불가능한 경우에 써요. 일정 수준의 분류 오류를 허용하면서 오류를 최소화하도록 초평면을 설계해요.

**복원 순서.** 초평면 좌변을 점수 함수 $g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b$로 두고, 학습 시 라벨 $y_n\in\{+1,-1\}$을 곱해 $t_n=y_n g(\mathbf{x}_n)$으로 정분류($t_n\gt 0$)를 한 줄에 묶은 뒤, 오류 $0$ 가능 여부로 Hard SVM과 Soft SVM을 나눠요.

**교수님 말씀**

**칠판 수치 예.** 나쁜 점수 함수에서는 $g(\mathbf{x}_1)=+3.7$($y_1=-1$)일 때 $t_1=(-1)(+3.7)=-3.7\lt 0$, $g(\mathbf{x}_2)=-4.1$($y_2=+1$)일 때 $t_2=(+1)(-4.1)=-4.1\lt 0$으로 둘 다 음수가 나와요. 반대로 개선된 점수 함수에서는 $g(\mathbf{x}_1)=-1.6$($y_1=-1$)일 때 $t_1=(-1)(-1.6)=+1.6\gt 0$, $g(\mathbf{x}_2)=+3.3$($y_2=+1$)일 때 $t_2=(+1)(+3.3)=+3.3\gt 0$으로 둘 다 양수가 돼요.

**지표 이름의 방향.** 잘할수록 커지는 긍정적 지표는 점수(score)라 불러 최대화하고, 틀릴수록 커지는 부정적 지표는 손실(loss)이나 위험(risk)이라 불러 최소화해요.

**꼭 기억해요**

> "세상에 존재하는 모든 classification 문제에서 loss function이든 어떤 스코어 펑션이든 항상 이런 식으로 정의를 해."

**$y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0$은 양쪽 동치($\iff$)가 아니라 한쪽 함의($\implies$)예요.** 동점(tie)인 $g(\mathbf{x}_n)=0$을 $+1$로 배정하는 규칙에서 경계 위 $y_n=-1$ 점은 오분류인데도 $(-1)\cdot 0=0\ge 0$을 만족해요. 따라서 모든 점을 엄격히 정분류하려면 $t_n\gt 0$이 필요하며, Hard SVM에서는 경계와 일정 거리를 띄우기 위해 우변을 양수 하한으로 높여요.

오류 $0$인 초평면이 무수히 많을 때 양쪽 데이터와의 여유 폭을 재려면, 나란한 두 초평면 사이의 가장 짧은 거리는 어떻게 구할까요?

**페이지 요약**

점수 함수 $g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b$에 정답 라벨 $y_n\in\{+1,-1\}$을 곱한 부호 점수 $t_n=y_n g(\mathbf{x}_n)$을 비교하면, 클래스와 무관하게 $t_n\gt 0$이 정분류이고 $t_n\lt 0$이 오분류로 통일돼요.

*용어*

- **점수 함수(score function)** — 입력 $\mathbf{x}$에 대해 초평면 좌변 값을 계산하는 실수 함수 $g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b$($\mathbf{w}\neq\mathbf{0}$)
- **부호 점수(signed score)** — 학습 시 정답 라벨과 원점수를 곱한 $t_n=y_n g(\mathbf{x}_n)$으로, 양수면 정분류, 음수면 오분류
- **동점(tie)** — $g(\mathbf{x})=0$으로 경계 위에 놓여 별도 배정 규칙이 필요한 경우
- **Hard SVM / Soft SVM** — 선형 분리 가능해 오류 $0$과 최대 마진을 추구하면 Hard SVM, 분리 불가능해 일부 오류를 허용하면 Soft SVM

*핵심 식*

- 점수 함수

  $$
  g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b\quad(\mathbf{w}\neq\mathbf{0})
  $$
- 부호 점수

  $$
  t_n=y_n g(\mathbf{x}_n)
  $$
- 한 줄 분류 조건 (단방향 함의)

  $$
  y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0\quad(\text{엄격 정분류는 } t_n\gt 0)
  $$

---

<a id="s2"></a>

## 2. 평행 초평면과 최단 거리

<a id="s2-distance-2d"></a>

### 2차원 평행 직선으로 확인하는 최단 거리 r/‖w‖

*1202 수업 · L09 s8, s11*

**쉽게 말하면**

나란히 기울어진 두 길 사이를 가장 짧게 건너려면 세로로 똑바로 올라가는 대신 길과 직각을 이루며 건너야 해요.

![나란히 기울어진 두 직선 사이에서 세로로 잇는 빨간 선은 비스듬한 빗변이고, 직선과 직각을 이루며 두 강조색 점을 잇는 파란 선이 가장 짧다는 그림](figures_1202/fig-parallel-2d-1202.svg)

*기울어진 길에서는 세로 선이 빗변이 되어 길어지고, 두 색칠된 점을 직각으로 잇는 파란 선이 가장 짧아요.*

**정확히 말하면**

**평행한 두 초평면 사이의 최단 거리는 상수항 차이 $r$이나 축 방향 절편 차이가 아니라 직각으로 잰 수직 거리 $\frac{r}{\|\mathbf{w}\|}$예요.**

조건: 같은 법선 벡터 $\mathbf{w}\neq\mathbf{0}$를 공유하고 상수항만 $r\gt 0$만큼 다른 두 평행 초평면 $H_0:\mathbf{w}^\top\mathbf{x}+b=0$과 $H_r:\mathbf{w}^\top\mathbf{x}+b=r$에 적용해요.

평행한 두 직선 $H_0: x_1+2x_2-2=0$과 $H_2: x_1+2x_2-2=2$ 사이에서, 상수항 차이 $r=2$나 $x_2$절편 차이 $1$은 왜 실제 최단 거리가 아니고 진짜 거리는 얼마일까요? 두 직선은 같은 법선 벡터 $\mathbf{w}_0=(1,2)^\top$($\|\mathbf{w}_0\|=\sqrt{1^2+2^2}=\sqrt{5}$)과 편향 $b_0=-2$를 공유하고 우변 상수만 $r=2$만큼 다르므로, 기울기가 $-\frac{1}{2}$로 같은 평행 직선 쌍($H_0: x_2=-\frac{1}{2}x_1+1$, $H_2: x_2=-\frac{1}{2}x_1+2$)이에요.

| 재는 방향 | 두 직선 위 양 끝점 | 선분 길이 | 최단 거리 여부 |
|---|---|---|---|
| 가로 ($x_1$절편 차) | $(2,0)^\top$과 $(4,0)^\top$ | $2$ | 아니요 (비스듬히 건넘) |
| 세로 ($x_2$절편 차) | $(0,1)^\top$과 $(0,2)^\top$ | $1$ | 아니요 (작은 직각삼각형의 빗변) |
| 수직 (직각 선분) | $(0,1)^\top$과 $\mathbf{x}_1^*=\left(\frac{2}{5},\frac{9}{5}\right)^\top$ | $\frac{2}{\sqrt{5}}\approx 0.8944$ | 예 (두 직선에 수직) |

**기울어진 직선에서는 축 방향 이동이 수직이 아니므로 빗변이 돼요.** $H_0$가 두 좌표축과 이루는 큰 직각삼각형의 두 변은 $x_1$절편 $2$와 $x_2$절편 $1$이라 빗변이 $\sqrt{2^2+1^2}=\sqrt{5}$이고, $x_1$축과의 예각 $\alpha$에 대해 $\cos\alpha=\frac{2}{\sqrt{5}}$예요. 두 직선 사이에서 $x_2$절편 선분(길이 $1$)을 빗변으로 삼는 작은 직각삼각형은 $x_2$축이 $x_1$축에, 수직 선분이 $H_0$에 각각 수직이므로 두 선분 사이 각도도 $\alpha$와 같아 큰 삼각형과 닮음이에요. 수직 선분이 각 $\alpha$의 이웃변에 해당하므로 관찰한 빗변 길이 $1$에 $\cos\alpha$를 곱해 실제 최단 거리를 얻어요.

$$
\text{최단 거리} = 1\cdot\cos\alpha = \frac{2}{\sqrt{5}} = \frac{r}{\|\mathbf{w}_0\|} \qquad (r=2,\; \|\mathbf{w}_0\|=\sqrt{5})
$$

**일반 직선에서 공식 $\frac{r}{\|\mathbf{w}\|}$가 나오는 이유는 두 절편의 비율과 세로 이동량에서 $|w_2|$가 약분되기 때문이에요.** 일반 2차원 직선 $w_1 x_1+w_2 x_2+b=0$($w_2\neq 0$)에서는 두 절편의 비율이 $\cos\alpha=\frac{|w_2|}{\|\mathbf{w}\|}$를 결정하고, 상수항 차이 $r$에 따른 세로 이동량은 $\Delta x_2=\frac{r}{|w_2|}$이므로 둘을 곱하면 ${\Delta x_2\cos\alpha=\frac{r}{|w_2|}\cdot\frac{|w_2|}{\|\mathbf{w}\|}=\frac{r}{\|\mathbf{w}\|}}$로 $|w_2|$가 약분돼요($w_2=0$인 수직선은 가로 거리 $\frac{r}{|w_1|}=\frac{r}{\|\mathbf{w}\|}$예요). 위 예에서는 $b_0=-2$라 두 절편이 $(2,1)$로 떨어지면서 큰 삼각형의 빗변 자체가 $\|\mathbf{w}_0\|=\sqrt{5}$와 같아 보인 거예요.

<details><summary>[검산] 수선의 발 $\mathbf{x}_1^*=\left(\frac{2}{5},\frac{9}{5}\right)^\top$에서 직접 잰 유클리드 거리</summary>

$\mathbf{x}_1^*$을 $H_2$ 식에 대입하면 $\frac{2}{5}+2\cdot\frac{9}{5}-2=\frac{20}{5}-2=2$이므로 $H_2$ 위의 점이에요.

기준점 $\mathbf{x}_0=(0,1)^\top$과의 차벡터는 $\mathbf{x}_1^*-\mathbf{x}_0=\left(\frac{2}{5},\frac{4}{5}\right)^\top=\frac{2}{5}\mathbf{w}_0$로 법선 방향과 평행해요.

$$
\|\mathbf{x}_1^*-\mathbf{x}_0\|=\sqrt{\left(\frac{2}{5}\right)^2+\left(\frac{4}{5}\right)^2}=\sqrt{\frac{4+16}{25}}=\sqrt{\frac{4}{5}}=\frac{2}{\sqrt{5}}\approx 0.8944
$$

</details>

직각삼각형을 그릴 수 없는 4차원 이상의 일반 $D$차원에서도 두 평행 초평면 사이의 최단 거리가 항상 $\frac{r}{\|\mathbf{w}\|}$임을 어떻게 증명할까요?

**페이지 요약**

평행한 두 직선 사이의 최단 거리는 상수항 차이 $r$이나 절편 차이가 아니라 직각으로 잰 수직 거리 $\frac{r}{\|\mathbf{w}\|}$예요.

*용어*

- **평행 초평면(parallel hyperplanes)** — 같은 법선 벡터 $\mathbf{w}\neq\mathbf{0}$를 공유하고 우변 상수항만 $r\gt 0$만큼 다른 두 초평면이에요.
- **수직 거리(perpendicular distance)** — 두 평행 초평면 위의 모든 점 쌍 거리 중 가장 짧은 길이로, 직각 방향으로 건널 때 얻어요.

*핵심 식*

- 2차원 평행 직선 예시의 수직 거리

  $$
  1\cdot\cos\alpha=\frac{2}{\sqrt{5}}=\frac{r}{\|\mathbf{w}_0\|}\quad(r=2,\;\|\mathbf{w}_0\|=\sqrt{5})
  $$
- 평행 초평면 최단 거리 공식

  $$
  \text{최단 거리}=\frac{r}{\|\mathbf{w}\|}
  $$

---

<a id="s2-distance-proof"></a>

### 일반 D차원에서 두 평행 초평면 사이의 최단 거리 증명

*1202 수업 · L09 s11*

**정확히 말하면**

**일반 $D$차원에서 두 평행 초평면 위의 어떤 두 점을 잡아도 내적 $\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=r$이 일정하므로, 법선 벡터 $\mathbf{w}$와 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ 사이의 사잇각 $\alpha$가 $0$($\cos\alpha=1$)일 때 최단 거리 $\frac{r}{\|\mathbf{w}\|}$가 달성돼요.**

조건: 법선 벡터 $\mathbf{w}\neq\mathbf{0}$, 상수항 차이 $r\gt 0$인 $H_0:\mathbf{w}^\top\mathbf{x}+b=0$과 $H_r:\mathbf{w}^\top\mathbf{x}+b=r$에서 $\mathbf{x}_0\in H_0$, $\mathbf{x}_1\in H_r$을 잡아요. 이 토픽의 $\alpha$는 앞 토픽의 축 예각이 아니라 법선 벡터 $\mathbf{w}$와 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ 사이의 사잇각이에요.

<details><summary>[표기] 관찰에 쓰는 평행 직선 $H_0, H_2$와 고정 기준점 $\mathbf{x}_0$</summary>

앞 토픽의 평행 직선 $H_0: x_1+2x_2-2=0$과 $H_2: x_1+2x_2-2=2$($\mathbf{w}_0=(1,2)^\top$, $\|\mathbf{w}_0\|=\sqrt{5}$, $r=2$)에서 $H_0$ 위의 기준점 $\mathbf{x}_0=(0,1)^\top$을 고정하고, $H_2$ 위의 점 $\mathbf{x}_1(t)=\left(t,\,2-\frac{t}{2}\right)^\top$을 움직여 비교해요.

</details>

그림과 닮음 삼각형 없이, 일반 $D$차원에서 평행한 두 초평면 $H_0$와 $H_r$ 위의 어떤 두 점을 잡아도 거리가 $\frac{r}{\|\mathbf{w}\|}$ 이상이고 수직일 때 정확히 $\frac{r}{\|\mathbf{w}\|}$가 됨을 어떻게 증명할까요? **재구성** 먼저 $H_2$ 위의 점 $\mathbf{x}_1(t)$를 옮길 때 어떤 값이 불변으로 남고, 법선 벡터 $\mathbf{w}_0$와 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ 사이의 사잇각 $\alpha$가 선분 길이를 어떻게 바꾸는지 직접 확인해 보세요.

<a id="widget-parallel-angle"></a>

#### 직접 해 보기: 이동점 위치에 따른 각도와 선분 길이 *(정적 스냅샷 — 직접 조작은 HTML 버전)*

슬라이더로 $H_2$ 위의 점 $\mathbf{x}_1(t)=(t,\,2-t/2)^\top$을 옮기며 불변 내적 $\mathbf{w}_0^\top(\mathbf{x}_1-\mathbf{x}_0)=2$, 법선 $\mathbf{w}_0$와 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ 사이의 사잇각 $\alpha$, $\cos\alpha$, 선분 길이 $\|\mathbf{x}_1-\mathbf{x}_0\|$를 관찰해요.

점 $\mathbf{x}_1(t)=$ **(0.0, 2.0)** · 내적 $\mathbf{w}_0^\top(\mathbf{x}_1-\mathbf{x}_0)=$ **2** (불변) · $\alpha=$ **26.57°** · $\cos\alpha=$ **0.8944** · 길이 $\|\mathbf{x}_1-\mathbf{x}_0\|=$ **1.0000** (최단 하한 $r/\|\mathbf{w}_0\|=$ **2/√5 ≈ 0.8944**)

범례: 선택한 선분 $\mathbf{x}_1(t)-\mathbf{x}_0$ · 법선 방향 $\mathbf{w}_0$ 및 최단 선분($\alpha=0^\circ$) · 기준점 $\mathbf{x}_0=(0,1)^\top$ · 이동점 $\mathbf{x}_1(t)$

![대표 설정 1: t = -1.0 (왼쪽 비스듬한 점), 각도 60.26도, 선분 길이 1.8028, 내적 2 불변](figures_1202/widget-parallel-angle-static-1.svg)

*t = -1.0 (왼쪽 비스듬한 점): α = 60.26°, cos α = 0.4961, ‖x₁−x₀‖ = 1.8028*

![대표 설정 2: t = 0.0 (x₂절편, 세로 선분), 각도 26.57도, 선분 길이 1.0000, 내적 2 불변](figures_1202/widget-parallel-angle-static-2.svg)

*t = 0.0 (x₂절편, 세로 선분): α = 26.57°, cos α = 0.8944, ‖x₁−x₀‖ = 1.0000*

![대표 설정 3: t = 0.4 (수선의 발, 최단), 각도 0.00도, 선분 길이 0.8944, 내적 2 불변](figures_1202/widget-parallel-angle-static-3.svg)

*t = 0.4 (수선의 발, 최단): α = 0.00°, cos α = 1.0000, ‖x₁−x₀‖ = 0.8944*

![대표 설정 4: t = 2.0 (오른쪽 수평 선분), 각도 63.43도, 선분 길이 2.0000, 내적 2 불변](figures_1202/widget-parallel-angle-static-4.svg)

*t = 2.0 (오른쪽 수평 선분): α = 63.43°, cos α = 0.4472, ‖x₁−x₀‖ = 2.0000*

| 설정 $t$ | 이동점 $\mathbf{x}_1(t)$ | 내적 $\mathbf{w}_0^\top(\mathbf{x}_1-\mathbf{x}_0)$ | 각도 $\alpha$ | $\cos\alpha$ | 선분 길이 $\Vert \mathbf{x}_1-\mathbf{x}_0\Vert $ |
|---|---|---|---|---|---|
| $-1.0$ | $(-1.0,\,2.5)^\top$ | $2$ | $60.26^\circ$ | $0.4961$ | $1.8028$ |
| $0.0$ ($x_2$절편) | $(0.0,\,2.0)^\top$ | $2$ | $26.57^\circ$ | $0.8944$ | $1.0000$ |
| $0.4$ (수선의 발) | $(0.4,\,1.8)^\top$ | $2$ | $0.00^\circ$ | $1.0000$ | $0.8944$ (최단 하한 $\frac{2}{\sqrt{5}}$) |
| $2.0$ | $(2.0,\,1.0)^\top$ | $2$ | $63.43^\circ$ | $0.4472$ | $2.0000$ |

**어느 점을 고르든 내적 $\mathbf{w}_0^\top(\mathbf{x}_1-\mathbf{x}_0)=2$는 일정하고, 법선 $\mathbf{w}_0$와 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ 사이의 사잇각 $\alpha$만 선분 길이를 늘려요.** 내적의 기하학적 정의를 관찰값에 대입하면 선분 길이가 $\cos\alpha$에 반비례함을 바로 읽을 수 있고, $t=0.4$($\cos\alpha=1$)에서 최단 하한 $\frac{2}{\sqrt{5}}\approx 0.8944$에 닿아요.

$$
\|\mathbf{w}_0\|\|\mathbf{x}_1-\mathbf{x}_0\|\cos\alpha = 2 \implies \|\mathbf{x}_1-\mathbf{x}_0\| = \frac{2}{\sqrt{5}\cos\alpha} \ge \frac{2}{\sqrt{5}}
$$

##### 일반 $D$차원 벡터 내적 증명

파란색은 바로 윗줄에서 바뀐 부분이에요.

$\mathbf{w}$, $b$, $r$은 두 초평면을 정하는 고정값이고, $\mathbf{x}_0\in H_0$와 $\mathbf{x}_1\in H_r$은 거리를 재려고 아무렇게나 집은 도구 점이에요. 찾는 것은 두 점을 어떻게 골라도 내려갈 수 없는 거리 하한과 그 하한에 닿는 점이에요.

$$
\mathbf{w}^\top\mathbf{x}_1+b=r,\qquad \mathbf{w}^\top\mathbf{x}_0+b=0
$$

↳ $\mathbf{x}_1\in H_r$, $\mathbf{x}_0\in H_0$의 초평면 조건

$$
\mathbf{w}^\top\textcolor{#3182f6}{(\mathbf{x}_1-\mathbf{x}_0)}=r
$$

↳ 두 식을 변끼리 빼 편향 $b$를 소거해요

<details><summary>[왜?] $-b$ 규약에서도 결과가 같은 이유</summary>

$\mathbf{w}^\top\mathbf{x}_1-b=r$과 $\mathbf{w}^\top\mathbf{x}_0-b=0$을 빼도 $-b$가 상쇄되어 동일한 $\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=r$이 남아요.

</details>

$$
\textcolor{#3182f6}{\|\mathbf{w}\|\|\mathbf{x}_1-\mathbf{x}_0\|\cos\alpha}=r
$$

↳ 내적의 기하 정의 ($\alpha$는 $\mathbf{w}$와 $\mathbf{x}_1-\mathbf{x}_0$의 사잇각, $0\lt\cos\alpha\le 1$)

$$
\|\mathbf{x}_1-\mathbf{x}_0\|=\textcolor{#3182f6}{\frac{r}{\|\mathbf{w}\|\cos\alpha}}\ge\frac{r}{\|\mathbf{w}\|}
$$

↳ 양변을 $\|\mathbf{w}\|\cos\alpha\gt 0$로 나눈 뒤 $\cos\alpha\le 1$을 적용해 하한 도출

$$
\textcolor{#3182f6}{\mathbf{x}_1^*=\mathbf{x}_0+\frac{r}{\|\mathbf{w}\|}\frac{\mathbf{w}}{\|\mathbf{w}\|}=\mathbf{x}_0+\frac{r}{\|\mathbf{w}\|^2}\mathbf{w}}\implies\|\mathbf{x}_1^*-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|}
$$

↳ $\mathbf{x}_0$에서 단위 법선 $\frac{\mathbf{w}}{\|\mathbf{w}\|}$ 방향으로 거리 $\frac{r}{\|\mathbf{w}\|}$만큼 이동해 $\cos\alpha=1$ 달성

<details><summary>[검산] $\mathbf{x}_1^*\in H_r$ 대입 및 길이 확인</summary>

$\mathbf{w}^\top\mathbf{x}_1^*+b=(\mathbf{w}^\top\mathbf{x}_0+b)+\frac{r}{\|\mathbf{w}\|^2}(\mathbf{w}^\top\mathbf{w})=0+r=r$이므로 $\mathbf{x}_1^*\in H_r$이고, $\|\mathbf{x}_1^*-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|^2}\|\mathbf{w}\|=\frac{r}{\|\mathbf{w}\|}$로 하한과 일치해요.

</details>

$$
\min_{\mathbf{x}_0\in H_0,\;\mathbf{x}_1\in H_r}\|\mathbf{x}_1-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|}
$$

↳ 하한과 달성점이 일치해 최단 거리 확정

**이 공식은 곧바로 한 훈련 점과 결정 경계 사이의 거리로 이어져요.** 정분류된 점 $(\mathbf{x}_n, y_n)$의 부호 점수를 $r=y_n(\mathbf{w}^\top\mathbf{x}_n+b)\gt 0$으로 두면, $y_n=+1$일 때는 $H_r:\mathbf{w}^\top\mathbf{x}+b=r$ 위에, $y_n=-1$일 때는 $H_{-r}:\mathbf{w}^\top\mathbf{x}+b=-r$ 위에 놓여요. $H_{-r}$에서도 양변에 $-1$을 곱한 $(-\mathbf{w})^\top\mathbf{x}-b=r$ 대칭성으로 법선 크기가 $\|-\mathbf{w}\|=\|\mathbf{w}\|$ 그대로이므로 $H_0$까지의 최단 거리가 똑같이 $\frac{r}{\|\mathbf{w}\|}$가 돼요.

$$
\text{점 }\mathbf{x}_n\text{과 경계 사이 거리} = \frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}
$$

**주의.** 증명에서 부등호 방향이 유지되려면 $r\gt 0$과 $\|\mathbf{w}\|\gt 0$($\mathbf{w}\neq\mathbf{0}$)이 필수예요. 두 평행 초평면은 만나지 않으므로($H_0\cap H_r=\emptyset$) $\|\mathbf{x}_1-\mathbf{x}_0\|\gt 0$이고, $\|\mathbf{w}\|\|\mathbf{x}_1-\mathbf{x}_0\|\cos\alpha=r\gt 0$에서 자동으로 $0\lt\cos\alpha\le 1$이 보장돼요.

**복원 순서.** 두 초평면 식을 빼 $\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=r$로 $b$를 없앤 뒤, 내적 정의 $\|\mathbf{w}\|\|\mathbf{x}_1-\mathbf{x}_0\|\cos\alpha=r$을 $\|\mathbf{x}_1-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|\cos\alpha}$로 풀고, $0\lt\cos\alpha\le 1$과 달성점 $\mathbf{x}_1^*=\mathbf{x}_0+\frac{r}{\|\mathbf{w}\|^2}\mathbf{w}$로 최솟값 $\frac{r}{\|\mathbf{w}\|}$를 확정해요.

모든 훈련 점이 결정 경계에서 거리 $\frac{r}{\|\mathbf{w}\|}$ 이상 떨어지게 하면서 그 마진을 최대화하려면, 최적화 식에 왜 $\|\mathbf{w}\|=1$ 제약을 함께 걸어야 할까요?

**페이지 요약**

고정 평행 초평면 $H_0, H_r$ 사이의 최단 거리는 내적 불변식 $\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=r$과 법선 $\mathbf{w}$·차벡터 $\mathbf{x}_1-\mathbf{x}_0$의 사잇각 $\alpha$($0\lt\cos\alpha\le 1$)에서 얻어지며, $\cos\alpha=1$일 때 $\frac{r}{\|\mathbf{w}\|}$가 달성돼요.

*용어*

- **차벡터($\mathbf{x}_1-\mathbf{x}_0$)** — $H_0$ 위의 점과 $H_r$ 위의 점을 잇는 선분 벡터로, 법선 벡터 $\mathbf{w}$와의 내적이 항상 $r$로 일정해요.
- **사잇각($\alpha$)** — 법선 벡터 $\mathbf{w}$와 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ 사이의 각도로, $\cos\alpha=1$일 때 두 초평면을 수직으로 건너요.
- **수선의 발($\mathbf{x}_1^*$)** — $\mathbf{x}_0$에서 단위 법선 $\frac{\mathbf{w}}{\|\mathbf{w}\|}$ 방향으로 거리 $\frac{r}{\|\mathbf{w}\|}$만큼 이동한 $\mathbf{x}_0+\frac{r}{\|\mathbf{w}\|^2}\mathbf{w}$로, $H_r$ 위 최단 거리 달성점이에요.

*핵심 식*

- 내적 불변식과 코사인 전개

  $$
  \mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=\|\mathbf{w}\|\|\mathbf{x}_1-\mathbf{x}_0\|\cos\alpha=r
  $$
- 최단 거리 하한과 달성

  $$
  \|\mathbf{x}_1-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|\cos\alpha}\ge\frac{r}{\|\mathbf{w}\|}\quad(\cos\alpha=1\text{에서 등호})
  $$
- 정분류 점과 경계 사이 거리

  $$
  \text{거리}=\frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}
  $$

---

<a id="s3"></a>

## 3. Hard-Margin SVM 주문제

<a id="s3-formulation-1"></a>

### 단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)

*1202 수업 · L09 s12–14*

**정확히 말하면**

**법선 벡터의 길이를 $\|\mathbf{w}\|=1$로 고정해야 부호 점수 하한 $r$이 곧 실제 유클리드 마진이 되어 마진 최대화 문제를 잘 정의할 수 있어요.** 선형 분리 가능한 데이터에서 결정 변수 $(\mathbf{w}, b, r)$을 고르며, $r\gt 0$은 모든 훈련 점이 결정 경계로부터 떨어져야 하는 최소 거리 하한이에요.

<details><summary>[표기] 주 예시 4점 데이터셋과 기준 경계 $H_0$</summary>

**재구성** $+1$ 클래스 $\mathbf{x}_1=(1,3)^\top$, $\mathbf{x}_2=(3,3)^\top$과 $-1$ 클래스 $\mathbf{x}_3=(-1,-1)^\top$, $\mathbf{x}_4=(-3,-1)^\top$, 그리고 기준 경계 $H_0:\; x_1+2x_2-2=0$ ($\mathbf{w}_0=(1,2)^\top$, $b_0=-2$, $\|\mathbf{w}_0\|=\sqrt{5}$)을 그대로 이어서 써요.

</details>

모든 훈련 점이 결정 경계에서 일정 거리 이상 떨어지도록 마진을 최대화하려 할 때, 왜 부호 점수 하한 $r$만 키우면 안 되고 $\|\mathbf{w}\|=1$ 제약을 함께 걸어야 할까요? 주 예시 4점과 기준 경계 $H_0$를 고정한 채, 파라미터 $(\mathbf{w}_0, b_0)$에 양수 배율 $c$만 곱해 보며 최소 부호 점수 $\min_n t_n$과 실제 유클리드 거리를 비교해요.

| 배율 $c$ | 파라미터 $(\mathbf{w}, b)$ · $\Vert \mathbf{w}\Vert $ | 최소 부호 점수 $\min_n t_n$ | 실제 거리 $\frac{\min_n t_n}{\Vert \mathbf{w}\Vert }$ |
|---|---|---|---|
| $c=1$ | $((1,2)^\top,-2)$, $\Vert \mathbf{w}\Vert =\sqrt{5}$ | $5$ | $\sqrt{5}\approx 2.2361$ |
| $c=2$ | $((2,4)^\top,-4)$, $\Vert \mathbf{w}\Vert =2\sqrt{5}$ | $10$ | $\sqrt{5}\approx 2.2361$ |
| $c=\frac{1}{\sqrt{5}}$ | $\frac{1}{\sqrt{5}}((1,2)^\top,-2)$, $\Vert \mathbf{w}\Vert =1$ | $\sqrt{5}\approx 2.2361$ | $\sqrt{5}\approx 2.2361$ |

**경계 $H_0$는 한 치도 움직이지 않았지만, 배율 $c$를 키우기만 해도 $\min_n t_n$이 $5$에서 $10$으로 커지며 실제 거리 $\sqrt{5}$는 변하지 않아요.** $\|\mathbf{w}\|$ 크기를 제한하지 않으면 $(\mathbf{w}, b)$만 무한히 불려 부호 점수 하한을 끝없이 발산시킬 수 있어요. 반면 법선 벡터의 길이를 $1$로 맞추면 비로소 최소 부호 점수가 실제 유클리드 거리 $\sqrt{5}$와 정확히 일치해요.

이 관찰을 [일반 D차원에서 두 평행 초평면 사이의 최단 거리 증명](#s2-distance-proof)의 점-경계 거리 공식에 연결해요. 정분류된 점 $\mathbf{x}_n$에서 경계까지의 거리는 $\frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}$이므로, 모든 점이 경계에서 거리 $\frac{r}{\|\mathbf{w}\|}$ 이상 떨어질 조건은 양수 $\|\mathbf{w}\|$를 소거한 부등식과 동치예요.

$$
\frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}\ge\frac{r}{\|\mathbf{w}\|} \iff y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r
$$

**방향만 중요한 법선 벡터의 스케일 자유도를 $\|\mathbf{w}\|=1$로 잠그면, 마진 폭 $\frac{r}{\|\mathbf{w}\|}$가 곧 $r$ 자신이 돼요.** 따라서 모든 훈련 점의 실제 거리를 $r$ 이상으로 띄우면서 $r$을 최대화하는 **Hard SVM Formulation 1**을 다음과 같이 세워요.

$$
\max_{\mathbf{w},b,r}\; r
$$

$$
\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r\quad(n=1,\dots,N)
$$

$$
\|\mathbf{w}\|=1,\qquad r\gt 0
$$

**결정 변수는 단위 법선 방향 $\mathbf{w}\in\mathbb{R}^D$, 평행이동 편향 $b\in\mathbb{R}$, 마진 하한 $r\in\mathbb{R}$ 세 개예요.** 훈련 데이터 $(\mathbf{x}_n, y_n)$은 고정값이에요. [거리 증명](#s2-distance-proof)에서 $r$은 주어진 두 초평면의 상수항 차이(고정값)였고 $\mathbf{x}_1$은 $H_r$ 위에서 아무렇게나 집은 도구 점이었지만, 여기서 $r$은 최적화가 고를 미지수이고 $\mathbf{x}_1=(1,3)^\top$은 고정된 훈련 점이에요. 유한한 데이터셋이 선형 분리 가능하면 $r\gt 0$인 실행가능해가 최소 하나 존재해요. 모든 훈련 점이 제약을 지키도록 유지하며 $r$을 서서히 키우다가, 어느 한 점이라도 제약을 위반(violation)하기 직전에 멈추는 지점이 최대 마진 해가 되며 가장 가까운 점들이 부등식의 등호($=r$)에 닿아요.

이제 $\|\mathbf{w}\|=1$로 크기를 고정한 상태에서 주 예시 4점에 대해 단위 법선 방향을 바꿔 보며 중앙 경계가 얻는 마진 $r$을 비교해요.

| 단위 법선 방향 ($\Vert \mathbf{w}\Vert =1$) | 중앙 편향 $b$ | 달성 마진 $r$ |
|---|---|---|
| 수직 경계 $\mathbf{w}=(1,0)^\top$ | $0$ | $1$ |
| 수평 경계 $\mathbf{w}=(0,1)^\top$ | $-1$ | $2$ |
| $45^\circ$ 경계 $\mathbf{w}=\frac{1}{\sqrt{2}}(1,1)^\top$ | $-\frac{1}{\sqrt{2}}\approx -0.7071$ | $\frac{3}{\sqrt{2}}\approx 2.1213$ |
| 최적 경계 ${\mathbf{w}^*=\frac{1}{\sqrt{5}}(1,2)^\top}$ | $-\frac{2}{\sqrt{5}}\approx -0.8944$ | $\sqrt{5}\approx 2.2361$ |

**네 후보 모두 오류 $0$인데 왜 마진이 큰 경계를 골라야 할까요?** **재구성** 새 $+1$ 점 $\mathbf{q}=(-0.2,\,3)^\top$은 훈련 점 $\mathbf{x}_1$에서 $1.2$만 옮긴 점이에요. 마진 $1$인 수직 경계는 점수 $-0.2\lt 0$으로 이 점을 틀리지만, 아래에서 구할 경계는 점수 $\frac{3.8}{\sqrt{5}}\gt 0$으로 맞혀요. 마진이 $r$이면 훈련 점에서 $r$보다 덜 흔들린 새 점은 언제나 같은 쪽에 남으므로, 마진이 클수록 새 데이터의 잡음을 더 넓게 견뎌요.

**재구성** **표의 네 후보만 비교해서는 $\sqrt{5}$보다 큰 마진이 없다고 단정할 수 없어요.** 답을 모르는 상태에서는 $+1$ 점 $\mathbf{x}_i$ 하나와 $-1$ 점 $\mathbf{x}_j$ 하나의 제약을 함께 써서, 어떤 단위 법선으로도 넘을 수 없는 상한부터 세워요.

$$
\mathbf{w}^\top\mathbf{x}_i+b\ge r,\qquad -(\mathbf{w}^\top\mathbf{x}_j+b)\ge r
$$

↳ $y_i=+1$, $y_j=-1$을 마진 제약에 넣어요

$$
\textcolor{#3182f6}{\mathbf{w}^\top(\mathbf{x}_i-\mathbf{x}_j)}\ge \textcolor{#3182f6}{2r}
$$

↳ 같은 방향 부등식 두 개를 더하면 $b$가 소거돼요

$$
2r\le\mathbf{w}^\top(\mathbf{x}_i-\mathbf{x}_j)\le\textcolor{#3182f6}{\|\mathbf{w}\|\|\mathbf{x}_i-\mathbf{x}_j\|}=\textcolor{#3182f6}{\|\mathbf{x}_i-\mathbf{x}_j\|}
$$

↳ $\mathbf{w}$와 $\mathbf{x}_i-\mathbf{x}_j$의 사잇각 $\theta$에 대해 $\cos\theta\le 1$, 그리고 $\|\mathbf{w}\|=1$ ([거리 증명](#s2-distance-proof)과 같은 부등식)

$$
r\le\frac{1}{2}\min_{i,j}\|\mathbf{x}_i-\mathbf{x}_j\|=\frac{1}{2}\|\mathbf{x}_1-\mathbf{x}_3\|=\frac{1}{2}\cdot 2\sqrt{5}=\sqrt{5}
$$

↳ 네 쌍 거리 $2\sqrt{5}$, $4\sqrt{2}$, $4\sqrt{2}$, $2\sqrt{13}$의 절반이 모두 $r$의 상한이라 가장 가까운 쌍이 가장 빡빡해요

$$
\mathbf{w}=\frac{\mathbf{x}_1-\mathbf{x}_3}{\|\mathbf{x}_1-\mathbf{x}_3\|}=\frac{(2,4)^\top}{2\sqrt{5}}=\textcolor{#3182f6}{\frac{1}{\sqrt{5}}(1,2)^\top}
$$

↳ 등호 조건 ①: $\cos\theta=1$, 즉 $\mathbf{w}$가 $\mathbf{x}_1-\mathbf{x}_3$과 같은 방향

$$
\frac{1\cdot 1+2\cdot 3}{\sqrt{5}}+b=\sqrt{5}\;\Rightarrow\;\textcolor{#3182f6}{b=-\frac{2}{\sqrt{5}}}
$$

↳ 등호 조건 ②: 둘째 줄 등호에는 두 제약이 모두 등호여야 하므로 $\mathbf{x}_1$ 제약을 $=\sqrt{5}$로 놓아 $b$를 역대입해요

$$
(\mathbf{w}^*,\,b^*,\,r^*)=\left(\frac{1}{\sqrt{5}}(1,2)^\top,\;-\frac{2}{\sqrt{5}},\;\sqrt{5}\right)
$$

↳ 상한 $\sqrt{5}$에 닿는 유일한 후보예요

**판정은 두 갈래예요.** 상한을 세울 때 $\mathbf{x}_1$, $\mathbf{x}_3$의 제약만 썼으므로, 이 후보가 나머지 점 $\mathbf{x}_2$, $\mathbf{x}_4$의 제약도 지키면 최댓값 $r^*=\sqrt{5}$로 확정돼요. 하나라도 어기면 어떤 경계도 상한 $\sqrt{5}$에 닿지 못하므로, 최댓값을 직접 구하려면 다음 토픽의 QP solver가 필요해요. 이 예에서는 두 점 모두 $\frac{7}{\sqrt{5}}\gt\sqrt{5}$라 첫째 갈래예요.

<details><summary>[검산] 나머지 3개 점의 마진 제약 확인</summary>

최적해 ${\mathbf{w}^*=\frac{1}{\sqrt{5}}(1,2)^\top}$, $b^*=-\frac{2}{\sqrt{5}}$를 나머지 세 점에 대입해요.

- $\mathbf{x}_2=(3,3)^\top$, $y_2=+1$:

  $$
  (+1)\!\left(\frac{1\cdot 3+2\cdot 3-2}{\sqrt{5}}\right)=\frac{7}{\sqrt{5}}\approx 3.1305\gt \sqrt{5}
  $$
- $\mathbf{x}_3=(-1,-1)^\top$, $y_3=-1$ (등호 타이트):

  $$
  (-1)\!\left(\frac{1(-1)+2(-1)-2}{\sqrt{5}}\right)=(-1)\!\left(-\frac{5}{\sqrt{5}}\right)=\sqrt{5}=r^*
  $$
- $\mathbf{x}_4=(-3,-1)^\top$, $y_4=-1$:

  $$
  (-1)\!\left(\frac{1(-3)+2(-1)-2}{\sqrt{5}}\right)=\frac{7}{\sqrt{5}}\approx 3.1305\gt \sqrt{5}
  $$

네 쌍 거리는 ${\|\mathbf{x}_1-\mathbf{x}_3\|=\sqrt{2^2+4^2}=2\sqrt{5}}$, ${\|\mathbf{x}_1-\mathbf{x}_4\|=\|\mathbf{x}_2-\mathbf{x}_3\|=\sqrt{4^2+4^2}=4\sqrt{2}}$, ${\|\mathbf{x}_2-\mathbf{x}_4\|=\sqrt{6^2+4^2}=2\sqrt{13}}$이에요.

</details>

**복원 순서.** 점-경계 거리 제약 ${\frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}\ge\frac{r}{\|\mathbf{w}\|}}$에서 양수 $\|\mathbf{w}\|$를 소거하고, 스케일 발산을 막기 위해 $\|\mathbf{w}\|=1$을 고정하면 $r\gt 0$ 최대화 문제(Formulation 1)가 완성돼요. 최댓값은 이종 클래스 두 점의 제약을 더한 상한 $2r\le\|\mathbf{x}_i-\mathbf{x}_j\|$에서 등호 조건을 $(\mathbf{w}, b)$에 역대입하고 나머지 제약을 확인해 확정해요.

**꼭 기억해요**

> “이 수식을 딱 눈에 봤을 때 이게 뭔 뜻이야?”

Formulation 1은 기하학적 뜻이 바로 보이지만, **선형 계획법(LP)이 아니라서 표준 LP 해법으로 바로 풀 수 없어요.** 목적함수 $r$과 마진 부등식 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r$은 1차식이지만, 단위벡터 제약 $\|\mathbf{w}\|=1$($\sum_{d=1}^D w_d^2=1$)은 두 단위벡터 $(1,0)^\top$과 $(0,1)^\top$의 중점 $\left(\frac{1}{2},\frac{1}{2}\right)^\top$의 노름이 $\frac{1}{\sqrt{2}}\neq 1$이 되어 허용 집합(속이 빈 원둘레)을 벗어나는 **비선형·비볼록(non-convex) 등식 제약**이기 때문이에요.

비선형·비볼록 등식 제약 $\|\mathbf{w}\|=1$을 없애고 표준 최적화기가 전역 최적해를 바로 찾을 수 있는 볼록 문제로 어떻게 바꿀 수 있을까요?

**페이지 요약**

법선 길이를 $\|\mathbf{w}\|=1$로 고정해 스케일 발산을 막으면 부호 점수 하한 $r$이 실제 유클리드 마진이 되지만, $\|\mathbf{w}\|=1$은 비볼록 등식 제약이라 표준 LP로 바로 풀 수 없어요. 마진이 클수록 훈련 점 근처의 흔들린 새 점을 더 넓게 견디며, 최댓값은 이종 클래스 쌍의 상한과 등호 조건 역대입으로 확정해요.

*용어*

- **Hard SVM Formulation 1** — 단위 법선 제약 $\|\mathbf{w}\|=1$ 아래 모든 훈련 점의 마진 하한 $r\gt 0$을 직접 최대화하는 정식화
- **스케일 불변성(scale invariance)** — $(\mathbf{w},b)$에 양수 배율을 곱해도 경계 초평면과 실제 거리 $\frac{r}{\|\mathbf{w}\|}$는 변하지 않는 성질
- **비볼록 제약(non-convex constraint)** — 제약을 만족하는 두 점의 중점이 제약 집합 밖에 놓일 수 있는 조건(예: $\|\mathbf{w}\|=1$)

*핵심 식*

- 마진 거리 제약

  $$
  \frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}\ge\frac{r}{\|\mathbf{w}\|} \iff y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r
  $$
- Hard SVM Formulation 1

  $$
  \max_{\mathbf{w},b,r}\; r\quad\text{s.t.}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r,\;\|\mathbf{w}\|=1,\;r\gt 0
  $$
- 이종 클래스 쌍의 마진 상한 ($y_i=+1$, $y_j=-1$)

  $$
  2r\le\mathbf{w}^\top(\mathbf{x}_i-\mathbf{x}_j)\le\|\mathbf{x}_i-\mathbf{x}_j\|
  $$
- 단위벡터 제약의 비볼록성 반례

  $$
  \left\|\frac{(1,0)^\top+(0,1)^\top}{2}\right\|=\frac{1}{\sqrt{2}}\neq 1
  $$

---

<a id="s3-formulation-2"></a>

### 단위벡터 제약을 없애 볼록 이차 계획법(QP)으로 바꾸기 (Formulation 2)

*1202 수업 · L09 s15–16*

**정확히 말하면**

**법선을 ${\mathbf{w}=\frac{\mathbf{w}'}{\|\mathbf{w}'\|}}$로 치환해 $\|\mathbf{w}\|=1$을 없앤 뒤 양변을 $r\gt 0$으로 재스케일하면, 같은 최적 경계를 주는 볼록 이차 계획법(QP) $\min_{\mathbf{w},b}\frac{1}{2}\|\mathbf{w}\|^2$로 바뀌어요.** 최종 식의 $\mathbf{w}$는 단위벡터가 아니라 $\|\mathbf{w}\|=\frac{1}{r}$인 재스케일 법선 벡터이며, 두 클래스 데이터가 모두 있고 선형 분리 가능할 때 전역 최적해를 구할 수 있어요.

<details><summary>[표기] 주 예시 4점 데이터셋과 Formulation 1 최적해</summary>

**재구성** $+1$ 클래스 $\mathbf{x}_1=(1,3)^\top$, $\mathbf{x}_2=(3,3)^\top$과 $-1$ 클래스 $\mathbf{x}_3=(-1,-1)^\top$, $\mathbf{x}_4=(-3,-1)^\top$에서 Formulation 1의 최적해는 ${\mathbf{w}^*=\frac{1}{\sqrt{5}}(1,2)^\top}$, $b^*=-\frac{2}{\sqrt{5}}$, 최대 마진 $r^*=\sqrt{5}$예요.

</details>

비볼록 제약 $\|\mathbf{w}\|=1$을 없애면서도 Formulation 1과 완전히 같은 결정 경계를 얻으려면 어떤 변수 치환을 써야 할까요? 영벡터가 아닌 임의의 벡터 $\mathbf{w}'$로 단위벡터를 자동 표현한 뒤 양수 마진 $r$을 새 변수에 흡수하면, 마진 최대화가 볼록 이차함수 최소화로 바뀌어요.

$$
\max_{\mathbf{w},b,r}\; r \quad\text{s.t.}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r,\; \|\mathbf{w}\|=1,\; r\gt 0
$$

↳ [Formulation 1](#s3-formulation-1)의 목적함수와 제약에서 출발해요 ($n=1,\dots,N$)

$$
y_n\!\left(\textcolor{#3182f6}{\frac{\mathbf{w}'^\top}{\|\mathbf{w}'\|}}\mathbf{x}_n+b\right)\ge r
$$

↳ ${\mathbf{w}=\frac{\mathbf{w}'}{\|\mathbf{w}'\|}}$ ($\mathbf{w}'\neq\mathbf{0}$) 대입으로 $\|\mathbf{w}\|=1$ 제약을 없애요

<details><summary>[왜?] 단위벡터를 굳이 다시 나누어 쓰는 이유</summary>

영벡터가 아닌 어떤 $\mathbf{w}'$을 넣어도 $\frac{\mathbf{w}'}{\|\mathbf{w}'\|}$의 길이는 자동으로 $1$이에요. 이 치환 덕분에 비볼록 등식 제약 $\|\mathbf{w}\|=1$을 제약 목록에서 지울 수 있어요.

</details>

$$
y_n\!\left(\textcolor{#3182f6}{\frac{\mathbf{w}'^\top}{\|\mathbf{w}'\|r}\mathbf{x}_n+\frac{b}{r}}\right)\ge \textcolor{#3182f6}{1}
$$

↳ 양수 $r\gt 0$으로 양변을 나눠 부등호 방향을 유지해요

$$
y_n(\textcolor{#3182f6}{\mathbf{w}''}^\top\mathbf{x}_n+\textcolor{#3182f6}{b''})\ge 1,\qquad \mathbf{w}''=\frac{\mathbf{w}'}{\|\mathbf{w}'\|r},\quad b''=\frac{b}{r}
$$

↳ 재스케일 변수 $(\mathbf{w}'',b'')$로 묶어 $r$을 흡수해요

<details><summary>[왜?] 양변을 $r$로 나눠도 경계가 유지되는 이유</summary>

초평면 방정식 $\mathbf{w}^\top\mathbf{x}+b=0$에 양수 $\frac{1}{r}$을 곱해도 $\mathbf{w}''^\top\mathbf{x}+b''=0$을 만족하는 점들의 집합(경계)은 똑같이 보존돼요.

</details>

$$
\|\mathbf{w}''\|=\frac{1}{r}\left\|\frac{\mathbf{w}'}{\|\mathbf{w}'\|}\right\|=\textcolor{#3182f6}{\frac{1}{r}}
$$

↳ 단위벡터 노름이 $1$이라 $\|\mathbf{w}''\|=\frac{1}{r}$이 성립해요

$$
\max_{\mathbf{w},b,r}\; r \iff \max_{\mathbf{w},b,r}\;\textcolor{#3182f6}{r^2} = \max_{\mathbf{w}'',b''}\;\textcolor{#3182f6}{\frac{1}{\|\mathbf{w}''\|^2}}
$$

↳ $r\gt 0$ 단조 제곱 뒤 5번째 줄의 $r=\frac{1}{\|\mathbf{w}''\|}$을 대입해요

$$
\iff \min_{\mathbf{w}'',b''}\;\textcolor{#3182f6}{\|\mathbf{w}''\|^2} \iff \min_{\mathbf{w}'',b''}\;\textcolor{#3182f6}{\frac{1}{2}\|\mathbf{w}''\|^2}
$$

↳ $\|\mathbf{w}''\|\gt 0$ 역수 변환으로 최소화로 바꾸고 양수 $\frac{1}{2}$을 곱해요

<details><summary>[왜?] 목적함수에 $\frac{1}{2}$을 곱하는 이유</summary>

양수 상수 $\frac{1}{2}$은 최적해 위치를 바꾸지 않으면서, 제곱을 미분할 때 내려오는 계수 $2$를 상쇄해 계산을 깔끔하게 만들어요.

</details>

$$
\min_{\mathbf{w},b}\;\frac{1}{2}\|\mathbf{w}\|^2 \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1\quad(n=1,\dots,N)
$$

↳ 기호를 $(\mathbf{w},b)$로 정리한 최종 Formulation 2예요 (이제 $\|\mathbf{w}\|=\frac{1}{r}$)

**기호 뜻 변화 주의.** 최종 식의 $\mathbf{w}$는 앞 토픽의 단위벡터($\|\mathbf{w}\|=1$)가 아니라, 단위 법선을 $r$로 나눈 재스케일 법선 벡터예요. 따라서 Formulation 2의 최적해 $(\mathbf{w}, b)$에서 실제 최대 마진을 읽을 때는 반드시 $r=\frac{1}{\|\mathbf{w}\|}$로 역수를 취해야 해요.

**재구성** **QP가 최대 마진 경계를 내놓으려면 두 클래스가 모두 있고 선형 분리 가능해야 해요.** 두 조건 중 하나가 깨지면 한 가지로 실패하지 않고 아래처럼 갈라져요.

| 데이터 조건 | 실행가능해 | QP 결과 | 기하 의미 |
|---|---|---|---|
| 두 클래스 + 선형 분리 가능 | 있음 | $\Vert \mathbf{w}\Vert \gt 0$인 최적해, 마진 $r=\frac{1}{\Vert \mathbf{w}\Vert }$ ($\mathbf{w}=\mathbf{0}$이면 $b\ge 1$과 $-b\ge 1$이 모순) | 두 클래스 사이 빈 띠의 한가운데 경계 |
| 두 클래스 + 선형 분리 불가능 | 없음 (infeasible) | 해가 없어 Soft SVM이 필요 | 어떤 초평면을 그어도 반대쪽으로 넘어간 점이 남음 |
| 한 클래스만 (예: 모두 $+1$) | 있음 ($\mathbf{w}=\mathbf{0}$, $b\ge 1$) | 최솟값 $0$이 $\mathbf{w}=\mathbf{0}$에서 나와 퇴화 | 가를 상대가 없어 경계 초평면이 정의되지 않음 |

**Formulation 2는 볼록 이차 계획법(Quadratic Programming, QP)이라 전역 최적해를 안정적으로 구할 수 있어요.** 목적함수 ${\frac{1}{2}\|\mathbf{w}\|^2=\frac{1}{2}\sum_{d=1}^D w_d^2}$는 미분 가능하고 아래로 볼록한(convex, 그릇 모양) 이차함수이며, 모든 제약식 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$은 변수 $(\mathbf{w},b)$에 관한 아핀(affine) 선형 부등식이에요. 비볼록 제약이 사라졌으므로 표준 QP solver에 넣으면 Formulation 1과 완벽히 같은 최적 경계를 구할 수 있어요.

**주 예시의 Formulation 1 최적해를 $r^*=\sqrt{5}$로 나누면 Formulation 2의 최적해와 경계 $H_0$가 그대로 맞물려요.** 변환한 해는 ${\mathbf{w}''=\left(\frac{1}{5},\frac{2}{5}\right)^\top}$, $b''=-\frac{2}{5}$이며 노름 ${\|\mathbf{w}''\|=\frac{1}{\sqrt{5}}=\frac{1}{r^*}}$, 목적함수 최솟값은 ${\frac{1}{2}\|\mathbf{w}''\|^2=\frac{1}{10}}$이고, 양변에 $5$를 곱하면 ${5(\mathbf{w}''^\top\mathbf{x}+b'')=x_1+2x_2-2=0}$으로 원래 경계 $H_0$와 완전히 같아요.

<details><summary>[검산] 4개 훈련 점의 Formulation 2 제약값과 마진 역산 확인</summary>

최적해 ${\mathbf{w}''=\left(\frac{1}{5},\frac{2}{5}\right)^\top=(0.2, 0.4)^\top}$, $b''=-\frac{2}{5}=-0.4$를 네 점에 대입해요.

- $\mathbf{x}_1=(1,3)^\top$, $y_1=+1$: ${(+1)\!\left(\frac{1}{5}\cdot 1+\frac{2}{5}\cdot 3-\frac{2}{5}\right)=\frac{5}{5}=1}$ (등호 타이트)
- $\mathbf{x}_2=(3,3)^\top$, $y_2=+1$: ${(+1)\!\left(\frac{1}{5}\cdot 3+\frac{2}{5}\cdot 3-\frac{2}{5}\right)=\frac{7}{5}=1.4\gt 1}$
- $\mathbf{x}_3=(-1,-1)^\top$, $y_3=-1$: ${(-1)\!\left(\frac{1}{5}(-1)+\frac{2}{5}(-1)-\frac{2}{5}\right)=(-1)\!\left(-\frac{5}{5}\right)=1}$ (등호 타이트)
- $\mathbf{x}_4=(-3,-1)^\top$, $y_4=-1$: ${(-1)\!\left(\frac{1}{5}(-3)+\frac{2}{5}(-1)-\frac{2}{5}\right)=\frac{7}{5}=1.4\gt 1}$

노름 제곱은 ${\|\mathbf{w}''\|^2=\frac{1}{25}+\frac{4}{25}=\frac{1}{5}}$이므로 목적함수는 ${\frac{1}{2}\|\mathbf{w}''\|^2=\frac{1}{10}=0.1}$이고, 역산한 최대 마진은 $\frac{1}{\|\mathbf{w}''\|}=\sqrt{5}=r^*$예요.

</details>

**복원 순서.** Formulation 1의 단위 법선을 ${\mathbf{w}=\frac{\mathbf{w}'}{\|\mathbf{w}'\|}}$로 치환해 $\|\mathbf{w}\|=1$을 지우고, 양변을 $r\gt 0$으로 나눠 ${\mathbf{w}''=\frac{\mathbf{w}'}{\|\mathbf{w}'\|r}}$, $b''=\frac{b}{r}$로 정의하면 $\|\mathbf{w}''\|=\frac{1}{r}$이 나와 볼록 QP인 $\min_{\mathbf{w},b}\frac{1}{2}\|\mathbf{w}\|^2$ (제약 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$)으로 바로 복원돼요.

**교수님 말씀**

$e^3$을 손으로 직접 계산하지 못해도 공학용 계산기에 넣으면 값을 얻듯, Hard SVM을 표준 QP 꼴인 Formulation 2로 정식화해 두면 최적화기(solver)가 최적 $(\mathbf{w}, b)$를 대신 찾아 줘요. 데이터가 수백만 개로 늘어나 제약식이 많아져도 볼록 구조 덕분에 미분 기반 최적화로 전역 최적해를 구할 수 있어요.

지금까지 유도한 초평면, 평행 거리, Hard-Margin SVM 두 정식화를 한눈에 모으면 어떻게 정리되고, 선형 분리가 안 되는 데이터에는 어떻게 확장될까요?

**페이지 요약**

단위벡터 치환과 $r\gt 0$ 재스케일링으로 비볼록 제약 $\|\mathbf{w}\|=1$을 없애면, 원래 경계와 동치이면서 전역 최적해를 구할 수 있는 볼록 이차 계획법(QP)이 돼요.

*용어*

- **재스케일링(rescaling)** — 제약 양변을 $r\gt 0$으로 나눠 ${\mathbf{w}''=\frac{\mathbf{w}'}{\|\mathbf{w}'\|r}}$, $b''=\frac{b}{r}$로 정의해 우변을 상수 $1$로 고정하는 치환
- **이차 계획법(Quadratic Programming, QP)** — 볼록 이차 목적함수 $\frac{1}{2}\|\mathbf{w}\|^2$와 아핀 선형 부등식 제약으로 이루어져 전역 최적해를 구할 수 있는 최적화 표준형
- **아핀 제약(affine constraint)** — $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$처럼 결정 변수에 대해 1차 선형식과 상수로 이루어진 부등식 제약
- **실행 불가능(infeasible)** — 두 클래스가 선형 분리 불가능해 모든 제약을 지키는 $(\mathbf{w}, b)$가 없는 상태로, Soft SVM이 필요해요. 한 클래스만 있으면 반대로 $\mathbf{w}=\mathbf{0}$이 최솟값 $0$을 내는 퇴화 해가 돼요.

*핵심 식*

- 변수 치환과 노름 관계

  $$
  \mathbf{w}''=\frac{\mathbf{w}'}{\|\mathbf{w}'\|r},\quad b''=\frac{b}{r},\quad \|\mathbf{w}''\|=\frac{1}{r}
  $$
- Hard SVM Formulation 2 (볼록 QP)

  $$
  \min_{\mathbf{w},b}\;\frac{1}{2}\|\mathbf{w}\|^2\quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1\quad(n=1,\dots,N)
  $$
- QP 해에서 최대 마진 복원

  $$
  r=\frac{1}{\|\mathbf{w}\|}
  $$

---

<a id="s4"></a>

## 4. 요약 · 예고

<a id="s4-cheatsheet"></a>

### 초평면 · 최단 거리 · Hard SVM 한눈에

| 상황 | 쓸 식 | 확인할 조건 |
|---|---|---|
| 초평면 · 반공간 | $\mathbf{w}^\top\mathbf{x}+b=0$ ($\mathbf{x}\in\mathbb{R}^D$)<br>$\mathbf{a}^\top\mathbf{x}=c$<br>$\iff \mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0$<br>반공간: $\mathbf{w}^\top\mathbf{x}+b\ge 0$, $\mathbf{w}^\top\mathbf{x}+b\lt 0$ | $\mathbf{w}\neq\mathbf{0}$($\mathbf{a}\neq\mathbf{0}$), 기준점 $\mathbf{a}^\top\mathbf{x}_0=c$ 대입($\mathbf{a}\leftrightarrow\mathbf{w}$, 우변 상수 $c\leftrightarrow -b$); 계수 벡터는 경계에 수직인 법선 벡터, $b$는 평행이동 편향; $D$차원에서는 '위/아래' 대신 내적 대소로만 두 반공간 구분 |
| 점수 함수 ·<br>부호 점수 | $g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b$<br>예측: $g\gt 0 \Rightarrow +1$, $g\lt 0 \Rightarrow -1$<br>$t_n=y_n g(\mathbf{x}_n)$<br>$=y_n(\mathbf{w}^\top\mathbf{x}_n+b)$<br>정분류 $\implies y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0$ | $\mathbf{x}_n\in\mathbb{R}^D$, $y_n\in\{+1,-1\}$, $\mathbf{w}\neq\mathbf{0}$; 경계 밖 정분류 $\iff t_n\gt 0$, 경계 밖 오분류 $\iff t_n\lt 0$; $g=0$은 동점(tie) 규칙 고정 필요; $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0$은 단방향 함의($\implies$, 경계 위 $y_n=-1$ 점은 오분류여도 곱이 $0\ge 0$); 선형 분리 가능이면 Hard SVM, 불가능이면 Soft SVM |
| 평행 초평면<br>최단 거리 | $H_0:\mathbf{w}^\top\mathbf{x}+b=0$<br>$H_r:\mathbf{w}^\top\mathbf{x}+b=r$<br>$\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=r$<br>$\Vert \mathbf{w}\Vert \Vert \mathbf{x}_1-\mathbf{x}_0\Vert \cos\alpha=r$<br>$\min\Vert \mathbf{x}_1-\mathbf{x}_0\Vert =\frac{r}{\Vert \mathbf{w}\Vert }$ | $\mathbf{w}\neq\mathbf{0}$, $r\gt 0$; 두 식을 빼면 $b$ 소거(부호 규약 무관); $r\gt 0$, $\Vert \mathbf{w}\Vert \gt 0$, $\Vert \mathbf{x}_1-\mathbf{x}_0\Vert \gt 0$이므로 $0\lt\cos\alpha\le 1$; 법선과 평행한 $\mathbf{x}_1^*=\mathbf{x}_0+\frac{r}{\Vert \mathbf{w}\Vert ^2}\mathbf{w}\in H_r$에서 $\cos\alpha=1$로 최단 거리 등호 달성; 정분류 점 $\mathbf{x}_n$의 경계 거리는 $\frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\Vert \mathbf{w}\Vert }$ |
| Hard SVM<br>Formulation 1 | $\max_{\mathbf{w},b,r}\;r$<br>제약: $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r$ ($\forall n$)<br>$\Vert \mathbf{w}\Vert =1$, $r\gt 0$ | 선형 분리 가능(linearly separable)한 유한 데이터셋에서만 $r\gt 0$ 해 존재; $\Vert \mathbf{w}\Vert =1$로 법선 길이를 고정해야 부호 점수 하한 $r$이 실제 유클리드 마진과 일치(미고정 시 배율 증가로 $r$ 발산); $\Vert \mathbf{w}\Vert =1$은 비선형·비볼록 등식 제약이므로 선형 계획법(LP)이 아님 |
| Hard SVM<br>Formulation 2<br>(표준 QP) | $\min_{\mathbf{w},b}\;\frac{1}{2}\Vert \mathbf{w}\Vert ^2$<br>제약: $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$<br>($\forall n=1,\dots,N$) | $\mathbf{w}=\frac{\mathbf{w}'}{\Vert \mathbf{w}'\Vert }$ 대입 후 $r\gt 0$으로 나눠 $\mathbf{w}''=\frac{\mathbf{w}'}{\Vert \mathbf{w}'\Vert r}$, $b''=\frac{b}{r}$ 재스케일링($\Vert \mathbf{w}''\Vert =\frac{1}{r}$, 최종 $\mathbf{w}$는 단위벡터 아님); 두 클래스($+1,-1$) 모두 존재하면 $\Vert \mathbf{w}\Vert \gt 0$ 보장; 선형 분리 가능할 때 볼록 이차 목적함수와 아핀 부등식 제약의 표준 QP로 전역 최적해 계산; 분리 불가능이면 실행가능해 없음(infeasible), 한 클래스뿐이면 $\mathbf{w}=\mathbf{0}$ 퇴화 |
| 주 예시 수치<br>($H_0$ · $H_2$ · 4점) | $H_0:x_1+2x_2-2=0$ ($\Vert \mathbf{w}_0\Vert =\sqrt{5}$)<br>$H_2:x_1+2x_2-2=2$ ($r=2$, 거리 $\frac{2}{\sqrt{5}}\approx 0.8944$)<br>4점 **재구성**:<br>$+1$: $(1,3)^\top$, $(3,3)^\top$<br>$-1$: $(-1,-1)^\top$, $(-3,-1)^\top$<br>F1 해: $\mathbf{w}^*=\frac{1}{\sqrt{5}}(1,2)^\top$, $b^*=-\frac{2}{\sqrt{5}}$, $r^*=\sqrt{5}$<br>F2 해: $\mathbf{w}''=(\frac{1}{5},\frac{2}{5})^\top$, $b''=-\frac{2}{5}$, $\frac{1}{2}\Vert \mathbf{w}''\Vert ^2=\frac{1}{10}$ | $H_0$와 $H_2$의 $x_2$절편 차 $1$은 빗변이고 수선의 발 $\mathbf{x}_1^*=(\frac{2}{5},\frac{9}{5})^\top$까지 수직 거리가 $\frac{2}{\sqrt{5}}$; F1 최댓값은 상한 $r\le\frac{1}{2}\Vert \mathbf{x}_1-\mathbf{x}_3\Vert =\sqrt{5}$의 등호 역대입; 4점 F1·F2 해는 $5(\mathbf{w}''^\top\mathbf{x}+b'')=x_1+2x_2-2=0$으로 $H_0$와 완전 동일한 경계이며 $\Vert \mathbf{w}''\Vert =\frac{1}{\sqrt{5}}=\frac{1}{r^*}$; 마진 위 $\mathbf{x}_1,\mathbf{x}_3$에서 F2 제약 $=1$ 타이트 달성, 안쪽 $\mathbf{x}_2,\mathbf{x}_4$에서 $\frac{7}{5}=1.4\gt 1$ |

**복원 순서.** 초평면 $\mathbf{w}^\top\mathbf{x}+b=0$으로 두 반공간을 가르고, 부호 점수 $t_n=y_n(\mathbf{w}^\top\mathbf{x}_n+b)\gt 0$으로 두 클래스의 정분류 조건을 한 줄로 묶어요. 이어 코사인 내적 증명으로 평행 초평면 최단 거리 $\frac{r}{\|\mathbf{w}\|}$를 얻은 뒤, $\|\mathbf{w}\|=1$을 고정한 Formulation 1의 제약 양변을 $r\gt 0$으로 나눠 재스케일링($\|\mathbf{w}''\|=\frac{1}{r}$)하면 볼록 이차 계획법(QP)인 Formulation 2($\min_{\mathbf{w},b}\frac{1}{2}\|\mathbf{w}\|^2$, $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$)로 복원돼요.

---

<a id="s4-next"></a>

### 다음 수업 일정과 이번 학기 범위 안내

- **다음 주 조교 실습 (PCA · EM).** 다음 주 1주간은 노트북을 지참해 조교님과 함께 앞서 배운 PCA 특징 추출과 EM 알고리즘 실습을 진행해요.
- **12월 14일 마지막 수업 — Soft SVM.** 선형 분리가 불가능한(non-linearly separable) 데이터에서는 Hard SVM 목적함수에 오류 비용(페널티) 항을 더해 최적화하는 **Soft SVM**으로 확장해 학기를 마무리해요.
- **이번 학기 범위 외 안내 (Dual SVM · Kernels · Numerical Solution).** **Lagrangian dual** 문제 유도(Dual SVM), 커널 트릭(kernel trick), 수치 해법(numerical solution)의 세부 알고리즘은 이번 학기 범위에서 생략하며, 추후 인공지능 수학에서 다뤄요.
- **기초 수학과 현대 딥러닝의 연결.** 평면의 방정식·선형대수·미적분·최적화가 머신러닝 전체의 핵심 기초예요. 트랜스포머(Transformer)의 초기 임베딩(embedding) 역시 PCA가 분산과 정보를 보존해 특징을 추출하는 것과 본질적으로 같은 특징 추출(feature extraction) 역할을 수행해요.

---

<a id="s4-links"></a>

### 관련 자료

- [1202 확인문제](../확인문제_1202_SVM_Part1.html) — 1202 수업 핵심 개념을 즉시 채점으로 점검해요.
- [1130 정리노트 · SVM Part 1 (같은 L09 1차 수업 정리)](../../1130/정리노트_1130_SVM_Part1.html#s0-learning-map)
- [1125 정리노트 · Q 함수 · ELBO · 단조 증가 한눈에](../../1125/정리노트_1125_EM_ELBO.html#s4-cheatsheet)
- [1104 정리노트 · PCA 큰 그림과 특징 추출](../../1104/정리노트_1104_PCA_Part2.html#s0-learning-map)
- [추가 강의 · 통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)

이번 범위는 교과서에서 새로 낼 문제가 부족해 복습문제 PDF를 만들지 않았어요.

---

출처: 정방철 교수님 강의자료(Lecture09) · 수업 녹음 전사(1202) · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* (2020) 12장.
