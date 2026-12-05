# 브라우저 검수 기록 — SVD 손풀이 짝짓기와 저랭크 근사

- 대상: `preview.html` (원본 `lab.js` SHA-256: `6717984836188af766b24e4da6944bdcd72749ed362e71d85c8f0efa15926a97`)
- 오프라인 프로브(`evidence/probe.json`): `defect_count: 0`, `blocked_requests: []` (1440×900 · 375×812 × light/dark)
- 육안 확인 캡처:
  - `evidence/shots/1440-light-000.png` (손풀이 경로 PC 라이트 — 우측 3줄 수식 가로 넘침 0px, 행렬·에너지 그래프·타일 모두 선명)
  - `evidence/shots/1440-dark-037.png` (복원 전제 깨기 PC 다크 — 등호 사슬·판정 분기·예측 카드 대비 양호)
  - `evidence/shots/1440-light-044.png` (단계별 조립 PC 라이트 — 1/5 단계 목록·이전/다음 바·변수 변화 패널 정렬 정상)
  - `evidence/shots/375-light-037.png` (복원 전제 깨기 모바일 375px 라이트 — 가로 넘침 없음, 등호·분기 카드 읽기 편함)

## 검수표
| 조작 | 확인 결과 |
|---|---|
| 작업대의 잘못된 슬롯(`V`)·오답 전술(`separate`), 올바른 선택(`U`, `ΣΣᵀ`, `formula`, `orth`, `sq`), 완료와 초기화 | 충돌이 선택에 대응하며 단계가 정지함. 정답 수식과 이유만 누적되고 완료 후 `verifyNote` 표시, `resetWorkbench()`로 초기 상태 복원 확인. |
| 작업대 진행 중 사례 전환(`rect2x3` → `centered2x4`) | 열려 있던 충돌과 진행도가 초기화되어 새 사례에 섞이지 않음 확인. |
| 전제 전환(`pairSign` × `transposeV` 4조합), 추적 5개 인덱스(`0..4`, 두 사례 모두) | 정상 시 오차 0·반례 없음, 깨진 3조합에서 등호 파손·반례·오차(`144/18/90`, `64/20/52`) 일치. 추적 모든 단계에서 고정/갱신 변수와 행렬·그래프 전환 일치. |
| 예측 선택 → 실험에서 확인(`break`), 바로 실험하기(`trace`) | `verifyPredict()` 시 전후 타일 비교와 근거 설명 표시, `dismissPredict()` 시 현재 상태 유지 확인. |
| 두 테마(light/dark), 모바일 서랍 전환·Escape, 행렬 셀 선택(`focusMatrixCell`), 콘솔/페이지 오류 | 콘솔·페이지 오류 0건, `.lab-formula` 가로 넘침 0px, 모바일 좌/우 서랍 열기 및 Escape 닫기 정상, 행렬 셀 `(1,2)` 선택 정상. |
