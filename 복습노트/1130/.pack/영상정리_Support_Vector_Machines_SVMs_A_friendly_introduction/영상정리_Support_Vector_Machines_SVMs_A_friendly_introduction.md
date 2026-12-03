# 서포트 벡터 머신 (Support Vector Machines (SVMs): A friendly introduction) — Luis Serrano Academy 영상 정리

- **영상**: [Support Vector Machines (SVMs): A friendly introduction](https://www.youtube.com/watch?v=Lpr__X8zuE8) (30:57)
- **위치**: `복습노트/1130/.pack/영상정리_Support_Vector_Machines_SVMs_A_friendly_introduction/` (`Lecture09_SVM_Part1.pdf` 5쪽에 영상 링크, 사용자 지정 날짜 `1130`)
- **정리 방식**: 프레임 310장(시트 35장)을 직접 보고 전사본 `STT/Support_Vector_Machines_SVMs_A_friendly_introduction.md`와 맞춰 정리, 타임스탬프는 6초 간격 단위 근삿값
- **전사 모델**: Gemini 4 Hydrogen (Medium) 에이전트 (`/ml-stt` 네이티브 멀티모달 `read_file`)

> 두 클래스를 나누는 여러 직선 중 **가장 넓은 여백(margin)을 갖는 한 쌍의 평행 경계선**을 찾는 아이디어에서 출발해, 계수 축소(`expanding rate = 0.99`)가 곧 정규화 항 $a^2 + b^2$에 대한 경사하강법 업데이트 $a(1 - 2\eta)$와 같음을 직관적으로 연결해 주는 선형 SVM 입문 영상이다.

---

## 1. 시리즈 소개와 퍼셉트론 알고리즘 복습 (00:00–04:12)

![시리즈 3부작 개요](figures/01_series_overview.png)

**화면 설명**

- `Series of 3 videos` 화면에 세 개의 상자가 나란히 놓여 있다.
  1. `Linear Regression`: 회색 점들 사이를 지나는 직선 하나.
  2. `Logistic Regression (Perceptron algorithm)`: 파란 점과 빨간 점을 나누는 검은 실선 하나.
  3. `Support Vector Machines`: 파란 점과 빨간 점 사이에 검은 실선 대신 **두 개의 점선(평행 경계선)**이 놓여 있다.
- 이어서 Quest University Canada 수업 사진과 함께, 두 손으로 한 장의 종이(퍼셉트론) vs 두 개의 평행한 벽(SVM)을 흉내 내며 핵심 비유를 소개한 뒤 `Recap on logistic regression and the perceptron algorithm`으로 넘어간다.

![퍼셉트론 알고리즘 단계](figures/02_perceptron_algorithm.png)

| 시각 | 화면 | 내용 |
|---|---|---|
| 01:48 | `Classification goal: split data` | 파란 점(왼쪽 아래)과 빨간 점(오른쪽 위) 사이에 검은 실선, 파란/빨간 영역 음영 |
| 02:00 | `Perceptron Algorithm` | 데이터 아래쪽에 놓인 초기 직선에서 오분류 점이 `"Get over here!"`, 정분류 점이 `"I'm good"` 말풍선으로 선을 끌어당김 |
| 03:06–03:54 | `Perceptron algorithm` 4단계 | Step 1(임의의 선) → Step 2(`1000` epochs) → Step 3(무작위 점 선택 후 오분류면 점 쪽으로 이동) → Step 4(분리 완료) |

**핵심**

- 퍼셉트론(또는 로지스틱 회귀의 기하학적 해석)은 데이터를 두 영역으로 나누는 **단 하나의 직선**을 찾는다.
- 잘 분류된 점은 그대로 두고(`Do nothing`), 잘못 분류된 점만 직선을 자기 쪽으로 끌어당겨 결국 두 클래스를 가르는 선을 얻는다.

---

## 2. 어떤 직선이 더 좋은가? — 넓은 마진 vs 좁은 마진 (04:12–07:06)

![넓은 마진과 좁은 마진 비교](figures/03_wide_vs_narrow_margin.png)

**화면 설명**

- `Which line is better?` 아래 같은 데이터셋 두 개가 나란히 놓여 있다.
  - 왼쪽: 가파른 직선과 그 양옆의 넓은 점선 띠(`wide`), 아래에 초록색 체크 표시.
  - 오른쪽: 완만한 직선과 점들에 바짝 붙은 좁은 점선 띠(`narrow`), 아래에 빨간색 X 표시.
- 이어서 `Split data - separate lines`(06:00–07:00)에서는 한 직선에서 시작해 두 점선이 바깥으로 벌어지며 점들에 닿기 전까지 공간을 최대로 넓혀 가는 애니메이션을 보여 준다.

**핵심**

- SVM의 목표는 단순히 데이터를 나누는 것이 아니라, **(1) 데이터를 올바르게 분리**하면서 동시에 **(2) 중앙 결정 경계선 양옆의 두 평행한 경계선이 최대한 멀리 떨어지도록** 만드는 것이다.
- 두 경계선 사이의 폭이 넓을수록 새로운 데이터에 대한 일반화 여유가 커진다.

---

## 3. 평행선을 어떻게 벌리는가? — 계수 스케일링과 확장률 `0.99` (07:06–14:18)

![계수 스케일링에 따른 평행선 간격 변화](figures/04_scaling_parallel_lines.png)

**화면 설명**

- `How to separate lines?`에서 동일한 직선을 나타내는 여러 방정식을 비교한다.
  - $2x + 3y + (-6) = 0$
  - $4x + 6y + (-12) = 0$
  - $20x + 30y + (-60) = 0$
  - $0.2x + 0.3y + (-0.6) = 0$
- 좌우 두 좌표평면에 각각 $= 1$, $= 0$, $= -1$인 세 직선을 그리면, 계수를 $2$배($4, 6, -12$)나 $10$배($20, 30, -60$)로 키울수록 $= \pm 1$ 점선들이 중앙선 $= 0$에 바짝 달라붙고, 반대로 $0.1$배($0.2, 0.3, -0.6$)로 줄이면 두 점선이 훨씬 넓게 벌어진다.
- 반대로 계수는 그대로 두고 우변을 $0.5$로 바꾸는 것($2x + 3y + (-6) = 0.5$)도 간격을 절반으로 좁힌다.

![확장률 0.99 적용 결과](figures/05_expanding_rate.png)

| 시각 | 화면 | 내용 |
|---|---|---|
| 12:00 | `Expanding rate` | $2x + 3y + (-6) = -1, 0, 1$ 세 직선 배치 |
| 12:42 | `Expanding rate 0.99` | 각 계수에 `0.99`를 곱함: $0.99 \cdot 2x + 0.99 \cdot 3y + 0.99(-6) = -1, 0, 1$ |
| 12:54–13:18 | 계수 갱신 완료 | $1.98x + 2.97y + (-5.94) = -1, 0, 1$이 되면서 중앙선은 유지되고 두 점선이 바깥으로 조금 벌어짐 |

**핵심**

- 직선 $ax + by + c = 0$의 모든 계수 $(a, b, c)$에 1보다 살짝 작은 수(예: `0.99`, 영상에서는 **expanding rate**)를 곱하면, 중앙 직선의 위치는 변하지 않으면서 $ax + by + c = \pm 1$ 두 평행선 사이의 거리가 넓어진다.

---

## 4. 퍼셉트론 알고리즘에서 SVM 알고리즘으로 (14:18–18:24)

![SVM 알고리즘 전체 의사코드](figures/06_svm_vs_perceptron.png)

**화면 설명**

- 먼저 `Perceptron algorithm`(15:48)을 수식으로 정리한다: 직선 $ax + by + c = 0$, 에포크 `1000`, 학습률 `0.01`, 점 $(p, q)$가 파란색인데 $ap + bq + c > 0$이면 $a, b, c$에서 각각 $0.01p, 0.01q, 0.01$을 빼고, 빨간색인데 $ap + bq + c < 0$이면 더한다.
- 이어서 `SVM algorithm`(16:18–16:48)은 여기에 두 가지를 추가해 초록 화살표로 강조한다.
  - **Step 1**: $ax + by + c = 0$과 평행선 $ax + by + c = 1$, $ax + by + c = -1$을 함께 둔다.
  - **Step 4**: `Pick an expanding rate. 0.99`
  - **Step 5**: 각 반복에서 오분류 업데이트를 수행한 뒤, 마지막에 **`Multiply a, b, c, by 0.99`**를 실행한다.

**핵심**

- 영상 앞부분의 휴리스틱 버전 SVM은 퍼셉트론 업데이트(점을 맞추려는 힘)와 `0.99` 곱셈(두 경계선을 벌리려는 힘)을 매 스텝 번갈아 적용하는 구조다.
- 참고: 이 의사코드에서는 마진 안쪽($|ap+bq+c| < 1$)에 있지만 중앙선은 넘지 않은 점에 대한 처리가 생략되어 있고, 뒷부분의 오차 함수(Classification Error + Margin Error)로 넘어가면서 엄밀한 구조가 정리된다.

---

## 5. 선형 분리가 불가능할 때: 분류 오차와 마진 오차 (18:24–25:06)

![SVM 분류 오차 시각화](figures/07_svm_classification_error.png)

**화면 설명**

- `Which line is better?`(18:30–19:06)에서 선형 분리가 완벽히 되지 않는 데이터(파란 점 하나가 빨간 영역에 섞여 있음)를 두고, **마진이 넓지만 점 하나를 틀리는 선**과 **마진이 아주 좁지만 오차가 적은 선**을 비교한다.
- `Perceptron Error`(19:12–19:48): 중앙선 하나를 기준으로 반대쪽 영역에 넘어간 점 4개(파란 점 2개, 빨간 점 2개)에 보라색 동그라미와 수직 거리가 표시된다.
- `SVM Classification Error`(19:54–21:18): 두 평행 경계선을 기준으로 오차를 잰다.
  - **Red Classification Error**: 빨간 영역과 마진 띠 내부($ax+by+c > -1$ 쪽)에 들어온 파란 점들의 오차.
  - **Blue Classification Error**: 파란 영역과 마진 띠 내부($ax+by+c < 1$ 쪽)에 들어온 빨간 점들의 오차.

![마진 오차 수식과 정규화 항](figures/08_margin_error_formula.png)

**화면 설명**

- `Margin Error`(21:30–23:30)에서 두 평행선 $ax+by+c=1$과 $ax+by+c=-1$ 사이의 거리가 $\frac{2}{\sqrt{a^2 + b^2}}$임을 제시한다(구체적 유도는 `Challenge!`로 남김).
- 마진 $\frac{2}{\sqrt{a^2 + b^2}}$를 키우려면(초록 위 화살표) 분모의 $a^2 + b^2$를 줄여야(초록 아래 화살표) 하므로, **`Margin error = a^2 + b^2`**로 정의하고 이를 **`Regularization term!`**이라고 부른다.

**핵심**

- 영상에서는 SVM의 전체 오차를 **`Error = Classification Error + Margin Error`**로 정의한다.
- 영상에서 "두 경계선까지의 거리"로 직관적으로 설명하는 SVM 분류 오차는 실제로는 마진 경계선(파란 점은 $+1$선, 빨간 점은 $-1$선)을 기준으로 한 **힌지 손실(hinge loss)**에 해당하며, 마진 내부에 들어와 올바른 쪽에 있더라도 마진을 침범하면 오차에 포함된다.

---

## 6. 경사하강법과 `0.99`의 정체, 그리고 $C$ 파라미터 (25:06–30:18)

![경사하강법으로 유도한 확장 계수](figures/09_gradient_descent_challenge.png)

**화면 설명**

- `Gradient Descent — Same as the SVM trick!`(25:06–25:42): 오차가 큰 나쁜 SVM(`Bad SVM`, `Large error`)에서 미분 기반 경사하강법(`Minimize using calculus (gradient descent)`)을 적용하면 오차가 작은 좋은 SVM(`Good SVM`)으로 이동함을 보여 준다.
- `Challenge - Gradient Descent`(25:48–27:30): `Margin error = a^2 + b^2`를 $a, b$로 편미분하면
  $$\frac{d\,\text{Error}}{da} = 2a, \qquad \frac{d\,\text{Error}}{db} = 2b$$
  이므로 학습률 $\eta$에 대한 경사하강법 갱신식은 다음과 같다.
  $$a \longrightarrow a - \eta \cdot 2a = a(1 - 2\eta), \qquad b \longrightarrow b - \eta \cdot 2b = b(1 - 2\eta)$$
  영상은 $(1 - 2\eta)$에 빨간 테두리를 치고 **`expanding factor!`**라고 짚어 준다.

![C 파라미터에 따른 마진 vs 분류 오차 트레이드오프](figures/10_c_parameter.png)

| 시각 | 화면 | 내용 |
|---|---|---|
| 28:18–28:48 | `The C parameter` | `Classification Error + Margin Error` 앞에 빨간 글씨 `C`가 붙음: $C \cdot \text{Classification Error} + \text{Margin Error}$ |
| 29:00–29:24 | `Small C` | $C$가 작으면 `Classification Error`에 빨간 X, `Margin Error`에 초록 테두리 → `Small C / Focus on margin` |
| 29:30–30:18 | `Large C` | $C$가 크면 `Classification Error`에 초록 테두리, `Margin Error`에 빨간 X → `Large C / Focus on classification` |

**핵심**

- 앞서 휴리스틱으로 곱하던 `0.99`는 실제로 정규화 항 $a^2 + b^2$에 대한 경사하강법 스텝 $(1 - 2\eta)$였다(예: $\eta = 0.005$이면 $1 - 2\eta = 0.99$).
- 참고: 수학적으로 $\frac{\partial (a^2+b^2)}{\partial c} = 0$이므로 정규화 항 미분에서는 $c$에 $(1-2\eta)$가 곱해지지 않는다(편향 $b$는 보통 정규화하지 않음). 앞선 알고리즘에서 $a, b, c$ 모두에 $0.99$를 곱한 것은 직관적 설명을 위한 단순화다.
- 하이퍼파라미터 $C$는 **분류 정확도**와 **마진 너비** 사이의 균형을 조절한다.
- 30:18–30:57: `Series of 3 videos` 요약과 구독·트위터(`@luis_likes_math`) 안내로 마무리한다.

---

## 수업 내용과 연결하기

| 영상 표현 | 수업 용어 (`Lecture09_SVM_Part1`) | 수식 |
|---|---|---|
| 중앙선 $ax + by + c = 0$ | 분리 초평면 (Separating hyperplane) | $g(x) = w^T x + b = 0$ (2차원에서 $w = (a,b)^T$, 편향 $c \leftrightarrow b$) |
| 두 평행선 $ax+by+c = \pm 1$ | 정준 초평면 (Canonical hyperplanes) | $w^T x + b = +1$, $w^T x + b = -1$ |
| 두 평행선 사이 거리 $\frac{2}{\sqrt{a^2+b^2}}$ | 마진 (Margin) | $M = \frac{2}{\|w\|_2}$ |
| `Margin error` $a^2 + b^2$ | L2 정규화 목적함수 항 | $\min_{w,b} \frac{1}{2}\|w\|_2^2$ |
| `SVM Classification Error` | 힌지 손실 / 슬랙 변수 $\xi_n$ | $\sum_{n=1}^N \max(0, 1 - y_n(w^T x_n + b)) = \sum_{n=1}^N \xi_n$ |
| `C · Classification Error + Margin Error` | 소프트 마진 SVM 목적함수 | $\min_{w,b,\xi} \frac{1}{2}\|w\|_2^2 + C \sum_{n=1}^N \xi_n$ |

**영상에서 빠진 것 (수업에서 보충되는 내용)**

1. **점과 초평면 사이의 거리 공식 증명**: 영상에서 `Challenge!`로 남긴 $\frac{2}{\sqrt{a^2+b^2}}$ 유도와, $w$가 초평면에 수직(normal vector)이라는 기하학적 증명.
2. **하드 마진(Hard SVM)의 제약식 정식화**: $y_n(w^T x_n + b) \ge 1$ 조건과 **서포트 벡터(Support Vectors)**가 결정 경계를 유일하게 결정하는 원리.
3. **고차원 $x \in \mathbb{R}^D$ 일반화와 편향 미정규화**: 2차원 $(x, y)$가 아닌 $D$차원 특징 벡터에 대한 벡터 표기, 그리고 정규화 항 $\|w\|_2^2$에 편향 $b$($\leftrightarrow$ 영상의 $c$)가 포함되지 않는 이유.
4. **쌍대 문제(Dual SVM), KKT 조건, 커널 트릭(Kernel Trick)**: 비선형 결정 경계로 확장하기 위한 라그랑주 쌍대 정식화와 내적 커널은 이 입문 영상에 포함되지 않는다.
