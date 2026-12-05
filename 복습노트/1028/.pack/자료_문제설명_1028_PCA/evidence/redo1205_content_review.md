# content 검토 (redo 2026-12-05, 새 규칙 기준)

기준: authoring.md·verification.md(459fa93·556f7cc), problem-solving-depth.md, learner-reasoning-patterns.md. 조각 p1–p5와 stage MD·우측 요약(sum)·용어를 읽고 대조. 수치는 redo1205_sympy_check.txt로 재계산. 규칙별 적용은 redo1205_rule_checklist.md.

공통: 직계 구역 순서 understand→recall→start→solve(마지막 자식 final-answer)→verify→pitfall→sum→terms 유지, understand=eli5, pitfall=warn+data-omit-retry, 본문 details 0(브라우저 확인), 답 변경 없음.

| 항목 | 확인 내용 | 판정 |
|---|---|---|
| p1:a | 표준 첫 식 c1e1+c2e2=x → 4,−7; 최종 답 일치; 검산 재합성 | pass |
| p1:b | 배역(x̃ 고정, e2 도구, z 미지수) 추가; z만 저장·e2ᵀe2=1; 복원 검산; pitfall 대조 [0,3],[0,−5] | pass |
| p1:c | 자유변수 z 덩어리 [0,z]ᵀ=z e2 + 역포함; 닫힘·e1∉U 검산 | pass |
| p1:d | 생성+독립 → dim 1; 0·2 배제 검산 | pass |
| p2:a | BᵀB 칸 표(표준 첫 식) → I; 대칭 B 행렬곱 검산 | pass |
| p2:b | recall에 칸별 if-else 판정·n개 독립 알고리즘·배역 추가; 직교/길이/독립 → ONB; pitfall 1/5 vs 1/25 반례 | pass |
| p3:a | 배역; −λ1 소거를 위한 +1배 부호; 결론을 근거 뒤로 이동; [2,3]ᵀ, 대입 검산 | pass |
| p3:b | 판정 양 분기(=1 / ≠1 → b/‖b‖); 길이 제곱 2; λ_i=b_iᵀx/‖b_i‖² 의 ‖b‖ 두 역할 분해 → 4/2, 6/2 가 (a)와 일치; pitfall 4b1+6b2=[10,2]ᵀ≠x 반례; sum 조건·구분 갱신 | pass |
| p4:a | 그릇 직관; 배역; 일반 판정 if-else(a11>0, 남는 계수 부호, a11≤0) — A1 남는 계수 2>0과 본문 (2x1+x2)²+2x2² 일치; 역전개 검산 | pass |
| p4:b | 자유변수 묶기 x=x2[−1/2,1]ᵀ, 값 −x2², x2=−2 → [1,−2]ᵀ, −4; pitfall A2의 [1,0]→4 vs [1,−2]→−4 대조 | pass |
| p5:a | 사영 직관(그림자·높이=손실); 배역·‖b‖² 분해와 (BᵀB)⁻¹ 일반화; 기저 고르기 if-else + 피벗 열 알고리즘; 첫 단계를 사후 지름길에서 표준식 Σc_iu_i=0으로 교체(성분식 직접 풀이와 가우스 소거의 관계 한 문장); c=c3[1,2,1,−1]ᵀ 덩어리; 계수≠0 벡터만 제거; 손편집 가우스 소거(행 연산 부호·행 교환 불변량) 보이는 보충으로 이식, rref sympy 일치; 정규방정식 9λ1 소거 −1배; λ=[−3,4,1]ᵀ, π=[1,−5,−1,−2,3]ᵀ; verify에 u4 재합성 추가 | pass |
| p5:b | r=[−2,−4,0,6,−2]ᵀ, √60=2√15; 피타고라스 100=40+60 구조 불변량 | pass |
| p5:c | 네 점곱 0; 정규방정식·u4 선형결합 대응 검산; pitfall: 4열 B 특이(Bc=0), 무작위 3열 금지 반례 [e1,2e1,e2], 사다리꼴 열 e1∉U(잔차 ≠0 확인) | pass |

우측 요약: p3 조건·구분, p5 첫 줄·조건·구분을 본문 변경에 맞춰 갱신. p1·p2·p4 요약은 본문 답·조건과 일치(새 문장 없음, 본문에 없는 사실 추가 없음). MD는 build가 조각에서 생성 — 최종 답·용어 일치 확인.
미분 문항 아님(check_vector_derivatives: pass, 열 gradient 표현 없음).
