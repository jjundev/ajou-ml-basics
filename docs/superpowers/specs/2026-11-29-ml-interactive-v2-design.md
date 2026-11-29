# `ml-interactive` v2 전면 개편 및 1125 시범 생성 설계 명세

- **작성일**: 2026-11-29
- **대상 저장소**: `ajou-ml-basics` (`.claude/skills/ml-interactive/`, `.agents/skills/ml-interactive` 심볼릭 링크 공유)
- **분류**: 아키텍처 개편 (`architectural`)

## 1. 의도와 목표

머신러닝기초 수강생이 `정리노트`와 `확인문제`를 본 뒤 백지 손풀이인 `복습문제` 앞에서 겪는 의사결정 병목(첫 줄 출발식·차원 세우기, 다음 대수 변형 전술 선택, 성립 조건·반례 판별, 불변량과 목표 구분, 반복 알고리즘의 고정·갱신 추적)을 직접 지휘하며 체득할 수 있도록 `ml-interactive` 스킬을 v2로 전면 개편한다.

생명과학 3D 구·막대 원근 캔버스(`template.dc.html` · `dc-runtime.js`)와 수동 `[다음]` 수식 뷰어를 폐기하고, 선언형 단일 명세(`lab.js`), 4대 의사결정 아키타입(`workbench` · `breaker` · `tuner` · `trace`), 완전 오프라인 2D SVG·행렬·수식 런타임(`window.__ML_LAB__`), 4단계 해시 잠금 검증 파이프라인을 구축한다. 개편 직후 아직 인터랙티브가 없는 기말 핵심 범위 `1125`(`정리노트_1125_EM_ELBO.html#s2-monotone`)에 첫 v2 자료 1편을 실제 생성·검증·연결하여 엔드투엔드 동작을 입증한다.

## 2. 전역 제약 조건 (Global Constraints)

- **런타임 및 의존성**: Node.js >= 20 (추가 npm 패키지 설치 금지, 내장 모듈만 사용), Python `==3.14.*` (`uv run python`, `playwright==1.63.0`, `pytest==9.1.1` 사용).
- **완전 오프라인**: 공개 HTML 및 미리보기 HTML에서 외부 `http(s)://` 네트워크 요청은 0건이어야 하며, 저장소 루트 `assets/vendor/`(`pretendard/pretendard.css`, `katex/katex.min.css`, `katex/katex.min.js`, `katex/contrib/auto-render.min.js`)만 `provenance.json` SHA-256 검증 후 상대 경로로 참조한다.
- **경로·인코딩 규약**: 공개 HTML은 `복습노트/<range>/인터렉티브_NN_<이름>.html`, 보관 폴더는 `복습노트/<range>/.pack/자료_인터렉티브_NN_<이름>/`이다. macOS NFD 파일명과 Windows NTFS 경로를 손으로 재조합하지 않고 `resolve.cjs`·`diskPath()`가 반환한 실제 디스크 경로를 그대로 사용한다. 작업용 임시 실행 디렉터리는 `.gitignore`에 등록된 `tmp/ml-interactive/<runId>/`를 기본으로 사용한다.
- **기존 산출물 및 노트 보존**: 이미 발행된 18개 v1 인터랙티브 HTML과 정리노트 내 기존 `.widget` 블록·본문·MD·PDF는 수정하거나 덮어쓰지 않는다. 정리노트 연결은 `<p class="interactive-note" data-ml-interactive="...">`와 `target="_self"`만 원자적으로 삽입·보정한다.
- **벡터 미분 및 문체**: 미분이 등장하는 정답 경로 수식·설명은 열벡터 변수에 대한 스칼라 미분을 행벡터로 쓰고 열 정규방정식 전환 시 양변 전치를 명시한다(`check_vector_derivatives.py` 통과). 모든 학습자 노출 문구는 해요체를 쓰고 수업 밖 보충에는 `(교과서 보충)`을 표시하며, 복습문제의 실제 정답 숫자를 그대로 입력받는 답안 계산기는 금지한다.

## 3. 4대 아키타입 및 공통 뷰 계약

1. **`workbench` (연산 지휘 작업대)**:
   - 수동 `[다음]` 버튼 없음.
   - 선택적 0단계 `setupSlots`: 클릭/키보드 칩으로 출발식의 바이어스·전치·인자 슬롯을 맞춰 모든 슬롯이 `valid: true`가 되면 본 단계 잠금 해제. 틀린 슬롯은 `conflictReason`을 즉시 표시.
   - 필수 `decisionSteps` (2단계 이상): 각 단계는 `valid: true` 정답 전술 1개와 `valid: false` 함정 전술 1~2개로 구성. 오답 전술 선택 시 진행을 멈추고 빨간 충돌 카드(`conflictTex`, `conflictReason`)를 펼치며, 정답 전술 선택 시 `resultTex`와 `why`를 누적 전개하고 마지막 단계 통과 시 `verifyNote`(검산식)를 표시.
   - 상단 `cases`·`params`·`conds` 변경으로 시나리오가 바뀌면 진행 중이던 단계 인덱스와 열린 충돌 상태를 안전하게 초기화/클램프한다.
2. **`breaker` (조건 파괴 · 최소 반례 · 판정 분기 실험실)**:
   - 최소 1개의 전제 조건 스위치 `conds` 필수.
   - `evaluate()`는 조건 연동 등호 체인 `eqChain`(`valid: false`일 때 `brokenRel: '\\neq'` 및 `brokenReason` 표시)과 조건 위반 시 나타나는 최소 숫자 반례 카드 `counterexample`(`{ title, matrixTex, checkTex, takeaway }`)을 반환하며, 선택적으로 판정 분기 상태 `branchTree`를 반환한다.
3. **`tuner` (불변량 vs 목표 달성 조율기)**:
   - 최소 1개의 `params` 및 `predict` 필수.
   - `evaluate()`는 전 파라미터 범위에서 `ok: true`가 유지되는 `invariants` 배열과 특정 조건에서만 `achieved: true`가 되는 `targets` 배열을 분리 반환한다.
4. **`trace` (교차 고정 반 스텝 추적기)**:
   - 길이 2 이상의 이산 `traceSteps` 및 `predict` 필수.
   - 하단 스텝 바(`초기화 → E₁ → M₁ → …`) 이동 시 `evaluate()`가 `changes` 배열(`frozen: true` 고정 변수와 `frozen: false` `before → after` 갱신 변수 구분)을 반환한다.
- **공통 보조 뷰 (`stage.plot2d`, `stage.matrixView`)**:
  - `plot2d`: `<svg viewBox="0 0 560 380">` 안에 `.fig-ink`, `.fig-accent`, `.fig-danger`, `.fig-muted`, `.fig-dot`, `<tspan baseline-shift="sub">`만 사용하여 곡선·점선·채움띠·산점도·벡터·타원·수평/수직 기준선·배지를 렌더링(하드코딩 `#hex` 및 SVG 텍스트 내 평문 `_`/`$...$` 금지).
  - `matrixView`: `tabular-nums` 행렬 격자와 선택적 차원 배지(`r × c`), 셀 클릭 강조(`state.focusCell`)를 렌더링. 무대 폭 `>= 520px`에서는 주 무대와 2열 배치, 미만(`375×812` 포함)에서는 단일 열 스택으로 전환.
- **예측 카드 (`predict`)**:
  - `breaker` · `tuner` · `trace`에서 우측 패널 상단(`<= 1023.98px` 또는 우측 닫힘 시 무대 상단)에 배치. 보기 선택 후 `실험에서 확인` 클릭 시 `check.before`/`check.after` 상태를 적용해 전후 타일 수치와 `explain`을 표시하고, `바로 실험하기` 클릭 시 현재 상태를 유지한 채 카드를 접는다.

## 4. `lab.js` 및 런타임·검증 아키텍처

- **수치 코어 (`assets/ml-core.js`)**: UMD 모듈(`window.MLCore` 및 `window.MLMath` 하위 호환). 선형대수(`matMul`, `transpose`, `dot`, `norm`, `solveLinear`, `inv2x2`, `invSym`, `eigSym2x2`, `eigSym3x3`, `eig2x2`, `gramSchmidt`, `projectOnto`) 및 확률/회귀/EM(`posterior`, `predict`, `normalPdf`, `sampleWeights`, `gaussianEllipse2D`, `ridgeFit`, `gmm1dEStep`, `gmm1dMStep`, `gmm1dLogLik`, `elboDiscrete`) 제공. 비가역·조건 위반 시 예외 대신 `{ ok: false, singular: true, code, reason }` 반환.
- **런타임 API (`window.__ML_LAB__`)**: `getState`, `setMode`, `selectCase`, `setParam`, `toggleCond`, `setTraceIndex`, `setSlot`, `pickChoice`, `resetWorkbench`, `answerPredict`, `verifyPredict`, `dismissPredict`, `setTheme`, `togglePanel`, `closeDrawer`, `listProbeStates`, `applyProbeState`, `destroy`.
- **4단계 발행 게이트**:
  1. `machine`: `node scripts/check.cjs` & `node scripts/steps.cjs --out trace.json --authored-math authored-math.md` (오답 함정 수식을 제외한 정답 경로 수식만 `authored-math.md`에 기록).
  2. `math_audit`: 별도 Python `fractions.Fraction`/해석식 검산 + 미분 포함 시 `check_vector_derivatives.py authored-math.md` 통과 + `ml-note-audit` Critical/Important 0건.
  3. `probe`: `uv run python scripts/probe_interactive.py`로 `file://` 오프라인 상태에서 `1440×900`·`375×812` × `light`·`dark` 전 프로브 상태를 순회해 콘솔/페이지 오류, 외부 요청, `.katex-error`/미렌더 `$`, 가로 오버플로(`> 1px`), SVG 라벨-선분 간격(`< 0.6em`), 터치 높이(`< 44px`), 모바일 단일 서랍·`Escape` 결함 `0건` 검증.
  4. `browser` & `save.cjs`: 실제 브라우저 조작 및 스크린샷 확인 후 `validation.json`(`schema_version: 2`, `source_sha256`, 4개 게이트 `'pass'`)이 일치할 때만 `save.cjs`가 `.pack/자료_인터렉티브_NN_<이름>/` 및 최상위 HTML을 원자적으로 생성한다.

## 5. 시범 생성 대상 명세 (`1125` EM & ELBO)

- **대상 폴더 및 연결 절**: `복습노트/1125/` → `정리노트_1125_EM_ELBO.html`의 `#s2-monotone` (*「E-step과 M-step이 로그우도를 올리는 이유」*, L08 s12). 인접 절 `#s2-kl-gap`의 기존 인라인 위젯(`#widget-elbo-gap`, $q(z_1=1)$ 단일 슬라이더)과 중복되지 않도록 **4단 부등식 사슬 지휘(`workbench`)**와 **파라미터 $\pi_1$ 축 위의 하한 곡선 이동·반 스텝 교차 추적(`trace`)**을 결합한다.
- **파일명**: `인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html`
- **모드 구성**:
  1. `chain` (`workbench` 아키타입): $\log p(x\mid\boldsymbol{\theta}^{(t)}) = \mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)}) \le \mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)}) \le \log p(x\mid\boldsymbol{\theta}^{(t+1)})$ 사슬을 0단계 항등식 슬롯 조립과 3단계 전술 선택(엔트로피 누락 함정, M-step 중 $q$ 동시 변경 함정, 새 사후분포에서의 KL 부호 함정 포함)으로 완성.
  2. `step` (`trace` 아키타입): 1118·1125 정리노트 공통 예제($\mathcal{N}(0,1)$과 $\mathcal{N}(0,4)$, 두 관측 $x_1=0$, $x_2=\sqrt{\frac{8}{3}\log 2}$, 초기 $\pi^{(0)}=(1/2,1/2)$)에서 `출발 → E₁(하한 밀착) → M₁(π₁=7/12 최대화) → 새 로그우도 확인(추가 KL 틈) → E₂` 반 스텝을 추적하며 $\pi_1$ 축 위 로그우도 천장 곡선과 고정 $q^{(t)}$ 하한 곡선, `변경 전 → 후` diff, 정확 유리수 우도비 $\frac{p(x\mid 7/12)}{p(x\mid 1/2)} = \frac{19}{18}$ ($\Delta\mathcal{L} = \log\frac{19}{18} \approx +0.0541$)을 검증한다.
