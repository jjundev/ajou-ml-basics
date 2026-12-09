# Lab 01 브리프: GMM 공분산과 EM S1–S3 단계별 실습

- **근거**: `강의노트/TA_Lecture_Introduction_to_Machine_Learning_Practice_EM.pdf` Drill #1 (pp. 5–14)
- **핵심 판단**:
  1. **EM 반복 추적 (`em_trace`)**: E-step(S2)에서는 모수 $(\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k, \pi_k)$를 고정하고 책임도 $r_{nk}$를 갱신하며, M-step(S3)에서는 책임도 $r_{nk}$를 고정하고 가중평균으로 모수를 갱신한다. 16개 점(`np.random.seed(181)`)에서 $\mathcal{L}$이 $-67.50 \to -36.51$(36회)로 단조 증가한다.
  2. **공분산 $\boldsymbol{\Sigma}$와 2D 타원 (`cov_tuner`)**: 대각 성분 $\mathrm{Var}(x_1), \mathrm{Var}(x_2)$는 축별 퍼짐, 비대각 성분 $\mathrm{Cov}(x_1,x_2)$는 타원의 기울기를 결정한다(p.7). `draw(ax, mu, Sig)`의 10/30/60/90% 높이 등고선 반지름은 $\sqrt{-2\ln \ell}$이다.
  3. **전제 깨기 (`premise_break`)**: $K=1$ 단일 가우시안(p.8, $\mathcal{L}=-49.51$), 비대각 공분산 0 강제, 균등 책임도($r_{nk}=0.5$) 고정이 어떻게 두 군집 분리와 우도 향상을 무너뜨리는지 반례로 확인한다.
  4. **수식 조립 (`em_workbench`)**: 베이즈 책임도 $r_{nk}$의 분자·분모와 M-step 가중평균 분모 $N_k$ vs 혼합비 분모 $N$을 구분해 조립한다.
- **독립 검산 기준**: Python으로 PDF 원본 코드 실행 결과와 `L_hist[0] = -67.50`, `L_hist[-1] = -36.51`, `One Gaussian L = -49.51`, `pi = [0.42, 0.58]`, `iter = 36`가 소수 둘째 자리까지 일치할 것.
