# 1116 EM_Algorithm 내용 검토 (content, redo 2026-12-05 — 12/05 개정 규칙 기준)

- 대상: `explanations/p1–p8.html`(변경 diff `redo1205_fragments.diff`), 최종 stage HTML·`.pack/문제설명_1116_EM_Algorithm.md`, `../audit.md`.
- 규칙 대조표: `redo1205_rule_checklist.md`(문항별 understand 직관 / recall 분기·기호 배역 / start 백지 표준식 / solve / deriv $D=2$ 선전개·max-min / verify 불변량 / pitfall 최소 반례, 적용·기존 충족·해당 없음+이유).
- 새 수치·기호 주장 검산: `redo1205_check_additions.txt`(16 PASS). 기존 답 재검산: `redo1205_check_p1_p8.txt`(ALL PASS). 블라인드 독립 결과(`redo1205_independent/out/independent.md`)와 최종 답 전부 일치.
- 미분 관례: P6·P8 변수 열벡터($D\times1$, $E\times F$ 행렬), 결과 $1\times N$·$N\times D$·$1\times D$·$1\times D$·$E\times F$, 곱 순서 $\frac{\partial L}{\partial\mathbf e}\frac{\partial\mathbf e}{\partial\boldsymbol\theta}$, 0으로 놓기·전치는 문항이 묻지 않음, 원문 명시 관례 = 수업 행 관례(보존), `redo1205_check_vector_derivatives.txt` pass(조각·HTML·MD).
- 제목 순서: 8문항 모두 understand→recall→start→solve(final-answer 마지막 자식)→verify→pitfall, retry·details·style 없음(브라우저 탐침 `faIsLastInSolve/faBeforeVerify` 전부 true).
- 답 보존: 최종 답 문장은 수정 전과 동일(diff에 final-answer 변경 없음).
- 블라인드 메모 대응: P4(a) 교과서 0.14 vs 표 기준 0.15 — 해설 solve(a) 마지막 문단, sum ‘교과서와의 차이’, provenance에 이미 한 줄 설명이 있어 추가 수정 불필요.

| 소문항 | 12/05 규칙 반영 | 최종 답(본문·sum·MD 일치) | 판정 |
|---|---|---|---|
| p1:a, p1:b | 상황 줄, 배역, $N_k\gtrless7/3$ 분기(등호 포함), 반례 $2.934/3=0.978$ | $(0.294,0.287,0.419)$; 합 1, 성분 3 | pass |
| p2:a, p2:b | 상황 줄(soft assignment→가중 재적합), 배역, 0항 생략↔표준식, 반례 $-13/14$ | $N=(5/2,2,5/2)$; $\mu=(-2.6,0.25,4.4)$ | pass |
| p3:a, p3:b | 상황 줄, 배역+최댓값 선택 절차, 표준식 관계, 반례 $-2.67$ | $(-2.70,-0.40,3.70)$; $(1.30,0.40,4.30)$, 성분 3 | pass |
| p4:a, p4:b | 상황 줄, 배역+증감 분기, 표준식 관계, 반례 옛 평균 $1.84$ | $(0.15,0.44,1.53)$; 1·3 감소, 2 증가 | pass |
| p5:a, p5:b | 상황 줄, 배역+합/최댓값/증감 분기, 반례 $\sigma_1=0.06$ | 합 1, $\sigma=(0.24,0.50,1.28)$; 성분 3(4.36), 성분 2 | pass |
| p6:a, p6:b | 상황 줄, 배역, `ol.deriv` $N=D=2$ 세 줄 후 일반화 | $-2\mathbf e^\top\boldsymbol\Phi$; $1\times N, N\times D, 1\times D$ | pass |
| p7:a, p7:b | 상황 줄, 배역+증감 분기, 표준식 관계, 반례 $244/125$ | $(36/25,19/16,56/25)$; 1·3 감소, 2 증가 | pass |
| p8:a, p8:b, p8:c | 상황 줄(스칼라배·같은 직선, 일차식), 배역, $D=2$ 줄 (a)(b), 긴 식 두 줄 분할 | $\frac{2\cos(\log\mathbf t^\top\mathbf t)}{\mathbf t^\top\mathbf t}\mathbf t^\top$; $\mathbf A^\top\mathbf B^\top$; $1\times D$, $E\times F$ | pass |
