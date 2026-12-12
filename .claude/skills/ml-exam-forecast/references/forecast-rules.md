# 예상 시험 출제·저작 기준

## 기출을 적용하는 순서

1. 날짜별로 실제 수업한 내용과 범위에서 제외할 내용을 나눈다. 강의 중 손으로 해 보라고 한 계산, 여러 번 설명한 핵심 개념, 직접 만든 숫자 예제, 강의 목표에 언급한 유도·비교를 우선한다. 학습자 개인의 오답은 해설의 주의점에만 사용한다.
2. 실제 수업한 개념의 과제, 실습, 강의 예제, MML 본문·그림·Example·Exercise를 찾는다. 슬라이드와 교재의 데이터가 일치하면 우선 검토한다. 어려운 일반 증명은 핵심 관계를 보존하면서 작은 정수·분수가 나오는 수치 문제로 바꿀 수 있다. 과제의 개수나 비율은 강제하지 않는다.
3. 원문 데이터와 요구가 같은 경우, 풀이 구조만 유사한 경우, 이론 응용을 구분한다. 문항의 근거는 해당 범위 수업에 둔다. 기출 1회로 공식 경향이나 배점·출제 확률·시험시간을 단정하지 않는다.
4. 모든 대문항에 구체적인 데이터·함수·표·행렬·모델 중 하나를 준다. 계산·검산·판단·비교·해석을 섞고 마지막 요구까지 5점 분량인지 평가한다. (a)는 구성·계산, (b)는 조건 변경·검산·이유 설명이 기본이다. 모든 문제에 같은 패턴을 반복할 필요는 없다.
5. 기초 2개는 정의와 손계산, 표준 5개는 방법을 선택하고 결과를 해석하는 문제, 응용 3개는 표현 전환·가정 변화·개념 결합 문제다. 순서는 바꿔도 된다. 계산량만 늘려 난도를 조절하지 않는다. 적절하면 두 대문항에 한 데이터셋을 공유하고 앞의 숫자가 틀려도 일관된 방법에 점수를 준다고 명시한다.
6. 실제 중간고사 1·3번처럼 함수와 데이터 변경, 7번처럼 공유 잡음의 계수 변경, 6번처럼 여러 기술 결합, 5·10번처럼 예측 대상 비교, 9번처럼 복잡한 공식 제공 후 직접 적용을 활용한다. 유도 자체를 묻는 식은 답을 먼저 주지 않는다. 해설에는 필수 답안 요소, 감점하기 쉬운 누락, 핵심 가정의 효과를 넣는다.
7. 이전 회차와 문제 순서 또는 숫자만 바뀐 재출제를 피한다. 다른 자료·가정·검증 요구를 선택하고 새 회차의 previous_difference에 기록한다.

### 범위 적용 예시

1028~1202는 실제 STT에서 PCA, GMM·EM, Hard SVM을 확인한다. 1123 실습에서 회상한 선형회귀를 독립된 새 진도로 세지 않는다. 1202 이후로 예고한 내용은 슬라이드에 있어도 독립 출제하지 않는다. 예시를 다른 날짜의 고정 출제표로 사용하지 않는다.

- PCA는 작은 중심화 데이터의 공분산과 주축을 얻고, 다른 축의 복원오차와 비교한다. 분모와 고유벡터 부호의 동치성을 명시한다. MML 4.8·4.10, 10.2–10.4와 수업을 대조한다.
- GMM은 같은 관측에 대한 가중 밀도와 책임도를 구분하고, 한 번의 갱신으로 연결한다. MML 6.2의 혼합분포와 11장의 EM 확장을 구분한다.
- SVM은 점수와 거리, 정분류와 마진 충족을 구별한다. MML 12장의 그림과 교수의 숫자 예제를 대조하고 법선벡터를 양수배하면 변하는 양과 불변인 양을 묻는다.

## 원고 계약

`init`이 만든 출제표에 범위·회차·난도·배점·출처 해시가 있다. sources의 lecture는 수업 근거, material은 추가한 강의노트·과제·교재, style은 출제 방식 근거다. style은 문항의 course_evidence, theory_refs에 넣지 않는다. AI가 모든 역할과 파일의 실제 내용을 대조한다.

- topic은 주제, goal은 평가할 이해, assumptions는 수학적 가정, variation은 원자료와 달라진 요구, difficulty_reason은 난도 근거다. given_formula에는 제공 식과 이유 또는 '없음'을 쓴다. rubric.a와 rubric.b에 정답 인정에 필요한 결과와 근거를 구체적으로 쓴다.
- origin_kind는 `lecture_variant`, `homework_variant`, `textbook_variant`, `theory_application` 중 하나다. origin_ref에 실제 원자료의 문항 번호나 슬라이드 위치를 적는다.
- course_evidence에 `[{"source":"stt1028","location":"10행, PCA 도입"}]`처럼 해당 날짜의 실제 STT 구간을 쓴다. theory_refs에는 add-source로 등록한 자료 ID와 페이지·식 번호를 같은 형식으로 쓴다. 예시 위치를 확인 없이 복사하지 않는다.
- 소문항 표지는 a,b 순서다. 카드와 출제표의 문항 ID, origin_kind, origin_ref는 일치해야 한다. 자료는 UTF-8로 저장한다.

각 카드의 구조는 아래와 같다. 괄호 안 설명은 실제 문항으로 교체한다.

```html
<article class="card" id="p1" data-source="EXAM Problem 1" data-origin-kind="lecture_variant" data-origin-ref="Lecture05 p.XX">
  <h3>1. (주제)</h3>
  <div class="problem">
    <div class="conditions"><p>(한국어 조건)</p></div>
    <div class="ask"><ol type="a"><li>(질문)</li><li>(질문)</li></ol></div>
  </div>
  <div class="original">
    <h4 data-english-title>English title</h4>
    <div data-english-conditions><p>English conditions</p></div>
    <div data-english-ask><ol type="a"><li data-english-part="a">First task</li><li data-english-part="b">Second task</li></ol></div>
  </div>
  <div class="hint"></div>
  <div class="solution"><ol class="steps"><li>(a) 풀이</li><li>(b) 풀이</li></ol><div class="answer">(정답)</div></div>
</article>
```

영어 필드 세 개만 PDF에 들어간다. 답·출처·힌트를 영어 필드에 넣지 않는다. 한국어 조건과 영어 원문은 수치·가정·질문·난도가 같아야 한다. 필요한 행렬·표·그림 정보는 양쪽에 각각 독립적으로 읽을 수 있도록 넣는다. PDF에는 외부 파일 경로 대신 수식이나 인라인 도형을 쓴다. 지시사항은 첫 페이지에 자동으로 붙는다.

해설은 공통 MPE 저작 규칙을 사용한다. solve·verify 각각에 `data-subpart="a"`와 `data-subpart="b"`를 한 번씩 쓴다. 출제 근거는 직계 `data-problem-panel="provenance"`, 요약 하단 용어는 직계 `data-problem-panel="terms" data-summary-terms`에 둔다. 요약에 최종 답 두 개를 별도 문단으로 적는다. 직접 계산을 묻는 문제는 공식·대입·결론, 이유를 묻는 문제는 조건과 결과를 연결하는 한 줄, 유도 문제는 핵심 전개를 남긴다. 기출의 열 미분 지시를 적용하며 복습팩의 행 미분과 혼용하지 않는다.
