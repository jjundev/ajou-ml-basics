# PCA 2부 — 5살도 이해하는 정리노트

정방철 교수님 머신러닝기초 · 1104 수업 (Lecture05–06, MML 10장)

> `정리노트_1104_PCA_Part2.html`를 마크다운으로 옮겼어요. 그림은 `figures_1104/` 폴더의 SVG, 위젯은 대표 설정의 정적 그림으로 바꿨어요. 수식은 `$…$` / `17953…17953`라서 GitHub, Obsidian, Typora에서 보여요.

**목차**

- [PCA의 두 목표](#s0)
  - [어떤 축을 남겨야 복원오차가 작아질까?](#s0-learning-map)
  - [고유기저에서 방향 분산 계산하기](#s0-spectral-weights)
  - [첫 번째부터 M번째까지 방향 고르기](#s0-top-directions)
- [사영과 복원](#s1)
  - [기저를 고정하고 좌표 구하기](#s1-projection)
  - [버린 방향에서 복원오차 계산하기](#s1-discarded)
  - [MNIST에서 사영과 복원 읽기](#s1-mnist)
- [SVD와 실제 계산](#s2)
  - [데이터의 SVD에서 주성분 찾기](#s2-svd)
  - [작은 행렬 두 개로 데이터 복원하기](#s2-low-rank)
  - [PCA를 적용하고 원래 단위로 돌아가기](#s2-workflow)
- [요약 · 예고](#s3)
  - [한 장 요약](#s3-cheatsheet)
  - [다음 시간 예고](#s3-next)
  - [함께 보면 좋은 자료](#s3-links)

<a id="s0"></a>

## PCA의 두 목표

<a id="s0-learning-map"></a>

### 어떤 축을 남겨야 복원오차가 작아질까?

*1104 수업 · L05 s26–28 · L06 s5–17*

**먼저 큰 그림**

**오늘의 질문.** 표본($D$차원)을 $M$개 좌표로 줄였다가 다시 펼칠 때, 어느 축을 남겨야 원래 표본에 가장 가깝게 복원할까요?

**이전 수업과의 연결.** 1102에서는 고정된 축에서 내적 좌표와 분산을 읽었어요. 이번에는 같은 점들에서 축 방향을 바꿔, 남기는 분산과 복원오차가 어떻게 맞물리는지 찾아요.

| 보는 방향 | 계산하는 것 | 다음에 쓰는 곳 |
|---|---|---|
| 남기는 쪽 | 선택한 축에 담긴 분산 | 분산이 큰 순서로 축을 골라 압축해요. |
| 버리는 쪽 | 빠진 축에 담긴 분산 | 복원 벡터의 평균 제곱오차를 구해요. |

**결과의 종류.** 중심화한 데이터의 전체 분산은 고정돼 있어, 남긴 분산을 최대로 하면 버린 분산(평균 제곱 복원오차)이 최소가 돼요.

**수식의 역할.** [방향 분산](#s0-spectral-weights)을 고윳값 가중평균으로 써서 [상위 $M$축](#s0-top-directions)을 고르고, [버린 축의 분산](#s1-discarded)으로 오차를 구하며, [데이터 행렬의 SVD](#s2-svd)로 같은 축을 바로 찾아요.

**주요 혼동.** 압축 좌표는 $M$차원이고 복원 벡터는 원래 $D$차원이에요. 선택 경계에서 고윳값이 같으면($\lambda_M=\lambda_{M+1}$) 최적 축을 여러 방식으로 고를 수 있어요.

**페이지 요약**

중심화한 데이터에서 남긴 분산을 최대로 하면 버린 축의 분산 합인 평균 제곱 복원오차가 최소가 돼요.

압축 좌표는 $M$차원, 복원 벡터는 $D$차원이며, 경계 고윳값이 같으면 최적 축은 유일하지 않아요.

---

<a id="s0-spectral-weights"></a>

### 고유기저에서 방향 분산 계산하기

*1104 수업 · L05 s10 · s19 · s26–27*

**쉽게 말하면**

종이에 찍힌 점들을 자 하나로 읽을 때 자를 기울이면 눈금에 표시되는 점 사이 간격이 달라져요.

![사선으로 늘어선 점과 그 사선에 나란한 자를 나타낸 그림](figures_1104/fig-direction-spread.svg)

*점들이 늘어선 방향에 자를 대면 넓은 범위의 눈금을 써요.*

**정확히 말하면**

**중심화한 표본의 방향 분산 $V(\mathbf b)=\mathbf b^\top\mathbf S\mathbf b$는 대칭 공분산 $\mathbf S$의 고유기저로 쓰면 고윳값의 가중평균 $\sum_{i=1}^D\lambda_i c_i^2$($\sum_i c_i^2=1$)이 돼요.**

**필수 조건.** 표본 평균이 $\mathbf 0$이고 방향 벡터 $\mathbf b\in\mathbb R^D$는 단위벡터($\|\mathbf b\|=1$)여야 방향끼리 공정하게 비교해요.

**재구성** 평균이 $\mathbf 0$인 네 점 $(\sqrt3,\sqrt3)$, $(-\sqrt3,-\sqrt3)$, $(1,-1)$, $(-1,1)$에 단위 방향 $\mathbf b$를 놓아 가로축과 대각선의 퍼짐을 비교해요.

| 읽는 방향 | 좌표의 제곱 | 분산 |
|---|---|---|
| 가로축 | 3, 3, 1, 1 | 2 |
| 오른쪽 위 대각선 | 6, 6, 0, 0 | 3 |

**관찰에서 식으로.** 좌표 평균이 $0$이라 분산 $V(\mathbf b)$는 내적 $\mathbf b^\top\mathbf x_n$의 제곱평균이고, $N=4$인 대각선 방향에서는 다음과 같아요.

$$
V\big((1,1)^\top/\sqrt2\big)=\frac{6+6+0+0}{4}=3.
$$

모든 방향을 한꺼번에 비교하려면 점마다 다시 읽지 않는 일반식($\mathbf x_n\in\mathbb R^D$, $N$개 중심화 표본)이 필요해요.

<a id="s0-weights-variance"></a>

#### 1 / 3 퍼짐을 숫자 하나로 쓰기

방향을 바꿀 때마다 표본 $N$개를 다시 읽지 않도록 데이터 계산과 방향 계산을 분리해요.

파란색은 바로 윗줄에서 바뀐 부분이에요.

$$
z_n=\mathbf b^\top\mathbf x_n
$$

↳ $n$번째 점을 자 $\mathbf b$로 읽은 눈금

$$
V(\mathbf b)=\frac1N\sum_{n=1}^N(\mathbf b^\top\mathbf x_n)^2
$$

↳ 평균이 0이라 분산은 제곱의 평균

<details><summary>[왜?] 평균을 뺀 식이 간단한 이유</summary>

표본 평균이 $\mathbf 0$이라 눈금 평균도 $0$이에요. 이 식 그대로는 $\mathbf b$를 바꿀 때마다 $N$개를 다시 계산해야 해서 아래처럼 분리해요.

</details>

$$
(\mathbf b^\top\mathbf x_n)^2=(\mathbf b^\top\mathbf x_n)\textcolor{#3182f6}{(\mathbf x_n^\top\mathbf b)}=\mathbf b^\top\textcolor{#3182f6}{(\mathbf x_n\mathbf x_n^\top)}\mathbf b
$$

↳ 실수 하나는 전치해도 같아요

<details><summary>[왜?] 가운데 두 벡터를 묶는 이유</summary>

한쪽 $\mathbf b^\top\mathbf x_n$을 전치해 $\mathbf x_n^\top\mathbf b$로 바꾼 뒤 결합법칙으로 가운데 외적 $\mathbf x_n\mathbf x_n^\top$을 묶어요.

</details>

$$
V(\mathbf b)=\mathbf b^\top\textcolor{#3182f6}{\left[\frac1N\sum_{n=1}^N\mathbf x_n\mathbf x_n^\top\right]}\mathbf b=\mathbf b^\top\mathbf S\,\mathbf b
$$

↳ $\mathbf b$는 표본과 무관해 합 밖으로

<details><summary>[조건] 공분산 행렬 $\mathbf S$가 대칭인 이유</summary>

$(i,j)$ 원소가 $x_{in}x_{jn}$의 평균이라 $i,j$를 바꿔도 같아요. 이 대칭성을 2단계에서 써요.

</details>

**데이터는 $\mathbf S$에 한 번만 모으고, 방향을 바꿀 때는 $\mathbf b$만 갈아 끼워요.**

**주의.** 방향 길이를 $\alpha$배 하면 $V(\alpha\mathbf b)=\alpha^2 V(\mathbf b)$로 커지므로 방향 비교 시 반드시 $\|\mathbf b\|=1$로 맞춰요.

<details><summary>[검산] 네 점의 공분산 행렬 $\mathbf S$와 두 방향의 분산</summary>

$$
\mathbf S=\frac14\left(2\begin{bmatrix}3&3\\3&3\end{bmatrix}+2\begin{bmatrix}1&-1\\-1&1\end{bmatrix}\right)=\begin{bmatrix}2&1\\1&2\end{bmatrix}
$$

가로축은 $V\big((1,0)^\top\big)=S_{11}=2$, 대각선은 $\mathbf b^\top\mathbf S\mathbf b=\tfrac12(2+1+1+2)=3$으로 앞 표와 일치해요.

</details>

<a id="s0-weights-coordinates"></a>

#### 2 / 3 방향을 고유벡터로 다시 쓰기

$\mathbf b^\top\mathbf S\mathbf b$의 행렬 곱이 숫자 곱으로 바뀌는 고유벡터 축을 골라 $\mathbf b$를 표현해요. 여기서 $\mathbf S$는 데이터로 이미 정해진 **고정 행렬**, $\mathbf b$는 아직 답을 모르는 **후보 방향(미지수)**, $\mathbf p_i$는 $\mathbf b$를 계산하기 쉽게 적으려고 빌려 온 **기준축(도구)**이에요.

$$
\mathbf S\mathbf p_i=\lambda_i\mathbf p_i
$$

↳ 고유벡터 방향에서는 $\mathbf S$ 곱이 숫자 $\lambda_i$ 곱

$$
\mathbf S\begin{bmatrix}1\\1\end{bmatrix}=3\begin{bmatrix}1\\1\end{bmatrix},\qquad \mathbf S\begin{bmatrix}1\\-1\end{bmatrix}=1\begin{bmatrix}1\\-1\end{bmatrix}
$$

↳ 예에서 $\lambda_1=3$, $\lambda_2=1$

<details><summary>[검산] 단위 고유벡터와 가로축 비교</summary>

단위벡터는 $\mathbf p_1=(1,1)^\top/\sqrt2$, $\mathbf p_2=(1,-1)^\top/\sqrt2$예요. 반면 가로축은 $\mathbf S(1,0)^\top=(2,1)^\top$이라 숫자배가 되지 않아요.

</details>

$$
\mathbf p_i^\top\mathbf p_i=1,\qquad \mathbf p_i^\top\mathbf p_j=0\quad(i\ne j)
$$

↳ $\mathbf S$가 실수 대칭이라 정규직교로 선택 가능

<details><summary>[조건] 일반 행렬과의 차이</summary>

일반 행렬의 고유벡터는 수직 보장이 없지만, 실수 대칭행렬 $\mathbf S$는 항상 서로 수직이고 길이 1로 고를 수 있어요.

</details>

$$
\lambda_1\ge\cdots\ge\lambda_D\ge0
$$

↳ 큰 순서로 번호, 모두 0 이상

<details><summary>[왜?] 고윳값이 음수가 아닌 이유</summary>

$\lambda_i=\mathbf p_i^\top\mathbf S\mathbf p_i$는 $\mathbf p_i$ 방향의 분산이고 분산은 항상 $0$ 이상이에요.

</details>

$$
\mathbf b=\sum_{i=1}^D c_i\mathbf p_i
$$

↳ $\mathbf b$를 고유벡터의 가중합으로

<details><summary>[표기] 계수 $c_i$의 뜻</summary>

$c_i$는 방향 $\mathbf b$가 $i$번째 고유벡터 $\mathbf p_i$ 쪽으로 향하는 성분 크기예요.

</details>

$$
c_i=\mathbf p_i^\top\mathbf b
$$

↳ 양변에 $\mathbf p_i^\top$를 곱하면 수직인 항은 0

$$
\|\mathbf b\|^2=\mathbf b^\top\mathbf b=(c_1\mathbf p_1^\top+c_2\mathbf p_2^\top)(c_1\mathbf p_1+c_2\mathbf p_2)
$$

↳ $D=2$로 $\mathbf b=c_1\mathbf p_1+c_2\mathbf p_2$ 대입

$$
\hphantom{\|\mathbf b\|^2}=c_1^2\underbrace{\mathbf p_1^\top\mathbf p_1}_{1}+c_1c_2\underbrace{\mathbf p_1^\top\mathbf p_2}_{0}+c_2c_1\underbrace{\mathbf p_2^\top\mathbf p_1}_{0}+c_2^2\underbrace{\mathbf p_2^\top\mathbf p_2}_{1}
$$

↳ 네 항 전개: 같은 축 내적 1, 다른 축 0

$$
\|\mathbf b\|^2=\sum_{i=1}^D c_i^2=1
$$

↳ $D$개 축에서도 같은 소거, $\|\mathbf b\|=1$

<details><summary>[검산] 가로 방향의 계수 제곱합</summary>

가로 방향 $(1,0)^\top$은 $c_1=c_2=1/\sqrt2$이고 $\frac12+\frac12=1$이에요.

</details>

##### 행렬로 모아 쓰면

$$
\mathbf S\mathbf P=\mathbf P\boldsymbol\Lambda
$$

↳ $\mathbf S\mathbf p_i=\lambda_i\mathbf p_i$를 열마다 모아요

<details><summary>[표기] 행렬 $\mathbf P$와 $\boldsymbol\Lambda$</summary>

$\mathbf P=[\mathbf p_1,\ldots,\mathbf p_D]$이고 $\boldsymbol\Lambda$는 같은 순서로 고윳값을 대각에 놓은 행렬이에요.

</details>

$$
\mathbf P^\top\mathbf P=\mathbf I_D,\qquad \mathbf P^{-1}=\mathbf P^\top
$$

↳ $(i,j)$ 칸이 $\mathbf p_i^\top\mathbf p_j$이고 $\mathbf P$는 정방행렬

$$
\mathbf S=\mathbf P\boldsymbol\Lambda\mathbf P^\top
$$

↳ 오른쪽에 $\mathbf P^\top$를 곱해요

<a id="s0-weights-average"></a>

#### 3 / 3 분산이 가중평균이 되는 이유

$\mathbf b$의 고유기저 전개를 분산식에 대입해, 교차항이 사라지고 가중평균만 남는지 확인해요.

$$
V(\mathbf b)=\mathbf b^\top\mathbf S\,\mathbf b
$$

↳ 1단계에서 만든 식(먼저 $D=2$로 전개)

$$
\hphantom{V(\mathbf b)}=\textcolor{#3182f6}{(c_1\mathbf p_1^\top+c_2\mathbf p_2^\top)}\,\mathbf S\,\textcolor{#3182f6}{(c_1\mathbf p_1+c_2\mathbf p_2)}
$$

↳ $\mathbf b=c_1\mathbf p_1+c_2\mathbf p_2$ 대입

$$
\hphantom{V(\mathbf b)}=(c_1\mathbf p_1^\top+c_2\mathbf p_2^\top)\,\textcolor{#3182f6}{(\lambda_1c_1\mathbf p_1+\lambda_2c_2\mathbf p_2)}
$$

↳ $\mathbf S\mathbf p_i=\lambda_i\mathbf p_i$ 적용

<details><summary>[왜?] 고유벡터를 고른 효과가 나오는 자리</summary>

오른쪽 괄호에 $\mathbf S$를 먼저 곱하면 행렬 곱이 숫자 $\lambda_i$ 곱으로 바뀌어요.

</details>

$$
\hphantom{V(\mathbf b)}=\lambda_1c_1^2\underbrace{\mathbf p_1^\top\mathbf p_1}_{1}+\lambda_2c_1c_2\underbrace{\mathbf p_1^\top\mathbf p_2}_{0}+\lambda_1c_2c_1\underbrace{\mathbf p_2^\top\mathbf p_1}_{0}+\lambda_2c_2^2\underbrace{\mathbf p_2^\top\mathbf p_2}_{1}
$$

↳ 괄호 전개 후 정규직교 성질 적용

$$
\hphantom{V(\mathbf b)}=\lambda_1c_1^2+\lambda_2c_2^2
$$

↳ 0인 교차항 두 개가 사라져요

$$
V(\mathbf b)=\sum_{i=1}^D\lambda_i c_i^2,\qquad \sum_{i=1}^D c_i^2=1
$$

↳ 축이 $D$개일 때 일반화

<details><summary>[조건] $D\times D$ 항 중 $D$개만 남는 이유</summary>

번호가 같은 $D$개 항만 살아남고, 제곱 가중치 합이 1인 것은 2단계의 $\|\mathbf b\|=1$ 조건 덕분이에요.

</details>

**방향 분산은 고윳값들을 $c_i^2$ 비율로 섞은 가중평균이에요.** 평균은 가장 큰 값 $\lambda_1$을 넘지 못하므로 예에서 3보다 큰 분산은 없어요.

<details><summary>[검산] 가로 방향 분산의 가중평균 확인</summary>

가로 방향은 $c_1^2=c_2^2=\frac12$이므로 $V((1,0)^\top)=3\cdot\frac12+1\cdot\frac12=2$로 1단계 값과 같아요.

</details>

**복원 순서.** $V(\mathbf b)=\mathbf b^\top\mathbf S\mathbf b$에서 출발해 $\mathbf b=\sum_i c_i\mathbf p_i$를 넣고, $\mathbf S\mathbf p_i=\lambda_i\mathbf p_i$와 정규직교성($\mathbf p_i^\top\mathbf p_i=1$, $\mathbf p_i^\top\mathbf p_j=0$)을 쓰면 가중평균 식이 바로 나와요.

고유기저 전개에서 교차항이 사라지는 이유와 단위 길이·대칭성 전제가 깨질 때의 반례를 [고유기저 가중평균과 주성분 선택 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_03_%EA%B3%A0%EC%9C%A0%EA%B8%B0%EC%A0%80_%EA%B0%80%EC%A4%91%ED%8F%89%EA%B7%A0%EA%B3%BC_%EC%A3%BC%EC%84%B1%EB%B6%84_%EC%84%A0%ED%83%9D.html)에서 직접 확인해 보세요.

**교수님 말씀**

> “이게 또 대표적인 하나마나 한 짓이지.”

> “헷갈리면 손으로 디립다 써봐라.”

공분산의 대칭을 대각선 데칼코마니에 비유하고, 교차항 소거는 직접 펼쳐 확인하라고 강조했어요.

어떤 방향도 가장 큰 고윳값을 넘을 수 없다면, 첫 번째부터 $M$번째 주성분 축은 어떻게 차례로 고를까요?

**페이지 요약**

중심화한 표본의 방향 분산 $V(\mathbf b)=\mathbf b^\top\mathbf S\mathbf b$는 대칭 공분산 $\mathbf S$의 고유기저에서 고윳값의 가중평균 $\sum_i\lambda_i c_i^2$($\sum_i c_i^2=1$)이 돼요.

*핵심 식*

- 방향 분산

  $$
  V(\mathbf b)=\mathbf b^\top\mathbf S\mathbf b,\quad \mathbf S=\frac1N\sum_n\mathbf x_n\mathbf x_n^\top
  $$
- 고유기저로 분해

  $$
  \mathbf S=\mathbf P\boldsymbol\Lambda\mathbf P^\top
  $$
- 고윳값의 가중평균

  $$
  V(\mathbf b)=\sum_{i=1}^D\lambda_i c_i^2,\quad c_i=\mathbf p_i^\top\mathbf b,\quad \sum_{i=1}^D c_i^2=1
  $$

$\mathbf S$가 실수 대칭이라 정규직교 고유기저를 고를 수 있고, 방향 비교를 위해 $\|\mathbf b\|=1$로 맞춰요.

---

<a id="s0-top-directions"></a>

### 첫 번째부터 M번째까지 방향 고르기

*1104 수업 · L05 s27–28*

**쉽게 말하면**

첫 번째 자는 점들이 가장 길게 늘어선 방향에 놓아요. 두 번째 자는 첫 번째 자와 모서리가 맞는 방향에 놓아요.

![서로 직각으로 만나는 두 자와 긴 자를 따라 퍼진 점들](figures_1104/fig-orthogonal-rulers.svg)

*두 자는 직각으로 만나요.*

**정확히 말하면**

**이미 고른 축과 직교하는 단위벡터 중에서 분산을 최대로 하는 $k$번째 축은 $k$번째 고유벡터 $\mathbf p_k$이며, 상위 $M$축을 남길 때 보존 분산 $\sum_{i=1}^M\lambda_i$가 최대예요.**

**출발 조건.** 고윳값은 $\lambda_1\ge\cdots\ge\lambda_D\ge0$ 순으로 놓고, [가중평균 식](#s0-spectral-weights) $V(\mathbf b)=\sum_{i=1}^D\lambda_i c_i^2$ ($\sum_i c_i^2=1$)에서 시작해요.

<details><summary>[예시 설정] 앞의 네 점과 고윳값</summary>

네 점의 방향 분산은 $3c_1^2+1\cdot c_2^2$이며, $\mathbf p_1$에서 $3$, 가로축에서 $2$를 얻었어요.

</details>

<a id="s0-directions-first"></a>

#### 1 / 2 첫 방향의 최댓값 찾기

합이 1인 무게 $c_i^2$를 고윳값에 배분할 때 넘을 수 없는 상한과 그 상한을 만드는 방향을 찾아요.

$$
V(\mathbf b)=\sum_{i=1}^D\lambda_i c_i^2
$$

↳ 출발식, $\sum_i c_i^2=1$

$$
\hphantom{V(\mathbf b)}\le\textcolor{#3182f6}{\lambda_1}\sum_{i=1}^D c_i^2
$$

↳ 모든 $\lambda_i\le\lambda_1$이고 $c_i^2\ge0$

$$
\hphantom{V(\mathbf b)}=\lambda_1
$$

↳ 무게의 합은 1

$$
c_1=\pm1,\qquad c_2=\cdots=c_D=0
$$

↳ 등호 조건: 무게를 $\lambda_1$에만 실어요($\lambda_1\gt\lambda_2$)

$$
\mathbf b_1=\sum_{i=1}^D c_i\mathbf p_i=\pm\mathbf p_1,\qquad V(\mathbf b_1)=\lambda_1
$$

↳ 원래 미지수 식 $\mathbf b=\sum_i c_i\mathbf p_i$에 역대입

**상한을 실제로 만드는 방향이 있으니 $\lambda_1$이 최댓값이고, 후보 방향 $\mathbf b_1$은 이때부터 첫 고유벡터 $\pm\mathbf p_1$(같은 축)로 확정돼요.**

**주의.** $-\mathbf p_1$도 같은 축이에요. 최대 고윳값이 중복되면 그 고유공간의 어떤 단위벡터도 같은 최댓값을 얻어요.

<a id="s0-directions-remaining"></a>

#### 2 / 2 직교하는 다음 방향 고르기

제약 없이 최댓값을 다시 찾으면 또 $\mathbf p_1$(예에서 분산 3)이 나와 같은 정보를 두 번 담으므로, 이미 고른 축과 수직인 단위벡터 중에서 남은 방향의 최댓값을 구하고, 덕분에 새 축은 앞 축에 없던 분산만 보태요.

$$
\mathbf b\perp\mathbf p_1\iff c_1=\mathbf p_1^\top\mathbf b=0
$$

↳ 수직 조건을 가중치로 옮겨요

$$
V(\mathbf b)=\sum_{i=\textcolor{#3182f6}{2}}^D\lambda_i c_i^2\le\lambda_2
$$

↳ 남은 $\lambda_i\le\lambda_2$라 상한 $\lambda_2$, 등호 $c_2=\pm1$을 역대입해 $\mathbf b_2=\pm\mathbf p_2$($\lambda_2\gt\lambda_3$)

$$
V(\mathbf b)=\sum_{i=\textcolor{#3182f6}{k}}^D\lambda_i c_i^2\le\lambda_k
$$

↳ $k$번째 축: $c_1=\cdots=c_{k-1}=0$, $\mathbf b_k=\mathbf p_k$가 도달

$$
\mathbf B=[\mathbf p_1,\ldots,\mathbf p_M]\in\mathbb R^{D\times M}
$$

↳ 고른 첫 $M$개 축을 열로 모음

$$
\sum_{i=1}^M\lambda_i
$$

↳ 보존 분산: 축마다 담긴 분산의 합

**$k$번째 축은 $\mathbf p_k$이므로 고윳값이 큰 순서로 $M$개 고유벡터를 고르면 돼요.**

**주의.** $M\lt D$이고 $\lambda_M=\lambda_{M+1}$이면 같은 고윳값 공간에서 다른 축을 골라도 보존 분산은 같아요.

<details><summary>[검산] 네 점의 두 번째 주성분 축 분산</summary>

두 번째 축 $\mathbf p_2=(1,-1)^\top/\sqrt2$에는 $\lambda_2=1$만큼의 분산이 담겨요.

</details>

<a id="s0-directions-joint"></a>

#### 여러 축을 함께 고를 때의 결론

**동시 선택도 같은 결론.** 축 $M$개를 한꺼번에 골라도 상위 $M$개 고유방향을 남길 때 보존 분산 $\sum_{i=1}^M\lambda_i$가 최대예요.

<details><summary>[왜?] 여러 축을 한꺼번에 골라도 상위 $M$개가 최적인 증명</summary>

임의의 정규직교 단위축 $\mathbf q_1,\ldots,\mathbf q_M\in\mathbb R^D$를 열로 모은 행렬을 $\mathbf C=[\mathbf q_1,\ldots,\mathbf q_M]\in\mathbb R^{D\times M}$이라 해요. 앞의 숫자 계수 $c_i$와 구별하려고 축 벡터에는 $\mathbf q_m$을 써요.

$\mathbf C^\top\mathbf p_i$의 $m$번째 값은 $\mathbf q_m^\top\mathbf p_i$예요. 따라서 $i$번째 고유방향을 선택한 부분공간에 얼마나 담는지 나타내는 가중치는 다음과 같아요.

$$
w_i=\|\mathbf C^\top\mathbf p_i\|^2=\sum_{m=1}^M(\mathbf q_m^\top\mathbf p_i)^2.
$$

1. **가중치의 범위와 합을 구해요.** 선택한 축을 전체 정규직교 기저로 보태면, 단위벡터 $\mathbf p_i$의 전체 좌표 제곱합은 1이에요. $w_i$는 그중 $M$개만 더하므로 $0\le w_i\le1$이에요. 반대로 $m$을 고정하면, $\mathbf p_i^\top\mathbf q_m$은 단위축 $\mathbf q_m$의 전체 고유기저 좌표예요.

   $$
   \sum_{i=1}^D(\mathbf p_i^\top\mathbf q_m)^2=\|\mathbf q_m\|^2=1.
   $$

   내적은 실수라 $\mathbf q_m^\top\mathbf p_i=\mathbf p_i^\top\mathbf q_m$예요. 유한한 두 합의 순서를 바꾸면 다음과 같아요.

   $$
   \sum_{i=1}^D w_i=\sum_{m=1}^M\sum_{i=1}^D(\mathbf p_i^\top\mathbf q_m)^2=\sum_{m=1}^M1=M.
   $$
2. **축별 분산을 더해요.** 앞의 방향 분산식에서 $\mathbf b=\mathbf q_m$, $c_i=\mathbf p_i^\top\mathbf q_m$을 대입해요.

   $$
   V(\mathbf q_m)=\sum_{i=1}^D\lambda_i(\mathbf p_i^\top\mathbf q_m)^2.
   $$

   모든 선택 축에 대해 더하고 합의 순서를 바꾸면 괄호 안이 $w_i$예요.

   $$
   \sum_{m=1}^M V(\mathbf q_m)=\sum_{i=1}^D\lambda_i\left[\sum_{m=1}^M(\mathbf p_i^\top\mathbf q_m)^2\right]=\sum_{i=1}^D\lambda_i w_i.
   $$
3. **상위 고유축 선택과 비교해요.** $\sum_iw_i=M$을 앞뒤로 나누어 옮기면, 앞쪽에서 비운 가중치와 뒤쪽에 둔 가중치가 같아요.

   $$
   \sum_{i=1}^M(1-w_i)=M-\sum_{i=1}^M w_i=\sum_{i=M+1}^D w_i.
   $$

   상위 $M$축을 모두 담을 때의 분산에서 임의 선택의 분산을 빼요. 앞쪽에서는 $\lambda_i\ge\lambda_M$, 뒤쪽에서는 $\lambda_i\le\lambda_M$이고 각 가중치는 음수가 아니에요.

   $$
   \begin{aligned}\sum_{i=1}^M\lambda_i-\sum_{i=1}^D\lambda_iw_i&=\sum_{i=1}^M\lambda_i(1-w_i)-\sum_{i=M+1}^D\lambda_iw_i\\&\ge\lambda_M\left[\sum_{i=1}^M(1-w_i)-\sum_{i=M+1}^D w_i\right]\\&=0.\end{aligned}
   $$

따라서 앞 $M$개의 고유방향에 가중치를 1씩 두는 선택이 전체 보존 분산도 최대로 만들어요. $M=D$라면 뒤쪽 합은 빈 합인 0이고 모든 방향을 보존해요.

</details>

상한 도달과 둘째 축 직교 제약을 유도하고, 각도에 따른 남긴 분산과 버린 오차의 분할을 [고유기저 가중평균과 주성분 선택 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_03_%EA%B3%A0%EC%9C%A0%EA%B8%B0%EC%A0%80_%EA%B0%80%EC%A4%91%ED%8F%89%EA%B7%A0%EA%B3%BC_%EC%A3%BC%EC%84%B1%EB%B6%84_%EC%84%A0%ED%83%9D.html)에서 비교해 보세요.

**교수님 말씀**

> “그러면 b를 어떻게 선택하면 λ1이 만들어질까? 그게 optimal이잖아.”

상한을 먼저 잡고, 그 상한을 실제로 만드는 후보를 대입해 최댓값을 확정해요.

남길 축 $M$개를 정했다면, 각 표본에서 어떤 숫자 $M$개를 읽어야 원래 점에 가장 가깝게 복원할 수 있을까요?

**페이지 요약**

고른 축과 직교하는 단위축 중 남은 가장 큰 고윳값의 고유벡터 $\mathbf p_k$를 차례로 고르면 보존 분산 $\sum_{i=1}^M\lambda_i$가 최대가 돼요.

*용어*

- **직교 제약** — 이미 고른 축의 좌표를 0으로 두는 조건이에요.
- **고윳값 중복** — 선택 경계의 고윳값이 같으면 같은 최댓값을 내는 축 조합이 여러 개예요.

*핵심 식*

- 남은 후보의 상한

  $$
  V(\mathbf b)=\sum_{i=k}^D\lambda_i c_i^2\le\lambda_k
  $$
- 상한에 도달하는 방향

  $$
  \mathbf b_k=\mathbf p_k
  $$
- 최대 전체 보존 분산

  $$
  \sum_{i=1}^M\lambda_i
  $$

---

<a id="s1"></a>

## 사영과 복원

<a id="s1-projection"></a>

### 기저를 고정하고 좌표 구하기

*1104 수업 · L06 s5–7*

**쉽게 말하면**

길 위에서 길 밖의 점과 가장 가까운 곳을 찾고 싶어요.

![길 밖의 점에서 길에 수직선을 내려 가장 가까운 곳을 찾은 그림](figures_1104/fig-projection-foot.svg)

*길에 직각으로 내려가면 가장 가까운 곳에 닿아요.*

**정확히 말하면**

**직교 정규 기저 $\mathbf B\in\mathbb R^{D\times M}$을 고정하고 복원오차 $J_M$을 최소화하면, 최적 좌표는 내적 $\mathbf z_n=\mathbf B^\top\mathbf x_n$이고 복원값은 직교사영 $\tilde{\mathbf x}_n=\mathbf B\mathbf B^\top\mathbf x_n$이에요.**

**필수 조건.** 기저 열이 선형독립이면 정규방정식 해 $\mathbf z_n=(\mathbf B^\top\mathbf B)^{-1}\mathbf B^\top\mathbf x_n$이 유일하고, 직교 정규($\mathbf B^\top\mathbf B=\mathbf I_M$)일 때 역행렬이 사라져요.

<a id="s1-projection-objective"></a>

#### 1 / 4 복원오차와 변수 정하기

고정할 기저와 구할 좌표를 구분하고, 최소화할 평균 제곱 복원오차를 식으로 세워요. 앞 토픽에서 찾던 후보 방향 $\mathbf b$가 여기서는 이미 정한 **고정 축** $\mathbf b_m$이 되고, 새 미지수는 표본별 좌표 $\mathbf z_n$이에요.

$$
\mathbf x_n\in\mathbb R^D
$$

↳ **주어진 것**: 평균을 뺀 표본

$$
\mathbf B=[\mathbf b_1,\ldots,\mathbf b_M]\in\mathbb R^{D\times M}
$$

↳ **고정**: 모든 표본이 함께 쓰는 축

$$
\mathbf z_n\in\mathbb R^M
$$

↳ **구할 것**: 표본마다의 좌표

$$
\tilde{\mathbf x}_n=\mathbf B\mathbf z_n=z_{1n}\mathbf b_1+\cdots+z_{Mn}\mathbf b_M
$$

↳ 복원값: 좌표를 가중치로 축을 더해요

$$
J_M=\frac1N\sum_{n=1}^N\|\mathbf x_n-\tilde{\mathbf x}_n\|^2
$$

↳ 복원오차: 거리 제곱의 평균

**$\mathbf z_n$은 $n$번째 항에만 들어 있어** $\mathbf B$를 고정하면 표본별 최소화 $N$개로 분리돼요.

<a id="s1-projection-derivative"></a>

#### 2 / 4 좌표로 미분하기

오차 최소점의 필요조건($\partial J_M/\partial\mathbf z_n=\mathbf 0^\top$)을 쓰려고 연쇄법칙으로 미분을 구해요.

$$
\frac{\partial J_M}{\partial\tilde{\mathbf x}_n}=-\frac2N(\mathbf x_n-\tilde{\mathbf x}_n)^\top
$$

↳ $(x-a)^2$을 $a$로 미분한 것과 같은 꼴

<details><summary>[표기] 행벡터 미분 차원</summary>

스칼라 $J_M$을 $D\times 1$ 열벡터 $\tilde{\mathbf x}_n$으로 미분한 결과는 $1\times D$ 행벡터예요.

</details>

$$
\frac{\partial\tilde{\mathbf x}_n}{\partial\mathbf z_n}=\mathbf B
$$

↳ $\tilde{\mathbf x}_n=\mathbf B\mathbf z_n$, $D\times M$ 야코비안

$$
\frac{\partial J_M}{\partial\mathbf z_n}=-\frac2N(\mathbf x_n-\tilde{\mathbf x}_n)^\top\textcolor{#3182f6}{\mathbf B}
$$

↳ 연쇄법칙: $(1\times D)(D\times M)=1\times M$

<details><summary>[표기] 성분별 식과의 대응</summary>

마지막 $\mathbf B$ 대신 $i$번째 열 $\mathbf b_i$만 곱하면 $i$번째 좌표 $z_{in}$에 대한 편미분이에요.

</details>

<a id="s1-projection-coordinates"></a>

#### 3 / 4 정규방정식에서 좌표 구하기

행벡터 미분을 $\mathbf 0_{1\times M}$으로 놓고 양변을 전치해 열벡터 $\mathbf z_n$에 대해 풀어요.

$$
(\mathbf x_n-\textcolor{#3182f6}{\mathbf B\mathbf z_n})^\top\mathbf B=\mathbf 0_{1\times M}
$$

↳ 미분=0, $-2/N$ 제거, $\tilde{\mathbf x}_n$ 대입

$$
\mathbf x_n^\top\mathbf B-\textcolor{#3182f6}{\mathbf z_n^\top\mathbf B^\top}\mathbf B=\mathbf 0_{1\times M}
$$

↳ 전치 분배: 곱의 순서가 뒤집혀요

$$
\mathbf z_n^\top\mathbf B^\top\mathbf B=\mathbf x_n^\top\mathbf B
$$

↳ 둘째 항을 이항

$$
\textcolor{#3182f6}{\mathbf B^\top\mathbf B\,\mathbf z_n=\mathbf B^\top\mathbf x_n}
$$

↳ 양변 전치: 정규방정식(열벡터 식)

<details><summary>[왜?] 양변을 전치하는 이유</summary>

미지수 $\mathbf z_n$이 행벡터 $\mathbf z_n^\top$으로 누워 있어, 열벡터 방정식으로 세우기 위해 양변을 전치해요.

</details>

$$
\mathbf z_n=\textcolor{#3182f6}{(\mathbf B^\top\mathbf B)^{-1}}\mathbf B^\top\mathbf x_n
$$

↳ 열이 선형독립이면 $\mathbf B^\top\mathbf B$가 가역

<details><summary>[용어] 유사역행렬(pseudoinverse)</summary>

$\mathbf B^\dagger=(\mathbf B^\top\mathbf B)^{-1}\mathbf B^\top$를 $\mathbf B$의 유사역행렬이라 해요.

</details>

$$
\mathbf z_n=\mathbf B^\top\mathbf x_n,\qquad z_{in}=\mathbf b_i^\top\mathbf x_n
$$

↳ PCA 축은 직교 정규라 $\mathbf B^\top\mathbf B=\mathbf I_M$

<details><summary>[조건] 직교 정규일 때 역행렬이 사라지는 이유</summary>

$(\mathbf B^\top\mathbf B)_{ij}=\mathbf b_i^\top\mathbf b_j$라 대각은 $1$, 비대각은 $0$이 돼요. 축이 수직이 아니면 $(\mathbf B^\top\mathbf B)^{-1}$로 섞인 성분을 보정해야 해요.

</details>

**1028과의 기호 대응.** $M=1$이면 일반식은 [1028 직교사영](../../1028/정리노트_1028_PCA.html#s4-projection-recall)의 $\lambda^*=\frac{\mathbf b^\top\mathbf x_n}{\mathbf b^\top\mathbf b}$와 같은 식이고, 단위벡터라 분모가 1이 되어 $z_n=\mathbf b^\top\mathbf x_n$이에요. 1028의 계수 $\lambda^*$(여러 축이면 $\boldsymbol\lambda$)가 여기서는 $z_n$이고, 이 노트의 $\lambda_i$는 고윳값(축의 분산)이에요. 직교 정규가 아니면 $(\mathbf B^\top\mathbf B)^{-1}$ 보정이 필요하고(직교이기만 하면 축마다 $\|\mathbf b_i\|^2$로 나눔), 열이 종속이면 좌표는 유일하지 않지만 사영점은 하나예요.

<a id="s1-projection-residual"></a>

#### 4 / 4 복원과 잔차 확인하기

구한 좌표를 복원식에 넣고, 잔차가 남긴 모든 축과 수직인지 확인해요.

$$
\tilde{\mathbf x}_n=\mathbf B\mathbf B^\top\mathbf x_n
$$

↳ 좌표 $\mathbf z_n=\mathbf B^\top\mathbf x_n$을 복원식에 대입

$$
\mathbf B^\top(\mathbf x_n-\tilde{\mathbf x}_n)=\mathbf 0
$$

↳ 정규방정식 이항: 잔차는 모든 축과 수직

<details><summary>[용어] 직교사영(orthogonal projection)</summary>

원래 표본과 복원값의 차이 $\mathbf x_n-\tilde{\mathbf x}_n$이 잔차예요. 잔차가 부분공간의 모든 축에 수직이라 직교사영이라 불러요.

</details>

<details><summary>[검산] 앞의 네 점 중 $\mathbf x_3=(1,-1)^\top$의 가로축 사영</summary>

가로축 $\mathbf B=(1,0)^\top$에 사영하면 좌표 $z_3=1\cdot1+0\cdot(-1)=1$, 복원값 $\tilde{\mathbf x}_3=(1,0)^\top$, 잔차 $(0,-1)^\top$으로 가로축과 수직이에요.

</details>

##### 헷갈리기 쉬운 두 곱

$$
\mathbf B^\top\mathbf B=\mathbf I_M
$$

↳ $M\times M$: 조립했다가 다시 읽으면 같은 좌표

$$
\mathbf B\mathbf B^\top\ne\mathbf I_D\quad(M\lt D)
$$

↳ $D\times D$: 남긴 공간으로 보내는 사영행렬

<details><summary>[조건] $\tilde{\mathbf x}_n=\mathbf x_n$이 되는 경우</summary>

위 검산에서도 $(1,-1)$이 $(1,0)$으로 바뀌었어요. 표본이 처음부터 남긴 공간 안에 있을 때만 원래 벡터와 같아요.

</details>

단위벡터 내적에서 기저 행렬 B의 층별 내적 z = Bᵀx와 평면 사영 복원 x̃ = Bz로 확장되는 과정을 [내적에서 행렬 사영으로 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_%EB%82%B4%EC%A0%81%EC%97%90%EC%84%9C_%ED%96%89%EB%A0%AC_%EC%82%AC%EC%98%81%EC%9C%BC%EB%A1%9C.html)에서 직접 비교해 보세요.

**교수님 말씀**

평면의 점 $(6,8)$을 예로 들어 가로·세로 단위벡터와의 내적이 곧 좌표 $6, 8$임을 짚고, 새 직교 정규 축에서도 같은 원리로 좌표를 읽는다고 연결했어요.

같은 표본에서 남길 축을 바꾸면 복원오차는 실제로 얼마나 달라지고, 버린 축의 분산과는 어떤 관계가 있을까요?

**페이지 요약**

직교 정규 축을 고정하면 각 축과의 내적으로 좌표를 구하고, 그 좌표로 축을 가중합해 가장 가까운 점을 복원해요.

*용어*

- **직교사영(orthogonal projection)** — 잔차가 부분공간의 모든 축과 수직이 되는 가장 가까운 점을 찾는 연산.

*핵심 식*

- 선형독립인 일반 기저에서 좌표

  $$
  \mathbf z_n=(\mathbf B^\top\mathbf B)^{-1}\mathbf B^\top\mathbf x_n
  $$
- 직교 정규 기저에서 좌표

  $$
  \mathbf z_n=\mathbf B^\top\mathbf x_n,\qquad z_{in}=\mathbf b_i^\top\mathbf x_n
  $$
- 직교 정규 기저에서 복원

  $$
  \tilde{\mathbf x}_n=\mathbf B\mathbf B^\top\mathbf x_n
  $$

$\mathbf B^\top\mathbf B=\mathbf I_M$이지만, $M\lt D$일 때 $\mathbf B\mathbf B^\top$는 사영행렬이지 항등행렬이 아니에요. 열이 종속이면 좌표는 유일하지 않지만 사영점은 하나예요.

---

<a id="s1-discarded"></a>

### 버린 방향에서 복원오차 계산하기

*1104 수업 · L06 s8–10*

**쉽게 말하면**

가로로 얼마나 갔는지만 적어 두면, 원래 자리의 높이는 잃어버려요.

![남긴 거리를 가로선으로, 기록에서 빠진 높이를 세로선으로 나타낸 그림](figures_1104/fig-discarded-height.svg)

*가로로 간 거리는 그대로라서, 원래 자리와의 차이는 높이만큼이에요.*

**정확히 말하면**

**직교 정규 기저에서 평균 제곱 복원오차 $J_M$은 버린 축의 분산 합($\operatorname{tr}\mathbf S-\sum_{m=1}^M\mathbf b_m^\top\mathbf S\mathbf b_m$)과 같으며, 상위 $M$개 고유벡터를 남길 때 최소오차 $J_M^\star=\sum_{j=M+1}^D\lambda_j$를 얻어요.**

<details><summary>[예시 설정] 앞의 네 점에서 $M=1$ 축 비교</summary>

같은 네 점에 대해 $M=1$로 두고 남기는 축만 가로축에서 대각선 $\mathbf p_1$로 바꿔 비교해요.

</details>

| 남긴 축 | 보존 분산 | 네 점의 거리 제곱 | 평균 제곱오차 |
|---|---|---|---|
| 가로축 | 2 | 3, 3, 1, 1 | 2 |
| 대각선 $\mathbf p_1$ | 3 | 0, 0, 2, 2 | 1 |

**관찰에서 식으로.** 대각선을 남기면 표의 거리 제곱 $0,0,2,2$가 평균 복원오차에 들어가고, 보존 분산과 오차의 합이 항상 $4$로 일정해요.

$$
J_1=\frac14(0+0+2+2)=1.
$$

이 관계가 왜 항상 성립하는지 [직교사영](#s1-projection) $\tilde{\mathbf x}_n=\mathbf B\mathbf B^\top\mathbf x_n$에서 일반화해요.

<a id="s1-discarded-residual"></a>

#### 1 / 4 버린 축으로 잔차 쓰기

남긴 축에 수직인 축 $\mathbf b_{M+1},\ldots,\mathbf b_D$를 보태 직교여공간(orthogonal complement)을 만들고, 잔차가 버린 축 성분만 남는지 확인해요.

$$
\mathbf x_n=\underbrace{\sum_{m=1}^M(\mathbf b_m^\top\mathbf x_n)\mathbf b_m}_{\tilde{\mathbf x}_n}+\sum_{j=M+1}^D(\mathbf b_j^\top\mathbf x_n)\mathbf b_j
$$

↳ 전체 직교 정규 기저를 남긴 축과 버린 축으로 분할

<details><summary>[표기] 첫 합이 복원값인 이유</summary>

첫 합은 $\tilde{\mathbf x}_n=\mathbf B\mathbf B^\top\mathbf x_n$을 각 축 $\mathbf b_m$별로 풀어 쓴 식이에요.

</details>

$$
\mathbf x_n-\tilde{\mathbf x}_n=\sum_{j=M+1}^D(\mathbf b_j^\top\mathbf x_n)\mathbf b_j
$$

↳ 복원값을 빼면 버린 축 방향 성분만 남아요

<details><summary>[검산] 대각선 $\mathbf p_1$을 남겼을 때 $\mathbf x_3=(1,-1)^\top$의 잔차</summary>

$\mathbf x_3$은 $\mathbf p_1$과 수직인 $\mathbf p_2$ 방향에 있어 복원값이 $\mathbf 0$이고, 점 자체가 그대로 잔차가 돼요.

</details>

<a id="s1-discarded-squares"></a>

#### 2 / 4 제곱오차 전개하기

잔차 길이 제곱을 버린 좌표의 제곱합으로 바꿔 표본 평균을 취해요.

$$
\mathbf r_n=\sum_{j=M+1}^D a_{jn}\mathbf b_j,\qquad a_{jn}=\mathbf b_j^\top\mathbf x_n
$$

↳ 잔차와 버린 좌표의 임시 표기

$$
\|\mathbf r_n\|^2=\mathbf r_n^\top\mathbf r_n=\textcolor{#3182f6}{(a_{M+1}\mathbf b_{M+1}^\top+a_{M+2}\mathbf b_{M+2}^\top)(a_{M+1}\mathbf b_{M+1}+a_{M+2}\mathbf b_{M+2})}
$$

↳ 자기 내적, 버린 축이 2개라 두고 한 표본 안이라 $n$ 생략

$$
\hphantom{\|\mathbf r_n\|^2}=a_{M+1}^2\underbrace{\mathbf b_{M+1}^\top\mathbf b_{M+1}}_{1}+a_{M+1}a_{M+2}\underbrace{\mathbf b_{M+1}^\top\mathbf b_{M+2}}_{0}+a_{M+2}a_{M+1}\underbrace{\mathbf b_{M+2}^\top\mathbf b_{M+1}}_{0}+a_{M+2}^2\underbrace{\mathbf b_{M+2}^\top\mathbf b_{M+2}}_{1}
$$

↳ 네 항 전개: 다른 축 내적 0, 같은 축 1

<details><summary>[왜?] 교차항이 사라지는 근거</summary>

[방향 분산 계산](#s0-spectral-weights) 3단계와 마찬가지로 직교 정규 기저라 번호가 다른 축끼리의 내적이 0이 돼요.

</details>

$$
\hphantom{\|\mathbf r_n\|^2}=\textcolor{#3182f6}{a_{M+1}^2+a_{M+2}^2}
$$

↳ 교차항 두 개가 사라져요

$$
\|\mathbf r_n\|^2=\sum_{j=M+1}^D a_{jn}^2=\sum_{j=M+1}^D(\mathbf b_j^\top\mathbf x_n)^2
$$

↳ 버린 축이 $D-M$개일 때 일반화

$$
J_M=\frac1N\sum_{n=1}^N\sum_{j=M+1}^D(\mathbf b_j^\top\mathbf x_n)^2
$$

↳ 표본 $N$개에서 평균

<details><summary>[검산] $\mathbf x_3$의 버린 좌표 제곱 확인</summary>

버린 좌표가 $\mathbf p_2^\top\mathbf x_3=(1+1)/\sqrt2=\sqrt2$이므로 제곱하면 표의 거리 제곱 $2$가 나와요.

</details>

<a id="s1-discarded-variance"></a>

#### 3 / 4 방향별 분산으로 바꾸기

복원오차를 버린 축의 분산 합으로 읽고, 전체 분산 $\operatorname{tr}\mathbf S$가 축 선택과 무관하게 고정됨을 보여요.

$$
\frac1N\sum_{n=1}^N(\mathbf b_j^\top\mathbf x_n)^2=\mathbf b_j^\top\mathbf S\mathbf b_j
$$

↳ 합 순서를 바꾸면 안쪽은 [방향 분산](#s0-spectral-weights)

$$
J_M=\sum_{j=M+1}^D\mathbf b_j^\top\mathbf S\mathbf b_j
$$

↳ 복원오차는 버린 축의 분산 합

##### 남긴 분산과의 관계

$$
\sum_{j=1}^D(\mathbf b_j^\top\mathbf x_n)^2=\|\mathbf x_n\|^2
$$

↳ 2단계 계산을 전체 $D$개 축에 적용

$$
\sum_{j=1}^D\mathbf b_j^\top\mathbf S\mathbf b_j=\frac1N\sum_{n=1}^N\|\mathbf x_n\|^2
$$

↳ 표본 평균: 우변은 축 $\mathbf b_j$와 무관

$$
\hphantom{\sum_{j=1}^D\mathbf b_j^\top\mathbf S\mathbf b_j}=\sum_{d=1}^D S_{dd}=\operatorname{tr}\mathbf S
$$

↳ 성분으로 풀면 특성별 분산의 합

<details><summary>[용어] 트레이스(trace)</summary>

행렬의 대각 원소 합을 트레이스라 해요. 전체 분산 $\operatorname{tr}\mathbf S$는 어떤 직교 정규 기저를 써도 불변이에요.

</details>

$$
J_M=\operatorname{tr}\mathbf S-\sum_{m=1}^M\mathbf b_m^\top\mathbf S\mathbf b_m
$$

↳ 전체 분산을 남긴 축과 버린 축으로 분할

**$\operatorname{tr}\mathbf S$가 고정이라, 남긴 분산을 최대로 하는 축이 복원오차도 최소로 만들어요.**

<a id="s1-discarded-minimum"></a>

#### 4 / 4 최소오차를 고윳값으로 읽기

[상위 $M$개 고유벡터](#s0-top-directions)를 남길 때의 최소 복원오차를 버린 고윳값으로 계산해요.

$$
\mathbf b_j^\top\mathbf S\mathbf b_j=\lambda_j\mathbf b_j^\top\mathbf b_j=\lambda_j
$$

↳ 버린 고유축마다 $\mathbf S\mathbf b_j=\lambda_j\mathbf b_j$

$$
J_M^\star=\sum_{j=M+1}^D\lambda_j
$$

↳ 최소 복원오차는 버린 고윳값의 합

<details><summary>[검산] 네 점에서 $M=1$ 최소오차와 전체 분산</summary>

전체 분산은 $\operatorname{tr}\mathbf S=2+2=4$이고, $M=1$이면 버린 고윳값 $\lambda_2=1$만 남아 $J_1^\star=1$이에요.

</details>

**복원 순서.** 잔차를 버린 축 합으로 쓰고 → 직교성으로 제곱합을 풀고 → 합 순서를 바꿔 버린 축 분산 합으로 읽으면 $J_M^\star=\sum_{j=M+1}^D\lambda_j$가 바로 나와요.

남긴 축들의 사영 성분 x̃ = Bz와 버린 수직 축의 잔차 x − x̃가 피타고라스 등식을 이루는 모습을 [내적에서 행렬 사영으로 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_01_%EB%82%B4%EC%A0%81%EC%97%90%EC%84%9C_%ED%96%89%EB%A0%AC_%EC%82%AC%EC%98%81%EC%9C%BC%EB%A1%9C.html)의 평면 모드에서 확인해 보세요.

**교수님 말씀**

전체 에너지($\operatorname{tr}\mathbf S$)가 일정하므로 남기는 분산이 커질수록 잃는 오차가 작아진다고 두 관점을 하나로 연결했어요.

좌표를 2개로 줄이고 다시 복원하는 과정을 실제 784차원 손글씨 이미지에 적용하면 어떤 모습이 나올까요?

**페이지 요약**

직교 정규 축에서 평균 제곱 복원오차는 버린 축의 분산 합이며, 상위 $M$개 고유벡터를 남길 때 최소오차 $J_M^\star=\sum_{j=M+1}^D\lambda_j$를 얻어요.

*용어*

- **직교여공간(orthogonal complement)** — 남긴 부분공간의 모든 벡터에 수직인 벡터들의 공간.

*핵심 식*

- 전체 분산과 보존 분산의 차이

  $$
  J_M=\operatorname{tr}\mathbf S-\sum_{m=1}^M\mathbf b_m^\top\mathbf S\mathbf b_m
  $$
- 상위 축을 남겼을 때 최소 복원오차

  $$
  J_M^\star=\sum_{j=M+1}^D\lambda_j
  $$

---

<a id="s1-mnist"></a>

### MNIST에서 사영과 복원 읽기

*1104 수업 · L06 s11 · MML 예제 10.3–10.4*

**쉽게 말하면**

손글씨 한 장을 숫자 두 개로 요약하면 종이 위의 점 하나로 찍을 수 있어요.

![왼쪽의 두 손글씨를 각각 숫자 두 개로 요약해 오른쪽에 점 두 개로 나타낸 모식도](figures_1104/fig-digit-dots.svg)

*점이 모인 자리를 비교해 손글씨의 무리를 살펴봐요.*

**정확히 말하면**

**$28\times28$($784$차원) 손글씨 이미지를 상위 $M$개 주성분에 사영하면 $M$차원 좌표로 압축되고, 가중합 $\mathbf B\mathbf z_n$에 평균 이미지를 더해 $784$픽셀 이미지로 복원해요.**

**2차원 사영 시각화.** 중심화한 숫자 0과 1의 이미지 벡터 $\mathbf x_n\in\mathbb R^{784}$를 상위 두 주성분 $\mathbf b_1,\mathbf b_2$에 내적하면 평면 위의 점으로 찍혀요. 산점도에서 0과 1은 비교적 분리되되 일부 겹치며, 0의 무리가 1보다 더 넓게 퍼져요.

$$
\mathbf z_n=(\mathbf b_1^\top\mathbf x_n,\ \mathbf b_2^\top\mathbf x_n)^\top\in\mathbb R^2
$$

**복원과 $M$의 효과.** 숫자 8 이미지에 대해 $M=1,10,100,500$으로 늘려 복원하면 흐릿한 윤곽에서 필체 세부가 살아나고, $M=784$를 모두 쓰면 완전한 직교 정규 기저가 되어 원래 픽셀을 정확히 되찾아요.

**주의.** PCA는 숫자 라벨을 쓰지 않고 전체 분산만으로 축을 고르며(라벨은 시각화 색 구분에만 사용), $M$이 작아도 복원 벡터는 항상 $784$차원이에요.

**교수님 말씀**

두 축으로 줄여도 0과 1의 무리가 구분됨을 짚고, 목적에 따라 50개 등 남길 좌표 수 $M$을 조절할 수 있다고 설명했어요.

차원이 큰 데이터에서 공분산 행렬 $\mathbf S$를 직접 만들지 않고도 데이터 행렬에서 바로 같은 주성분 축을 구할 수 있을까요?

**페이지 요약**

784픽셀 이미지를 상위 주성분 내적 좌표로 압축해 분포를 읽고, 남긴 축의 가중합에 평균 이미지를 더해 784픽셀로 복원해요.

*용어*

- **두 주성분의 사영 좌표** — 산점도의 가로·세로를 정하는 두 내적.
- **복원 이미지** — 남긴 축의 가중합에 평균을 되돌려 얻은 784픽셀 이미지($M=784$이면 원본과 일치).

*핵심 식*

- 2차원 사영 좌표

  $$
  \mathbf z_n=(\mathbf b_1^\top\mathbf x_n,\ \mathbf b_2^\top\mathbf x_n)^\top\in\mathbb R^2
  $$

---

<a id="s2"></a>

## SVD와 실제 계산

<a id="s2-svd"></a>

### 데이터의 SVD에서 주성분 찾기

*1104 수업 · L06 s13*

**쉽게 말하면**

한 점씩 모아 만든 지도에서도 점들이 길게 늘어선 방향을 찾을 수 있어요.

![길게 늘어선 점 구름의 긴 방향을 잇는 선](figures_1104/fig-svd-cloud.svg)

*긴 방향을 먼저 고르면 점들의 퍼짐을 많이 담을 수 있어요.*

**정확히 말하면**

**중심화한 데이터 행렬 $\mathbf X\in\mathbb R^{D\times N}$을 특잇값 분해($\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$)하면, 공분산 $\mathbf S$를 직접 만들지 않고도 왼쪽 특이벡터 $\mathbf u_i$가 주성분 축이고 분산은 $\lambda_i=\sigma_i^2/N$임을 바로 얻어요.**

<a id="s2-svd-factorization"></a>

#### 1 / 3 데이터 행렬 분해하기

고유분해는 정방행렬 전용이므로, 직사각 데이터 행렬 $\mathbf X\in\mathbb R^{D\times N}$($\mathbf S=\mathbf X\mathbf X^\top/N$)을 입력 축과 출력 축이 짝을 이루는 SVD로 세 행렬로 나눠요.

$$
\mathbf X\mathbf V=\mathbf U\mathbf\Sigma\qquad(\mathbf X\mathbf v_i=\sigma_i\mathbf u_i)
$$

↳ 입력 축 $\mathbf v_i$를 $\mathbf X$에 넣으면 출력 축 $\mathbf u_i$로 $\sigma_i$배 늘어나요

$$
\mathbf X=\mathbf U\mathbf\Sigma\textcolor{#3182f6}{\mathbf V^\top}
$$

↳ 양변 오른쪽에 $\mathbf V^\top$ 곱해 정리($\mathbf V\mathbf V^\top=\mathbf I_N$)

<details><summary>[왜?] 순환 없이 임의의 행렬 X에서 X=UΣVᵀ가 성립하는 순서</summary>

결론식을 가정하지 않고 대칭·양의 준정부호 행렬 $\mathbf X^\top\mathbf X$에서 출발해요. 스펙트럼 정리로 $\mathbf X^\top\mathbf X$의 정규직교 고유벡터 $\mathbf v_1,\dots,\mathbf v_N$($\mathbf V$)과 고윳값 $\mu_i\ge 0$이 반드시 존재해요. 서로 다른 두 축을 $\mathbf X$에 통과시키면 $(\mathbf X\mathbf v_i)^\top(\mathbf X\mathbf v_j)=\mathbf v_i^\top(\mathbf X^\top\mathbf X\mathbf v_j)=\mu_j(\mathbf v_i^\top\mathbf v_j)=0$이라 출력 벡터들도 자동으로 직교하고, 길이는 $\|\mathbf X\mathbf v_i\|=\sqrt{\mu_i}=:\sigma_i$가 돼요. $\sigma_i\gt 0$인 출력 벡터를 단위길이로 정규화해 $\mathbf u_i:=\mathbf X\mathbf v_i/\sigma_i$로 두고(부족한 열은 직교 단위벡터로 채워 $\mathbf U$ 완성), $\mathbf X\mathbf v_i=\sigma_i\mathbf u_i$를 열로 모으면 $\mathbf X\mathbf V=\mathbf U\mathbf\Sigma$가 먼저 도출돼요. 마지막에 양변 오른쪽에 $\mathbf V^\top$를 곱하면 $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$가 완성돼요.

</details>

| 행렬 | 크기 | 담긴 것 |
|---|---|---|
| $\mathbf U$ | $D\times D$ | 특성 공간의 정규직교 왼쪽 특이벡터 $\mathbf u_i$를 열로 세워 나열($\mathbf X\mathbf X^\top$ 고유벡터) |
| $\mathbf\Sigma$ | $D\times N$ | $(i,i)$ 대각에만 특잇값 $\sigma_i=\sqrt{\mu_i}$를 $\sigma_1\ge\sigma_2\ge\cdots\ge\sigma_r\ge 0$($r=\min(D,N)$) 순서로 넣고 나머지는 모두 $0$으로 채운 직사각 대각행렬 |
| $\mathbf V$ | $N\times N$ | 표본 공간의 정규직교 오른쪽 특이벡터 $\mathbf v_i$를 열로 세워 나열($\mathbf X^\top\mathbf X$ 고유벡터) |

$$
\mathbf\Sigma_{ij}=\begin{cases}\sigma_i&(i=j,\;1\le i\le\min(D,N))\\0&(i\ne j)\end{cases},\qquad \underbrace{\begin{bmatrix}\sigma_1&0&0\\0&\sigma_2&0\end{bmatrix}}_{D=2,\,N=3\;(D\lt N)},\quad \underbrace{\begin{bmatrix}\sigma_1&0\\0&\sigma_2\\0&0\end{bmatrix}}_{D=3,\,N=2\;(D\gt N)}
$$

↳ 직사각 행렬이라 대각에 최대 $\min(D,N)$개만 들어가고, 남는 행·열은 모두 $0$으로 채워요

<details><summary>[왜?] $\mathbf\Sigma$의 역할과 기호 주의</summary>

$\mathbf V^\top$와 $\mathbf U$는 길이를 바꾸지 않는 회전·반사(직교행렬)이고, $\mathbf\Sigma$만 축마다 길이를 $\sigma_i\ge0$배로 늘리거나 줄이는 **배율표**예요. 또 여기의 $\mathbf\Sigma$는 합기호($\sum$)나 공분산 행렬이 아니라 **SVD의 특잇값 행렬**이에요(이 노트에서 공분산은 $\mathbf S$로 써요).

</details>

$$
\mathbf U^\top\mathbf U=\mathbf I_D,\qquad \mathbf V^\top\mathbf V=\mathbf I_N
$$

↳ 열이 직교 정규인 정방행렬(고유기저 $\mathbf P$와 같은 성질)

**계산 경로 구분.** 손풀이에서는 $\mathbf X\mathbf X^\top$와 $\mathbf X^\top\mathbf X$ 중 크기가 작은 정방행렬을 고유분해해 한쪽 특이벡터와 $\sigma_i=\sqrt{\mu_i}$를 구하고, 반대쪽 벡터는 $\mathbf v_i=\frac{1}{\sigma_i}\mathbf X^\top\mathbf u_i$(또는 $\mathbf u_i=\frac{1}{\sigma_i}\mathbf X\mathbf v_i$)로 짝을 맞춰요. 반면 컴퓨터 라이브러리는 $\mathbf X\mathbf X^\top$를 실제로 곱하지 않고 $\mathbf X$에 직접 직교 변환을 반복해 $D\times D$ 메모리 부담과 제곱 시 생기는 수치 오차를 피해요.

<a id="s2-svd-covariance"></a>

#### 2 / 3 공분산 식에 대입하기

분해한 $\mathbf X$를 $\mathbf S=\mathbf X\mathbf X^\top/N$에 대입해 $\mathbf V$가 사라지는 모양을 확인해요.

$$
\mathbf X^\top=(\mathbf U\mathbf\Sigma\mathbf V^\top)^\top=\mathbf V\mathbf\Sigma^\top\mathbf U^\top
$$

↳ 곱을 전치하면 순서가 뒤집혀요

$$
\mathbf S=\frac1N\mathbf X\mathbf X^\top=\frac1N\mathbf U\mathbf\Sigma\textcolor{#3182f6}{\mathbf V^\top\mathbf V}\mathbf\Sigma^\top\mathbf U^\top
$$

↳ 출발식에 대입

$$
\mathbf S=\mathbf U\left(\frac{\mathbf\Sigma\mathbf\Sigma^\top}{N}\right)\mathbf U^\top
$$

↳ $\mathbf V^\top\mathbf V=\mathbf I_N$이라 $\mathbf V$가 사라져요

공분산 $\mathbf S$는 개별 표본 위치를 합쳐 분산으로 요약하므로 가운데에서 $\mathbf V^\top\mathbf V=\mathbf I_N$으로 사라지지만, 주성분 축 $\mathbf U$ 위로 사영한 표본 좌표 $\mathbf Z=\mathbf U^\top\mathbf X=\mathbf\Sigma\mathbf V^\top$ 안에는 $\mathbf V$가 정규화된 표본 위치로 그대로 남아요.

<a id="s2-svd-components"></a>

#### 3 / 3 주성분과 분산 읽기

정리한 식을 고유분해 $\mathbf S=\mathbf P\boldsymbol\Lambda\mathbf P^\top$와 나란히 놓고 축과 분산을 대응해요.

$$
D\lt N\;(2\times 3):\;\mathbf\Sigma\mathbf\Sigma^\top=\begin{bmatrix}\sigma_1^2&0\\0&\sigma_2^2\end{bmatrix},\qquad D\gt N\;(3\times 2):\;\mathbf\Sigma\mathbf\Sigma^\top=\begin{bmatrix}\sigma_1^2&0&0\\0&\sigma_2^2&0\\0&0&0\end{bmatrix}
$$

↳ $(D\times N)(N\times D)=D\times D$ 대각행렬: 대각에 $\sigma_i^2$가 놓이고, $D\gt N$이면 남는 대각은 $0$이에요

$$
\mathbf S=\mathbf P\boldsymbol\Lambda\mathbf P^\top\quad\longleftrightarrow\quad \mathbf S=\mathbf U\left(\frac{\mathbf\Sigma\mathbf\Sigma^\top}{N}\right)\mathbf U^\top
$$

↳ 둘 다 직교 정규 · 대각 · 전치의 곱

<details><summary>[왜?] 왼쪽 특이벡터가 주성분 축인 이유</summary>

두 분해의 구조가 같아 $\mathbf U$의 열 $\mathbf u_i$가 곧 $\mathbf S$의 고유벡터(주성분 방향)가 돼요.

</details>

$$
\lambda_i=\frac{\sigma_i^2}{N}
$$

↳ 가운데 대각 원소끼리 맞대요

**왼쪽 특이벡터 $\mathbf u_i$가 주성분 축이고, 축의 분산은 특잇값 제곱을 표본 수로 나눈 $\sigma_i^2/N$이에요.**

| 비교 항목 | PCA (공분산 고유분해) | SVD (데이터 행렬 분해) | 대응 관계 |
|---|---|---|---|
| 분해 대상 | 공분산 $\mathbf S=\frac{1}{N}\mathbf X\mathbf X^\top$ ($D\times D$ 대칭) | 중심화 데이터 $\mathbf X$ ($D\times N$ 직사각) | $\mathbf S=\frac{1}{N}\mathbf X\mathbf X^\top$ |
| 적용 범위 | 대칭 정방행렬 ($\mathbf S$) | 모든 행렬 (정방·직사각 무관, 항상 존재) | 고유분해를 일반 행렬로 확장 |
| 먼저 도출되는 식 | $\mathbf S\mathbf P=\mathbf P\boldsymbol\Lambda$ ($\mathbf S\mathbf p_i=\lambda_i\mathbf p_i$) | $\mathbf X\mathbf V=\mathbf U\mathbf\Sigma$ ($\mathbf X\mathbf v_i=\sigma_i\mathbf u_i$) | 같은 축 유지 대 입력축에서 출력축 |
| 최종 분해 식 | $\mathbf S=\mathbf P\boldsymbol\Lambda\mathbf P^\top$ | $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$ | $\mathbf S=\mathbf U(\mathbf\Sigma\mathbf\Sigma^\top/N)\mathbf U^\top$ |
| 주성분 축 행렬 | $\mathbf P$ ($\mathbf S$ 고유벡터를 열로 세움) | $\mathbf U$ ($\mathbf X\mathbf X^\top$ 고유벡터를 열로 세움) | $\mathbf P\leftrightarrow\mathbf U$ (부호·중복축 제외 동일) |
| 대각 스케일 | $\boldsymbol\Lambda$ ($D\times D$, 대각에 분산 $\lambda_i$) | $\mathbf\Sigma$ ($D\times N$, 대각에 특잇값 $\sigma_i=\sqrt{\mu_i}$, 남는 행·열은 $0$) | $\boldsymbol\Lambda=\mathbf\Sigma\mathbf\Sigma^\top/N$ |
| 축별 분산 | $\lambda_i$ (바로 분산) | $\sigma_i$ (데이터 길이 스케일, $\sigma_i^2$는 제곱합) | $\lambda_i=\sigma_i^2/N$ |
| 표본 좌표 ($\mathbf Z$)와 $\mathbf V$ | $\mathbf Z=\mathbf P^\top\mathbf X$ (축을 구한 뒤 직접 곱함) | $\mathbf Z=\mathbf U^\top\mathbf X=\mathbf\Sigma\mathbf V^\top$ ($\mathbf V$는 정규화된 표본 위치) | $\mathbf V$는 좌표에 남고 $\mathbf S$에서 $\mathbf V^\top\mathbf V=\mathbf I_N$으로 소거 |
| 컴퓨터 계산 특징 | 개념이 직관적 | $D\times D$ 공분산 행렬을 안 만들어 메모리 절약 · 제곱 오차 없이 수치 정밀도 우수 | 실무 라이브러리는 SVD를 기본 사용 |

**분산 식 1대1 비교.** $\mathbf X$에는 아직 $1/N$이 들어 있지 않아 $\sigma_i^2$는 분산에 $N$이 곱해진 제곱합(Sum of Squares)이에요.

| 구분 | PCA (공분산 행렬 $\mathbf S$) | SVD (데이터 행렬 $\mathbf X$) |
|---|---|---|
| 분해하는 행렬 | $\mathbf S=\frac{1}{N}\mathbf X\mathbf X^\top$ (이미 $N$으로 나눔) | $\mathbf X$ (아직 $N$으로 안 나눔) |
| 행렬 식 | $\lambda_i=\mathbf u_i^\top\mathbf S\mathbf u_i=\mathbf u_i^\top\left(\frac{1}{N}\mathbf X\mathbf X^\top\right)\mathbf u_i$ | $\sigma_i^2=\mathbf u_i^\top(\mathbf X\mathbf X^\top)\mathbf u_i=\lVert\mathbf X^\top\mathbf u_i\rVert^2$ |
| 합($\Sigma$)으로 풀면 | $\lambda_i=\frac{1}{N}\sum_{n=1}^{N}(\mathbf u_i^\top\mathbf x_n)^2$ | $\sigma_i^2=\sum_{n=1}^{N}(\mathbf u_i^\top\mathbf x_n)^2$ |
| 통계적 의미 | 제곱의 **평균** (= 분산) | 제곱의 **합** ($N\times$분산) |

그래서 분산 값 자체가 필요할 때만 $\lambda_i=\sigma_i^2/N$으로 나누면 되고, 주성분 순서나 설명 분산 비율($\frac{\lambda_i}{\sum_j\lambda_j}=\frac{\sigma_i^2}{\sum_j\sigma_j^2}$)을 볼 때는 $N$이 약분돼 그대로 같아요.

**주의.** $\mathbf X$는 반드시 평균을 뺀 중심화 데이터여야 $\mathbf X\mathbf X^\top/N=\mathbf S$가 성립해요. $\mathbf\Sigma$ 대각에는 $\mathbf X\mathbf X^\top$의 고윳값 $\mu_i$ 자체가 아니라 제곱근 $\sigma_i=\sqrt{\mu_i}$가 들어가고, $N\lt D$이면 특잇값은 $N$개뿐이라 나머지 방향의 분산은 $0$이에요. 고유분해와 SVD의 축은 부호가 반대일 수 있고, 중복 고윳값 공간에서는 축을 다르게 고를 수 있어요.

<details><summary>[검산] 앞의 네 점 데이터 행렬에서 특잇값과 분산 확인</summary>

네 점을 열로 모은 $\mathbf X$의 특잇값 제곱은 $12$와 $4$이고, $N=4$로 나누면 공분산 고윳값 $12/4=3$과 $4/4=1$을 되찾아요.

</details>

<details><summary>[검산] 2×3 중심화 행렬로 U, Σ, V 직접 구해 보기</summary>

중심화 데이터 $\mathbf X=\begin{bmatrix}4&-2&-2\\2&-4&2\end{bmatrix}$($D=2, N=3$)에서 작은 정방행렬 $\mathbf X\mathbf X^\top=\begin{bmatrix}24&12\\12&24\end{bmatrix}$의 고윳값은 $\mu_1=36, \mu_2=12$예요. 루트를 씌운 특잇값은 $\sigma_1=6, \sigma_2=2\sqrt3$이므로 $\mathbf\Sigma=\begin{bmatrix}6&0&0\\0&2\sqrt3&0\end{bmatrix}$이고, 정규직교 고유벡터를 열로 세우면 $\mathbf U=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$이에요. 반대쪽 특이벡터는 $\mathbf v_1=\frac{1}{6}\mathbf X^\top\mathbf u_1=\frac{1}{\sqrt2}[1,-1,0]^\top$, $\mathbf v_2=\frac{1}{2\sqrt3}\mathbf X^\top\mathbf u_2=\frac{1}{\sqrt6}[1,1,-2]^\top$이고 두 벡터와 직교하는 단위벡터 $\mathbf v_3=\frac{1}{\sqrt3}[1,1,1]^\top$로 $\mathbf V$를 채워요. 검산하면 $\mathbf U\mathbf\Sigma\mathbf V^\top=\mathbf X$이며, 각 축의 분산은 $\lambda_1=36/3=12$, $\lambda_2=12/3=4$로 공분산 $\mathbf S=\mathbf X\mathbf X^\top/3=\begin{bmatrix}8&4\\4&8\end{bmatrix}$의 고윳값과 일치해요.

</details>

작은 그람 행렬에서 U·Σ를 구해 vᵢ를 짝짓고 영공간 열을 채우는 과정과 부호·전치 위반 반례를 [SVD 손풀이 짝짓기와 저랭크 근사 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_04_SVD_%EC%86%90%ED%92%80%EC%9D%B4_%EC%A7%9D%EC%A7%93%EA%B8%B0%EC%99%80_%EC%A0%80%EB%9E%AD%ED%81%AC_%EA%B7%BC%EC%82%AC.html)에서 직접 확인해 보세요.

직사각 행렬 X에서 X=UΣVᵀ가 성립하는 논리 순서, 손풀이 단계, 루트·중심화 전제 위반을 [SVD가 성립하는 순서와 PCA 대응 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_02_SVD%EA%B0%80_%EC%84%B1%EB%A6%BD%ED%95%98%EB%8A%94_%EC%88%9C%EC%84%9C%EC%99%80_PCA_%EB%8C%80%EC%9D%91.html)에서 차례대로 확인해 보세요.

**교수님 말씀**

> “$\mathbf{X}$를 그냥 놓고 singular value decomposition을 해도 똑같은 결과가 나온다.”

SVD로 찾은 성분 중 큰 것부터 $M$개만 남기면 데이터 행렬 전체를 어떻게 복원하고, 버린 오차는 얼마가 될까요?

**페이지 요약**

중심화 데이터 행렬 $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$의 왼쪽 특이벡터가 주성분 축이고, 각 축의 분산은 $\lambda_i=\sigma_i^2/N$이에요.

*핵심 식*

- 선행 관계와 SVD

  $$
  \mathbf X\mathbf V=\mathbf U\mathbf\Sigma\;\Longrightarrow\;\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top
  $$
- 공분산의 직교 분해

  $$
  \mathbf S=\mathbf U\left(\frac{\mathbf\Sigma\mathbf\Sigma^\top}{N}\right)\mathbf U^\top
  $$
- 축 분산과 표본 좌표

  $$
  \lambda_i=\frac{\sigma_i^2}{N},\qquad \mathbf Z=\mathbf U^\top\mathbf X=\mathbf\Sigma\mathbf V^\top
  $$

특잇값은 $\mathbf X\mathbf X^\top$ 고윳값의 제곱근($\sigma_i=\sqrt{\mu_i}$)이며, 제곱한 $\sigma_i^2$는 $N$개 표본의 제곱합($N\times$분산)이라 $N$으로 나눠야 분산이에요. 중심화 조건이 필요하고 부호나 중복 고윳값 공간의 축은 다르게 고를 수 있어요.

---

<a id="s2-low-rank"></a>

### 작은 행렬 두 개로 데이터 복원하기

*1104 수업 · L06 s14*

**쉽게 말하면**

같은 하트에서 SVD 성분을 몇 개 남겨야 모양이 돌아올까요? 성분 수만 바꿔 오른쪽 그림과 오차를 비교해 보세요.

<a id="widget-svd-image"></a>

#### 직접 해 보기: 남길 성분 수 바꾸기 *(정적 스냅샷 — 직접 조작은 HTML 버전)*

Serrano의 SVD 영상에 나온 6×7 하트예요. 특잇값이 큰 성분부터 선택한 개수만큼 더해 복원해요.

원본 픽셀에서 0은 흰색, 1은 검정이에요. 그림을 표시할 때만 값을 0과 1 사이로 잘라요. 오차는 자르기 전의 복원값과 원본을 픽셀마다 빼고, 제곱해 더한 값이에요.

![하트 원본과 성분 1개, 3개, 4개를 남겨 복원한 하트 비교](figures_1104/fig-svd-heart-comparison.svg)

*같은 하트를 1개, 3개, 4개 성분으로 복원한 결과예요.*

| 남긴 성분 수 | 픽셀 차이의 제곱합 |
|---|---|
| 0개 | 27.000 |
| 1개 | 4.534 |
| 2개 | 2.534 |
| 3개 | 0.534 |
| 4개 | 0.000 |

**정확히 말하면**

**SVD에서 큰 특잇값 $M$개($M\le\min(D,N)$)만 남기면 축 행렬 $\mathbf U_M$과 좌표 행렬 $\mathbf\Sigma_M\mathbf V_M^\top$의 곱 $\tilde{\mathbf X}_M=\sum_{i=1}^M\sigma_i\mathbf u_i\mathbf v_i^\top$으로 저랭크 근사하며, 전체 제곱오차는 버린 특잇값 제곱합 $\sum_{i\gt M}\sigma_i^2$이에요.**

**관찰에서 식으로.** 위 하트에서 $3$개 성분을 남기면 오차가 $0.534$ 남고, $4$개째에 오차가 $0$이 돼요. 픽셀 행렬 $\mathbf A$를 한 겹씩 $\sigma_i\mathbf u_i\mathbf v_i^\top$로 나누어 앞 $M$겹만 더하면 크기는 같고 랭크가 $M$ 이하인 **저랭크 근사** $\tilde{\mathbf A}_M$이 돼요.

같은 계산을 중심화 데이터 행렬 $\mathbf X\in\mathbb R^{D\times N}$(한 열 = 한 표본)에 적용해요. 출발식은 $\tilde{\mathbf X}_M=\mathbf B\mathbf B^\top\mathbf X$이며, $\mathbf B$에 [SVD](#s2-svd)의 상위 $M$개 왼쪽 특이벡터 $\mathbf U_M\in\mathbb R^{D\times M}$을 넣어요.

<a id="s2-low-rank-coordinates"></a>

#### 1 / 3 남길 좌표 구하기

모든 표본의 좌표 행렬 $\mathbf U_M^\top\mathbf X$를 SVD 조각으로 정리해요.

$$
\mathbf U_M^\top\mathbf X=\mathbf U_M^\top\textcolor{#3182f6}{\mathbf U\mathbf\Sigma\mathbf V^\top}
$$

↳ 전체 좌표 $\mathbf B^\top\mathbf X$에 SVD 대입

$$
\hphantom{\mathbf U_M^\top\mathbf X}=\textcolor{#3182f6}{(\mathbf U_M^\top\mathbf U)}\mathbf\Sigma\mathbf V^\top
$$

↳ 괄호는 첫 $M$개 행만 고르는 선택 행렬

<details><summary>[왜?] 첫 $M$개 행만 남는 이유</summary>

$(i,j)$ 칸이 $\mathbf u_i^\top\mathbf u_j$라 번호가 같을 때만 $1$이에요. 예: $M=2, D=3$이면 $\begin{bmatrix}1&0&0\\0&1&0\end{bmatrix}$이에요.

</details>

$$
\hphantom{\mathbf U_M^\top\mathbf X}=\textcolor{#3182f6}{\mathbf\Sigma_M\mathbf V_M^\top}\in\mathbb R^{M\times N}
$$

↳ $\mathbf\Sigma\mathbf V^\top$의 $i$번째 행은 $\sigma_i\mathbf v_i^\top$

<details><summary>[표기] $\mathbf\Sigma_M$과 $\mathbf V_M$</summary>

상위 $M$개 특잇값 대각행렬 $\mathbf\Sigma_M\in\mathbb R^{M\times M}$과 $\mathbf V$의 첫 $M$열 $\mathbf V_M\in\mathbb R^{N\times M}$이에요.

</details>

**이 행렬의 $n$번째 열이 $n$번째 표본의 압축 좌표 $M$개예요.**

<a id="s2-low-rank-reconstruction"></a>

#### 2 / 3 원래 크기로 복원하기

축 행렬과 좌표 행렬을 곱해 모든 표본을 원래 $D\times N$ 크기로 되돌려요.

![진한 두 겹을 남기고 흐린 한 겹을 빼는 그림](figures_1104/fig-rank-layers.svg)

$$
\tilde{\mathbf X}_M=\mathbf U_M\,\mathbf\Sigma_M\mathbf V_M^\top
$$

↳ 축($D\times M$) × 좌표($M\times N$) = $D\times N$

$$
\hphantom{\tilde{\mathbf X}_M}=\sum_{i=1}^M\sigma_i\mathbf u_i\mathbf v_i^\top
$$

↳ 겹으로 읽으면 외적 $M$장의 합

<details><summary>[표기] $i$번째 겹의 의미</summary>

$n$번째 표본의 $i$번째 좌표는 $\sigma_iv_{ni}$예요. $\sigma_i\mathbf u_i\mathbf v_i^\top$는 모든 표본의 이 좌표를 방향 $\mathbf u_i$에 곱해 나란히 놓은 한 겹이에요.

</details>

**압축 데이터는 축 행렬 $\mathbf U_M$과 좌표 행렬 $\mathbf\Sigma_M\mathbf V_M^\top$ 두 개로 보관하며, 특잇값이 큰 겹부터 남겨요.**

<a id="s2-low-rank-error"></a>

#### 3 / 3 버린 정보의 양 계산하기

버린 겹끼리의 직교성으로 하트와 데이터 행렬의 제곱오차가 버린 특잇값 제곱합임을 확인해요.

**하트 이미지의 직교 분해.** 원본에서 남긴 $M$겹을 빼면 $\mathbf A-\tilde{\mathbf A}_M=\sum_{i\gt M}\sigma_i\mathbf u_i\mathbf v_i^\top$만 남아요. 두 겹의 픽셀 곱 합(Frobenius 내적)은 $\langle\mathbf u_i\mathbf v_i^\top,\mathbf u_j\mathbf v_j^\top\rangle_F=(\mathbf u_i^\top\mathbf u_j)(\mathbf v_i^\top\mathbf v_j)$이므로 다른 겹끼리는 $0$, 같은 겹은 $1$이에요. 버린 겹이 둘($M=2$, 겹을 $\mathbf L_i=\mathbf u_i\mathbf v_i^\top$로 짧게 적음)일 때 네 항을 먼저 펼치면 교차항 두 개가 사라져요.

$$
\|\sigma_3\mathbf L_3+\sigma_4\mathbf L_4\|_F^2=\sigma_3^2\underbrace{\langle\mathbf L_3,\mathbf L_3\rangle_F}_{1}+\sigma_3\sigma_4\underbrace{\langle\mathbf L_3,\mathbf L_4\rangle_F}_{0}+\sigma_4\sigma_3\underbrace{\langle\mathbf L_4,\mathbf L_3\rangle_F}_{0}+\sigma_4^2\underbrace{\langle\mathbf L_4,\mathbf L_4\rangle_F}_{1}=\sigma_3^2+\sigma_4^2
$$

버린 겹이 몇 개든 같은 소거로 제곱 특잇값만 남아요.

$$
\|\mathbf A-\tilde{\mathbf A}_M\|_F^2=\sum_{i\gt M}\sigma_i^2.
$$

따라서 3겹을 남기면 버린 유일한 비영 특잇값 $\sigma_4\approx0.731$의 제곱인 약 $0.534$가 오차로 남고, 4겹을 모두 쓰면 오차는 $0$이에요. 데이터 행렬 $\mathbf X$에서도 표본당 평균 오차 $J_M^\star$에서 같은 결과를 얻어요.

$$
\|\mathbf X-\tilde{\mathbf X}_M\|_F^2=NJ_M^\star
$$

↳ 원소 차이 제곱의 합 = 표본별 오차의 합

<details><summary>[용어] Frobenius 노름의 제곱</summary>

행렬의 모든 원소 차이를 제곱해 더한 값으로, 평균 $J_M^\star$의 $N$배예요.

</details>

$$
\hphantom{\|\mathbf X-\tilde{\mathbf X}_M\|_F^2}=N\sum_{i\gt M}\textcolor{#3182f6}{\frac{\sigma_i^2}{N}}
$$

↳ [버린 방향](#s1-discarded)의 $J_M^\star=\sum_{i\gt M}\lambda_i$에 $\lambda_i=\sigma_i^2/N$ 대입

$$
\hphantom{\|\mathbf X-\tilde{\mathbf X}_M\|_F^2}=\sum_{i\gt M}\sigma_i^2
$$

↳ $N$이 약분돼요

**주의.** 상위 $M$겹은 랭크 $M$ 이하인 모든 행렬 중 Frobenius 오차가 가장 작고(에카르트–영 정리), $\mathbf X$의 원래 랭크가 $M$ 이하이면 오차 $0$으로 정확히 복원돼요.

<details><summary>[검산] 하트에서 2겹만 남겼을 때의 오차</summary>

세 번째 특잇값 $\sigma_3=\sqrt{2}$까지 버리므로 오차는 $\sigma_3^2+\sigma_4^2=2+0.534\approx2.534$로 위 표와 일치해요.

</details>

랭크-1 근사 행렬 조립과 버린 특잇값 제곱오차(σ₂²), 중심화 데이터의 PCA 분산 대응을 [SVD 손풀이 짝짓기와 저랭크 근사 실험](../%EC%9D%B8%ED%84%B0%EB%A0%89%ED%8B%B0%EB%B8%8C_04_SVD_%EC%86%90%ED%92%80%EC%9D%B4_%EC%A7%9D%EC%A7%93%EA%B8%B0%EC%99%80_%EC%A0%80%EB%9E%AD%ED%81%AC_%EA%B7%BC%EC%82%AC.html)의 단계별 조립 모드에서 비교해 보세요.

**꼭 기억해요**

> “low-rank matrix approximation이라는 것도 있는데 여러분 이게 요, 진짜 중요해요.”

지금까지는 평균을 이미 뺀 데이터로 계산했는데, 평균과 단위가 제각각인 실제 데이터에서는 앞뒤로 어떤 처리를 더해야 할까요?

**페이지 요약**

상위 $M$개 특이성분으로 만든 저랭크 근사 $\tilde{\mathbf X}_M=\mathbf U_M\mathbf\Sigma_M\mathbf V_M^\top$의 전체 제곱오차는 버린 특잇값 제곱합 $\sum_{i\gt M}\sigma_i^2$이에요.

*핵심 식*

- 전체 표본의 좌표

  $$
  \mathbf U_M^\top\mathbf X=\mathbf\Sigma_M\mathbf V_M^\top\in\mathbb R^{M\times N}
  $$
- 랭크 제한 복원 ($M\le\min(D,N)$)

  $$
  \tilde{\mathbf X}_M=\mathbf U_M\mathbf\Sigma_M\mathbf V_M^\top=\sum_{i=1}^M\sigma_i\mathbf u_i\mathbf v_i^\top
  $$
- 전체 샘플의 제곱오차

  $$
  \|\mathbf X-\tilde{\mathbf X}_M\|_F^2=NJ_M^\star=\sum_{i\gt M}\sigma_i^2
  $$

실제 랭크가 $M$ 이하이면 오차 없이 정확히 복원돼요.

---

<a id="s2-workflow"></a>

### PCA를 적용하고 원래 단위로 돌아가기

*1104 수업 · L06 s16–17*

**쉽게 말하면**

서로 다른 자로 잰 숫자를 비슷한 눈금에 놓아요. 짧게 적고 다시 펼친 다음 처음 쓰던 눈금으로 돌려요.

![눈금을 맞춘 뒤 짧게 적고 처음 눈금으로 복원하는 흐름](figures_1104/fig-workflow-scales.svg)

**정확히 말하면**

**실제 데이터는 평균을 빼고 필요하면 표준편차로 나눠($\mathbf y=\mathbf T^{-1}(\mathbf x^{\rm raw}-\boldsymbol\mu)$) PCA를 적용한 뒤, 복원값에 표준편차를 곱하고 평균을 더하는 역순($\tilde{\mathbf x}^{\rm raw}=\mathbf T\tilde{\mathbf y}+\boldsymbol\mu$)으로 원래 단위를 되찾아요.**

<a id="s2-workflow-preprocess"></a>

#### 1 / 3 평균과 눈금 맞추기

훈련 데이터의 평균을 빼고, 특성 단위가 다르면 표준편차로 눈금을 맞춰요.

$$
\mathbf x^{\rm raw}-\boldsymbol\mu
$$

↳ **중심화**: 훈련 데이터의 성분별 평균을 뺌

<details><summary>[왜?] 중심화가 필수인 이유</summary>

앞의 모든 PCA 식이 평균 $\mathbf 0$을 전제로 분산을 제곱의 평균으로 썼기 때문이에요.

</details>

$$
\mathbf y=\mathbf T^{-1}(\mathbf x^{\rm raw}-\boldsymbol\mu)
$$

↳ **선택 표준화**: 표준편차 대각행렬 $\mathbf T=\operatorname{diag}(s_1,\ldots,s_D)$로 나눔

<details><summary>[조건] 표준화가 필요한 경우와 성립 조건</summary>

특성 단위가 크게 다르면 숫자가 큰 특성이 분산을 독점해요. 나누려면 $s_d\gt0$이어야 하며 상수 특성은 미리 제외할 수 있어요.

</details>

<a id="s2-workflow-projection"></a>

#### 2 / 3 축을 고르고 압축·복원하기

전처리한 $\mathbf y$에 앞의 PCA 식을 그대로 적용해 인코더($\mathbf B^\top$)와 디코더($\mathbf B$)로 압축·복원해요.

$$
\mathbf B=[\mathbf p_1,\ldots,\mathbf p_M]
$$

↳ $\mathbf y$의 공분산에서 상위 고유벡터 $M$개 선택

$$
\mathbf z=\mathbf B^\top\mathbf y
$$

↳ 선형 인코더: $M$차원 좌표로 압축

$$
\tilde{\mathbf y}=\mathbf B\mathbf z
$$

↳ 선형 디코더: 다시 $D$차원으로 복원

<a id="s2-workflow-units"></a>

#### 3 / 3 원래 단위로 되돌리기

앞에서 한 전처리를 마지막 단계부터 거꾸로 되돌려요.

$$
\tilde{\mathbf x}^{\rm raw}=\mathbf T\tilde{\mathbf y}+\boldsymbol\mu
$$

↳ 역순 복원: 표준편차를 먼저 곱하고 평균을 나중에 더함

<details><summary>[왜?] 전처리와 반대 순서로 되돌리는 이유</summary>

평균을 뺀 뒤 표준편차로 나눴으므로 되돌릴 때는 표준편차를 먼저 곱하고 평균을 더해요. 중심화만 했다면 $\mathbf T=\mathbf I_D$예요.

</details>

**주의.** 새 샘플을 압축·복원할 때도 훈련 데이터에서 구한 같은 $\boldsymbol\mu, \mathbf T$를 써야 하며, 표준화 여부에 따라 분산 단위와 선택되는 축이 달라질 수 있어요.

**복원 순서.** 중심화($-\boldsymbol\mu$) → 표준화($\mathbf T^{-1}$) → 인코더($\mathbf B^\top$) → 디코더($\mathbf B$) → 역표준화($\mathbf T$) → 평균 복원($+\boldsymbol\mu$) 순서로 대칭을 이뤄요.

**교수님 말씀**

> “채널을 가장 적게 쓰면서 누가 누가 잘 $\mathbf X$라는 벡터를 복원할 수 있는가?”

오늘 다룬 분산 최대화, 복원오차, SVD, 전처리·역변환의 핵심 식을 한 표로 정리해 볼까요?

**페이지 요약**

중심화·표준화한 공간에서 사영과 복원을 수행한 뒤, 표준편차를 곱하고 평균을 더해 원래 단위로 되돌려요.

*핵심 식*

- 전처리

  $$
  \mathbf y=\mathbf T^{-1}(\mathbf x^{\rm raw}-\boldsymbol\mu)
  $$
- 인코더와 디코더

  $$
  \mathbf z=\mathbf B^\top\mathbf y,\qquad \tilde{\mathbf y}=\mathbf B\mathbf z
  $$
- 역변환

  $$
  \tilde{\mathbf x}^{\rm raw}=\mathbf T\tilde{\mathbf y}+\boldsymbol\mu
  $$

표준화에는 $s_d\gt0$이 필요하며, 새 샘플에도 훈련 데이터의 $\boldsymbol\mu, \mathbf T$를 그대로 써요.

---

<a id="s3"></a>

## 요약 · 예고

<a id="s3-cheatsheet"></a>

### 한 장 요약

| 하고 싶은 일 | 출발점과 결과 |
|---|---|
| 퍼짐을 보존하기 | 중심화한 데이터의 공분산 $\mathbf S=\mathbf X\mathbf X^\top/N$에서 상위 $M$개 정규직교 고유벡터로 $\mathbf B$를 구성해요. |
| 한 샘플을 압축하고 복원하기 | $\mathbf z_n=\mathbf B^\top\mathbf x_n$은 $M$차원 좌표예요. $\tilde{\mathbf x}_n=\mathbf B\mathbf z_n$은 $D$차원 복원이에요. |
| 훈련 평균 제곱오차 재기 | 상위 $M$개 방향을 남겼다면 버린 방향의 고윳값을 합해요. $J_M^\star=\sum_{i=M+1}^D\lambda_i$. |
| 공분산을 직접 분해하지 않고 계산하기 | $\mathbf X=\mathbf U\mathbf\Sigma\mathbf V^\top$에서 상위 왼쪽 특이벡터를 가져와요. $\lambda_i=\sigma_i^2/N$. |
| 원래 단위 복원하기 | 표준화한 데이터로 학습했다면 복원 벡터에 표준편차를 곱하고 평균을 더해요. |

---

<a id="s3-next"></a>

### 다음 시간 예고

- 다음 주 월요일 중간고사 문제 풀이
- 다음 주 수요일 밀도 추정
- 11월 중 PCA 실습 예정

---

<a id="s3-links"></a>

### 함께 보면 좋은 자료

- [1104 복습문제](../%EB%B3%B5%EC%8A%B5%EB%AC%B8%EC%A0%9C_1104_PCA_Part2-%EB%AC%B8%EC%A0%9C.pdf)
- [1102 정리노트에서 사영 분산 다시 보기](../../1102/정리노트_1102_PCA.html#s4-v1)

복습문제 10문항

- [문제지 PDF](../복습문제_1104_PCA_Part2-문제.pdf)
- [해설지 PDF](../복습문제_1104_PCA_Part2-답안.pdf)

---

출처는 정방철 교수님 강의자료 Lecture05–06, 1104 수업 전사, Deisenroth, Faisal, Ong의 *Mathematics for Machine Learning* 10장이에요.
