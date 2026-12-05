# 브리프: SVD가 성립하는 순서와 PCA 대응

## 1. 학습 목표와 손풀이 판단
- **대상 수업**: 1104 PCA Part 2 (`정리노트_1104_PCA_Part2.md`의 `#s2-svd` — 데이터의 SVD에서 주성분 찾기)
- **핵심 질문**:
  1. $X = U\Sigma V^\top$를 가정하고 거꾸로 유도하는 순환논리 없이, 임의의 직사각 행렬 $X \in \mathbb{R}^{D\times N}$에서 **왜 $X = U\Sigma V^\top$가 반드시 성립하는가?**
  2. 작은 중심화 데이터 행렬 $X$에서 $XX^\top \to (\Sigma, U) \to V \to S$ **순서대로** 어떻게 손으로 SVD를 구하고 PCA 분산 $\lambda_i = \sigma_i^2 / N$과 연결하는가?
  3. **특잇값에 루트($\sqrt{\mu_i}$)를 씌우지 않거나**, **데이터 중심화(평균 $0$)를 하지 않았을 때** 어느 등호가 어떻게 깨지는가?

## 2. 모드 구성
1. **`derive` (`workbench` — 왜 성립할까)**:
   - 출발 슬롯: 직사각 행렬 $X$ 대신 대칭·양의 준정부호 행렬 $X^\top X$ 선택(스펙트럼 정리로 정규직교 고유벡터 $V$와 $\mu_i \ge 0$ 확보).
   - 4단계 비순환 유도:
     1) $(X\mathbf{v}_i)^\top(X\mathbf{v}_j) = \mathbf{v}_i^\top(X^\top X\mathbf{v}_j) = \mu_j(\mathbf{v}_i^\top\mathbf{v}_j) = 0$($i\ne j$)과 $\|X\mathbf{v}_i\| = \sqrt{\mu_i} =: \sigma_i$ 확인.
     2) $\sigma_i > 0$인 열에 대해 $\mathbf{u}_i := \frac{1}{\sigma_i} X\mathbf{v}_i$로 정규직교 $U$ 정의 ($X\mathbf{v}_i = \sigma_i \mathbf{u}_i$).
     3) $\sigma_i>0$ 열과 $\sigma_i=0$ 영열을 모은 $XV = U\Sigma$ 양변 오른쪽에 $V^\top$를 곱해 $X = U\Sigma V^\top$ 완성.
     4) 공분산 $S = \frac{1}{N}XX^\top$에 대입해 가운데 $V^\top V = I$를 소거하고 $\lambda_i = \sigma_i^2 / N$ 읽기.
   - 오답 보기: 직사각 $X$에 직접 고유분해 적용, $X\mathbf{v}_i = \mu_i\mathbf{v}_i$ 차원 충돌, $\mu_i$로 나누어 단위길이 위반, 왼쪽에 $V^\top$ 곱해 차원 충돌.
2. **`trace` (`trace` — 손풀이 순서)**:
   - 5단계 추적: `0: 중심화 X` → `1: XXᵀ와 고윳값 μᵢ` → `2: Σ(√μᵢ)와 U` → `3: V와 좌표 Z=ΣVᵀ` → `4: 공분산 S와 분산 λᵢ=σᵢ²/N`.
   - 각 단계에서 확정되어 고정되는 값(`frozen: true`)과 새로 갱신되는 값(`frozen: false`)을 대비하고, 2D 산점도·주성분 축과 해당 단계 행렬을 함께 표시.
3. **`break` (`breaker` — 전제 깨보기)**:
   - 조건 1 (`useRoot`): 특잇값에 루트 적용 vs $XX^\top$ 고윳값 $\mu_i$를 $\Sigma$에 그대로 대입.
   - 조건 2 (`centered`): 데이터 평균 $0$ 중심화 유지 vs 모든 점에 $(+2,+2)$ 이동 추가.
   - 깨지는 등호와 최소 반례, 실패 분기(`branchTree`)를 함께 확인.

## 3. 학습용 데이터 사례
- **사례 1 (`axis-4pt`, 기본)**: $D=2, N=4$ 중심화 행렬
  $$X = \begin{bmatrix} 2 & -2 & 2 & -2 \\ 1 & 1 & -1 & -1 \end{bmatrix}$$
  - $XX^\top = \begin{bmatrix} 16 & 0 \\ 0 & 4 \end{bmatrix}$, $\mu_1=16, \mu_2=4$, $\sigma_1=4, \sigma_2=2$, $\lambda_1=4, \lambda_2=1$
  - $U = I_2$, $\mathbf{v}_1 = \frac{1}{2}(1,-1,1,-1)^\top$, $\mathbf{v}_2 = \frac{1}{2}(1,1,-1,-1)^\top$ — 모든 수치가 암산 가능한 정수·단순 분수.
- **사례 2 (`diag-3pt`)**: $D=2, N=3$ 대각선 축 중심화 행렬
  $$X = \begin{bmatrix} 4 & -2 & -2 \\ 2 & -4 & 2 \end{bmatrix}$$
  - $XX^\top = \begin{bmatrix} 24 & 12 \\ 12 & 24 \end{bmatrix}$, $\mu_1=36, \mu_2=12$, $\sigma_1=6, \sigma_2=2\sqrt{3}$, $\lambda_1=12, \lambda_2=4$
  - $\mathbf{u}_1 = \frac{1}{\sqrt{2}}(1,1)^\top$, $\mathbf{u}_2 = \frac{1}{\sqrt{2}}(1,-1)^\top$, $\mathbf{v}_1 = \frac{1}{\sqrt{2}}(1,-1,0)^\top$, $\mathbf{v}_2 = \frac{1}{\sqrt{6}}(1,1,-2)^\top$.

## 4. 독립 검산 기준
- Python `fractions.Fraction` 및 `math.sqrt`로 두 사례 모두에 대해:
  1. 행 평균 $= 0$ (중심화) 확인
  2. $U^\top U = I_2$, $V^\top V = I_N$ 정규직교 확인
  3. $X\mathbf{v}_i = \sigma_i \mathbf{u}_i$, $X^\top \mathbf{u}_i = \sigma_i \mathbf{v}_i$ 확인
  4. $U\Sigma V^\top = X$ 및 $U(\Sigma\Sigma^\top/N)U^\top = S$ 확인
  5. `useRoot=false`일 때 복원 오차 및 $\sigma_1^2/N = \mu_1^2/N \ne \lambda_1$ 확인
  6. `centered=false`일 때 $\frac{1}{N}X_{\text{shift}}X_{\text{shift}}^\top = S + \bar{\mathbf{x}}\bar{\mathbf{x}}^\top \ne S$ 확인
