# 1116 EM_Algorithm — 2026-12-05 저작 규칙(459fa93, 556f7cc) 적용 체크리스트

- 기준: `.claude/skills/ml-problem-explain/references/authoring.md`, `verification.md`(12/05 개정), `ml-review-pack/references/learner-reasoning-patterns.md`(12/05 ①–⑨), `problem-solving-depth.md`, `vector-derivative-convention.md`. 예시 문체: `복습노트/1102/문제설명_1102_PCA.html`(556f7cc 수동 편집).
- 시작 상태 확인: 첫 build(`stage/92072d7b…`)의 HTML이 발행본 `복습노트/1116/문제설명_1116_EM_Algorithm.html`과 바이트 동일(diff 없음), `explanations/`도 발행 자료 `.pack/자료_문제설명_1116_EM_Algorithm/fragments`와 동일 → 복구할 수동 편집 없음.
- 편집 방식: 증분 편집. 답·기존 문장은 유지하고 새 규칙이 요구하는 문장·식 줄만 추가. 전체 diff: `evidence/redo1205_fragments.diff`.
- 새로 넣은 수치·기호 주장 검산: `evidence/redo1205_check_additions.py` → `redo1205_check_additions.txt`(16개 PASS). 기존 답 검산 재실행: `redo1205_check_p1_p8.txt`(ALL ASSERTIONS PASSED).

범례: **적용**(이번에 수정) / **기존 충족**(이미 규칙 충족, 수정 없음) / **해당 없음**(이유).

## P1 총 책임도로 혼합 가중치 갱신

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 한 줄 | 적용 | E-step이 나눈 몫(soft assignment)을 모은 $N_k$가 전체 7개 중 차지하는 비율로 비중을 다시 정하는 M-step이라는 상황 문단 추가 |
| 2 | recall 분기·기호 배역 | 적용 | 고정값 $N_k$, $N=7$ / 미지수 $\pi_k^{\text{new}}$ / 판정 기준 $\frac13$; (b) $\pi_k^{\text{new}}\gt\frac13$(곧 $N_k\gt\frac73$)이면 커짐, $\lt$이면 줄어듦 분기 추가. 제곱 노름 인수 분해는 해당 없음(식에 제곱 인수 없음) |
| 3 | start 백지 표준식 | 기존 충족 | $\pi_1^{\text{new}}=\frac{2.058}{7}$은 주어진 갱신식에 그대로 대입한 표준 첫 식 |
| 4 | solve 소거 부호·자유변수·제곱 분모 | 해당 없음 | 나눗셈 대입뿐, 소거·자유변수·제곱 분모 없음 |
| 5 | deriv $K=2$ 전개·max/min | 해당 없음 | `ol.deriv` 유도 없음. 갱신식이 문제에 주어져 라그랑주 승수 유도($\sum\pi_k=1$ 제약 최대화)를 묻지 않으며 수업도 증명 대신 식의 의미를 강조(정리노트 s1-meaning-pi “교수님 말씀”) → 억지 추가하지 않음 |
| 6 | verify 구조 불변량 | 기존 충족 | $\sum_k N_k=N$ → $\sum_k\pi_k^{\text{new}}=1$ 불변량을 (b)에서 이미 확인 |
| 7 | pitfall 최소 반례 | 적용 | 기존 “$K=3$으로 나누면 합이 $\frac73$”에 최소 수치 반례 $\frac{2.934}{3}=0.978$(한 성분이 거의 1 차지) 1문장 추가. sum ‘조건·구분’에 (b) 판정 분기 반영 |

## P2 책임도 표로 평균 갱신(분수)

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | 행(관측별 몫)을 열 방향으로 모아 유효 관측 수 $N_k$를 세고 그 몫만큼 중심을 다시 맞추는 M-step 가중 재적합 문단 추가 |
| 2 | recall 배역·분기 | 적용(배역) / 해당 없음(분기) | 고정값 $x_n$, $r_{nk}$ / 미지수 $N_k$, $\mu_k^{\text{new}}$ / 도구 $r_{nk}/N_k$ 추가. 판정·선택 문항 아님 |
| 3 | start 백지 표준식 | 적용 | 0 칸 생략이 표준식 $N_1=\sum_{n=1}^7 r_{n1}$의 0 항 생략일 뿐이라는 관계 1문장 추가 |
| 4 | solve | 해당 없음 | 표 계산, 소거·자유변수·제곱 분모 없음 |
| 5 | deriv | 해당 없음 | `ol.deriv` 없음(수치 반복 계산형 표) |
| 6 | verify 불변량 | 기존 충족 | 열 합의 합 $=7$, 가중 편차 합 $\sum_n r_{nk}(x_n-\mu_k^{\text{new}})=0$ |
| 7 | pitfall 최소 반례 | 적용 | 성분 1을 7로 나누면 $-\frac{13}{14}\approx-0.93$으로 맡은 구간 $[-4,-1]$ 밖이라는 반례 추가 |

## P3 교과서 책임도 표로 평균 갱신

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | 책임도 고정 채 중심이 맡은 관측 쪽으로 끌려가는 M-step, 멀리 있던 중심일수록 많이 끌려옴 |
| 2 | recall 배역·선택 알고리즘 | 적용 | 고정값 $x_n$, $r_{nk}$ / 비교 기준 $\mu_k$ / 미지수 $\mu_k^{\text{new}}$ / 도구 $N_k$; (b) 세 거리를 모두 구한 뒤 최댓값 성분 선택 |
| 3 | start | 적용 | 0.0 항 생략과 표준식 관계 1문장 |
| 4 | solve | 해당 없음 | 소거·자유변수·제곱 분모 없음 |
| 5 | deriv | 해당 없음 | `ol.deriv` 없음 |
| 6 | verify | 기존 충족 | $\sum_k N_k=7$, 구간 포함, 반올림 전 순서 동일 |
| 7 | pitfall | 적용 | 분자에서만 $0.057\cdot(-1)$을 빼면 $-2.67$로 답 $-2.70$과 어긋나는 최소 반례 |

## P4 갱신된 평균으로 분산 갱신(반올림 표)

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | 중심을 새 평균으로 옮긴 뒤 그 중심에서 책임도만큼 잰 퍼짐으로 폭을 다시 맞추는 단계 |
| 2 | recall 배역·분기 | 적용 | 고정값 $r_{nk}$, $N_k$, $\mu_k^{\text{new}}$ / 비교 기준 $\sigma_k^2$ / 미지수 $(\sigma_k^{\text{new}})^2$; (b) $\lt$이면 줄어듦, $\gt$이면 커짐 분기 |
| 3 | start | 적용 | $r_{n1}=0$ 항 생략과 표준식 관계 1문장 |
| 4 | solve | 해당 없음 | 편차 제곱 $(x_n-\mu)^2$은 거듭제곱 분모가 아니라 역할 분해 대상 아님 |
| 5 | deriv | 해당 없음 | `ol.deriv` 없음 |
| 6 | verify | 기존 충족 | 최대 편차 제곱 상한, 반올림 전 증감 동일 |
| 7 | pitfall | 적용 | 갱신 전 평균 $-4$에서 재면 $\frac{3.779}{2.058}\approx1.84$(답 0.15) 반례 추가 |

## P5 수렴한 GMM을 초기값과 비교

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | E/M 반복 수렴 결과를 출발점과 나란히 놓고 중심 이동·폭 조정을 읽는 문항 |
| 2 | recall 배역·분기·선택 | 적용 | 고정값(초기값·수렴값) / 구할 값 $\sigma_k$, $|\Delta\mu_k|$; (a) 합이 1이면 유효, 벗어나면 읽기 오류·반올림 확인; (b) 세 이동 거리 최댓값 선택, 분산은 크면 커짐·작으면 줄어듦 |
| 3 | start | 기존 충족 | 가중치 합과 초기→수렴 비교표 뼈대가 백지 표준 출발 |
| 4 | solve | 해당 없음 | 제곱근·뺄셈뿐 |
| 5 | deriv | 해당 없음 | `ol.deriv` 없음. 수렴 판정식(로그우도 변화량)은 문제가 묻지 않음 |
| 6 | verify | 기존 충족 | $\sigma_k^2$ 복원, 비교 부등식 |
| 7 | pitfall | 적용 | $0.06$을 표준편차로 읽으면 $\sigma_1=0.06$(답 0.24의 약 $\frac14$) 반례 추가 |

## P6 최소제곱 손실의 기울기와 차원(미분)

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | $\boldsymbol\theta\to\mathbf e\to L$: 예측이 움직여 잔차가 바뀌고 잔차 길이 제곱이 손실, 두 단계 변화율을 곱해 잇는 상황 |
| 2 | recall 배역 | 적용 | 고정값 $\mathbf y$, $\boldsymbol\Phi$ / 미분 변수 $\boldsymbol\theta$ / 중간 다리(도구) $\mathbf e$. 분기 해당 없음. $\|\mathbf e\|^2$은 분모가 아니라 역할 분해 규칙 해당 없음 |
| 3 | start | 기존 충족 | 성분식 $L=\sum e_n^2$, $e_n=y_n-\sum_d\Phi_{nd}\theta_d$가 표준 출발 |
| 4 | solve | 해당 없음 | 소거·자유변수 없음 |
| 5 | deriv $N=D=2$ 선전개 | 적용 | `ol.deriv` 앞에 $N=D=2$ 세 줄(손실·$\partial L/\partial\mathbf e=[2e_1\;2e_2]$, 잔차 벡터 전개, $2\times2$ 야코비안 $-\Phi_{ij}$) 추가 후 일반 $N,D$ 줄로 넓혀 `li.deriv-gen`에서 마감. 안내 문단 1줄. max/min 해당 없음 |
| 6 | verify | 기존 충족 | $N=D=1$ 축소 검산, 곱 차원 |
| 7 | pitfall | 기존 충족 | $-\boldsymbol\Phi^\top$이면 $(1\times N)(D\times N)$ 곱 불가라는 최소 대조가 이미 있음 |
| — | 행벡터 관례 | 유지 | 변수 $D\times1$, 결과 $1\times D$, 곱 순서 $\frac{\partial L}{\partial\mathbf e}\frac{\partial\mathbf e}{\partial\boldsymbol\theta}$, 0으로 놓기·전치는 문제가 묻지 않음. `check_vector_derivatives.py` pass |

## P7 분수로 분산 갱신

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | P4와 같은 ‘새 중심에서 폭 다시 맞추기’ 상황 |
| 2 | recall 배역·분기 | 적용 | 고정값 / 비교 기준 / 미지수 배역; (b) $\lt$ 줄어듦, $\gt$ 커짐 |
| 3 | start | 적용 | $r_{n1}=0$ 네 항 생략과 표준식 관계 |
| 4 | solve | 해당 없음 | 분수 통분뿐 |
| 5 | deriv | 해당 없음 | `ol.deriv` 없음 |
| 6 | verify | 기존 충족 | 제곱의 평균−평균의 제곱 항등식, 통분 비교 |
| 7 | pitfall | 적용 | 성분 1에서 $\frac12$을 빠뜨리면 $\frac{244}{125}\approx1.95$(답 1.44) 반례 |

## P8 벡터·행렬로 스칼라 함수 미분(미분)

| # | 규칙 | 판정 | 변경 요약·이유 |
|---|---|---|---|
| 1 | understand 직관 | 적용 | (a) $f$가 길이 제곱 $u$에만 의존 → 기울기는 $\mathbf t^\top$의 스칼라배(같은 직선 위; 스칼라가 음수일 수 있어 ‘같은 방향’ 대신 ‘같은 직선’으로 서술), (b) $g$는 $\mathbf X$에 일차식 → 결과에 $\mathbf X$가 남지 않음 |
| 2 | recall 배역 | 적용 | 고정값 $\mathbf A,\mathbf B$ / 미분 변수 $\mathbf t,\mathbf X$ / 도구 $u$, 합 첨자 $i,j,l$ |
| 3 | start | 기존 충족 | $u=\sum t_d^2$, $g=\sum_i(\mathbf{AXB})_{ii}$ 표준 출발 |
| 4 | solve | 해당 없음 | 소거·자유변수·제곱 분모 없음 |
| 5 | deriv $D=2$ 선전개 | 적용 | (a) $u=t_1^2+t_2^2\Rightarrow[2t_1\;2t_2]$ 줄 추가 후 일반 $D$; (b) $D=2$: $\partial g/\partial X_{pq}=A_{1p}B_{q1}+A_{2p}B_{q2}$ 줄을 일반 $\sum_i A_{ip}B_{qi}$ 앞에 추가. max/min 해당 없음 |
| 6 | verify | 기존 충족 | 1차원 축소, 모양 $(\mathbf{BA})^\top$ |
| 7 | pitfall | 기존 충족 | 열벡터 $2\mathbf t$ 대조, $E\neq F$에서 $\mathbf{BA}$ 차원 불일치 최소 반례 이미 있음 |
| — | 행벡터·행렬 미분 관례 | 유지 | 문제 조건 명시 관례(열벡터 변수의 스칼라 미분 = 행벡터, 행렬 미분 = 같은 자리)와 일치. 검사기 pass |

## 전 문항 공통 해당 없음
- 행 연산 소거 배수 부호·행 교환 불변량, 자유변수 벡터 덩어리 묶기, $\|\mathbf b\|^2$ 분모 역할 분해: EM/미분 팩에 해당 계산 없음.
- 역명제·부정 분기표(대칭 vs 비대칭 등): 해당 정리 판정 문항 없음.
