# 스킬 레퍼런스 업데이트 대상 맵

모든 수정은 정규 경로인 `.claude/skills/`에서만 수행한다. `.agents/skills/*`는 심볼릭 링크이므로 자동 동기화된다.

## 1. 근거 원장 (최우선 갱신)

| 파일 | 역할 | 수정 규칙 |
|---|---|---|
| `.claude/skills/ml-review-pack/references/learner-reasoning-patterns.md` | 학습자 관찰 기록·작성 방법·검토 체크리스트의 단일 근거 원장 | 날짜별 근거 문단 + 관찰 표 행 + 작성 방법/체크리스트 증분만 반영. 고정 유형화·숙달 판정 금지 |

## 2. 스킬별 전파 대상

| 스킬 | 파일 | 담당 영역 | 언제 수정하는가 |
|---|---|---|---|
| `ml-review-pack` | `.claude/skills/ml-review-pack/references/content-rules.md` | 정리노트 본문 작성 규칙 | 조건·동치·부정 분기, 기호/비유 혼동 차단, 압축 공식 분해 등 일반 본문 규칙이 늘 때 |
| `ml-review-pack` | `.claude/skills/ml-review-pack/references/staged-body.md` | 단계별 수식 유도 규칙 | 유도 전개(`D=2` 펼침, 중복 인수 분해, 불변량·부호 주석 등) 방식이 바뀔 때 |
| `ml-review-pack` | `.claude/skills/ml-review-pack/references/review-prompt.md` | 정리노트 리뷰어 점검 항목 | `content-rules.md`·`learner-reasoning-patterns.md`의 새 규칙을 리뷰 체크에 동기화할 때 |
| `ml-problem-explain` | `.claude/skills/ml-problem-explain/references/authoring.md` | 문제설명 작성 기준 | 백지 출발 절차, 자유변수 기저 추출, `if-else` 판정 분기, 함정·반례 대조 규칙이 늘 때 |
| `ml-problem-explain` | `.claude/skills/ml-problem-explain/references/verification.md` | 문제설명 검증 기준 | `authoring.md`의 새 절차를 `content` 검증 항목에 추가할 때 |
| `ml-interactive` | `.claude/skills/ml-interactive/references/lab-api.md` | 인터랙티브 `evaluate()`·`breaker` API 계약 | `formula` 실시간 펼침·역할 분해, `breaker` 실패 양상 분기, 불변량 계기판 규칙이 늘 때 |
| `ml-interactive` | `.claude/skills/ml-interactive/references/topic-selection.md` | 인터랙티브 주제 선정·`brief.md` 항목 | `brief.md`에 기록할 전제 위반 분기나 기하-대수 대응 항목이 늘 때 |
| `ml-note-audit` | `.claude/skills/ml-note-audit/references/audit-brief.md` | 설명 감사 지시문 | 새 결함 패턴을 기존 6개 범주(주로 범주 2 `압축된 유도`, 범주 4 `수학 오류·조건 누락`) 내부 예시에 보강할 때 |

## 3. 불변 계약 (절대 깨뜨리지 말 것)

- `ml-note-audit/references/audit-brief.md`는 `.claude/skills/ml-note-audit/tests/test_audit_brief.py`가 검증하는 아래 요소를 반드시 유지한다:
  - 범주 번호 `1. **` ~ `6. **` 순서와 개수
  - 헤더 `## Critical`, `## Important`, `## Minor`
  - 플레이스홀더 `<대상>`, `<형제 자료>`
  - 필수 고정 문구: `파일은 수정하지 않는다`, `인용할 수 없으면 보고하지 않는다`, `**함정·주의 문장은 한 문장씩 검산한다.**`, `**여러 줄 유도는 줄마다 재현한다.**`, `연산 둘 이상을 참조 하나로 묶은 줄은 직접 재사용이 아니다`, `앞 유도에서 펼쳤다는 사실은 이번 줄을 재현할 수 있다는 근거가 아니다`, `결과 식을 인용해 대신할 수 있을 때만 삭제·짧은 상기를 권고`
- `ml-review-pack/references/staged-body.md`의 `**앞 유도의 재사용**` 문구를 삭제하지 않는다(`test_audit_brief.py` 참조).
- `ml-review-pack/references/problem-solving-depth.md`의 멈춤 기준은 수정하지 않고 충돌 판정 기준으로만 읽는다.
