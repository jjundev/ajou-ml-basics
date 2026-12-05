# 설명 감사 기록 — 고유기저 가중평균과 주성분 선택

- 감사 기준: `ml-note-audit/references/audit-brief.md`, `ml-review-pack/references/problem-solving-depth.md`
- 형제 자료: `복습노트/1104/.pack/정리노트_1104_PCA_Part2.md` (`s0-spectral-weights`, `s0-top-directions`, `s1-discarded`)
- 최종 결과: **Critical 0 / Important 0 / Minor 0** (3차 최종 감사에서 Critical 0 / Important 0 확인 후 남은 Minor 2건—`brief.md` 용어 통일 및 $\phi\in\{15^\circ,75^\circ\}$ 반올림 `\approx` 표기—까지 반영 완료)

## 1·2차 감사 반영 요약
- 1차 Critical 3건 반영: `!unit && !sym` 복합 위반 분기의 잘못된 `단위벡터 b₀` 문구 분리, `eqChain[2]`를 정확한 상한 등식 $\max_{\|\mathbf{b}\|=s}\mathbf{b}^\top\mathbf{S}\mathbf{b}=\lambda_1$로 정비, 대칭행렬의 정규직교 고유기저 선택 조건 명시.
- 1차 Important 6건 반영: 비대칭 반례의 음수 교차항 인과 바로잡기($c_1^2+c_2^2=7$ 부풀림 + 교차항 생존), `derive` 1단계 $D=2$ 네 항 전개와 밑괄호 소거 표시, `derive`의 $\phi$ 기준축($\mathbf{p}_1$) 정의, `tune`의 수직 축 $\mathbf{b}_\perp=-c_2\mathbf{p}_1+c_1\mathbf{p}_2$ 및 $J_1(\mathbf{b})=V(\mathbf{b}_\perp)$ 연결, $\mathbf{p}_1,\mathbf{p}_2$ 좌표 출력, 복합 반례의 4배 연결 명시.
- 2차 Important 1건·Minor 2건·설명량 검토 반영: `대각합`(트레이스 혼동) → `제곱항 합(λ₁c₁²+λ₂c₂²)` 전면 교체, 단위벡터 길이 제곱 조건 보강, 교차항 밑괄호 식 $(\lambda_1+\lambda_2)c_1c_2\mathbf{v}_1^\top\mathbf{v}_2$ 및 $\mathbf{v}_1^\top\mathbf{v}_2=\tfrac{2}{\sqrt5}$ 병기, 중복 문장 축약.
- 3차 Minor 2건 반영: `brief.md` 잔여 `대각합` 표기 통일, $\phi\in\{15^\circ,75^\circ\}$ 반올림 표시에서 `\approx` 사용.

## 최종 감사 결과 (Round 3)
### Critical
없음

### Important
없음

### 연결 검토 근거
- 후보 설정($\mathbf{b}=c_1\mathbf{p}_1+c_2\mathbf{p}_2, \sum c_i^2=1$), $D=2$ 4항 전개와 교차항 소거, 상한+등호 도달($\mathbf{b}_1=\pm\mathbf{p}_1$), 둘째 축 직교 제약($c_1=0\implies\mathbf{b}_2=\pm\mathbf{p}_2$), 분산·오차 분할($J_1(\mathbf{b})=V(\mathbf{b}_\perp), V+J_1=\operatorname{tr}\mathbf{S}$), 비대칭 반례($16-12=4>3$, $29.5-21=8.5>6$) 모두 **충분** 판정.

### 설명량 검토
- `derive` 3단계·검산, `tune` 불변량/목표, `break` `(교과서 보충)` 반례 모두 **유지** 또는 **선택 보충** 판정으로 중복 없이 간결함.
