# 1202 SVM 마진 상한과 눈금 변환 브리프

## 손풀이의 선택
1. **두 점 상한과 경계 각도 (`bound`, `tuner`)**: 네 훈련 점의 제약을 모두 풀기 전에 가장 가까운 양성-음성 쌍 $\mathbf x_1=(1,3)^\top, \mathbf x_3=(-1,-1)^\top$의 두 제약만 더해 $b$를 소거하고 $2r \le \mathbf w^\top(\mathbf x_1-\mathbf x_3) \le \|\mathbf x_1-\mathbf x_3\| = 2\sqrt5$ 상한을 얻는다. 단위 법선 $\mathbf w$가 차벡터 방향($k=w_2/w_1=2$)일 때 상한 $\sqrt5$에 도달하며, 나머지 점($\mathbf x_2, \mathbf x_4$)이 이 띠 밖에 있어야 최댓값이 확정된다.
2. **점수 눈금 바꾸기 (`rescale`, `tuner`)**: Formulation 1의 $\max r$은 실제 물리적 거리를 키우는 작업인 반면, $(\mathbf w/c, b/c)$ 나눗셈은 경계 위치와 물리적 마진 거리를 그대로 둔 채 점수 이름표(눈금)만 $\pm 5 \to \pm 1$로 바꾸는 작업이다.
3. **$b$를 함께 나눠야 하는 이유 (`break_b`, `breaker`)**: $\mathbf w$만 5로 나누고 $b$를 그대로 두면 경계의 절편이 5배 이동해 양성 점 $\mathbf x_1$이 오분류된다.

## 오답이 성립하지 않는 이유
- 먼 쌍($\mathbf x_2, \mathbf x_4$)은 상한 $\sqrt{13}$을 주므로 타이트하지 않다.
- 나머지 점이 띠 안으로 들어오는 사례(`intruder`, $\mathbf x_2=(4,1)^\top$)에서는 가장 가까운 쌍이 여전히 $\mathbf x_1, \mathbf x_3$이지만 $H_0$에서 $\mathbf x_2$의 부호 점수가 $4/\sqrt5 < \sqrt5$라 상한 $\sqrt5$를 달성할 수 없다.
- $\mathbf w$만 5로 나누면 $g_{\text{bad}}(\mathbf x_1) = 7/5 - 2 = -3/5 < 0$으로 오분류된다.

## 근거
- 정리노트: `복습노트/1202/.pack/정리노트_1202_SVM_Part1.md` (`#s3-formulation-1`, `#s3-formulation-2`)
- 강의자료: L09 s12–16, 1202 수업 녹음 전사 (`STT/1202 머러기.md`)
- 교과서: MML Ch. 12.1–12.2

## 학습용 데이터
- `note4`: $\mathbf x_1=(1,3)^\top (+1)$, $\mathbf x_2=(3,3)^\top (+1)$, $\mathbf x_3=(-1,-1)^\top (-1)$, $\mathbf x_4=(-3,-1)^\top (-1)$
- `intruder`: $\mathbf x_1=(1,3)^\top (+1)$, $\mathbf x_2=(4,1)^\top (+1)$, $\mathbf x_3=(-1,-1)^\top (-1)$, $\mathbf x_4=(-3,-1)^\top (-1)$

## 독립 검산 기준
- Python `fractions.Fraction` / `math`로 `k in {0, 1, 2, 4}`(`note4`, `intruder`), `c in {1, 2.5, 5}`, `scale_b in {True, False}`의 법선 길이, 투영 반값, 4점 실제 마진, 물리적 마진, 절편, $\mathbf x_1$ 부호 점수를 대조한다.
