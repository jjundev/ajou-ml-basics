# redo1205 — 발행본 수기 편집 이식 기록 (1102 PCA)

## 절차
1. 시드된(수정 전) explanations/p1–p10.html로 `mpe_cli.py build --run <RUN>` 실행 → stage `a03b1041…/문제설명_1102_PCA.html`.
2. `diff stage 발행본(복습노트/1102/문제설명_1102_PCA.html)` 및 `git log -p --since=2026-12-04 -- 복습노트/1102/문제설명_1102_PCA.html 복습노트/1102/.pack/문제설명_1102_PCA.md` 대조.
   - 2026-12-04 이후 이 HTML/MD를 바꾼 커밋은 **556f7cc** 하나뿐이다. 43df20a는 1102 **정리노트**(정리노트_1102_PCA.html/.md)와 1028 파일만 바꿨고 문제설명_1102_PCA는 건드리지 않았다(`git show 43df20a --stat`).
   - stage↔발행본 diff는 정확히 아래 4개 hunk였고 그 외 차이(템플릿·자원) 없음.
3. 4개 hunk를 조각에 그대로 이식(HTML 엔티티 `&amp;`는 조각 관례대로 `&`).
4. 재build 후 stage HTML과 발행본을 `diff` → **바이트 동일(IDENTICAL)**. 이식 누락 0을 확인한 뒤 새 규칙 작업을 시작했다.

## 이식한 수기 편집 (556f7cc)
| # | 조각 | 구역 | 내용 |
|---|---|---|---|
| 1 | p2.html | pitfall | 비대칭($A_{12}=1\ne0=A_{21}$, 전단 변환)이라 $x_2=0$ 강제 → 고유벡터 1개; 대조: 실수 대칭 $\mathrm{diag}(3,3)$은 중근이라도 자유변수 2개 → 기저 2개 보장. 둘째 행 $0=0$은 자유변수 뜻. |
| 2 | p3.html | recall | Gram–Schmidt 분모가 $\|\mathbf x_1\|$이 아니라 $\|\mathbf x_1\|^2$인 이유: (그림자 길이 $\div\|\mathbf x_1\|$)×(단위 방향 $\div\|\mathbf x_1\|$) 역할 분해. |
| 3 | p3.html | solve (a) | $x_1=-x_2-x_3$을 열벡터에 대입해 $x_2[-1,1,0]^\top+x_3[-1,0,1]^\top$으로 자유변수 덩어리 묶기, $(1,0),(0,1)$ 대입은 덩어리 꺼내기라는 설명; λ=6도 "같은 방식으로". |
| 4 | p3.html | solve (a) deriv-gen | $\mathbf x=x_3[1,1,1]^\top\implies E_6=\operatorname{span}[\mathbf x_3]$로 자유변수 덩어리 표기, 주석 갱신. |

MD(.pack/문제설명_1102_PCA.md)의 556f7cc 변경도 같은 4개 내용이며 build가 조각에서 MD를 재생성하므로 별도 이식 대상 없음.
