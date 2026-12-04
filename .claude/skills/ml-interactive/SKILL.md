---
name: ml-interactive
description: 머신러닝기초에서 복습문제 손풀이의 출발식, 다음 전술, 전제 조건, 불변량, 반복 갱신을 직접 실험하는 HTML이 필요할 때 사용한다. /ml-interactive [MMDD|MMDD-MMDD|주제], 한 문항 브리프, 기존 인터랙티브 연결·복원 요청에 적용한다.
---

# 머신러닝 인터랙티브

학생이 손풀이 중 망설이는 판단 하나를 조작으로 연습하게 한다. 정리노트와 복습문제 제작은 `ml-review-pack`을 사용한다. 새 자료의 원본은 순수 CommonJS `lab.js` 한 파일이다.

## 대상 찾기

저장소 루트에서 실행한다. Node.js 20 이상과 `uv run python`(Python 3.14)이 필요하다. 저장소의 pytest·Playwright와 로컬 Chromium을 사용하며 npm 패키지 설치 없이 실행한다. 인자 없이 호출하면 아래 조회 방법을 안내한다.

```powershell
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$repo = (Get-Location).Path
$skill = '.claude/skills/ml-interactive'
$resolved = node "$skill/scripts/resolve.cjs" "$repo" '1125' | ConvertFrom-Json
```

날짜 대신 등록된 기간 이름(`MMDD-MMDD`)이나 `'가우시안 곱'`처럼 주제를 넘길 수 있다. `folder`·`notes`·`noteHtml`·`stt`·`stts`의 반환 경로와 `existing`의 실제 파일명을 사용한다. 같은 이름의 노트 MD는 `.pack`이 우선이다. 디스크의 NFC/NFD 파일명과 대소문자를 유지한다. `AMBIGUOUS_TARGET`·`NO_TARGET`이면 날짜나 기간을 확인한다.

특정 복습문제 하나에서 시작할 때는 UTF-8(BOM 없음) `problem.json`을 만든다. 예를 들어 `{"dest":"1125","problem":"EM 1번","decision":"M-step에서 고정하는 항"}`을 저장하고 아래처럼 넘긴다. `dest`는 날짜·기간·주제이고, 다른 필드는 저작용 근거로 반환된다. CLI 위치 인자로 대상을 주면 그 값이 `dest`보다 우선한다. 브리프 입력은 실험 한 편을 대상으로 한다.

```powershell
$resolved = node "$skill/scripts/resolve.cjs" "$repo" --brief 'problem.json' | ConvertFrom-Json
```

## 저작

1. [주제 선정](references/topic-selection.md)을 따라 정리노트, STT, 강의 PDF, MML 해당 절과 `existing`·인접 `.widget`을 대조한다. 날짜·기간 요청은 2–4개 후보를 검토하고 통과한 주제만 만든다. 특정 주제·문항은 한 편이 기본이다.
2. 주제마다 `tmp/ml-interactive/<runId>`에 작업 디렉터리를 만든다. `brief.md`에 손풀이의 선택, 오답이 성립하지 않는 이유, 조작과 관찰, 근거 페이지·절, 학습용 데이터, 독립 검산 기준을 적는다.
3. [lab.js 계약](references/lab-api.md)과 [실행 가능한 예제](references/example-lab.js)를 읽고 아래 모드 중 필요한 것을 쓴다. 그래프·행렬은 같은 `evaluate(state, ml)` 결과를 읽는다. [화면 설계](references/design.md)의 반응형·접근성 규칙을 적용한다.

| 아키타입 | 학생이 하는 판단 |
|---|---|
| `workbench` | 출발식 슬롯을 채우고 타당한 대수 전술로 유도를 진행해요. |
| `breaker` | 전제를 바꾸고 등호가 깨지는 이유를 최소 반례로 확인해요. |
| `tuner` | 입력이 바뀌어도 유지되는 값과 특정 조건에서 달성되는 목표를 찾아요. |
| `trace` | 반 스텝마다 고정하거나 갱신하는 변수를 구분해요. |

학습자 문구는 해요체를 쓴다. 강의 밖 보충에는 `(교과서 보충)`을 표시한다. 복습문제 원본의 답 숫자를 그대로 입력받아 계산하는 화면은 제외하고, 기본 첫 사례(`cases[0]`)는 화면 수치만으로 즉시 암산 검산할 수 있는 작은 정수·단순 분수로 잡는다. 각 모드의 기호 배역·행동 대비형 전제 라벨·최소 반례·불변량 문구 기준은 [lab.js 계약](references/lab-api.md)을 따른다.

## 4개 발행 게이트

아래 파일은 이번 주제의 RUN에 둔다. `lab.js`를 작성한 뒤 첫 검사를 시작할 때 소스 SHA-256을 기록한다. 같은 바이트에서 모든 근거를 만들고 저장 직전에 해시를 다시 대조한다. 소스를 고쳤으면 네 게이트를 새 소스에서 다시 실행한다.

```powershell
$run = 'tmp/ml-interactive/' + [guid]::NewGuid().ToString('N')
New-Item -ItemType Directory -Path "$run/evidence" -Force | Out-Null
$lab = "$run/lab.js"
# 이 경로에 lab.js와 brief.md를 작성한 뒤 해시를 계산한다.
uv run python -c 'import hashlib,pathlib,sys; print(hashlib.sha256(pathlib.Path(sys.argv[1]).read_bytes()).hexdigest())' "$lab"
```

POSIX 셸에서는 `repo="$PWD"`, `skill=.claude/skills/ml-interactive`, `run=$(mktemp -d tmp/ml-interactive/run.XXXXXX)`, `lab="$run/lab.js"`를 사용한다. `mktemp` 전에 `mkdir -p tmp/ml-interactive`, 이후 `mkdir -p "$run/evidence"`를 실행한다. 조회·저장의 JSON에서 `folder`·`noteHtml`·`nn`·`html`·`dir`을 읽는다. 아래 `node`와 `uv run python` 명령은 두 셸에서 동일하다.

1. **`machine`**. `check.cjs`가 `ok`인지 확인한다. `trace.json`에서 상태별 변화와 예측 수치를 대조한다.
   ```text
   node "$skill/scripts/check.cjs" "$lab"
   node "$skill/scripts/steps.cjs" "$lab" --out "$run/evidence/trace.json" --authored-math "$run/evidence/authored-math.md"
   ```
2. **`math_audit`**. [수학 검증](references/math-validation.md)의 독립 Python 검산과 미분 린트를 실행한다. [ml-note-audit](../ml-note-audit/SKILL.md)의 생성 절차에 새 자료의 검산용 수식·설명과 형제 정리노트를 넘긴다. Critical·Important 0건을 확인한다. 검산 스크립트·결과·`audit.md`를 `evidence/`에 둔다.
3. **`probe`**. 작업 디렉터리에 HTML을 빌드해 `file://`로 검사한다. `probe.json`에서 `defect_count: 0`과 `blocked_requests: []`를 확인한다.
   ```text
   node "$skill/scripts/build.cjs" "$lab" "$run/preview.html"
   uv run python "$skill/scripts/probe_interactive.py" "$run/preview.html" --out "$run/evidence/probe.json" --shots "$run/evidence/shots"
   ```
4. **`browser`**. 실제 브라우저에서 조작하고 PC·모바일·두 테마 캡처를 읽는다. [브라우저 검수표](references/design.md#브라우저-검수)를 따라 `evidence/browser.md`에 확인한 상태와 결과를 기록한다.

네 게이트를 모두 통과한 뒤 `lab.js` 옆에 `validation.json`을 쓴다. `source_sha256`에 첫 검사에서 기록하고 재확인한 소스 파일의 소문자 SHA-256을 넣는다. `probe.json`의 SHA-256은 미리보기 HTML 해시다.

```json
{
  "schema_version": 2,
  "source_sha256": "<lab.js의 SHA-256>",
  "gates": { "machine": "pass", "math_audit": "pass", "probe": "pass", "browser": "pass" }
}
```

## 발행과 노트 연결

`$destination`은 `resolve.cjs`가 반환한 `folder`, `$name`은 자료의 한국어 이름이다. 발행 명령을 실행하고 반환 JSON의 실제 경로를 사용한다.

```text
node "$skill/scripts/save.cjs" "$lab" "$destination" "$name"
```

보관 경로는 `복습노트/<range>/.pack/자료_인터렉티브_NN_<이름>/`이고, 공개 HTML은 날짜 폴더의 `인터렉티브_NN_<이름>.html`이다. `save.cjs`는 소스·검증 기록·존재하는 `brief.md`를 보관한다. 반환된 `dir`에 `evidence/`와 저장용 `note-links.json`을 복사한다. 발행 번호는 도구가 예약한다. `VALIDATION_MISSING`·`VALIDATION_INCOMPLETE`·`HASH_MISMATCH`면 필요한 검증을 복구하고 같은 소스로 다시 시도한다. `VENDOR_HASH_MISMATCH`면 루트 vendor 무결성을 확인한다.

[노트 연결](references/note-links.md)의 형식에 따라 `$run/note-links.json`에 `{notes:[…]}`를 쓰고, 노트와 자료의 실제 절대 경로를 넣는다. 보관용 명세는 저장소 상대 경로를 쓰는 `{v:1,links:[…]}`이며 발행 결과의 `dir/note-links.json`에 둔다.

```text
node "$skill/scripts/link-notes.cjs" "$run/note-links.json" --dry-run
node "$skill/scripts/link-notes.cjs" "$run/note-links.json"
node "$skill/scripts/link-notes.cjs" "$run/note-links.json"
```

dry-run 결과에서 대상 절을 확인한 뒤 적용하고, 마지막 실행에서 `unchanged`를 확인한다. 정리노트에서 실제 클릭과 뒤로 가기를 확인하고, 공개 경로에서도 수식과 폰트가 로드되는지 본다. 생성이 끝나고 연결할 절이 불명확하면 보류 이유를 기록한다.

연결만 요청되면 기존 자료를 연결한다. 노트 재생성 후에는 `node "$skill/scripts/relink.cjs" "$repo" '1125' --dry-run`으로 확인하고 `--dry-run`을 빼고 적용한다. 기존 v1 자료·`.widget`·본문·Markdown·PDF를 보존한다. 노트 쓰기는 `data-ml-interactive` 안내 링크와 같은 절의 기존 링크 `target="_self"` 보정으로 제한한다. 기존 `.dc.html` 재빌드는 `legacy/`의 v1 도구에 격리되며, 공통 스크립트는 명시적인 `.dc.html` 입력을 그쪽으로 넘긴다.

주제마다 결과 파일, 조작, 근거, 게이트 결과, 연결 절과 `added`·`updated`·`unchanged`·`skipped`를 보고한다. 한 주제의 실패와 이미 통과한 다른 주제의 발행을 각각 처리한다.
