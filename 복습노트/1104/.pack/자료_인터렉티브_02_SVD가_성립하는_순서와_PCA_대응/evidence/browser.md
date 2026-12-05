# 브라우저 검수 보고 (`browser`)

- **대상**: `tmp/ml-interactive/run.eyYNB8/preview.html` (소스 `lab.js` SHA-256: `b4e70ab1c09e8d00cefc774d2203aa47aac273134e96662b5bde09d1e2741c41`)
- **자동 프로브**: `defect_count: 0`, `blocked_requests: []` (`evidence/probe.json`)
- **검수 캡처**: `evidence/shots/1440-dark-000.png`, `1440-light-029.png`, `1440-dark-037.png`, `375-light-000.png`, `375-dark-037.png`

| 점검 항목 | 확인 결과 |
|---|---|
| 작업대(`derive`): 잘못된 슬롯(`rawx`)·오답 전술(`same_vec`)·정답 4단계 완료 및 검산 | 충돌 메시지가 해당 선택 옆에 표시되고 진행이 멈추며, 정답 4단계 완료 시 `verifyNote` 검산식이 누적 표시됨 |
| 작업대 진행 중 사례 전환(`axis-4pt` → `diag-3pt`) | 이전 충돌·진행도가 새 사례에 섞이지 않고 깨끗이 초기화됨 |
| 추적(`trace`): 0~4 전체 단계 전환 및 예측 검증 | 각 단계의 고정(`frozen: true`)·갱신(`frozen: false`) 항목과 그래프·행렬이 일치하고, 예측 선택→실험에서 확인 시 전후 비교와 설명 표시 |
| 전제 깨보기(`break`): `useRoot` / `centered` 개별·동시 해제 | 등호 사슬의 깨진 등호(`≠`), 최소 반례 3종, `branchTree` 활성 분기, 행렬 셀 포커스 모두 일치 |
| 두 테마(라이트·다크) 및 모바일(375×812) 서랍·Escape | 가로 넘침 0건, 우측 수식 2~3줄 정렬로 잘림 없음, 모바일 서랍 열기 및 Escape 닫기 정상, 콘솔·페이지 오류 0건 |
