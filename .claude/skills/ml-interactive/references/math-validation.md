# 독립 수학 검증

같은 `lab.js` 바이트에서 `check.cjs`와 `steps.cjs --out trace.json --authored-math authored-math.md`를 실행한다. `trace.json`의 각 항목은 `{label,state,result}`로 상태별 계산과 화면 데이터를 대조하는 데 쓴다.

1. JavaScript 구현을 불러오지 않는 Python 검산을 작성한다. 정확한 분수는 `fractions.Fraction`, 로그·정규밀도 등은 해석식과 허용오차를 쓴다. 검산 코드·기대값·허용오차·실행 결과를 `evidence/`에 남긴다. 예를 들어 투영에서 내적과 직교 조건을 원식에 대입하고, EM에서 책임도의 합, 고정 `q`의 ELBO 상승, `log p - ELBO = KL`, 다음 E-step에서의 등호를 따로 확인한다.
2. 기본·사례·경계·조건 위반·중간 추적 단계에서 같은 결과가 나오는지 비교한다. 행렬 곱의 행·열과 전치, 가역성·SPD 조건, 분산과 표준편차, 밀도와 확률질량, 반올림 오차, 정규화를 원자료에 대조한다. 특이행렬·0확률 등에서는 사례가 유효한지 먼저 판정하고 학생에게 조건과 해석을 설명한다. `NaN`·`Infinity`를 결과에 반환하지 않는다.
3. `authored-math.md`에는 객체·함수형 작업대의 기본 상태와 사례별 진행 상태에서 얻은 유효 슬롯과 정답 전술의 식·이유, 검산식, 예측·실수 설명, 모드별 기본 평가의 공식과 유효 등호가 추출된다. 오답 작업대의 `conflictTex`는 검산 대상 정답 식에서 제외한다. 추출에서 빠지는 슬롯 템플릿을 완성한 식, 기본값 밖 `evaluate()`의 올바른 식은 원본을 대조해 검산용 MD에 보완한다. 반례가 주장하는 부등식이나 불성립 이유도 직접 검산한다.
4. 미분이 들어가면 열벡터 변수에 대한 스칼라 미분을 행벡터로 쓰고, 열벡터 정규방정식으로 옮기기 전에 양변 전치를 명시한다. `authored-math.md`와 3단계에서 별도 작성한 검산용 MD에 미분 린트를 적용한다.

```text
uv run python .claude/skills/ml-review-pack/scripts/check_vector_derivatives.py "$run/evidence/authored-math.md"
```

[ml-note-audit](../../ml-note-audit/SKILL.md)의 생성 절차로 정답 경로와 실패 설명을 형제 정리노트·브리프와 대조한다. 기호 정의, 첫 줄의 근거, 이전 식에서 다음 식으로 넘어가는 이유, 가정 밖에서 결론이 바뀌는 이유를 확인한다. Critical·Important를 고친 뒤 같은 소스로 다시 검증하고 `evidence/audit.md`에 결과를 남긴다. 독립 검산과 적용 대상 미분 린트가 통과하고 Critical·Important가 0건일 때 `math_audit`을 통과로 기록한다.
