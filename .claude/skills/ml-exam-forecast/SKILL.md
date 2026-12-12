---
name: ml-exam-forecast
description: 머신러닝기초 수업 날짜 범위로 실제 중간고사 경향을 반영한 예상 시험·모의고사 한 회를 제작한다. /ml-exam-forecast 1028~1202 또는 1028-1202. 영어 문제지 PDF와 한국어 문제해설 HTML만 발행한다. 신규 중간·기말 예상문제에 사용한다.
---

# 범위별 예상 시험

사용자는 날짜 범위만 입력한다. 영어 문제지 PDF 1개와 한국어 해설 HTML 1개를 만든다. 10대문항, 문항마다 (a)·(b) 각 5점으로 총 100점이다. 복습문제와 동일한 16:9 PDF 양식을 사용한다. 별도 답안·해설 PDF, 한국어 문제지 PDF, 공개 원고 HTML을 만들지 않는다. 해설의 원문 탭에 PDF와 같은 영어를 제공한다.

AI가 근거를 읽고 새 문제와 해설을 직접 작성한다. CLI는 출제표 준비·조립·검증·발행을 담당한다. 명령만 안내하고 끝내지 않는다. `ml-midterm`의 `base` 또는 일반 복습팩 전체 생성 경로를 실행하지 않는다.

## 1. 범위 확인

- `MMDD~MMDD`와 `MMDD-MMDD`를 허용하고 양끝을 포함한다. 단일 날짜는 같은 날짜를 양쪽에 적는다. 범위가 없거나 잘못되면 필요한 범위만 묻는다.
- [출제 기준](references/forecast-rules.md), [기출 분석](../../../시험결과/중간고사/중간고사_출제경향과_교재대조.md), [실제 20개 소문항](../../../시험결과/중간고사/.pack/transcript.json), [조교 해설](../../../시험결과/중간고사/1109%20머러기.md)을 읽는다. 기출과 조교 녹음의 수치 차이는 시험지를 우선한다.
- 범위 안 `STT/MMDD 머러기.md`와 실제 대응 슬라이드를 대조한다. 실습, 신규 진도, 이전 내용 회상, 이후 강의 예고를 구분한다. 10문항을 만들 근거가 부족하면 폴더를 만들기 전에 부족한 부분을 보고한다. 날짜나 진도를 임의로 넓히지 않는다.
- 저장소 루트에서 `uv run python --version`과 로컬 Chrome을 확인한다. 필요하면 `uv sync`를 실행한다. 아래 예시의 범위를 사용자 입력으로 바꾼다.

```powershell
$cli = '.claude/skills/ml-exam-forecast/scripts/forecast_cli.py'
$init = uv run python $cli init --range '1028~1202' | ConvertFrom-Json
$out = $init.out
```

각 명령의 종료 코드와 status를 확인한다. 실패한 경우 후속 작업을 진행하지 않는다. init은 `시험대비/<범위>/예상문제_NN회/.pack/`을 새로 예약한다. 같은 범위에서 이미 발행된 회차와 미완성 폴더를 모두 보존한다. 이번 작업 재시도는 같은 out을 사용한다.

## 2. 출제·해설 저작

[출제표와 원고 형식](references/forecast-rules.md)을 따라 `.pack/blueprint.json`, `.pack/cards/p1.html`부터 `p10.html`, `.pack/explanations/p1.html`부터 `p10.html`까지 쓴다. 새 회차는 이전 회차와 문항별로 대조한다.

- 교재·강의노트·과제는 실제 읽은 파일을 다음처럼 한 번씩 등록한다. 등록 후 최신 출제표를 다시 읽고 편집한다.
  `uv run python $cli add-source --out $out --id L05 --path '강의노트/Lecture05_PCA_Part1_rev.pdf'`
- [해설 저작](../ml-problem-explain/references/authoring.md), [검산](../ml-problem-explain/references/verification.md), [벡터 미분](../ml-review-pack/references/vector-derivative-convention.md)을 읽는다. **시험의 열 gradient 명시 분기**를 적용한다. 열벡터 변수, 열 gradient, 출력×입력 Jacobian을 한국어·영어·해설·요약에 일치시킨다.
- 독립 검산자에게 문제의 조건·질문·그림·필요 이론만 제공하고 답·해설을 공개하기 전에 먼저 풀게 한다. 각 소문항 계산·논증 후 저자 풀이와 대조한다. 분쟁이나 출처 미확인은 발행 보류 사유다.

## 3. 제작·검토·발행

```powershell
$build = uv run python $cli build --out $out | ConvertFrom-Json
$run = $build.run
uv run python $cli browser --run $run
```

- 매번 새 RUN에 준비본과 미검토 기록이 생긴다. `$build.pdf` 전 페이지를 렌더링해 직접 읽는다. 조건, 소문항, 번호, 긴 문항 분할, 정답·힌트 노출, 수식, 흰 여백, 영어 원문 동일성을 확인한다. `$build.pdf_review`의 visual_review에 reviewer, pages(1부터 실제 마지막까지 정수 배열), evidence를 기록하고 실제 통과 후 status를 pass로 바꾼다.
- `$build.html`과 `$run/shots`의 화면을 읽는다. 세 화면 크기와 두 테마에서 원문/문제 탭, 요약, 출제 근거, 인쇄, 목차, 원 문제 보기 PDF 페이지를 확인한다. browser 자동 결과를 수학 검증으로 대체하지 않는다.
- `$build.review`의 source_visual, content, independent, browser 각각에 status, reviewer, evidence를 기록한다. content와 independent의 items 20개도 개별 검토한다. independent에 method와 conclusion을 쓰고 수치 검산이면 tolerance와 residual을 기록한다. 실제 근거만 쓴다. 개인 점수·신상은 산출물에 노출하지 않는다.
- 원고나 출처를 바꿨다면 다시 빌드하고 재검토한다. 해시·도구 기록·검증 결과를 우회하지 않는다. `awaiting_review`는 미완료다.

```powershell
uv run python $cli publish --run $run
uv run python $cli check --out $out
```

최종 check의 종료 코드 0, status pass, errors 빈 배열을 모두 확인한다. 두 파일의 링크, 실제 반영한 강의와 주제별 문항 수, 검증 결과를 보고한다. 실패 시 out과 run, 해당 단계와 이유, 존재하는 백업 위치를 전달한다. HTML은 저장소 공용 자원과 .pack을 사용하므로 파일만 떼어 이동하지 않는다.

## 해설만 수정

`시험대비` 아래 기존 회차의 문제해설 HTML 또는 회차 폴더를 `$out`으로 사용한다. init과 build를 호출하지 않는다. 요청한 `.pack/explanations/pN.html`만 백업 후 수정하고 `$build = uv run python $cli explain --out $out | ConvertFrom-Json`로 준비한다. 위 browser부터 검토·발행·check를 다시 수행한다. 기존 문제 원고, 출제표, PDF와 PDF 검토 기록은 그대로 유지한다. 구형 `중간고사대비` 자료는 [구형 해설 절차](../ml-midterm/references/explanation-rules.md#해설만-처리)를 따른다.
