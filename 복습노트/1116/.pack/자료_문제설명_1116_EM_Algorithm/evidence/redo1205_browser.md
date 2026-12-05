# 브라우저 검토 (redo 2026-12-05)

- 스크립트 `redo1205_browser_check.py`(Playwright Chromium, 127.0.0.1:8705, stage 파일 + 저장소 자원), 결과 `redo1205_browser_results.json`, 스크린샷 `redo1205_shots/`.
- 뷰포트 1280×900 / 1024×900 / 375×812 × light / dark, 8문항 전부 탐침.
- 결과: 콘솔·pageerror 0, 실패 요청 0, 외부 요청 0, KaTeX 오류 0, 문서 가로 넘침 0, 표 넘침 0, 디스플레이 수식 스크롤·보이는 스크롤바 0, 잘림 0, `ol.deriv` 행별 수식 1개·주석 존재(P6 9줄, P8 4+1… 전부 정상)·행 넘침 0, 본문 details 0, 제목 순서·최종 답 위치 정상, 구역 간격 24px, 요약 `.sum` 1개·용어 맨 아래 1회, 우측 제목 중복 0, 보존 안내 푸터 없음.
- 목차: 현재 문항만 `aria-current="true"`(8문항 모두 해당 #pN), `.toc-mark` 우측 단일 열(x=223) 정렬; 375px는 목차 닫힘 기본. 이전/다음: #p3→다음 #p4→이전 #p3.
- 수정 사항: 1280px(요약 열림)에서 P8 `(A^T)_{pi}(B^T)_{iq}=(A^TB^T)_{pq}` 줄이 기존 발행본부터 math-pan 국소 이동을 쓰던 것을 두 줄로 나눠 해소(dispScroll 0).
- 최종 build 후 같은 스크립트를 다시 돌려 동일 결과(문제 0건) 확인 — 최종 stage HTML은 검토한 stage와 바이트 동일.
