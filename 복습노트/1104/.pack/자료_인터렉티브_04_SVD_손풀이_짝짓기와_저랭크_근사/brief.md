# SVD 손풀이 짝짓기와 저랭크 근사

## 대상과 연결 절
- 대상 날짜: `1104` (`복습노트/1104/정리노트_1104_PCA_Part2.html`)
- 연결 절: `s2-svd`(데이터의 SVD에서 주성분 찾기), `s2-low-rank`(작은 행렬 두 개로 데이터 복원하기)
- 중복 점검:
  - `s2-low-rank`의 내장 위젯(`widget-svd-image`)은 6×7 하트 픽셀 이미지에서 남길 성분 수 $M=0\text{–}4$만 조절해 픽셀 근사 결과와 오차 수치만 보여 준다.
  - 본 자료는 1104 복습문제 10선 중 절반(P4·P5·P7·P8·P9)이 다루는 SVD 손풀이 판단—작은 그람 행렬 $\mathbf{A}\mathbf{A}^\top$ 선택, $\mathbf{v}_i=\mathbf{A}^\top\mathbf{u}_i/\sigma_i$ 부호 짝짓기, 영공간 벡터 보충, $\mathbf{V}^\top$ 전치 유지, 랭크-1 근사 오차 $\|\mathbf{A}-\mathbf{A}_1\|_F^2=\sigma_2^2$, 그리고 중심화 데이터 행렬 $\mathbf{X}$에서의 PCA 분산 대응 $\lambda_i=\sigma_i^2/N$—을 직접 조작·검산한다.

## 손풀이의 선택과 실패 양상
1. **손풀이 경로 (`derive`, `workbench`)**:
   - 기호 배역: 고정 입력 행렬 $\mathbf{A}\in\mathbb{R}^{2\times 3}$(또는 중심화 데이터 행렬 $\mathbf{X}\in\mathbb{R}^{2\times 4}$), 구할 분해 인자 $\mathbf{U},\mathbf{\Sigma},\mathbf{V}$($\mathbf{A}=\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top$), 계산용 도구인 작은 $2\times 2$ 대칭 그람 행렬 $\mathbf{A}\mathbf{A}^\top$.
   - 출발 슬롯: $\mathbf{A}\mathbf{A}^\top = \mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top)\mathbf{U}^\top$에서 왼쪽 직교행렬($\mathbf{U}$ vs $\mathbf{V}$)과 가운데 대각행렬($\mathbf{\Sigma}\mathbf{\Sigma}^\top$ vs $\mathbf{\Sigma}^\top\mathbf{\Sigma}$ vs $\mathbf{\Sigma}$)의 차원·제곱을 맞춘다.
   - 학습자가 유혹받는 오답 분기와 실패 메커니즘:
     - $\mathbf{A}\mathbf{A}^\top$와 $\mathbf{A}^\top\mathbf{A}$의 고유벡터를 각자 구해 부호를 임의로 고름: 두 그람 행렬의 고유방정식은 모두 맞지만 $\mathbf{A}\mathbf{v}_1=-\sigma_1\mathbf{u}_1$로 부호가 어긋나 $\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top\neq\mathbf{A}$가 된다.
     - $\mathbf{v}_i=\mathbf{A}\mathbf{u}_i/\sigma_i$로 전치 누락: $(2\times N)(2\times 1)$은 행렬 곱 차원 자체가 맞지 않는다.
     - 특잇값이 없는 열($\mathbf{v}_3$)을 $\mathbf{A}^\top\mathbf{u}_3/0$으로 계산하려 하거나 영벡터 $\mathbf{0}$으로 채움: 0 나눗셈 불능 또는 $\mathbf{V}^\top\mathbf{V}\neq\mathbf{I}$로 직교성이 깨진다.
     - 랭크-1 제곱오차를 $\sigma_2$로 읽거나 $\sigma_1^2-\sigma_2^2$로 혼동: Frobenius 노름 제곱은 버린 겹의 원소 제곱합이므로 정확히 $\sigma_2^2$(중심화 데이터면 $N\lambda_2=\sigma_2^2$)이다.
2. **복원 전제 깨기 (`break`, `breaker`)**:
   - 전제 1: `u₁·v₁ 부호 짝짓기 유지 (끄면: v₁ 부호만 단독 반전)` → $\mathbf{A}\mathbf{A}^\top = \mathbf{U}(\mathbf{\Sigma}\mathbf{\Sigma}^\top)\mathbf{U}^\top$는 여전히 참이지만 $\mathbf{A}\mathbf{v}_1 = -\sigma_1\mathbf{u}_1 \neq \sigma_1\mathbf{u}_1$이 되고 첫 겹이 뒤집혀 복원 오차 $\|\mathbf{A}-\hat{\mathbf{A}}\|_F^2 = 4\sigma_1^2$(사례 1: $144$, 사례 2: $64$)가 발생한다.
   - 전제 2: `우변에 Vᵀ 전치 유지 (끄면: V를 전치 없이 곱함)` → $\mathbf{V}$가 비대칭 직교행렬이므로 $\mathbf{U}\mathbf{\Sigma}\mathbf{V}\neq\mathbf{A}$가 되어 복원 오차(사례 1: $18$, 사례 2: $20$)가 생긴다.
   - `branchTree`로 4가지 조합(정상 복원 / 부호 불일치 / 전치 누락 / 복합 오류)을 구분한다.
3. **단계별 조립 (`trace`, `trace`)**:
   - 5단계: `출발(A 확인)` → `1. AAᵀ 고유분해(U, Σ 확정)` → `2. 짝짓기(v₁, v₂ 계산)` → `3. 영공간 보충(V 완성)` → `4. 랭크-1 겹과 오차(A₁, σ₂²)`.
   - 매 단계에서 고정된 인자(`frozen: true`)와 새로 갱신된 인자(`frozen: false`)를 분리해 보여 주고, `matrixView`와 `plot2d`(특잇값 제곱 에너지 분해 및 중심화 데이터 사영 기하)를 연동한다.

## 학습용 데이터와 출처
- 기본 사례 1 (`rect2x3`): $\mathbf{A}=\begin{bmatrix}4&2&4\\2&-2&-1\end{bmatrix}\in\mathbb{R}^{2\times 3}$. $\mathbf{A}\mathbf{A}^\top=\operatorname{diag}(36,9)$, $\sigma_1=6, \sigma_2=3$, $\mathbf{U}=\mathbf{I}_2$, $\mathbf{v}_1=\tfrac13(2,1,2)^\top$, $\mathbf{v}_2=\tfrac13(2,-2,-1)^\top$, $\mathbf{v}_3=\tfrac13(1,2,-2)^\top$. 모든 성분이 정수 또는 분모 3인 유리수라 무리수 없이 즉시 암산 검산할 수 있으며, $\mathbf{V}\neq\mathbf{V}^\top$이다.
- 사례 2 (`centered2x4`): $\mathbf{X}=\begin{bmatrix}2&-2&1&-1\\2&-2&-1&1\end{bmatrix}\in\mathbb{R}^{2\times 4}$ (행 평균 $0$, $N=4$). $\mathbf{X}\mathbf{X}^\top=\begin{bmatrix}10&6\\6&10\end{bmatrix}$, $\sigma_1=4, \sigma_2=2$, PCA 공분산 $\mathbf{S}=\tfrac14\mathbf{X}\mathbf{X}^\top$, $\lambda_1=\sigma_1^2/4=4, \lambda_2=\sigma_2^2/4=1$, $\mathbf{X}_1=\begin{bmatrix}2&-2&0&0\\2&-2&0&0\end{bmatrix}$, $\|\mathbf{X}-\mathbf{X}_1\|_F^2=4=\sigma_2^2$, $J_1^\star=1=\lambda_2$.
- 두 사례 모두 복습문제 P4·P7·P8·P9의 원행렬과 다른 독립 학습용 행렬이다.
- 출처: Lecture06 PDF s13–14, 1104 STT Part 07–08, 정리노트 1104 `s2-svd`·`s2-low-rank`, MML 4.5절·예제 4.13·4.15·연습문제 4.8–4.10(복습문제 P4·P5·P7·P8·P9).

## 독립 검산 기준
- Python `fractions.Fraction` 및 `math`로 두 사례의 $\mathbf{A}\mathbf{A}^\top$, $\mathbf{U}^\top\mathbf{U}=\mathbf{I}$, $\mathbf{V}^\top\mathbf{V}=\mathbf{I}$, $\mathbf{A}\mathbf{v}_i=\sigma_i\mathbf{u}_i$, 영공간 $\mathbf{A}\mathbf{v}_k=\mathbf{0}$, 완전 복원 $\mathbf{U}\mathbf{\Sigma}\mathbf{V}^\top=\mathbf{A}$, 랭크-1 근사 $\|\mathbf{A}-\mathbf{A}_1\|_F^2=\sigma_2^2$, PCA 분산 $\lambda_i=\sigma_i^2/N$, 그리고 `break` 모드의 4가지 `(pairSign, transposeV)` 조합별 $\hat{\mathbf{A}}$와 Frobenius 제곱오차($0, 144, 18, 90$ 및 $0, 64, 20, 52$)를 정확 검증한다.
