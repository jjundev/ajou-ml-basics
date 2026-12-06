# 문제 카드 규칙

## 작성자 브리프 (메인 에이전트가 1명, model: opus, GPT이면 sol)

---
머신러닝기초 복습문제 카드를 쓴다.

- 읽기: `<SKILL>/references/card-rules.md`(이 파일 전체), `<SKILL>/references/problem-selection.md`의 원칙. 미분 문항은 `<SKILL>/references/vector-derivative-convention.md` 전체도 필수로 읽는다.
- 계약: `<RUN>/manifest.json`의 `problems` — id, `source`, `anchor`, `level`, `date`, `terms`, `answer`를 그대로 따른다.
- 금지어: `<forbidden 목록>` — 카드 어디에도(문제, 원문, 힌트, 풀이 포함) 쓰지 않는다. 검사기가 복습문제 페이지 전체를 훑는다. "다음 시간에 배울 …" 같은 예고도 쓰지 않는다.
- 근거: MML PDF `<RUN>/repo/교과서/Mathematics_for_Machine_Learning.pdf`(문제별 쪽은 manifest 옆 `<RUN>/problem-pages.txt`), 정답 계산 `<RUN>/answers.py`, 정리노트 토픽 제목은 manifest
- 출력: `<RUN>/cards/<pid>.html` 문제마다 한 파일. 다른 곳에 쓰지 않는다(임시 파일은 아래 규칙).
- 임시·보조 파일(스크립트, 초안, 그림 생성 폴더)은 `<RUN>/work/` 아래에만 둔다. 저장소(`STT/`, `강의노트/`, `교과서/`, `복습노트/`)와 scratchpad 루트, `/tmp`에는 아무것도 쓰지 않는다. 한글(NFD) 파일명은 복사하거나 이름을 바꾸지 말고 Python `os.listdir` + `unicodedata.normalize('NFC', …)`로 찾아 그 경로로 연다.
- 난이도 상한: `<SKILL>/references/problem-selection.md`의 "난이도 상한"과 `<RUN>/blueprint.json`의 그 카드 태그(`parts`, `proof`, `derivation`)를 지킨다. 소문항 수와 소문항별 요구·설명 수를 태그보다 늘리지 않고, 설명은 "한 문장으로" 묻고, 일반 증명을 묻지 않는다. 까다로운 공식은 조건에 주고 "증명 없이 써도 돼요"라고 적는다.
- 자기 검사: 카드별 `terms`가 문자 그대로 있는지, 정답이 `answer`와 같은지, `$` 짝, 금지어 `<forbidden 목록>`이 하나도 없는지. 문제가 `source`의 Example 상자(또는 연습문제) 안 내용 그대로인지 — 변형은 숫자·데이터 값만 바꾸고 구조(그래프 모양, 변수 수, 식의 꼴, 묻는 것)는 그대로. 어긋나면 고치지 말고 보고에 적는다. 카드의 소문항 수·요구 수·설명 수가 `blueprint.json`의 `parts`와 같은지, `.ask`에 증명 요구가 없는지도 본다. 태그를 지키려면 문제를 바꿔야 하면 고치지 말고 보고에 적는다.
- 보고: 카드별 한 줄(출처, 정답), 풀이 중 수업 밖 개념이 필요했던 곳. 미분 문항은 변수/미분 차원·양변 전치 단계·원문 관례 처리·조건/힌트/풀이/요약/용어/생성 원본/PDF 동기화 대상을 추가한다.
---

## 마크업
```html
<article class="card" id="pN" data-source="MML Example 9.1">
  <h3>PN. 제목</h3>
  <div class="problem"><div class="conditions">…주어진 조건·식·표·그림…</div><div class="ask">…구할 것… 여러 문항이면 <ol class="lettered-subparts"><li>(a) …</li><li>(b) …</li></ol></div></div>
  <details class="original"><summary>교과서 원문 보기</summary>"…원문 짧게…" — Example 9.1</details>
  <details class="hint"><summary>힌트 보기</summary>…한두 문장…</details>
  <details class="solution"><summary>풀이 보기</summary><ol class="steps"><li>…</li></ol><p class="answer">정답: …</p></details>
</article>
```
- `data-source`는 manifest `source`와 글자까지 같다. 출처는 이 속성과 교과서 원문 보기 안에만 두고, 화면에 출처 배지는 달지 않는다.
- 자작 문제(`data-source="자작 pN"`)는 원문이 없다. `<details class="original">`의 요약을 `출제 근거 보기`로 바꾸고, 안에 어떤 명세표 목표를 채우려고 만들었는지와 기대는 정리노트 토픽 제목을 한두 문장으로 쓴다. PDF에는 이 토글이 나가지 않고 종류가 '자작'으로 표시된다. 자기 검사의 "Example 상자 그대로인지"는 자작 문제에 적용하지 않고, 대신 문제 조건과 정답이 `RUN/self-checks.py`와 같은지 확인한다.
- 난이도(`level`)와 수업 날짜(`date`)는 문제 구성에만 쓰고, 카드 위에 배지·태그 줄(`card-head`)을 두지 않는다.
- 카드에 "수업에서 다시 보기", "수업과 연결" 같은 연결 안내 줄을 두지 않는다. manifest `anchor`는 풀이가 기대는 토픽을 고르는 데만 쓴다.
- 이모지와 장식 기호(★, ↗ 등)는 쓰지 않는다. 문제·힌트·풀이 문장은 토스처럼 짧고 다정한 "~해요" 체로 쓴다(예: "평균을 구해 보세요.", "더한 뒤 개수로 나눠요.").
- 템플릿이 카드 하나를 한 화면에 보여 준다. 카드는 다른 카드 없이도 풀 수 있게 쓴다.
- 원문 인용은 한 카드에 25단어 이내.
- 풀이 마지막 단계는 계산·증명의 결론으로 마무리한다. 풀이 안에도 별도의 "수업과의 연결" 안내 줄을 넣지 않는다.
- 풀이 첫 단계는 백지상태에서 세울 수 있는 표준 출발식(전체 벡터 결합을 $\mathbf{0}$으로 놓기, 열 행렬 가우스 소거 등)을 기준으로 쓴다. 답(예: 몇 번째 벡터가 종속인지)을 미리 알아야만 쓸 수 있는 지름길 식만 단독으로 세우지 않으며, $0$ 성분을 활용한 단축 비교를 쓸 때는 표준 절차와의 관계를 한 줄로 밝힌다. 판정 단계에는 통과 분기뿐 아니라 불통과 시 처리 규칙(비자명해에서 계수가 $0$이 아닌 벡터 탈락 / 피벗 열의 원래 벡터 채택)을 적고, 행 소거 배수의 부호와 행 교환 시 열 자리 대응 유지 근거를 명시한다.
- 수식 규칙은 `content-rules.md`의 "수식"과 같다.
- 새 저작 문제의 스칼라 미분은 행벡터다. 캐시나 교재가 열 gradient라는 이유로 새 조건에 열벡터를 지정하지 않는다. 기존 원문에 방향이 명시되었으면 원문 보존/명시적 수정 요청 분기를 먼저 적용한다. 자세한 식·차원·전치 유도와 검사 명령은 필수 레퍼런스 `vector-derivative-convention.md`를 따른다.

## PDF 계약
- `.conditions`와 `.ask`는 `.problem`의 직계 자식으로 각각 한 개다. 조건은 질문보다 먼저 쓰고 원본 순서·수치·식·소문항을 보존한다. 증명 목표 식은 ask 안에 유지한다. 풀이와 최종 답은 solution에만 둔다.
- `(a)`, `(b)` 소문항 목록은 `<ol class="lettered-subparts">`를 쓴다(기본 숫자 마커와 `(a)`가 겹치지 않도록 렌더러도 자동 보정·검증한다).
- 새 카드는 `<details class="hint" data-label="…">`에 짧은 힌트를 반드시 단다(태그 없는 60자 이내 명사형 한 구절, inline `$…$`만, `$$` 금지). 문제지 오른쪽 Hint 띠에는 이 구절만 보이고, 답안 Hint 부록에서는 이 구절이 제목, 힌트 본문이 설명이 된다. 없으면 띠에 "풀이 방향"만 보여 힌트 구실을 못 한다(파서는 기존 팩 때문에 생략을 허용한다).
- PDF는 `.ask` 안 `<ol>`의 항목 사이와 풀이 `ol.steps`의 단계 사이에서만 페이지를 나눈다. `.conditions`는 나눌 수 없어 한 화면보다 길면 빌드가 실패한다. 소문항별 데이터(소문항마다 다른 분포·행렬 등)가 길면 조건에는 공통 정의만 두고, 소문항 데이터는 해당 `<ol>` 항목 안에 쓴다.
- 수식 주변 여백은 PDF 변환기(`space_math`)가 넣는다: 문장 속 행렬은 위아래 여백, 연달은 `$$` 식 사이와 `<div class="part">` 위에는 1.6mm. 카드에 `style` 속성을 쓰지 않는다.
- SVG/표는 원문에 보관하고 PDF 변환기가 별도 그림으로 고정한다. SVG viewBox와 화살표 정의를 보존한다. 파일 그림은 현재 날짜 stage 폴더의 `.pack/` 아래(예: `.pack/figures_<range>/diagram.png`)에 복사하고 원본 HTML 기준 상대 src(`.pack/figures_<range>/diagram.png`)를 쓴다. 메인 에이전트는 이 참조 자산도 HTML/MD/PDF와 함께 배포한다.

## 과제 카드 (`--profile homework`)
- 원문은 25단어 제한 대신 과제 문제 전문을 영어 그대로 옮긴다. 조건에 준 행렬·데이터·분포는 원문에도 빠짐없이 있어야 한다.
- 원문 끝에 `— Problem N`을 붙이지 않는다. 번호는 페이지 상단 `PN`과 `data-source`가 보여 준다.
- 원문의 소문항은 `<div class="part">(a) …</div>`로 한 줄씩 나눈다. "part (a)"처럼 문장 속에서 소문항을 가리키는 말은 나누지 않는다.
- 정답은 분수를 `fractions.Fraction`으로 계산하는 정답 키 스크립트로 카드 정답과 대조한다(예: 저장소 `scripts/homework1_answers.py`와 `tests/test_homework1_answers.py`).
