# 분리 초평면과 Hard-Margin SVM — 5살도 이해하는 정리노트

정방철 교수님 머신러닝기초 · 1130 수업 (Lecture09, MML 12장)

> `정리노트_1130_SVM_Part1.html`를 마크다운으로 옮겼어요. 그림은 `figures_1130/` 폴더의 SVG, 위젯은 대표 설정의 정적 그림으로 바꿨어요. 수식은 `$…$` / `$$…$$`라서 GitHub, Obsidian, Typora에서 보여요.

**목차**

- [시작](#s0)
  - [정답을 다 맞히는 선이 무수히 많은데 어느 선을 고를까요?](#s0-learning-map)
- [1. 이진 분류와 부호 점수](#s1)
  - [오류가 0인 직선들 중 왜 한가운데를 고르나요?](#s1-why-margin)
  - [점수 함수와 부호 점수로 정분류를 한 줄에 쓰는 법](#s1-score-signed)
- [2. 분리 초평면과 최단 거리](#s2)
  - [가중치 벡터 w는 왜 결정 경계에 수직인가요?](#s2-hyperplane-normal)
  - [두 평행 초평면 사이의 최단 거리는 왜 r/‖w‖인가요?](#s2-parallel-distance)
- [3. Hard-Margin SVM 주문제](#s3)
  - [단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)](#s3-formulation-1)
  - [단위벡터 제약을 없애 이차 계획법(QP)으로 바꾸기 (Formulation 2)](#s3-formulation-2)
- [4. 요약 · 예고](#s4)
  - [분리 초평면 · 최단 거리 · Hard SVM 한눈에](#s4-cheatsheet)
  - [다음 수업에서 이어질 내용](#s4-next)
  - [확인문제와 관련 자료](#s4-links)

<a id="s0"></a>

## 시작

<a id="s0-learning-map"></a>

### 정답을 다 맞히는 선이 무수히 많은데 어느 선을 고를까요?

*1130 수업 · L09 s1–8*

**먼저 큰 그림**

**오늘의 질문.** 두 집단을 오류 $0$으로 가르는 경계가 무수히 많을 때, 새로운 미관측 데이터(unseen data)가 조금 흔들려 들어와도 틀리지 않는 가장 안전한 경계는 어떻게 고를까요? Hard-Margin SVM은 경계에서 가장 가까운 훈련 점까지의 최단 여유 거리인 **마진**(margin)을 최대화하는 **분리 초평면**(separating hyperplane) 하나를 선택해요.

**이전 수업과의 연결.** 앞서 다룬 회귀·밀도추정과 오늘 시작하는 분류(classification)는 모두 목적 함수만 문제에 맞게 세운 뒤 최적화로 모델 파라미터를 찾는 같은 틀이에요. 다만 확률 분포의 우도를 높이던 기존 방법과 달리, SVM은 내적과 수직 투영으로 점과 초평면 사이의 기하학적 거리를 직접 최적화해요.

| 비교 기준 | 회귀 (Regression) | 로지스틱 회귀 (LLR) | Hard-Margin SVM |
|---|---|---|---|
| 예측 출력 | 연속 실수 값 ($\mathbb{R}$) | 이진 라벨 $\{+1,-1\}$ (확률 비의 로그 부호) | 이진 라벨 $\{+1,-1\}$ (초평면 점수의 부호) |
| 최적화 기준 | 관측 데이터의 우도·사후밀도 최대화 (MLE · MAP) | 로그 우도비(LLR) 기반 분류 오류 최소화 | 가장 가까운 훈련 점까지의 최단 거리(마진) 최대화 |
| 성립 조건 | 연속 타깃과 관측 확률 분포 모델 가정 | 두 클래스의 확률 비율 모델 가정 | 확률 분포 가정 없이 훈련 데이터가 선형 분리 가능(오류 $0$) |

**구하는 결과.** 선형 분리 가능한 $D$차원 특징 열벡터 $\mathbf{x}\in\mathbb{R}^D$ 데이터에서 결정 경계 식 $\mathbf{w}^\top\mathbf{x}+b=0$을 하나로 확정하는 법선 가중치 열벡터 $\mathbf{w}\in\mathbb{R}^D$($\mathbf{w}\neq\mathbf{0}$, 경계의 방향 결정)와 편향 스칼라 $b\in\mathbb{R}$(경계의 평행이동 결정)의 최적값 한 쌍을 구해요.

**수식의 역할.** 훈련 데이터 $N$개의 입력 $\mathbf{x}_n\in\mathbb{R}^D$와 정답 라벨 $y_n\in\{+1,-1\}$에 대해 점수 함수 ${g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b}$와 부호 점수 $t_n=y_n g(\mathbf{x}_n)$으로 정분류 조건을 묶고, 상수항 차이가 $r\gt 0$인 평행 초평면 거리 $\frac{r}{\|\mathbf{w}\|}$($\|\mathbf{w}\|$는 유클리드 노름)로 마진을 재요. 이어서 비볼록 단위벡터 제약 $\|\mathbf{w}\|=1$을 파라미터 재스케일링으로 없애 전역 최적해가 보장되는 볼록 이차 최적화 문제로 바꿔요.

$$
\min_{\mathbf{w},b}\;\frac{1}{2}\|\mathbf{w}\|^2 \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1 \quad (n=1,\dots,N)
$$

**주요 혼동.** 부호 점수 ${t_n=y_n(\mathbf{w}^\top\mathbf{x}_n+b)}$의 크기를 곧바로 점과 경계 사이의 실제 거리로 읽으면 안 돼요. 같은 경계라도 $(\mathbf{w},b)$에 양수 배율 $c\gt 0$을 곱하면 부호 점수의 크기는 $c$배로 달라지지만, 실제 유클리드 거리는 법선 노름 $\|\mathbf{w}\|$로 나눈 값($\frac{|t_n|}{\|\mathbf{w}\|}$)이라 변하지 않아요.

훈련 데이터를 오류 없이 가르는 직선이 여러 개일 때 왜 한가운데 직선이 새 데이터에 더 안전하고, 언제 한쪽으로 치우친 경계가 오히려 필요할까요?

**페이지 요약**

선형 분리 가능한 이진 분류에서 Hard-Margin SVM은 미관측 데이터의 오분류를 줄이기 위해 가장 가까운 훈련 점까지의 최단 거리(마진)를 최대화하는 분리 초평면 파라미터 $(\mathbf{w},b)$를 볼록 이차 최적화로 구해요.

*용어*

- **분리 초평면(separating hyperplane)** — 특징 공간 $\mathbb{R}^D$를 둘로 갈라 두 클래스를 분류하는 결정 경계 $\mathbf{w}^\top\mathbf{x}+b=0$ ($\mathbf{w}\neq\mathbf{0}$)
- **마진(margin)** — 분리 초평면에서 가장 가까운 훈련 데이터까지의 최단 유클리드 거리
- **부호 점수(signed score)** — $t_n=y_n g(\mathbf{x}_n)$으로, 정분류 여부는 부호로 판정하고 실제 유클리드 거리는 $\frac{|t_n|}{\|\mathbf{w}\|}$로 구함

*핵심 식*

- 결정 경계

  $$
  \mathbf{w}^\top\mathbf{x}+b=0
  $$
- Hard-Margin SVM 주문제

  $$
  \min_{\mathbf{w},b}\;\frac{1}{2}\|\mathbf{w}\|^2 \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1 \quad (n=1,\dots,N)
  $$

---

<a id="s1"></a>

## 1. 이진 분류와 부호 점수

<a id="s1-why-margin"></a>

### 오류가 0인 직선들 중 왜 한가운데를 고르나요?

*1130 수업 · L09 s6–8*

**쉽게 말하면**

두 편을 똑같이 다 가르는 줄이라도, 한쪽에 바짝 붙은 줄보다 양쪽 한가운데를 지나는 줄이 훨씬 안전해요.

![왼쪽 아래 테두리 원 두 개와 오른쪽 위 색칠된 점 두 개 사이를 가르는 두 선을 비교한 그림. 오른쪽에 바짝 붙은 치우친 선은 조금 흔들린 새 색칠된 점을 반대쪽으로 넘기지만, 한가운데 선은 양쪽 여유 폭이 넓어 같은 편으로 지킨다.](figures_1130/fig-margin-choice.svg)

*한쪽에 바짝 붙은 선은 조금만 흔들린 새 점을 반대편으로 착각하지만, 한가운데 선은 넉넉한 여유 폭 덕분에 원래 편으로 가려내요.*

**정확히 말하면**

**훈련 오류가 $0$인 분리 경계가 무수히 많을 때는 가장 가까운 훈련 점까지의 최단 여유 거리인 마진(margin)이 가장 넓은 한가운데 경계를 골라요.**

**적용 구분.** 특징 벡터 $\mathbf{x}\in\mathbb{R}^D$를 두 라벨 $\{+1,-1\}$로 보내는 예측기 $f:\mathbb{R}^D\to\{+1,-1\}$에서, 데이터가 선형 분리 가능(linearly separable)하면 오류 $0$인 **Hard SVM**을, 아니면 오류를 일부 허용하는 **Soft SVM**을 써요.

**왜 훈련 오류 $0$만으로는 부족한가요?** 지도학습 이진 분류는 정답이 달린 훈련 데이터 $\{(\mathbf{x}_1,y_1),\dots,(\mathbf{x}_N,y_N)\}$($\mathbf{x}_n\in\mathbb{R}^D$, $y_n\in\{+1,-1\}$)로 일차식 경계(초평면)를 학습해, 아직 보지 못한 새로운 **unseen** 데이터의 클래스를 맞히는 작업이에요.

**재구성** 훈련 데이터는 다 맞히더라도 경계 위치에 따라 새 데이터 판정이 어떻게 갈리는지 평면($D=2$)의 네 점으로 비교해 봐요. $\mathbf{x}_1=(4,4)^\top$과 $\mathbf{x}_2=(6,5)^\top$는 $+1$ 클래스이고, $\mathbf{x}_3=(-2,-4)^\top$과 $\mathbf{x}_4=(-4,-5)^\top$는 $-1$ 클래스예요. $+1$ 무리에 바짝 붙은 직선 A($3x_1+4x_2-23=0$)와 정중앙을 지나는 직선 B($3x_1+4x_2-3=0$)에 좌변이 양수면 $+1$, 음수면 $-1$로 분류하는 규칙을 적용하고, $\mathbf{x}_1$ 근처에서 $(-1,-1)^\top$만큼 흔들려 들어온 새 점 $\mathbf{x}_{\text{new}}=(3,3)^\top$을 넣어 봐요.

| 후보 경계 | 훈련 오류 (4개 점) | 가장 가까운 훈련 점까지 최단 여유 거리 | 새 점 $\mathbf{x}_{\text{new}}=(3,3)^\top$ 대입 값과 판정 |
|---|---|---|---|
| 치우친 직선 A ($3x_1+4x_2-23=0$) | $0$ | $1$ ($\mathbf{x}_1$ 쪽에 바짝 붙음) | $-2 \implies -1$로 오분류 |
| 한가운데 직선 B ($3x_1+4x_2-3=0$) | $0$ | $5$ ($\mathbf{x}_1,\mathbf{x}_3$ 양쪽 대칭) | $+18 \implies +1$로 정분류 |

**마진(margin) 최대화 목적.** 훈련 오류만 $0$으로 만드는 조건은 경계를 하나로 정하지 못해요. 경계가 한쪽 클래스에 치우쳐 여유 폭이 좁으면, 원래 무리 근처에서 조금만 흔들려 들어온 **unseen** 데이터가 경계를 넘어 반대 클래스로 뒤집혀요. 그래서 **Hard SVM**(Hard-Margin SVM)은 양쪽 훈련 데이터 중 경계에 가장 가까운 예제까지의 최단 거리인 **마진**을 가장 넓게 확보하는 중앙 경계를 선택해요.

<details><summary>[검산] 직선 A·B에서 네 훈련 점과 새 점의 대입 값·여유 거리</summary>

직선 A의 좌변 $3x_1+4x_2-23$에 네 훈련 점을 넣으면 $\mathbf{x}_1\mapsto +5$, $\mathbf{x}_2\mapsto +15$(둘 다 양수 $\implies +1$)이고 $\mathbf{x}_3\mapsto -45$, $\mathbf{x}_4\mapsto -55$(둘 다 음수 $\implies -1$)라 훈련 오류가 $0$이에요. 직선 B의 좌변 $3x_1+4x_2-3$ 역시 $+25,+35,-25,-35$로 네 점을 모두 맞혀요.

계수 벡터 $(3,4)^\top$의 크기 $\sqrt{3^2+4^2}=5$로 절댓값을 나누면 직선까지의 수직 거리가 돼요([두 평행 초평면 사이의 최단 거리](#s2-parallel-distance)에서 일반 유도). 가장 가까운 점까지의 거리는 직선 A가 $|5|/5=1$, 직선 B가 $|{\pm 25}|/5=5$예요. 새 점 $\mathbf{x}_{\text{new}}=(3,3)^\top$을 넣으면 직선 A는 $3(3)+4(3)-23=-2$, 직선 B는 $3(3)+4(3)-3=+18$이 나와요.

</details>

**데이터의 선형 분리 가능성.** 모델 선택은 설계자의 취향이 아니라 데이터의 기하학적 배치가 정해요. 초평면 하나로 두 무리를 오류 $0$으로 양분할 수 있으면 **linearly separable**(**Hard SVM** 대상)이고, 어떤 초평면으로도 오류 $0$ 양분이 불가능하게 섞여 있으면 **non-linearly separable**(약간의 오류를 허용해 최소화하는 **Soft SVM** 대상)이에요.

**교수님 말씀**

> “2번이 일반적인 상황에서는 늘 괜찮은 솔루션인데 꼭 그렇지만은 않다.”

정중앙 경계(2번)는 양쪽 오분류 비용이 대칭일 때의 기본 해법이지만, 공군 레이더의 적기 탐지처럼 거짓 경보(false alarm)로 전투기가 출격하는 비용보다 실제 적기를 놓치는 미탐지(miss detection) 피해가 비교할 수 없이 큰 비대칭 리스크 문제에서는 오경보 확률을 허용 상수로 고정하고 탐지 확률을 최대화하는 **Neyman–Pearson**·**CFAR**(Constant False Alarm Rate) 설계처럼 경계를 한쪽으로 치우치게 두기도 해요(오탐지·미탐지 확률을 종합해 분류 성능을 재는 대표 지표로는 **F1**을 함께 언급하셨어요).

경계 위쪽과 아래쪽으로 나뉜 두 클래스의 정분류 조건을 수식 한 줄로 어떻게 묶을 수 있을까요?

**페이지 요약**

선형 분리 가능한 이진 분류에서는 새로운 unseen 데이터가 흔들려도 오분류되지 않도록, 가장 가까운 훈련 점까지의 최단 거리인 마진을 최대화하는 중앙 경계를 골라요.

*용어*

- **마진(margin)** — 결정 경계에서 가장 가까운 훈련 데이터까지의 최단 여유 거리
- **Hard SVM vs. Soft SVM** — 데이터가 선형 분리 가능(linearly separable)해 오류 $0$인 경계를 찾으면 Hard SVM, 비선형 분리 데이터에서 약간의 오류를 허용해 최소화하면 Soft SVM
- **비대칭 리스크(Neyman–Pearson · CFAR)** — 오경보와 미탐지 비용이 다를 때 오경보 확률을 상수로 고정하고 탐지 확률을 최대화해 경계를 의도적으로 옮기는 설계

*핵심 식*

- 이진 분류 예측기

  $$
  f:\mathbb{R}^D\to\{+1,-1\}
  $$

---

<a id="s1-score-signed"></a>

### 점수 함수와 부호 점수로 정분류를 한 줄에 쓰는 법

*1130 수업 · L09 s9*

**쉽게 말하면**

위쪽 팀이 위쪽에 가든 아래쪽 팀이 아래쪽에 가든, 내 팀 표와 실제 위치를 맞춰 보면 잘 찾아간 점은 모두 같은 바른 자리 칸으로 모여요.

![왼쪽 위쪽 영역의 색칠된 점과 아래쪽 영역의 테두리 원이 가운데 상자를 거쳐 모두 오른쪽 위 바른 자리 테두리 상자로 모이고, 아래쪽 영역에 잘못 놓인 색칠된 점만 오른쪽 아래 틀린 자리 점선 테두리 상자로 나가는 그림](figures_1130/fig-signed-score.svg)

*팀마다 따로 살필 필요 없이, 제자리를 찾은 점은 모두 같은 쪽으로 모이고 잘못 간 점만 반대쪽으로 갈라져요.*

**정확히 말하면**

**실수 점수 함수 ${g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b}$($\mathbf{w}\neq\mathbf{0}$)에 정답 라벨 $y_n\in\{-1,+1\}$을 곱한 부호 점수 $t_n=y_n g(\mathbf{x}_n)$을 쓰면, 두 클래스의 정분류 조건이 $t_n\gt 0$ 한 줄로 합쳐져요.**

**기호 역할.** $\mathbf{w}\in\mathbb{R}^D$는 각 특징의 가중치 열벡터, $b\in\mathbb{R}$는 경계를 평행이동하는 상수 편향이며, $g(\mathbf{x})=0$이 결정 경계(초평면)가 돼요.

<details><summary>[표기] 주 예시 4점과 직선 B 설정</summary>

$+1$ 클래스인 $\mathbf{x}_1=(4,4)^\top$, $\mathbf{x}_2=(6,5)^\top$과 $-1$ 클래스인 $\mathbf{x}_3=(-2,-4)^\top$, $\mathbf{x}_4=(-4,-5)^\top$에 중앙 직선 B($3x_1+4x_2-3=0$)와 치우친 직선 A($3x_1+4x_2-23=0$)를 그대로 써요.

</details>

**왜 두 줄짜리 조건을 하나로 묶어야 하나요?** 직선 B의 식 좌변을 그대로 계산한 원점수 $g(\mathbf{x}_n)$은 $+1$ 클래스에서는 양수, $-1$ 클래스에서는 음수라 목표 부호가 서로 반대예요. 여기에 각 점의 정답 라벨 $y_n\in\{-1,+1\}$을 곱한 값 $t_n=y_n g(\mathbf{x}_n)$을 나란히 비교해 봐요(오분류 대조를 위해 직선 A에 새 점 $\mathbf{x}_{\text{new}}=(3,3)^\top$을 넣은 경우도 마지막 줄에 함께 둬요).

| 데이터 점 (기준 직선) | 정답 라벨 $y_n$ | 원점수 $g(\mathbf{x}_n)$ | 부호 점수 $t_n=y_n g(\mathbf{x}_n)$ | 판정 |
|---|---|---|---|---|
| $\mathbf{x}_1=(4,4)^\top$ (직선 B) | $+1$ | $+25$ | $+25$ | 정분류 ($t_1\gt 0$) |
| $\mathbf{x}_2=(6,5)^\top$ (직선 B) | $+1$ | $+35$ | $+35$ | 정분류 ($t_2\gt 0$) |
| $\mathbf{x}_3=(-2,-4)^\top$ (직선 B) | $-1$ | $-25$ | $+25$ | 정분류 ($t_3\gt 0$) |
| $\mathbf{x}_4=(-4,-5)^\top$ (직선 B) | $-1$ | $-35$ | $+35$ | 정분류 ($t_4\gt 0$) |
| $\mathbf{x}_{\text{new}}=(3,3)^\top$ (직선 A) | $+1$ | $-2$ | $-2$ | 오분류 ($t_{\text{new}}\lt 0$) |

**첫 대입과 기호 대응.** 직선 B에서 $\mathbf{x}_3=(-2,-4)^\top$의 원점수는 가중치 열벡터 $\mathbf{w}=(3,4)^\top$와 내적한 뒤 편향 $b=-3$을 더한 값이고, 여기에 $y_3=-1$을 곱해 음수 원점수가 양수 부호 점수로 바뀌었어요.

$$
g(\mathbf{x}_3)=\mathbf{w}^\top\mathbf{x}_3+b=3(-2)+4(-4)-3=-25,\qquad t_3=y_3 g(\mathbf{x}_3)=(-1)(-25)=+25
$$

<details><summary>[검산] 나머지 점들의 원점수와 부호 점수 대입</summary>

직선 B($\mathbf{w}=(3,4)^\top$, $b=-3$)에서 $g(\mathbf{x}_1)=3(4)+4(4)-3=+25$, $g(\mathbf{x}_2)=3(6)+4(5)-3=+35$, $g(\mathbf{x}_4)=3(-4)+4(-5)-3=-35$이므로 각각 $y_n$을 곱하면 $t_1=+25$, $t_2=+35$, $t_4=(-1)(-35)=+35$예요.

반면 직선 A($\mathbf{w}=(3,4)^\top$, $b=-23$)에 $+1$ 클래스의 새 점 $\mathbf{x}_{\text{new}}=(3,3)^\top$을 넣으면 $g(\mathbf{x}_{\text{new}})=3(3)+4(3)-23=-2$가 되어 $t_{\text{new}}=(+1)(-2)=-2\lt 0$으로 오분류가 즉시 드러나요.

</details>

**일반 $D$차원 점수 함수와 결정 경계.** 특징 벡터 $\mathbf{x}=(x_1,\dots,x_D)^\top\in\mathbb{R}^D$에 가중치 벡터 $\mathbf{w}=(w_1,\dots,w_D)^\top\in\mathbb{R}^D$를 내적하고 편향 스칼라 $b\in\mathbb{R}$를 더한 아핀 실수 스칼라 함수를 **점수 함수**(score function)라 정의해요.

$$
g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b=\sum_{d=1}^{D}w_d x_d+b\in\mathbb{R}\qquad(\mathbf{w}\neq\mathbf{0})
$$

**주의.** 만약 $\mathbf{w}=\mathbf{0}$이면 어떤 입력 $\mathbf{x}$가 들어와도 $g(\mathbf{x})=b$라는 상수만 나와 입력 데이터의 영향이 모두 사라지고 공간을 가르는 경계도 생기지 않아요. 따라서 $\mathbf{w}\neq\mathbf{0}$ 가정이 반드시 필요해요.

**결정 경계와 예측 규칙.** $g(\mathbf{x})=0$을 만족하는 점들의 집합 $\{\mathbf{x}\in\mathbb{R}^D\mid g(\mathbf{x})=0\}$이 공간을 양분하는 **결정 경계**(decision boundary)인 초평면이에요($D=2$이면 직선, $D=3$이면 평면). 실수 $g(\mathbf{x})$는 $0$을 기준으로 부호가 갈리므로 $g(\mathbf{x})\gt 0$이면 $+1$, $g(\mathbf{x})\lt 0$이면 $-1$로 예측해요(정확히 경계 위인 $g(\mathbf{x})=0$은 동점 처리 규칙(tie rule)을 하나로 고정해요).

**부호 점수와 정분류 조건 통합.** 경계 밖($g(\mathbf{x}_n)\neq 0$)에서 정분류되려면 $y_n=+1$일 때 $g(\mathbf{x}_n)\gt 0$, $y_n=-1$일 때 $g(\mathbf{x}_n)\lt 0$이어야 해요. 두 경우 모두 정답 라벨과 점수의 부호가 같으므로, 둘을 곱한 **부호 점수**(signed score)를 정의하면 클래스별 조건이 부등식 한 줄로 합쳐져요.

$$
t_n=y_n g(\mathbf{x}_n)=y_n(\mathbf{w}^\top\mathbf{x}_n+b)
$$

$(+1)\times(\text{양수})\gt 0$이고 $(-1)\times(\text{음수})\gt 0$이므로 어느 클래스든 **정분류이면 $t_n\gt 0$**, 예측 부호가 정답과 반대인 **오분류이면 $t_n\lt 0$**이에요. 데이터가 선형 분리 가능하면 모든 훈련 점 $n=1,\dots,N$에 대해 동시에 $t_n\gt 0$을 만족하는 초평면이 무수히 많이 존재해요.

**교수님 말씀**

> “리얼 넘버가 가지고 있는 특성 중에 하나는 크기가 존재한다는 거고, … 0을 중심으로 양수와 음수로 나눠진다.”

고차원 특징 벡터 $\mathbf{x}\in\mathbb{R}^D$ 자체에는 크기 순서가 없지만 $\mathbf{w}$와의 내적으로 실수 스칼라 하나를 만들면 $0$을 기준으로 양·음 판정이 가능해지며, 확률 기반 분류에서는 정분류·오분류의 불확실성을 재는 손실 척도로 교차 엔트로피(cross-entropy)도 널리 쓰인다고 소개하셨어요.

점수 함수에서 입력 벡터에 내적한 가중치 벡터 $\mathbf{w}$는 기하학적으로 결정 경계와 어떤 방향 관계를 이룰까요?

**페이지 요약**

실수 점수 함수 ${g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b}$($\mathbf{w}\neq\mathbf{0}$)에 라벨 $y_n$을 곱한 부호 점수 $t_n=y_n g(\mathbf{x}_n)$을 쓰면, 두 클래스의 정분류 조건이 $t_n\gt 0$ 한 줄로 통일돼요.

*용어*

- **점수 함수(score function)** — 입력 $\mathbf{x}\in\mathbb{R}^D$를 실수 하나로 보내는 아핀 함수 ${g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b}$ ($\mathbf{w}\neq\mathbf{0}$)
- **결정 경계(decision boundary)** — 점수가 $0$이 되는 초평면 $\{\mathbf{x}\in\mathbb{R}^D\mid g(\mathbf{x})=0\}$
- **부호 점수(signed score)** — 정답 라벨과 점수의 곱 $t_n=y_n g(\mathbf{x}_n)$ ($t_n\gt 0$이면 정분류, $t_n\lt 0$이면 오분류)

*핵심 식*

- 점수 함수

  $$
  g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b\qquad(\mathbf{w}\neq\mathbf{0})
  $$
- 부호 점수와 정분류 조건

  $$
  t_n=y_n g(\mathbf{x}_n)=y_n(\mathbf{w}^\top\mathbf{x}_n+b)\gt 0
  $$

---

<a id="s2"></a>

## 2. 분리 초평면과 최단 거리

<a id="s2-hyperplane-normal"></a>

### 가중치 벡터 w는 왜 결정 경계에 수직인가요?

*1130 수업 · L09 s10*

**쉽게 말하면**

평평한 바닥 위에 두 점을 찍어 선으로 이으면, 바닥에 똑바로 세운 기둥은 그 선이 어느 쪽으로 뻗든 늘 직각으로 만나요.

기둥이 가리키는 방향 하나만 정해 두면 바닥의 기울기가 결정되고, 공간 전체가 바닥 앞쪽과 뒤쪽 두 구역으로 나뉘어요.

![바닥 선 위의 두 채워진 점을 이은 선과 거기에 직각으로 서 있는 화살표 선이 공간을 두 구역으로 나누는 그림](figures_1130/fig-hyperplane-normal.svg)

*바닥 위의 두 채워진 점을 이은 선과 똑바로 세운 화살표 선은 언제나 직각으로 만나요.*

**정확히 말하면**

**초평면 위 임의의 두 점을 잇는 차벡터는 계수 벡터와 내적이 항상 $0$이므로, 가중치 벡터는 결정 경계에 수직인 법선 벡터(normal vector)예요.** 영벡터가 아닌 벡터 $\mathbf{a}\in\mathbb{R}^D$($\mathbf{a}\neq\mathbf{0}$)가 경계의 방향을 정하고, 스칼라 $b\in\mathbb{R}$가 경계의 평행이동 위치를 정해요.

**초평면의 집합 정의.** 일차방정식 $\mathbf{a}^\top\mathbf{x}=b$의 계수 벡터 $\mathbf{a}$는 기하학적으로 어느 방향을 가리킬까요? $D$차원 특징 공간에서 이차항 없이 일차식으로만 묶인 점들의 집합을 **초평면**(hyperplane)이라 정의해요:

$$
\{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{a}^\top\mathbf{x}=b\}, \qquad \mathbf{a}\in\mathbb{R}^D,\; \mathbf{a}\neq\mathbf{0},\; b\in\mathbb{R}
$$

$D=2$이면 직선, $D=3$이면 평면, 일반 $D$차원에서는 $D-1$차원 아핀 부분공간이 돼요. 만약 $\mathbf{a}=\mathbf{0}$이면 입력 $\mathbf{x}$의 영향이 모두 사라져 경계가 만들어지지 않으므로 $\mathbf{a}\neq\mathbf{0}$ 조건이 필수예요.

**기준점을 이용한 직교 형태 유도.** 상수항 $b$가 섞여 있으면 경계 자체의 방향이 바로 보이지 않아요. 경계 위를 따라 움직이는 방향만 떼어 내기 위해, 초평면 위에 놓인 고정 기준점 $\mathbf{x}_0\in\mathbb{R}^D$($\mathbf{a}^\top\mathbf{x}_0=b$) 하나를 잡아 $b$ 자리에 대입해요.

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
\mathbf{a}^\top\mathbf{x}=b
$$

↳ 초평면 위 임의의 점 $\mathbf{x}$가 만족하는 식

$$
\mathbf{a}^\top\mathbf{x}\textcolor{#3182f6}{-b}=\textcolor{#3182f6}{0}
$$

↳ 상수 $b$를 좌변으로 이항

$$
\mathbf{a}^\top\mathbf{x}-\textcolor{#3182f6}{\mathbf{a}^\top\mathbf{x}_0}=0
$$

↳ 초평면 위 기준점 조건 $b=\mathbf{a}^\top\mathbf{x}_0$ 대입

<details><summary>[조건] 기준점 $\mathbf{x}_0$를 항상 잡을 수 있는 이유</summary>

$\mathbf{a}\neq\mathbf{0}$이므로 $0$이 아닌 성분 $a_d\neq 0$이 적어도 하나 있어요. $d$번째 성분만 $b/a_d$로 두고 나머지 성분을 $0$으로 놓으면 $\mathbf{a}^\top\mathbf{x}_0=b$를 만족하는 기준점 $\mathbf{x}_0\in\mathbb{R}^D$가 항상 존재해요.

</details>

$$
\textcolor{#3182f6}{\mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)}=0
$$

↳ 내적의 선형성으로 $\mathbf{a}^\top$를 묶어 직교 표현 완성

**내적 $0$과 법선 벡터.** 따라서 초평면 집합은 $\{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0\}$과 동치예요. 표준 내적이 $0$이라는 것은 두 벡터가 서로 직교(수직)한다는 필요충분조건이고, 차벡터 $\tilde{\mathbf{x}}=\mathbf{x}-\mathbf{x}_0$는 기준점 $\mathbf{x}_0$에서 초평면 위 임의의 점 $\mathbf{x}$로 뻗는 평면 위 방향 벡터예요. 초평면 위의 어떤 점 $\mathbf{x}$를 골라도 $\tilde{\mathbf{x}}$와 $\mathbf{a}$의 내적이 $0$이므로, 계수 벡터 $\mathbf{a}$(분류 모델에서는 가중치 벡터 $\mathbf{w}$)는 경계 전체에 수직으로 서 있는 **법선 벡터**(normal vector)가 돼요.

<details><summary>[검산] 직선 B($3x_1+4x_2=3$) 위 두 점의 차벡터와 법선 벡터 내적</summary>

**재구성** 법선 벡터가 $\mathbf{w}=(3,4)^\top$인 결정 경계 직선 B($3x_1+4x_2=3$) 위의 두 점 $\mathbf{x}_0=(1,0)^\top$과 $\mathbf{x}=(-3,3)^\top$을 확인해요.

$$
{3(1)+4(0)=3},\qquad {3(-3)+4(3)=-9+12=3}
$$

두 점을 잇는 직선 위 차벡터는 ${\mathbf{x}-\mathbf{x}_0=(-3-1,\,3-0)^\top=(-4,3)^\top}$이고, 가중치 벡터 $\mathbf{w}=(3,4)^\top$와 내적하면 정확히 $0$이 나와 서로 수직임을 확인할 수 있어요.

$$
\mathbf{w}^\top(\mathbf{x}-\mathbf{x}_0)=3\cdot(-4)+4\cdot 3=-12+12=0
$$

</details>

**평행이동 성질과 편향 $b$의 역할.** 법선 벡터 $\mathbf{w}$를 고정하고 상수항 $b$만 바꾸면, 직교 조건 $\mathbf{w}^\top(\mathbf{x}-\mathbf{x}_0)=0$의 수직 방향은 그대로 유지된 채 기준점 위치만 옮겨져 초평면이 평행이동해요. 반대로 편향 없이 $b=0$으로 두면 $\mathbf{w}^\top\mathbf{0}=0$이 되어 결정 경계가 언제나 원점 $\mathbf{x}=\mathbf{0}$을 지나도록 묶이므로, 원점을 비껴가는 데이터까지 분리하려면 $\mathbf{w}$와 함께 $b\in\mathbb{R}$도 최적화 파라미터로 두어야 해요.

**반공간 분할과 분류 로직.** 초평면 $\{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{a}^\top\mathbf{x}=b\}$를 기준으로 전체 공간 $\mathbb{R}^D$는 두 개의 **반공간**(halfspaces)으로 빠짐없이 양분돼요:

$$
\{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{a}^\top\mathbf{x}\le b\}, \qquad \{\mathbf{x}\in\mathbb{R}^D \mid \mathbf{a}^\top\mathbf{x}\gt b\}
$$

$4$차원 이상의 공간에서는 일상적인 위·아래 감각을 그릴 수 없지만, 대수적으로는 내적 값과 상수의 대소 비교만으로 공간이 두 영역으로 나뉘어요. 우리 모델의 경계 식 $\mathbf{w}^\top\mathbf{x}+b=0$($\mathbf{a}=\mathbf{w}$, 우변 상수 $-b$)에서 경계 위 점을 $+1$로 묶는 동점 규칙을 택하면, 정답 라벨 $y_n\in\{+1,-1\}$별 정분류 조건은 $y_n=+1$일 때 ${\mathbf{w}^\top\mathbf{x}_n+b\ge 0}$, $y_n=-1$일 때 ${\mathbf{w}^\top\mathbf{x}_n+b\lt 0}$이에요. $y_n=-1$인 경우 양변에 음수 $-1$을 곱하면 부등호가 뒤집혀 등호 없는 ${y_n(\mathbf{w}^\top\mathbf{x}_n+b)\gt 0}$이 되므로, 두 경우 모두 다음 부등식을 만족한다는 단방향 함의가 성립해요:

$$
{y_n=+1\text{일 때 }\mathbf{w}^\top\mathbf{x}_n+b\ge 0,\quad y_n=-1\text{일 때 }\mathbf{w}^\top\mathbf{x}_n+b\lt 0} \implies y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0
$$

경계 $\mathbf{w}^\top\mathbf{x}_n+b=0$ 위의 $y_n=-1$인 점은 $+1$ 동점 규칙에서 오분류인데도 곱이 $0\ge 0$이 되므로 역방향 동치는 아니며, Hard SVM에서는 우변을 양수 $r\gt 0$으로 띄워 경계 위 점을 아예 배제해요.

**교수님 말씀**

> "수학을 잘하려면 뭘 잘해야 된다고? 하나마나한 짓. 그렇지, 하나마나한 짓."

등식의 뜻은 바꾸지 않으면서 상수 $b$ 자리에 기준점 내적 $\mathbf{a}^\top\mathbf{x}_0$를 대입해 묶는 변형 하나로 가중치 벡터의 수직성이 곧바로 드러난다는 뜻이에요.

법선 벡터 $\mathbf{w}$가 같은 두 평행 초평면에서 상수항이 $r\gt 0$만큼 차이 나면, 두 초평면 사이의 최단 거리는 왜 $r$이 아니라 $\frac{r}{\|\mathbf{w}\|}$가 될까요?

**페이지 요약**

초평면 $\mathbf{a}^\top\mathbf{x}=b$ 위의 두 점을 잇는 차벡터는 항상 계수 벡터 $\mathbf{a}$와 내적이 $0$이므로, 가중치 벡터 $\mathbf{w}$는 결정 경계에 수직인 법선 벡터이고 경계는 $\mathbb{R}^D$를 두 반공간으로 나눠요.

*용어*

- **초평면(hyperplane)** — $\mathbf{a}\neq\mathbf{0}$일 때 일차방정식 $\mathbf{a}^\top\mathbf{x}=b$를 만족하는 점 $\mathbf{x}\in\mathbb{R}^D$들의 집합이에요.
- **법선 벡터(normal vector)** — 초평면 위의 모든 차벡터 $\mathbf{x}-\mathbf{x}_0$와 내적이 $0$이 되어 경계에 수직으로 서 있는 계수 벡터예요.
- **반공간(halfspace)** — 초평면을 경계로 전체 공간 $\mathbb{R}^D$가 $\mathbf{a}^\top\mathbf{x}\le b$와 $\mathbf{a}^\top\mathbf{x}\gt b$로 나뉜 각 영역이에요.

*핵심 식*

- 초평면의 직교 표현

  $$
  \mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0\quad(\mathbf{a}^\top\mathbf{x}_0=b)
  $$
- 반공간 정분류의 필요조건 (단방향 함의)

  $$
  y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0
  $$

---

<a id="s2-parallel-distance"></a>

### 두 평행 초평면 사이의 최단 거리는 왜 r/‖w‖인가요?

*1130 수업 · L09 s11*

**쉽게 말하면**

나란히 뻗은 두 길 사이의 폭을 잴 때 비스듬히 건너가면 걸음 수가 늘어나지만, 한쪽 길에서 직각으로 곧장 건너가면 가장 짧아요.

어느 지점으로 비스듬히 건너가든 길을 가로지르는 알짜 폭은 똑같아서, 직각으로 건넌 길이가 두 길 사이의 진짜 거리가 돼요.

![나란한 두 선 사이에서 비스듬히 이은 점선보다 직각으로 내린 실선이 가장 짧음을 비교하는 그림](figures_1130/fig-parallel-distance.svg)

*나란한 두 선 위의 채워진 점들을 이을 때 비스듬한 점선보다 직각으로 내린 실선이 가장 짧아요.*

**정확히 말하면**

**법선 벡터 $\mathbf{w}\neq\mathbf{0}$를 공유하고 상수항만 $r\gt 0$만큼 차이 나는 두 평행 초평면 사이의 최단 거리는 $\frac{r}{\|\mathbf{w}\|}$예요.** 두 초평면 위의 어떤 두 점을 잇더라도 단위 법선 방향의 수직 투영 길이는 $\frac{r}{\|\mathbf{w}\|}$로 일정하고, 법선 방향으로 수직 연결할 때 선분 길이가 이 하한과 같아져요.

**비교 관찰: 비스듬한 연결 대 수직 연결.** 상수항이 $r\gt 0$만큼 다른 두 평행 초평면 사이의 거리는 왜 $r$이 아니라 $\|\mathbf{w}\|$로 나눈 값일까요? 두 도형 사이의 거리는 피타고라스 정리에 의해 가장 짧게 이어지는 선분의 길이로 정의하기 때문이에요. **재구성** 평행 직선 $H_3$($3x_1+4x_2=3$) 위의 기준점 $\mathbf{x}_0=(1,0)^\top$에서 평행 직선 $H_{28}$($3x_1+4x_2=28$, 법선 $\mathbf{w}=(3,4)^\top$, 상수항 차이 $r=28-3=25$) 위의 두 점을 각각 이어 선분 길이와 법선 방향 성분을 먼저 비교해 볼게요.

<details><summary>[표기] 주 예시의 평행 직선 집합 $H_3$과 $H_{28}$ 배경</summary>

결정 경계 직선 B를 집합 표기 ${H_3=\{\mathbf{x}\in\mathbb{R}^2 : 3x_1+4x_2=3\}}$으로, $+1$ 클래스의 가장 가까운 훈련 점 $(4,4)^\top$을 지나는 평행 직선을 ${H_{28}=\{\mathbf{x}\in\mathbb{R}^2 : 3x_1+4x_2=28\}}$으로 쓴 것이며, 두 직선 모두 법선 크기가 $\|\mathbf{w}\|=\sqrt{3^2+4^2}=5$예요.

</details>

| 연결 방식 | $H_{28}$ 위의 점 $\mathbf{x}_1$ | 차벡터 $\mathbf{x}_1-\mathbf{x}_0$ | 선분 길이 $\Vert \mathbf{x}_1-\mathbf{x}_0\Vert $ | 단위 법선 ${\mathbf{u}=\left(\frac{3}{5},\frac{4}{5}\right)^\top}$ 내적 |
|---|---|---|---|---|
| 비스듬한 연결 | $(8,1)^\top$ | $(7,1)^\top$ | $\sqrt{50}\approx 7.07$ | $5$ |
| 법선 방향 수직 연결 | $(4,4)^\top$ | $(3,4)^\top$ | $5$ | $5$ |

**관찰값을 받는 첫 식.** 길이가 $1$인 **단위 벡터**(unit vector) ${\mathbf{u}=\frac{\mathbf{w}}{\|\mathbf{w}\|}=\left(\frac{3}{5},\frac{4}{5}\right)^\top}$와 차벡터를 내적하면 법선 방향으로 재어 낸 **수직 투영**(orthogonal projection) 길이가 나오며, 두 차벡터 모두 상수항 차이 $r=25$를 노름 $\|\mathbf{w}\|=5$로 나눈 똑같은 값에 놓여요:

$$
\mathbf{u}^\top(\mathbf{x}_1-\mathbf{x}_0)=\frac{\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)}{\|\mathbf{w}\|}=\frac{25}{5}=5
$$

빗변의 길이는 직각삼각형의 높이($5$)보다 짧아질 수 없으므로, 차벡터가 법선 $\mathbf{w}$와 평행한 $\mathbf{x}_1=(4,4)^\top$에서 최단 거리 $5$가 달성돼요.

<details><summary>[검산] $(8,1)^\top$과 $(4,4)^\top$의 선분 길이 및 단위 법선 내적 계산</summary>

$3(8)+4(1)=28$이고 $3(4)+4(4)=28$이므로 두 점 모두 $H_{28}$ 위에 있어요. 기준점 $\mathbf{x}_0=(1,0)^\top$에서의 차벡터 길이와 단위 법선 $\mathbf{u}=\left(\frac{3}{5},\frac{4}{5}\right)^\top$ 내적은 다음과 같아요.

$$
{\|(7,1)^\top\|=\sqrt{49+1}=\sqrt{50}\approx 7.07},\qquad {\mathbf{u}^\top(7,1)^\top=\frac{21+4}{5}=5}
$$

$$
{\|(3,4)^\top\|=\sqrt{9+16}=5},\qquad {\mathbf{u}^\top(3,4)^\top=\frac{9+16}{5}=5}
$$

</details>

**일반 평행 초평면 사이의 최단 거리 유도.** 이제 일반 $D$차원에서 법선 벡터 $\mathbf{w}\in\mathbb{R}^D$($\mathbf{w}\neq\mathbf{0}$)가 같고 상수항만 $r\gt 0$만큼 차이 나는 두 평행 초평면을 놓아요:

$$
{H_b=\{\mathbf{x}\in\mathbb{R}^D : \mathbf{w}^\top\mathbf{x}=b\}}, \qquad {H_{b+r}=\{\mathbf{x}\in\mathbb{R}^D : \mathbf{w}^\top\mathbf{x}=b+r\}}\quad(r\gt 0)
$$

구할 대상은 임의의 점 쌍 거리 $\|\mathbf{x}_1-\mathbf{x}_0\|$의 최솟값이에요. 두 점이 각 초평면 위에 있다는 조건이 $\mathbf{w}$와의 내적으로 주어져 있으므로, 차벡터에 $\mathbf{w}^\top$를 먼저 내적한 뒤 $\|\mathbf{w}\|$로 나누어 단위 법선 방향의 수직 투영 길이와 실제 거리를 비교해요.

$$
\mathbf{w}^\top\mathbf{x}_0=b,\qquad \mathbf{w}^\top\mathbf{x}_1=b+r
$$

↳ $\mathbf{x}_0\in H_b$, $\mathbf{x}_1\in H_{b+r}$인 임의의 두 점 조건

$$
\textcolor{#3182f6}{\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)}=\mathbf{w}^\top\mathbf{x}_1-\mathbf{w}^\top\mathbf{x}_0=(b+r)-b=\textcolor{#3182f6}{r}
$$

↳ 두 식을 빼서 차벡터와 $\mathbf{w}$의 내적 계산

$$
\textcolor{#3182f6}{\frac{\mathbf{w}^\top}{\|\mathbf{w}\|}}(\mathbf{x}_1-\mathbf{x}_0)=\textcolor{#3182f6}{\frac{r}{\|\mathbf{w}\|}}
$$

↳ 양변을 $\|\mathbf{w}\|\gt 0$으로 나눠 단위 벡터 $\mathbf{u}=\frac{\mathbf{w}}{\|\mathbf{w}\|}$로 정규화

$$
\frac{r}{\|\mathbf{w}\|}=\mathbf{u}^\top(\mathbf{x}_1-\mathbf{x}_0)=\textcolor{#3182f6}{\|\mathbf{x}_1-\mathbf{x}_0\|\cos\theta\le \|\mathbf{x}_1-\mathbf{x}_0\|}
$$

↳ 두 벡터 $\mathbf{u}$와 $\mathbf{x}_1-\mathbf{x}_0$의 사잇각 $\theta$ 내적 공식($\|\mathbf{u}\|=1$)과 $\cos\theta\le 1$로 하한 도출

<details><summary>[왜?] 내적 등식이 곧바로 거리가 아니라 하한이 되는 이유</summary>

${\|\mathbf{u}\|=1}$이므로 ${\mathbf{u}^\top(\mathbf{x}_1-\mathbf{x}_0)=\|\mathbf{x}_1-\mathbf{x}_0\|\cos\theta}$예요. 비스듬히 이은 점($\theta\neq 0$)에서는 ${0\lt\cos\theta\lt 1}$이므로 실제 선분 길이 $\|\mathbf{x}_1-\mathbf{x}_0\|$가 수직 투영 길이 $\frac{r}{\|\mathbf{w}\|}$보다 커져요.

</details>

$$
\mathbf{x}_1^*=\textcolor{#3182f6}{\mathbf{x}_0+\frac{r}{\|\mathbf{w}\|^2}\mathbf{w}}\implies \|\mathbf{x}_1^*-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|}
$$

↳ 법선 방향($\cos\theta=1$)으로 이동한 점 $\mathbf{x}_1^*\in H_{b+r}$에서 등호 달성. 이동량은 길이 $\frac{r}{\|\mathbf{w}\|}$ × 단위 방향 $\frac{\mathbf{w}}{\|\mathbf{w}\|}$라 $\|\mathbf{w}\|$로 두 번 나눠 분모가 $\|\mathbf{w}\|^2$이에요

<details><summary>[검산] $\mathbf{x}_1^*$가 $H_{b+r}$ 위에 놓이고 거리가 $\frac{r}{\|\mathbf{w}\|}$인지 확인</summary>

${\mathbf{w}^\top\mathbf{x}_1^*=\mathbf{w}^\top\mathbf{x}_0+\frac{r}{\|\mathbf{w}\|^2}\mathbf{w}^\top\mathbf{w}=b+\frac{r}{\|\mathbf{w}\|^2}\|\mathbf{w}\|^2=b+r}$이므로 어떤 기준점 $\mathbf{x}_0\in H_b$에서 출발하든 $\mathbf{x}_1^*\in H_{b+r}$이고, 차벡터 길이는 ${\left\|\frac{r}{\|\mathbf{w}\|^2}\mathbf{w}\right\|=\frac{r}{\|\mathbf{w}\|^2}\|\mathbf{w}\|=\frac{r}{\|\mathbf{w}\|}}$예요.

</details>

$$
\operatorname{dist}(H_b,H_{b+r})=\min_{\mathbf{x}_0\in H_b,\;\mathbf{x}_1\in H_{b+r}}\|\mathbf{x}_1-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|}
$$

↳ 하한이 법선 방향 수선의 발에서 달성되므로 최단 거리 확정

**주의.** 초평면을 $\mathbf{w}^\top\mathbf{x}-b=0$으로 쓰든 우리 분류 모델처럼 $\mathbf{w}^\top\mathbf{x}+b=0$으로 쓰든 상수항 부호 규약만 다를 뿐, 평행한 두 초평면의 상수항 차이가 $r\gt 0$이면 최단 거리는 똑같이 $\frac{r}{\|\mathbf{w}\|}$예요. 따라서 점 $\mathbf{x}_n$을 지나는 평행 초평면 ${\mathbf{w}^\top\mathbf{x}+b=g(\mathbf{x}_n)}$과 결정 경계($g(\mathbf{x})=0$) 사이의 양수 상수항 차이는 ${|g(\mathbf{x}_n)|=|\mathbf{w}^\top\mathbf{x}_n+b|}$이고, 정분류(${y_n g(\mathbf{x}_n)\gt 0}$)일 때 ${|g(\mathbf{x}_n)|=y_n(\mathbf{w}^\top\mathbf{x}_n+b)}$가 되어 점 $\mathbf{x}_n$에서 경계에 내린 수선의 발 거리는 ${\frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}}$가 돼요.

**교수님 말씀**

> "마이크 꼬다리 부분과 바닥은 수직으로 내려뜨린 점과 제일 가깝지. … 수학은 언어라니까. 말로 한 거리를 minimize하는 수식으로 표현하면 이거라고."

수직으로 내려뜨린 가장 짧은 길이라는 일상 언어를 두 초평면 위 임의의 점 쌍 거리 최솟값 $\min\|\mathbf{x}_1-\mathbf{x}_0\|$으로 옮겨 적으면 최단 거리 유도의 출발 식이 바로 만들어진다는 뜻이에요.

모든 훈련 점이 결정 경계로부터 거리 $r$ 이상 떨어지게 하면서 마진 $r$을 최대화하려면, 최적화 문제에서 왜 $\|\mathbf{w}\|=1$ 조건을 함께 걸어야 할까요?

**페이지 요약**

평행한 두 초평면 사이를 비스듬히 잇든 수직으로 잇든 단위 법선 방향의 수직 투영 길이는 $\frac{r}{\|\mathbf{w}\|}$로 일정하므로, 법선 방향으로 수직 연결했을 때 최단 거리 $\frac{r}{\|\mathbf{w}\|}$가 얻어져요.

*용어*

- **단위 벡터(unit vector)** — 영 아닌 벡터 $\mathbf{w}$를 노름 $\|\mathbf{w}\|$로 나누어 길이를 $1$로 맞춘 방향 벡터 $\mathbf{u}=\frac{\mathbf{w}}{\|\mathbf{w}\|}$예요.
- **수직 투영(orthogonal projection)** — 차벡터 $\mathbf{x}_1-\mathbf{x}_0$에 단위 법선 벡터 $\mathbf{u}$를 내적해 법선 방향 성분 길이를 재는 연산이에요.

*핵심 식*

- 차벡터와 법선 벡터의 내적

  $$
  \mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_0)=r
  $$
- 두 평행 초평면 사이의 최단 거리

  $$
  \operatorname{dist}(H_b,H_{b+r})=\min_{\mathbf{x}_0\in H_b,\;\mathbf{x}_1\in H_{b+r}}\|\mathbf{x}_1-\mathbf{x}_0\|=\frac{r}{\|\mathbf{w}\|}
  $$
- 정분류 점($y_n g(\mathbf{x}_n)\gt 0$)과 경계 사이 거리

  $$
  \frac{y_n(\mathbf{w}^\top\mathbf{x}_n+b)}{\|\mathbf{w}\|}
  $$

---

<a id="s3"></a>

## 3. Hard-Margin SVM 주문제

<a id="s3-formulation-1"></a>

### 단위 법선 벡터로 마진 r을 직접 키우기 (Formulation 1)

*1130 수업 · L09 s12–14*

**정확히 말하면**

**법선 벡터의 길이를 $\|\mathbf{w}\|=1$로 고정하면 정분류된 점($t_n\ge 0$)의 부호 점수가 곧 경계까지의 유클리드 거리가 되어 하한 $r\gt 0$을 직접 최대화할 수 있어요.** 선형 분리 가능한 데이터에서 모든 훈련 점이 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r$ ($r\gt 0$)을 만족하도록 $(\mathbf{w},b,r)$을 최적화해요.

<details><summary>[표기] 이 섹션에서 이어 쓰는 2차원 4점 예시</summary>

**재구성** $+1$ 클래스 두 점 $\mathbf{x}_1=(4,4)^\top$, $\mathbf{x}_2=(6,5)^\top$와 $-1$ 클래스 두 점 $\mathbf{x}_3=(-2,-4)^\top$, $\mathbf{x}_4=(-4,-5)^\top$으로 마진과 최적화 해를 확인해요.

</details>

**왜 부호 점수 하한만 키우면 안 되고 $\|\mathbf{w}\|=1$ 제약을 함께 걸어야 할까요?** 같은 결정 경계 직선 $3x_1+4x_2-3=0$이라도 계수를 $(\mathbf{w},b)=((3,4)^\top,-3)$으로 쓰면 네 점의 부호 점수 하한이 $25$이지만, 계수를 두 배 키운 $((6,8)^\top,-6)$으로 쓰면 직선은 그대로인데 하한만 $50$으로 두 배 커져요. 앞서 [두 평행 초평면 사이의 최단 거리는 왜 r/‖w‖인가요?](#s2-parallel-distance)에서 확인했듯 실제 기하학적 거리는 노름으로 나눈 $\frac{25}{5}=\frac{50}{10}=5$로 변하지 않아요.

**법선 벡터를 단위 길이 $\|\mathbf{w}\|=1$로 고정하면 정분류된 점의 부호 점수가 곧 실제 거리가 돼요.** 상수항이 $\pm r$만큼 벌어진 평행 마진 초평면 $\mathbf{w}^\top\mathbf{x}+b=\pm r$은 결정 경계로부터 거리 $\frac{r}{\|\mathbf{w}\|}$만큼 떨어져 있어요. 여기서 $r$과 $\|\mathbf{w}\|$가 같은 배율로 함께 스케일되므로, $\|\mathbf{w}\|=1$로 정규화하면(예: $\mathbf{w}=(\frac{3}{5},\frac{4}{5})^\top$, $b=-\frac{3}{5}$) 분모가 $1$이 되어 부호 점수의 절댓값 $|y_n(\mathbf{w}^\top\mathbf{x}_n+b)|$가 경계까지의 유클리드 거리가 되고, 정분류된 점($t_n\ge 0$, Formulation 1에서는 $t_n\ge r\gt 0$)에서는 부호 점수 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)$ 자체가 곧 유클리드 거리와 일치해요.

이제 네 훈련 점을 고정하고 단위 법선 벡터 $\mathbf{w}=(w_1,\sqrt{1-w_1^2})^\top$ ($\|\mathbf{w}\|=1$)의 첫 성분 $w_1$을 바꾸며($\mathbf{w}$는 기울기 회전, $b$는 평행이동), 양쪽 클래스의 최단점 한가운데를 지나도록 $b$를 맞췄을 때 마진 $r$이 언제 가장 넓어지는지 확인해 봐요.

<a id="widget-margin-band"></a>

#### 직접 해 보기: 단위 법선 방향을 돌리며 최대 마진 띠 찾기 *(정적 스냅샷 — 직접 조작은 HTML 버전)*

단위 법선 벡터의 첫 성분 $w_1$을 움직이면($\|\mathbf{w}\|=1$ 유지) 결정 경계가 회전하고 양쪽 평행 마진 경계까지의 수직 거리 $r$이 달라져요.

단위 법선 $\mathbf{w}=$ **(0.60, 0.800)ᵀ** · 중앙 편향 $b=$ **−0.600** · 마진 $r=$ **5.000**

범례: $+1$ 클래스 · $-1$ 클래스 · 결정 경계 ($\mathbf{w}^\top\mathbf{x}+b=0$) · 마진 경계 ($\mathbf{w}^\top\mathbf{x}+b=\pm r$)

![단위 법선 첫 성분 w₁=1.00일 때 결정 경계와 평행 마진 경계(마진 r=3.000)](figures_1130/widget-margin-band-static-1.svg)

*w₁ = 1.00, w₂ = 0.000 (수직 경계): b = −1.000에서 최단 마진 r = 3.000이에요.*

![단위 법선 첫 성분 w₁=0.80일 때 결정 경계와 평행 마진 경계(마진 r=4.800)](figures_1130/widget-margin-band-static-2.svg)

*w₁ = 0.80, w₂ = 0.600: 경계가 기울어지며 마진이 r = 4.800으로 넓어져요.*

![단위 법선 첫 성분 w₁=0.60일 때 결정 경계와 평행 마진 경계(마진 r=5.000)](figures_1130/widget-margin-band-static-3.svg)

*w₁ = 0.60, w₂ = 0.800 (최적 방향): 두 최단점을 수직으로 가르며 최대 마진 r = 5.000에 도달해요.*

![단위 법선 첫 성분 w₁=0.00일 때 결정 경계와 평행 마진 경계(마진 r=4.000)](figures_1130/widget-margin-band-static-4.svg)

*w₁ = 0.00, w₂ = 1.000 (수평 경계): b = 0.000에서 최단 마진 r = 4.000으로 줄어들어요.*

| 설정 ($w_1$) | 단위 법선 $\mathbf{w}=(w_1,w_2)^\top$ | 중앙 편향 $b$ | 마진 $r$ | 경계에 닿는 최단점 |
|---|---|---|---|---|
| $1.00$ | $(1.00, 0.000)^\top$ | $-1.000$ | $3.000$ | $\mathbf{x}_1, \mathbf{x}_3$ (수직 경계) |
| $0.80$ | $(0.80, 0.600)^\top$ | $-0.800$ | $4.800$ | $\mathbf{x}_1, \mathbf{x}_3$ |
| $0.60$ (최적) | $(0.60, 0.800)^\top$ | $-0.600$ | $5.000$ | $\mathbf{x}_1, \mathbf{x}_3$ (연결선에 직교) |
| $0.00$ | $(0.00, 1.000)^\top$ | $0.000$ | $4.000$ | $\mathbf{x}_1, \mathbf{x}_3$ (수평 경계) |

**모든 훈련 점을 마진 경계 바깥에 두고 단위 법선 아래 $r$을 최대화하는 식이 Formulation 1이에요.** 수직·수평 방향보다 경계가 두 최단점 $\mathbf{x}_1$과 $\mathbf{x}_3$을 잇는 방향 $(6,8)^\top$과 정확히 수직을 이루는 $w_1=0.60$ ($w_2=0.800$, $b=-0.600$)에서 마진이 가장 커 보여요(양옆 $w_1=0.55$, $0.65$에서는 $5$보다 조금 작아요). 이 조건을 일반 데이터셋 $\{(\mathbf{x}_n,y_n)\}_{n=1}^N$에 대해 모으면 Hard-Margin SVM의 **Formulation 1**을 얻어요.

$$
\max_{\mathbf{w},b,r}\; r \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r\;\;(\forall n=1,\dots,N),\quad \|\mathbf{w}\|=1,\quad r\gt 0
$$

**재구성** **왜 $5$보다 넓은 띠는 없을까요?** 위젯에서 몇 설정만 비교해서는 다른 방향에 더 넓은 띠가 숨어 있는지 장담할 수 없어요. 여기서 네 점과 라벨 $(\mathbf{x}_n,y_n)$은 고정된 데이터, $(\mathbf{w},b,r)$은 찾을 미지수이고, 반대 클래스 두 점의 차벡터는 천장을 재려고 빌려 온 도구예요. 제약이 모든 $n$에 걸리므로 $+1$ 점 하나와 $-1$ 점 하나를 아무렇게나 골라도 천장이 나오고, 네 쌍의 거리 $10,\sqrt{145},\sqrt{145},\sqrt{200}$ 중 가장 짧은 $\mathbf{x}_1,\mathbf{x}_3$ 쌍이 가장 낮은 천장을 줘요.

$$
r\le \mathbf{w}^\top\mathbf{x}_1+b,\qquad r\le -(\mathbf{w}^\top\mathbf{x}_3+b)
$$

↳ 제약 중 $n=1$($y_1=+1$), $n=3$($y_3=-1$) 두 줄만 사용

$$
2r\le \textcolor{#3182f6}{\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_3)}
$$

↳ 두 부등식을 더하면 $+b$와 $-b$가 지워져요

$$
\mathbf{w}^\top(\mathbf{x}_1-\mathbf{x}_3)\le\|\mathbf{w}\|\,\|\mathbf{x}_1-\mathbf{x}_3\|=\textcolor{#3182f6}{10}
$$

↳ $\cos\theta\le 1$([평행 초평면 거리](#s2-parallel-distance)의 하한과 같은 근거), $\|\mathbf{w}\|=1$, $\|(6,8)^\top\|=10$

$$
\textcolor{#3182f6}{r\le 5}
$$

↳ 2·3행을 이어 $2$로 나눈 천장: 어떤 단위 법선·편향으로도 못 넘어요

$$
\mathbf{w}=\frac{\mathbf{x}_1-\mathbf{x}_3}{\|\mathbf{x}_1-\mathbf{x}_3\|}=\textcolor{#3182f6}{\left(\tfrac{3}{5},\tfrac{4}{5}\right)^\top}
$$

↳ 3행 등호 조건 $\cos\theta=1$: $\mathbf{w}$가 $\mathbf{x}_1-\mathbf{x}_3$ 방향

$$
5.6+b=4.4-b\implies \textcolor{#3182f6}{b=-0.6}
$$

↳ 2행 등호 조건: 1행 두 제약이 같은 값 $r$로 걸림($\mathbf{w}^\top\mathbf{x}_1=5.6$, $-\mathbf{w}^\top\mathbf{x}_3=4.4$), 이때 $r=5.6-0.6=5$

$$
(\mathbf{w},b,r)=\left((0.6,0.8)^\top,\,-0.6,\,5\right)
$$

↳ 원래 미지수로 역대입: 천장 $5$에 닿고 $\mathbf{x}_2,\mathbf{x}_4$도 $7\ge 5$라 최댓값 확정

**주의.** 반대 클래스 최단 쌍의 절반 거리는 언제나 천장이지만, 다른 점이 그 띠 안으로 들어와 있으면 천장에 닿지 못해요. 그래서 등호 조건으로 얻은 $(\mathbf{w},b)$를 모든 제약에 역대입해 확인하는 마지막 줄이 필요해요.

<details><summary>[검산] 네 훈련 점 모두 Formulation 1 제약을 만족하는지 확인</summary>

$\|\mathbf{w}\|=\sqrt{0.36+0.64}=1$이고, 최단점 $\mathbf{x}_1,\mathbf{x}_3$의 부호 점수는 위 유도대로 $5$예요. 나머지 두 점도 $5$ 이상이에요.

$$
y_2(\mathbf{w}^\top\mathbf{x}_2+b)=(+1)(3.6+4.0-0.6)=7\ge 5,\qquad y_4(\mathbf{w}^\top\mathbf{x}_4+b)=(-1)(-2.4-4.0-0.6)=7\ge 5
$$

</details>

단위 구 표면만 골라야 하는 등식 제약 $\|\mathbf{w}\|=1$이 있으면 볼록 최적화기를 바로 쓰기 까다로운데, 이 제약을 어떻게 없앨 수 있을까요?

**페이지 요약**

법선 벡터 길이를 $\|\mathbf{w}\|=1$로 고정하면 정분류된 점($t_n\ge r\gt 0$)의 부호 점수가 곧 경계까지의 유클리드 거리가 되어 마진 하한 $r$을 직접 최대화하는 Formulation 1을 세울 수 있어요.

*용어*

- **기하학적 마진(geometric margin)** — 분리 초평면에서 가장 가까운 훈련 데이터까지의 실제 유클리드 최단 거리예요.
- **단위 노름 제약(unit-norm constraint)** — $(\mathbf{w},b)$의 상수배 스케일 자유도를 없애기 위해 $\|\mathbf{w}\|=1$로 길이를 고정하는 조건이에요.

*핵심 식*

- Hard-Margin SVM (Formulation 1)

  $$
  \max_{\mathbf{w},b,r}\; r \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r\;\;(\forall n=1,\dots,N),\quad \|\mathbf{w}\|=1,\quad r\gt 0
  $$

---

<a id="s3-formulation-2"></a>

### 단위벡터 제약을 없애 이차 계획법(QP)으로 바꾸기 (Formulation 2)

*1130 수업 · L09 s15–16*

**정확히 말하면**

**법선 벡터의 길이를 $1$로 묶는 대신 마진 경계의 부호 점수 우변을 $1$로 맞추면, 등식 제약 없이 $\frac{1}{2}\|\mathbf{w}\|^2$을 최소화하는 이차 계획법(QP) 주문제(Formulation 2)를 얻어요.** 두 클래스 데이터가 선형 분리 가능하여 실행가능해가 존재할 때, 선형 부등식 제약 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$ 아래 아래로 유계인 볼록 이차함수($\frac{1}{2}\|\mathbf{w}\|^2\ge 0$)를 최소화하므로 전역 최적해 존재가 보장돼요.

**왜 Formulation 1을 그대로 풀지 않고 식을 다시 바꿀까요?** 단위 구 등식 제약 $\|\mathbf{w}\|=1$은 속이 빈 원(구면)만 허용하므로, 두 단위벡터 $\mathbf{u}$와 $-\mathbf{u}$의 중점 $\mathbf{0}$이 집합 밖으로 빠지는 비볼록(non-convex) 제약이라 직접 풀기 까다로워요. 대신 초평면 방정식 $(\mathbf{w},b)$에 양수 배율을 곱해도 결정 경계는 변하지 않는 성질을 이용해, $\|\mathbf{w}\|=1$ 대신 **마진 경계의 부호 점수 우변을 $1$로 재스케일링**하면 단위벡터 제약이 자연스럽게 사라져요.

**기호의 배역.** 아래 유도에서 고정된 것은 훈련 데이터 $(\mathbf{x}_n,y_n)$뿐이고, 찾을 미지수는 처음부터 끝까지 $(\mathbf{w},b,r)$ 한 묶음이에요. $\mathbf{w}'$, $\mathbf{w}''$, $b''$는 새 개념이 아니라 같은 결정 경계를 양수 배율만 바꿔 다시 둔 변수이고, $r$은 $\|\mathbf{w}''\|=\frac{1}{r}$로 $\mathbf{w}''$ 안에 흡수되어 미지수 목록에서 사라져요. 마지막 줄의 $\mathbf{w}$는 이 $\mathbf{w}''$를 다시 부른 이름이라, 앞 토픽의 단위 법선 $\mathbf{w}_{\text{F1}}$($\|\mathbf{w}_{\text{F1}}\|=1$)과 방향은 같고 길이는 $\frac{1}{r}$이에요.

$$
\max_{\mathbf{w},b,r}\; r \quad\text{s.t.}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r,\quad \|\mathbf{w}\|=1,\quad r\gt 0
$$

↳ [단위 법선 벡터로 마진 r을 직접 키우기](#s3-formulation-1)의 Formulation 1 출발식

$$
\max_{\mathbf{w}',b,r}\; r \quad\text{s.t.}\quad y_n\!\left(\textcolor{#3182f6}{\frac{\mathbf{w}'^\top}{\|\mathbf{w}'\|}}\mathbf{x}_n+b\right)\ge r,\quad r\gt 0
$$

↳ 영 아닌 $\mathbf{w}'\neq\mathbf{0}$의 정규화 $\mathbf{w}=\frac{\mathbf{w}'}{\|\mathbf{w}'\|}$ 대입으로 단위 노름이 자동 성립해 $\|\mathbf{w}\|=1$ 소거

$$
\max_{\mathbf{w}'',b'',r}\; r \quad\text{s.t.}\quad y_n(\textcolor{#3182f6}{\mathbf{w}''^\top\mathbf{x}_n+b''})\ge \textcolor{#3182f6}{1},\quad r\gt 0
$$

↳ $r\gt 0$으로 양변을 나누고 $\mathbf{w}''=\frac{\mathbf{w}'}{\|\mathbf{w}'\|r}$, $b''=\frac{b}{r}$ 치환

<details><summary>[조건] 양변을 r로 나눠도 부등호와 경계가 유지되는 이유</summary>

선형 분리 가능 가정에서 마진 $r\gt 0$이므로 양수로 나눠도 부등호 방향이 그대로이고, $\mathbf{w}''^\top\mathbf{x}+b''=0$은 원래 경계 식을 $r$로 나눈 것이라 같은 초평면을 나타내요.

</details>

$$
\|\mathbf{w}''\|=\frac{1}{r}
$$

↳ $\left\|\frac{\mathbf{w}'}{\|\mathbf{w}'\|}\right\|=1$과 $r\gt 0$으로 새 가중치 노름 계산

$$
\max_{\mathbf{w}'',b''}\;\textcolor{#3182f6}{\frac{1}{\|\mathbf{w}''\|^2}} \quad\text{subject to}\quad y_n(\mathbf{w}''^\top\mathbf{x}_n+b'')\ge 1\;\;(\forall n=1,\dots,N)
$$

↳ $r\gt 0$에서 $\max r \iff \max r^2 = \max \frac{1}{\|\mathbf{w}''\|^2}$

$$
\min_{\mathbf{w},b}\;\textcolor{#3182f6}{\frac{1}{2}\|\mathbf{w}\|^2} \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1\;\;(\forall n=1,\dots,N)
$$

↳ 두 클래스($+1,-1$) 데이터가 모두 있어 실행가능해에서 $\|\mathbf{w}''\|\gt 0$($\mathbf{w}''\neq\mathbf{0}$)이므로 분모 최소화로 바꾸고, 미분 편의를 위해 양수 상수 $\frac{1}{2}$을 곱한 뒤 $(\mathbf{w},b)$로 재표기

<details><summary>[왜?] 실행가능해에서 w''가 영벡터가 아닌 이유와 상수 1/2의 역할</summary>

$\mathbf{w}''=\mathbf{0}$이면 $+1$ 점의 $b''\ge 1$과 $-1$ 점의 $-b''\ge 1$을 동시에 만족할 수 없어 항상 $\|\mathbf{w}''\|\gt 0$이에요. 또한 양수 상수 $\frac{1}{2}$을 곱해도 최적해 $(\mathbf{w},b)$는 바뀌지 않고 $\mathbf{w}$로 미분할 때 내려오는 계수 $2$가 소거돼요.

</details>

**우변을 $1$로 고정하면 마진 $r=\frac{1}{\|\mathbf{w}\|}$은 Formulation 2의 가중치 노름 $\|\mathbf{w}\|$에 반비례해요.** 주 예시에서 앞 토픽 Formulation 1의 단위 법선 최적해 $\mathbf{w}_{\text{F1}}=(\frac{3}{5},\frac{4}{5})^\top$, $b_{\text{F1}}=-\frac{3}{5}$, $r=5$를 $r=5$로 나누면 Formulation 2의 최적해와 목적함수 값을 얻어요.

$$
\mathbf{w}=\mathbf{w}''=\left(\frac{3}{25},\frac{4}{25}\right)^\top=(0.12,0.16)^\top,\qquad b=b''=-\frac{3}{25}=-0.12
$$

$$
\|\mathbf{w}''\|=\frac{1}{5}=\frac{1}{r},\qquad \frac{1}{2}\|\mathbf{w}''\|^2=\frac{1}{50}=0.02
$$

<details><summary>[검산] 주 예시 4점의 Formulation 2 등호 달성 점과 경계 확인</summary>

가장 가까운 두 점 $\mathbf{x}_1=(4,4)^\top$ ($y_1=+1$)과 $\mathbf{x}_3=(-2,-4)^\top$ ($y_3=-1$)에서 부호 점수가 정확히 $1$로 등호가 성립하고, 안쪽 점 $\mathbf{x}_2,\mathbf{x}_4$에서는 $1.4\gt 1$이 돼요.

$$
y_1(\mathbf{w}''^\top\mathbf{x}_1+b'')=(+1)(0.12\cdot 4+0.16\cdot 4-0.12)=1,\qquad y_3(\mathbf{w}''^\top\mathbf{x}_3+b'')=(-1)(-0.24-0.64-0.12)=1
$$

결정 경계 식 $0.12x_1+0.16x_2-0.12=0$도 양변에 $25$를 곱하면 원래 직선 $3x_1+4x_2-3=0$과 일치해요.

</details>

**두 클래스 데이터가 선형 분리 가능하여 실행가능해가 존재할 때, Formulation 2는 전역 최적해(global solution) 존재가 보장되는 이차 계획법(Quadratic Programming, QP) 문제예요.** 목적함수 $\frac{1}{2}\|\mathbf{w}\|^2=\frac{1}{2}\mathbf{w}^\top\mathbf{w}\ge 0$이 아래로 유계인 볼록 이차함수(convex function)이고, $N$개의 제약식 $1-y_n(\mathbf{w}^\top\mathbf{x}_n+b)\le 0$이 모두 $(\mathbf{w},b)$에 대한 아핀 함수(선형 부등식)라 실행가능 영역이 닫힌 볼록 집합을 이루기 때문이에요. 한 줄짜리 닫힌 해 공식은 없더라도 국소 최적해가 곧 전역 최적해가 되어 반복(iteration) 수치 해법으로 최적의 $(\mathbf{w},b)$를 빠르게 구할 수 있어요.

**재구성** **전제가 깨지면 어떻게 갈라질까요?** 두 클래스가 모두 있을 때, 선형 분리 가능하면 위 재스케일링으로 실행가능해가 생기고, 거꾸로 제약 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$을 만족하는 $(\mathbf{w},b)$가 하나라도 있으면($\mathbf{w}=\mathbf{0}$이면 $+1$ 점의 $b\ge 1$과 $-1$ 점의 $-b\ge 1$이 동시에 성립할 수 없어 $\mathbf{w}\neq\mathbf{0}$) 그 경계가 모든 점을 $t_n\ge 1\gt 0$으로 가르므로 선형 분리 가능이에요. 즉 **선형 분리 가능 $\iff$ Formulation 2의 실행가능해 존재**예요. 전제가 깨지는 방식은 한 가지가 아니라서 결과도 갈라져요.

| 데이터 상태 | 실행가능 영역 | 최적해 | 기하 의미 |
|---|---|---|---|
| 두 클래스, 선형 분리 가능 | 비어 있지 않은 볼록 집합 | 존재, $\mathbf{w}\neq\mathbf{0}$ (주 예시 $\mathbf{w}=(0.12,0.16)^\top$) | 두 무리 사이에 점이 없는 띠 중 가장 넓은 띠 |
| 두 클래스, 선형 분리 불가 | 빈 집합 | 없음 (풀 문제 자체가 없어 Soft SVM으로 넘어감) | 어떤 초평면을 그어도 반대편으로 넘어간 점이 남음 |
| 한 클래스만 (예: 전부 $+1$) | 비어 있지 않음 ($\mathbf{w}=\mathbf{0}$, $b\ge 1$ 포함) | $\mathbf{w}=\mathbf{0}$, 목적값 $0$ | 경계 없이 모두 $+1$로 찍는 상수 판정 (가를 상대가 없음) |

**복원 순서.** 단위벡터를 $\mathbf{w}=\frac{\mathbf{w}'}{\|\mathbf{w}'\|}$로 둔 뒤 제약 양변을 $r\gt 0$으로 나눠 우변을 $1$로 맞추면 $\|\mathbf{w}''\|=\frac{1}{r}$($\|\mathbf{w}''\|\gt 0$)이 나오고, $\max r \iff \min \frac{1}{2}\|\mathbf{w}\|^2$으로 연결돼요.

**보충 · 수업에서 유도하진 않았어요**

**Formulation 1과 Formulation 2의 양방향 해 대응 (MML 정리 12.1 요지).** 두 문제가 같은 결정 경계를 준다는 사실은 실행가능해를 양방향으로 대응시켜 확인할 수 있어요.

- **Formulation 1 $\Rightarrow$ Formulation 2:** Formulation 1의 임의의 실행가능해 $(\mathbf{w},b,r)$ ($\|\mathbf{w}\|=1$, $r\gt 0$)에 대해 $\mathbf{w}''=\frac{\mathbf{w}}{r}$, $b''=\frac{b}{r}$로 두면 $\frac{1}{r}y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$이므로 $y_n(\mathbf{w}''^\top\mathbf{x}_n+b'')\ge 1$을 만족하는 Formulation 2의 실행가능해가 되고 $\frac{1}{2}\|\mathbf{w}''\|^2=\frac{1}{2r^2}$이에요.
- **Formulation 2 $\Rightarrow$ Formulation 1:** 역으로 두 클래스($+1, -1$)가 모두 있는 데이터에서 Formulation 2의 실행가능해 $(\mathbf{w}'',b'')$는 $\mathbf{w}''=\mathbf{0}$이면 $y_n b''\ge 1$을 동시에 만족할 수 없으므로 반드시 $\mathbf{w}''\neq\mathbf{0}$이에요. 따라서 $\mathbf{w}=\frac{\mathbf{w}''}{\|\mathbf{w}''\|}$, $b=\frac{b''}{\|\mathbf{w}''\|}$, $r=\frac{1}{\|\mathbf{w}''\|}\gt 0$으로 두면 $\|\mathbf{w}\|=1$과 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r$을 만족하는 Formulation 1의 실행가능해가 돼요.
- **결정 경계 불변과 최적해 일치:** 두 변환 모두 $(\mathbf{w},b)$에 양수 상수배만 곱하므로 결정 경계 초평면 $\{\mathbf{x}\in\mathbb{R}^D\mid \mathbf{w}^\top\mathbf{x}+b=0\}$은 완전히 동일하며, $r\gt 0$에서 $\frac{1}{2r^2}$은 $r$의 순감소함수이므로 $\frac{1}{2}\|\mathbf{w}''\|^2$을 최소화하는 해가 곧 $r$을 최대화하는 해에 정확히 대응해요.

선형 분리 가능한 데이터의 최대 마진 주문제까지 완성했다면, 오늘 배운 초평면 거리 공식과 두 정식화를 어떻게 한눈에 정리하고 완벽히 갈라지지 않는 데이터로는 어떻게 넓혀 갈까요?

**페이지 요약**

선형 분리 가능한 두 클래스 데이터에서 마진 경계의 부호 점수 우변을 $1$로 재스케일링하면 단위벡터 제약이 사라지고 전역 최적해 존재가 보장되는 이차 계획법(QP) 주문제(Formulation 2)를 얻어요.

*용어*

- **재스케일링(rescaling)** — 초평면 방정식을 양수 마진 $r$로 나눠 가장 가까운 마진 경계의 부호 점수 우변을 $1$로 맞추는 변수 변환이에요 (보충: 양방향 해 대응으로 결정 경계 불변).
- **이차 계획법(Quadratic Programming, QP)** — 선형(아핀) 부등식·등식 제약 아래 이차 목적함수를 최적화하는 문제로, 실행가능해가 존재하고 목적함수가 아래로 유계인 볼록 함수이면 전역 최적해가 존재하며 국소 최적해가 곧 전역 최적해가 돼요.

*핵심 식*

- 재스케일링 노름과 마진

  $$
  \|\mathbf{w}''\|=\frac{1}{r}
  $$
- Hard-Margin SVM 주문제 (Formulation 2)

  $$
  \min_{\mathbf{w},b}\;\frac{1}{2}\|\mathbf{w}\|^2 \quad\text{subject to}\quad y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1\;\;(\forall n=1,\dots,N)
  $$

---

<a id="s4"></a>

## 4. 요약 · 예고

<a id="s4-cheatsheet"></a>

### 분리 초평면 · 최단 거리 · Hard SVM 한눈에

| 상황 | 쓸 식 | 확인할 조건 |
|---|---|---|
| 점수 함수와<br>부호 점수 | $g(\mathbf{x})=\mathbf{w}^\top\mathbf{x}+b$<br>예측: $g\gt 0\to +1$, $g\lt 0\to -1$<br>$t_n=y_n g(\mathbf{x}_n)$<br>$=y_n(\mathbf{w}^\top\mathbf{x}_n+b)$ | $\mathbf{x}_n\in\mathbb{R}^D$, $y_n\in\{-1,+1\}$, $\mathbf{w}\neq\mathbf{0}$; 경계 밖 정분류 $\iff t_n\gt 0$, 오분류 $\iff t_n\lt 0$ ($(\mathbf{w},b)$ 배율에 비례하므로 $t_n$ 자체는 유클리드 거리가 아님) |
| 초평면 법선 ·<br>반공간 · 분류 | 초평면 $\mathbf{a}^\top\mathbf{x}=b$ ($\mathbf{x}\in\mathbb{R}^D$)<br>$\iff \mathbf{a}^\top(\mathbf{x}-\mathbf{x}_0)=0$<br>반공간 $\mathbf{a}^\top\mathbf{x}\le b$, $\mathbf{a}^\top\mathbf{x}\gt b$<br>정분류 $\implies y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0$ | $\mathbf{a}\neq\mathbf{0}$, 기준점 $\mathbf{a}^\top\mathbf{x}_0=b$ 대입($\mathbf{a}$·$\mathbf{w}$는 수직 법선 벡터, $b$는 평행이동 편향); 경계 위 점을 $+1$로 두는 동점 규칙 아래 $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 0$은 단방향 필요조건($\implies$, 경계 위 $y_n=-1$ 점 제외; Hard SVM은 $\ge r\gt 0$으로 경계 점 배제) |
| 두 평행 초평면<br>최단 거리 | $H_b:\mathbf{w}^\top\mathbf{x}=b$<br>$H_{b+r}:\mathbf{w}^\top\mathbf{x}=b+r$<br>$\mathbf{x}_0\in H_b$, $\mathbf{x}_1\in H_{b+r}$일 때<br>$\operatorname{dist}(H_b,H_{b+r})$ $=\min\Vert \mathbf{x}_1-\mathbf{x}_0\Vert $<br>$=\frac{r}{\Vert \mathbf{w}\Vert }$ | $\mathbf{w}\neq\mathbf{0}$, $r\gt 0$; 단위 법선 내적 $\frac{\mathbf{w}^\top}{\Vert \mathbf{w}\Vert }(\mathbf{x}_1-\mathbf{x}_0)$ $=\frac{r}{\Vert \mathbf{w}\Vert }$에서 $\mathbf{x}_1-\mathbf{x}_0$가 법선 $\mathbf{w}$와 나란할 때(수직 투영) 최단 거리 등호 달성 |
| Hard SVM<br>Formulation 1 | $\max_{\mathbf{w},b,r}\;r$<br>제약: $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge r$ ($\forall n$)<br>$\Vert \mathbf{w}\Vert =1$, $r\gt 0$ | 선형 분리 가능(linearly separable) 데이터, 양쪽 오분류 리스크 대칭; $\Vert \mathbf{w}\Vert =1$로 길이를 고정해야 부호 점수 하한 $r$이 실제 유클리드 마진과 일치 (단위 구 제약은 비볼록) |
| Hard SVM<br>Formulation 2<br>(표준 QP) | $\min_{\mathbf{w},b}\;\frac{1}{2}\Vert \mathbf{w}\Vert ^2$<br>제약: $y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$<br>($\forall n=1,\dots,N$) | $\mathbf{w}''=\frac{\mathbf{w}'}{\Vert \mathbf{w}'\Vert r}$, $b''=\frac{b}{r}$ 재스케일링($\Vert \mathbf{w}''\Vert =\frac{1}{r}$, 마진 경계의 부호 점수를 $1$로 정규화); 데이터가 선형 분리 가능해 실행가능해가 존재할 때, 볼록 이차 목적함수($\ge 0$)와 아핀 부등식 제약으로 이루어진 이차 계획법(QP)이라 전역 최적해 존재 보장 ([양방향 동치 보충](#s3-formulation-2)) |
| 주 예시 숫자<br>**재구성** | $+1$: $(4,4)^\top$, $(6,5)^\top$<br>$-1$: $(-2,-4)^\top$, $(-4,-5)^\top$<br>직선 B: $3x_1+4x_2-3=0$<br>($t_n\in\{25,35\}$, 마진 $25/5=5$)<br>Formulation 1 최적해(단위 법선):<br>$\mathbf{w}_{\text{F1}}=(\tfrac{3}{5},\tfrac{4}{5})^\top$, $b_{\text{F1}}=-\tfrac{3}{5}$, $r=5$<br>Formulation 2 최적해(표준 QP):<br>$\mathbf{w}''=(\tfrac{3}{25},\tfrac{4}{25})^\top$, $b''=-\tfrac{3}{25}$,<br>$\tfrac{1}{2}\Vert \mathbf{w}''\Vert ^2=\tfrac{1}{50}$ | 두 해는 같은 결정 경계 $3x_1+4x_2-3=0$을 정하며 $\Vert \mathbf{w}''\Vert =\tfrac{1}{5}=\tfrac{1}{r}$; 치우친 직선 A($3x_1+4x_2-23=0$, 최단 여유 거리 $1$)는 흔들린 새 점 $(3,3)^\top$에서 $g=-2\lt 0$으로 틀리지만 직선 B는 $g=+18\gt 0$으로 맞힘 |

**복원 순서.** 부호 점수 $t_n=y_n(\mathbf{w}^\top\mathbf{x}_n+b)$ $\gt 0$으로 정분류 조건을 한 줄로 묶고, 평행 초평면 거리 $\frac{r}{\|\mathbf{w}\|}$에서 $\|\mathbf{w}\|=1$을 고정하면 마진 $r$을 직접 키우는 Formulation 1이 나와요. 이어 제약 양변을 $r\gt 0$으로 나눠 우변을 $1$로 재스케일링하면 $\|\mathbf{w}''\|=\frac{1}{r}$이 되어 $\max r$이 표준 QP인 $\min_{\mathbf{w},b}\frac{1}{2}\|\mathbf{w}\|^2$ ($y_n(\mathbf{w}^\top\mathbf{x}_n+b)\ge 1$)로 바뀌어요.

---

<a id="s4-next"></a>

### 다음 수업에서 이어질 내용

- **Hard SVM 재정식화 복습.** 다음 시간에는 단위 노름 제약을 없애 표준 이차 계획법으로 바꾸는 기하학적 직관과 Formulation 1·2의 동치성을 다시 차근차근 확인해요.
- **Soft-Margin SVM.** 선형 분리가 불가능한 데이터에서 **슬랙 변수**(slack variable)와 **힌지 손실**(hinge loss)로 약간의 오분류를 허용하면서 마진과 분류 오류의 균형을 맞추는 주문제를 다뤄요.
- **쌍대 문제(Dual SVM) · 커널 · 수치 해법.** **라그랑주 승수**(Lagrange multiplier)로 쌍대 문제를 유도하고, 비선형 결정 경계를 만드는 **커널 트릭**(kernel trick)과 수치 해법(numerical solution)으로 이어져요.

---

<a id="s4-links"></a>

### 확인문제와 관련 자료

- [1130 확인문제](../확인문제_1130_SVM_Part1.html)
- [1125 정리노트 · Q 함수 · ELBO · 단조 증가 한눈에](../../1125/정리노트_1125_EM_ELBO.html#s4-cheatsheet)
- [1104 정리노트 · PCA 큰 그림과 특징 추출](../../1104/정리노트_1104_PCA_Part2.html#s0-learning-map)
- [추가 강의 · 통계적 추론 1](../../../강의노트/추가%20강의/eli5_lecture10_statistical_inference_part1.html)

이번 범위는 교과서에서 새로 낼 문제가 부족해 복습문제 PDF를 만들지 않았어요.

---

출처: 정방철 교수님 강의자료(Lecture09) · 수업 녹음 전사(1130) · Deisenroth, Faisal, Ong, *Mathematics for Machine Learning* (2020) 12장.
