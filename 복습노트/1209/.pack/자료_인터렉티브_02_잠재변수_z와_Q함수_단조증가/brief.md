# Lab 02 브리프: 잠재변수 z와 Q 함수·로그우도 단조 증가

- **근거**: `강의노트/TA_Lecture_Introduction_to_Machine_Learning_Practice_EM.pdf` Drill #2 (pp. 15–18)
- **핵심 판단**:
  1. **잠재변수 z와 EM 수렴 (`latent_trace`)**: 3D 생성 과정($K=3, D=3, N=1500$, `seed=1`, p.15)의 실제 Colab 3D 산점도(완전 데이터 `(x, z)` vs 관측 데이터 `x`만)를 확인하고, `z` 공개 시 1-shot MLE(p.16) → `z` 숨김 시 E-step 사후확률과 $Q(\theta^{(t)}|\theta^{(t)}) = -12589.7 \le \mathcal{L}(\theta^{(t)}) = -11949.3$(p.17) → 45회 반복 수렴(`L_list`, `acc=96.7%`, `π=[0.487, 0.307, 0.206]`, p.18)까지 단계별로 추적한다.
  2. **Q 함수와 ELBO 하한 조율 (`q_bound_tuner`)**: 1D 2-성분 GMM에서 혼합비 $\pi_1$을 조율하며 $Q(\theta|\theta^{(t)}) \le B(\theta|\theta^{(t)}) = Q + H(r) \le \mathcal{L}(\theta)$ 부등식이 모든 점에서 성립하고, 기준점 $\theta=\theta^{(t)}$에서 접하며($\mathrm{KL}=0$), $\arg\max Q$로 이동할 때 $\mathcal{L}$이 단조 증가함을 확인한다.
  3. **전제 깨기 (`z_breaker`)**: $\log(\sum_k \pi_k \mathcal{N}_k)$를 $\sum_k \log(\pi_k \mathcal{N}_k)$로 오적용하거나 사후확률 $r_{nk}$ 대신 균등 분포 $q=0.5$를 쓰면 접점($\mathrm{KL}=0$)과 단조 증가 보장이 깨짐을 반례로 확인한다.
  4. **수식 조립 (`q_workbench`)**: 완전 로그우도 $\sum_n \sum_k z_{nk}\log(\pi_k \mathcal{N}_k)$의 숨겨진 원-핫 $z_{nk}$를 사후 기댓값 $r_{nk}$로 치환해 $Q$ 함수를 만들고 닫힌형 M-step을 도출한다.
- **독립 검산 기준**: Python으로 PDF 원본 코드 실행 결과 `Q0 = -12589.7`, `L0 = -11949.3`, `iter = 45`, `L_end = -7506.5`, `acc = 96.7%`와 1D ELBO 하한 `B = Q + H = L - KL` 항등식이 오차 $10^{-9}$ 이내로 일치할 것.
