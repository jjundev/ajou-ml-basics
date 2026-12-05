# 고유기저 가중평균과 주성분 선택

## 대상과 연결 절
- 대상 날짜: `1104` (`복습노트/1104/정리노트_1104_PCA_Part2.html`)
- 연결 절: `s0-spectral-weights`(고유기저에서 방향 분산 계산하기), `s0-top-directions`(첫 번째부터 M번째까지 방향 고르기)
- 중복 점검:
  - `1104 인터렉티브_01_내적에서_행렬_사영으로.html`은 고정된 정규직교 기저 $\mathbf{B}$에 단일 벡터 $\mathbf{x}$를 사영($\mathbf{z}=\mathbf{B}^\top\mathbf{x}$, $\tilde{\mathbf{x}}=\mathbf{B}\mathbf{z}$)하는 기하와 피타고라스 잔차를 다룬다(`s1-projection`, `s1-discarded`).
  - `1102 인터렉티브_01_사영_분산과_첫_주성분.html`은 40개 점 구름의 사영선 회전($\theta$)으로 $V_1=\mathbf{b}_1^\top\mathbf{S}\mathbf{b}_1$의 최댓값을 관찰하는 v1 시뮬레이터이며, 1104 본 수업의 핵심 증명인 고유기저 전개, 교차항 소거, 전제 깨기(단위 길이·대칭성 위반), 상한 도달 확인, 직교 둘째 축 선택을 다루지 않는다.
  - 본 자료는 1104 수업 Part 02–06의 핵심 판단(출발 기저 선택 → 교차항 소거 → 상한 도달과 직교 제약 → 단위 길이·대칭성 전제 파손 → 불변량 $\sum c_i^2=1, \operatorname{tr}\mathbf{S}$ 대비 목표 $V=\lambda_1, J_1=\lambda_2$ 조율)을 세 모드로 연결한다.

## 손풀이의 선택과 실패 양상
1. **출발식·유도 (`derive`, `workbench`)**:
   - 기호 배역: 고정 행렬 $\mathbf{S}$(중심화 데이터의 대칭 공분산), 미지수(후보 방향) $\mathbf{b}$, 풀이용 기준축(도구) $\mathbf{p}_1,\mathbf{p}_2$($\mathbf{S}$의 정규직교 고유벡터).
   - 출발 슬롯: 후보 $\mathbf{b}$를 표준기저 $\mathbf{e}_1,\mathbf{e}_2$ 대신 고유기저 $c_1\mathbf{p}_1+c_2\mathbf{p}_2$로 펼쳐야 $\mathbf{S}\mathbf{p}_i=\lambda_i\mathbf{p}_i$로 행렬 곱이 스칼라 곱으로 바뀌고, $\|\mathbf{b}\|^2=c_1^2+c_2^2=1$을 걸어야 방향 길이에 따른 분산 뻥튀기를 막는다.
   - 학습자가 유혹받는 오답 분기와 실패 메커니즘:
     - 표준기저 전개($x_1\mathbf{e}_1+x_2\mathbf{e}_2$): $\mathbf{S}\mathbf{e}_1$이 숫자배가 아니라 비대각 교차항 $2S_{12}x_1x_2$가 그대로 남는다.
     - $\mathbf{S}$의 비대각 원소가 0이라고 가정하거나 $\mathbf{p}_1^\top\mathbf{S}\mathbf{p}_2=S_{12}$로 혼동: $S_{12}\neq 0$이지만 고유기저의 정규직교성($\mathbf{p}_1^\top\mathbf{p}_2=0$) 때문에 교차항이 사라진다.
     - 상한 $V(\mathbf{b})\le\lambda_1$만 보이고 최댓값 확정 생략: 상한은 천장일 뿐이므로 $c_1=\pm1, c_2=0$을 대입해 $\mathbf{b}_1=\pm\mathbf{p}_1$에서 등호가 실제로 성립함을 보여야 최댓값이다.
     - 직교 제약($c_1=0$) 없이 둘째 축 탐색: 다시 $\mathbf{p}_1$이 나와 같은 정보만 중복된다.
2. **전제 깨기 (`break`, `breaker`)**:
   - 전제 1: `단위벡터 길이 1 유지 (끄면: 길이 2배 확대)` → $\mathbf{b}=2\mathbf{p}_1$에서 $c_1^2+c_2^2=4\neq 1$, $V(2\mathbf{p}_1)=4\lambda_1 > \lambda_1$로 상한이 깨지지만 대칭 직교기저이므로 가중합 등식 $\mathbf{b}^\top\mathbf{S}\mathbf{b}=\lambda_1 c_1^2+\lambda_2 c_2^2$ 자체는 유지된다.
   - 전제 2: `대칭행렬과 직교 고유기저 유지 (끄면: 비대칭 전단 추가)` → 같은 고윳값($\lambda_1,\lambda_2$)을 가진 상삼각 비대칭 행렬 $\mathbf{M}$(사례 1: $\begin{bmatrix}3&4\\0&1\end{bmatrix}$, 사례 2: $\begin{bmatrix}6&10\\0&1\end{bmatrix}$)에서 고유벡터 $\mathbf{v}_1=(1,0)^\top, \mathbf{v}_2=\tfrac{1}{\sqrt5}(2,-1)^\top$가 비직교($\mathbf{v}_1^\top\mathbf{v}_2=2/\sqrt5\neq 0$). 단위벡터 $\mathbf{b}_0=\tfrac{1}{\sqrt2}(1,1)^\top$를 전개해도 $c_1^2+c_2^2=7\neq 1$이고 교차항(사례 1: $-12$, 사례 2: $-21$)이 살아남아 $\|\mathbf{b}_0\|=1$인데도 $\mathbf{b}_0^\top\mathbf{M}\mathbf{b}_0$가 $\lambda_1$을 초과한다(사례 1: $4>3$, 사례 2: $8.5>6$).
   - `branchTree`로 4가지 조합(정상 / 길이 2배 왜곡 / 비대칭 교차항 생존 / 복합 위반)의 실패 분기를 구분한다.
3. **분산·오차 조율 (`tune`, `tuner`)**:
   - 조작: 첫 고유축 $\mathbf{p}_1$과의 각도 $\phi\in[0^\circ, 90^\circ]$ (간격 $15^\circ$, 기본 $45^\circ$).
   - 캔버스와 1:1 연동되는 $D=2$ 펼침 수식: $V(\mathbf{b})=\lambda_1 c_1^2 + \lambda_2 c_2^2$와 $J_1(\mathbf{b})=\lambda_1 c_2^2 + \lambda_2 c_1^2$에 현재 수치 대입.
   - 불변량(항상 참): 가중치 제곱합 $c_1^2+c_2^2=1$, 전체 분산 합 $V(\mathbf{b})+J_1(\mathbf{b})=\operatorname{tr}\mathbf{S}=\lambda_1+\lambda_2$.
   - 조율 목표(기본 $45^\circ$ 미달성 → $0^\circ$ 달성): 첫 축 분산 최댓값 $V(\mathbf{b})=\lambda_1$, 최소 복원오차 $J_1(\mathbf{b})=\lambda_2$.

## 학습용 데이터와 출처
- 기본 사례 1 (`note4`): $\mathbf{S}=\begin{bmatrix}2&1\\1&2\end{bmatrix}$ ($\lambda_1=3, \lambda_2=1, \operatorname{tr}\mathbf{S}=4$, 1104 정리노트 네 점 $(\pm\sqrt3,\pm\sqrt3), (\pm1,\mp1)$). $\phi=45^\circ$가 가로축 $(1,0)^\top$으로 $c_1^2=c_2^2=\tfrac12, V=2, J_1=2$를 암산 검산할 수 있다.
- 사례 2 (`skew61`): $\mathbf{S}=\begin{bmatrix}5&2\\2&2\end{bmatrix}$ ($\lambda_1=6, \lambda_2=1, \operatorname{tr}\mathbf{S}=7$, 고유축 $\mathbf{p}_1=\tfrac{1}{\sqrt5}(2,1)^\top$, $\mathbf{p}_2=\tfrac{1}{\sqrt5}(-1,2)^\top$). 복습문제 원본 입력/정답을 그대로 복제하지 않은 독립 학습용 사례다.
- 출처: Lecture05 PDF s10·s19·s26–28, Lecture06 PDF s8–10, 1104 STT Part 02–07, 정리노트 1104 `s0-spectral-weights`·`s0-top-directions`·`s1-discarded`, MML 10.2–10.3절·정리 4.24(복습문제 P1·P10).
- 교과서 보충 표시: 비대칭 상삼각 행렬의 고유벡터 비직교 반례는 강의 대칭 조건의 필요성을 보여 주는 `(교과서 보충)` 실험이다.

## 독립 검산 기준
- `fractions.Fraction` 및 해석식으로 두 사례의 $\mathbf{S}$ 고유분해($\mathbf{S}\mathbf{p}_i=\lambda_i\mathbf{p}_i, \mathbf{p}_1^\top\mathbf{p}_2=0$), 모든 $\phi\in\{0,15,30,45,60,75,90\}$에서 $c_1^2+c_2^2=1$, $\mathbf{b}^\top\mathbf{S}\mathbf{b}=\lambda_1 c_1^2+\lambda_2 c_2^2$, $V(\mathbf{b})+J_1(\mathbf{b})=\operatorname{tr}\mathbf{S}$, 그리고 `break` 모드의 4가지 `(unit, sym)` 조합별 $c_1^2+c_2^2$, 제곱항 합($\lambda_1 c_1^2+\lambda_2 c_2^2$), 교차항, 실제 이차형식 $\mathbf{b}^\top\mathbf{M}\mathbf{b}$ 값을 독립 검산한다(오차 $<10^{-12}$).
