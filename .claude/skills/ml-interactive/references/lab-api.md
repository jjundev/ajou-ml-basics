# `lab.js` 작성 계약

[실행 예제](example-lab.js)는 직선 정사영을 네 판단으로 나눈다. 복사한 파일은 `node .claude/skills/ml-interactive/scripts/check.cjs <lab.js>`로 먼저 확인한다. 입력은 UTF-8 한 파일이며, `module.exports = { … }`로 객체를 내보낸다. Node의 검사기와 브라우저에 같은 파일이 들어가므로 파일·DOM·네트워크·외부 모듈은 사용하지 않는다. 수치 계산은 `evaluate(state, ml)`와 함수형 작업대의 두 번째 인자 `ml`에서 가져온다.

## 공통 명세

| 필드 | 작성 형식 |
|---|---|
| `id`, `title` | 공백이 아닌 문자열. `id`는 안정적인 자료 식별자, `title`은 화면 제목. |
| `modes` | 비어 있지 않은 `[{ key, label, archetype? }]`. 고유한 문자열 `key`와 화면용 `label`을 사용한다. 첫 모드가 기본이다. |
| `archetype` | `workbench`, `breaker`, `tuner`, `trace` 중 하나. 개별 모드 값을 우선하고 나머지는 최상위 값을 따른다. |
| `cases` | 선택 `[{id, label, mode?, modes?, params?, conds?, traceIndex?}]`. `params`·`conds`는 키-값 객체다. 선택한 사례는 지정한 값만 바꾼다. 첫 기본 사례는 화면 수치만으로 암산 검산할 수 있는 작은 정수·단순 분수를 우선 쓴다. |
| `params` | 선택 `[{key, label, min, max, step, def, mode?, modes?}]`. 유한한 범위와 양의 간격을 쓰고 `def`는 범위·간격에 맞춘다. |
| `conds` | 선택 `[{key, label, def, mode?, modes?}]`. `def`는 불리언이고 생략하면 `true`다. |
| `mistakes` | 기존 원고의 선택적 감사 자료. 제공하면 `{ [modeKey]: [{title, text}, …] }` 형식으로 모드별 3개 이상이다. 학습자가 보게 될 피드백은 해당 선택의 `conflictReason`이나 반례에 쓴다. |
| `evaluate(state, ml)` | 같은 입력에서 같은 객체를 반환한다. `state.mode`는 모드 키, `caseId`는 사례 ID, `params`·`conds`는 입력 값 객체, `traceIndex`는 0부터 시작하는 인덱스다. 입력을 직접 변경하지 않는다. |

`mode` 문자열이나 `modes` 배열은 항목이 보이는 모드를 고른다. 둘 다 없으면 모든 모드에 적용하며 둘을 함께 쓰면 `mode`가 우선한다. 서로 다른 입력에는 고유한 `key`를 둔다. 화면에 숨겨진 입력도 `state`에는 남으므로 계산에서 활성 모드에 맞는 키만 읽는다.

`evaluate()`의 공통 출력은 `tiles: [{id, label, val}]`, `formula`, `summary`, `stage: {plot2d?, matrixView?}`다. 필요한 것만 반환하고 모든 수치를 유한하게 유지한다. `formula`는 압축 기호($\mathbf{b}^\top\mathbf{S}\mathbf{b}$, $\sum$ 등)만 고정 출력하지 말고, `stage` 도형 조작에 맞춰 **현재 입력 수치가 대입된 $D=2$ 펼침 항(교차항 $0$ 소거·상한 부등식 포함)이나 역할별 분해 인수(`투영 길이 × 단위방향`)** 가 1:1로 읽히게 구성한다. `formula`와 `*Tex`에는 구분자 없이 TeX를 넣는다. 일반 문장 안의 인라인 수식은 `$…$`로 감싼다. 두 경우 모두 JavaScript 문자열에서는 역슬래시를 두 번 쓴다(`'\\frac{a}{b}'`). 후술하는 출력 필드는 해당 아키타입에서 읽는다.

## `workbench`

`mode.workbench` 또는 최상위 `workbench`에 같은 구조의 객체나 `(state, ml) => 객체`를 둔다. 함수로 제공하면 사례·파라미터·조건에 맞는 슬롯과 전술을 반환한다. 모드·사례·파라미터·조건을 변경하면 진행도와 충돌이 초기화된다.

- `problemCue`는 학생이 놓을 변수와 출발 상황을 설명한다. 첫 문장에서 **고정된 입력/행렬, 지금 찾으려는 미지수(후보), 풀이에 쓰는 기준축/도구**의 배역을 분명히 가른다.
- 선택 `setupSlots: {templateTex, readyNote, slots}`. 템플릿의 `'\\slot{0}'`부터 `slots` 배열 순서대로 사용한다. 슬롯은 `{id, label, def, options}`이고 `def`는 보기 ID다. 빈 칸에서 시작하려면 `def: null`로 둔다. `options`는 `{id, label, tex, valid, dimLabel?, conflictTex?, conflictReason?}`이고 슬롯마다 유효한 보기 하나 이상이 필요하다. 잘못된 보기에는 차원이나 전제에서 어디가 부딪히는지 쓴다.
- `decisionSteps: [{id, goal, prompt, choices}, …]`는 두 단계 이상이다. 각 단계에 `{id, label, valid: true, resultTex, why}` 하나와 `{id, label, valid: false, conflictTex, conflictReason}` 한두 개를 둔다. 오답 보기는 억지 실수 대신 학습자가 실제로 유혹받는 단순화 분기(예: 가우스 소거로 변형된 사다리꼴 열 자체를 기저로 선택, 비자명해에서 계수가 $0$인 벡터를 탈락)로 구성하고, `conflictReason`에는 차원 충돌이나 원래 공간·조건 이탈 메커니즘을 적는다. 충돌을 선택하면 진행이 멈추고, 유효한 전술은 식과 이유를 누적한다. 식에 등장하는 새 기호는 `problemCue`나 해당 단계에서 설명한다.
- `verifyNote`는 마지막에 보여 줄 독립 검산식이다. 슬롯·보기·단계의 ID를 각각 문자열로 고정한다.

## `breaker`

해당 모드에 적용되는 `conds`가 하나 이상 필요하다. `conds`의 `label`은 추상 용어 단독 대신 전제를 지켰을 때와 껐을 때의 행동 차이(예: `피벗 열만 선택 (끄면: 앞 열 무작위 선택)`, `단위벡터 길이 1 유지`, `대칭행렬 유지 (끄면: 비대칭 전단 추가)`)가 드러나게 쓴다. `evaluate()`는 `eqChain: [{lhs, rel, rhs, valid, brokenRel, brokenReason}]`를 반환한다. 각 행에 `valid: true` 또는 `false`를 명시하고, 거짓일 때는 `brokenRel: '\\neq'`와 함께 단순히 “등호 불성립”이 아니라 **어느 항이 남거나 몇 배로 왜곡되어 깨지는지**를 `brokenReason`에 표시한다. 조건을 깨면 적어도 하나의 등호가 깨져야 한다. 그 상태의 `counterexample: {title, matrixTex, checkTex, takeaway}`에는 $0, 1, 2$ 위주의 암산 가능한 가장 작은 숫자 반례를 넣고 정상 상태에서는 생략하거나 `null`을 반환한다. 조건 위반이 단일 반대가 아니라 복수 실패 양상(예: 비대칭 시 비직교 기저 / 중근 기저 결손 / 회전 실수해 없음, 또는 $\lambda=0$ 차원 납작해짐)으로 갈리는 주제는 선택 `branchTree: [{label, detail, active}]`로 현재 어느 실패 분기에 놓였는지 기하 변화와 함께 표시한다. `predict`로 조건을 바꾸기 전 판정을 묻는다.

## `tuner`

해당 모드에 적용되는 `params`가 하나 이상 필요하다. `evaluate()`는 `invariants: [{id, label, ok}]`(예: 가중치 제곱합 $c_1^2+c_2^2=1$, 전체 분산 합 $\lambda_1+\lambda_2$ 유지)와 `targets: [{id, label, achieved}]`(예: 첫 축에 분산 100% 몰빵 $V_1=\lambda_1$, 잔차 내적 $0$ 달성)를 나란히 반환해 보존량과 조율 목표를 대비시킨다. 불변량은 모든 유효 입력에서 `ok: true`이고, 목표는 조율 전후에 `achieved: false`와 `true`가 모두 나타나야 한다. 실제 값은 `tiles`에서 보여 준다. `predict`로 무엇이 유지되고 바뀔지 묻는다.

## `trace`

`mode.traceSteps: [{id, label}, …]`에 출발점을 포함해 두 개 이상의 스텝을 둔다. 최상위에 공통 배열을 두거나 모드 키로 배열을 나눌 수도 있다. `evaluate()`는 `changes: [{id, label, before, after, frozen}]`를 반환한다. `traceIndex > 0`에서 `frozen: true`인 고정 변수·불변량(예: 고정된 반 스텝 파라미터, 행 연산 중에도 보존되는 해집합·열벡터 자리 대응)과 `frozen: false`인 갱신 변수를 모두 보여 준다. 고정값은 `after`나 `before`, 갱신값은 `before → after`로 표시한다. `predict`로 다음 반 스텝의 갱신을 묻는다.

## 예측 카드

`breaker`·`tuner`·`trace`에 `mode.predict`를 둔다. `options`는 적어도 두 개의 `{id, label, correct}` 보기로, 정답에 `correct: true`를 준다. 자동 프로브는 `answerId`, 호환 필드 `answer`, `correct: true` 또는 `valid: true`인 첫 보기, 첫 보기 순으로 검증할 답을 정한다. 모드의 `predict`가 최상위 공통 `predict`보다 우선한다. `tuner`와 `trace`에는 해당 모드에 적용되는 예측이 필요하다.

```js
predict: {
  prompt: '계수를 늘리면 가로 잔차는 어떻게 될까요?',
  options: [
    { id: 'zero', label: '0이 돼요', correct: true },
    { id: 'same', label: '3으로 유지돼요', correct: false },
  ],
  answerId: 'zero',
  explain: '근사점이 (3, 0)까지 이동해서 가로 잔차가 사라져요.',
  check: { before: { params: { t: 0 } }, after: { params: { t: 1.5 } }, tiles: ['residual'] },
}
```

`check.before`·`after`는 `params`·`conds`·`traceIndex`를 일부 또는 전부 지정한다. “실험에서 확인”은 변경 전 평가를 비교용으로만 계산하고, 변경 후 입력을 현재 상태에 적용한 뒤 두 평가의 타일 값을 비교해 `explain`을 표시한다. 두 평가에 같은 타일 ID를 쓴다. 선택 항목 `check.tiles`에 비교할 타일 ID 배열을 넣는다. 생략하면 변경 후의 전체 타일을 비교한다. 사례·입력·추적 단계를 바꾸면 이전 예측 비교가 초기화된다. “바로 실험하기”는 상태를 유지하고 카드를 접는다.

## 그래프와 행렬

`stage.plot2d`에 `title`, `xLabel`·`yLabel`, 유한하고 증가하는 `xDomain: [min, max]`·`yDomain: [min, max]`을 둔다. 각 도형은 선택적으로 `cls`에 `fig-ink`·`fig-accent`·`fig-danger`·`fig-muted`·`fig-dot`을 쓴다.

| 도형 | 필드 및 요소 |
|---|---|
| 실선·점선 | `curves`·`dashedCurves`에 `{ points: [[x,y], …], label?, cls? }` |
| 채움띠 | `bands`에 `{upper: [[x,y], …], lower: [[x,y], …], cls?}` |
| 산점도·벡터 | `points`에 `{x,y,r?,label?,cls?}`, `vectors`에 `{x0,y0,x1,y1,label?,cls?}` |
| 타원 | `ellipses`에 `{cx,cy,rx,ry,angleDeg?,cls?}` |
| 기준선 | `hline`에 `{y,label?,cls?}`, `vline`에 `{x,label?,cls?}`, 각 필드에 단일 객체나 배열 |
| 배지 | `badges`에 `{text,x?,y?,cls?}`, `errBadge`에 `{text}` |

직접 만든 SVG가 꼭 필요하면 `stage.svg`에 SVG 문자열을 넣는다. `plot2d`가 함께 있으면 `plot2d`가 우선한다. SVG의 라벨과 색상은 [화면 설계](design.md)의 규칙을 따른다.

`stage.matrixView: {id?, title, data}`의 `data`는 행 기준 직사각형 배열이다. 각 셀은 유한 수치 또는 짧은 텍스트다. 기본 ID는 `main`이고, 셀 선택은 `state.focusCell: {row, col, matrixId} | null`에 반영된다. 기본 차원 배지는 최상위 `toggles: [{key: 'dimBadge', def: false}]`로 숨길 수 있다. 화면 기준은 [화면 설계](design.md)를 따른다.

## 수치 코어 `MLCore`

[구현](../assets/ml-core.js)은 Node에서 CommonJS API, 브라우저에서 `window.MLCore`와 `window.MLMath` 별칭을 제공한다. 저작 함수의 `ml`도 같은 API다.

| API | 결과와 전제 |
|---|---|
| `dot(a,b)`, `norm(a)`, `transpose(A)`, `matMul(A,B)` | 유한 벡터·직사각형 행렬. 내적, 유클리드 노름, 전치, 행렬곱을 반환한다. |
| `solveLinear(A,b)`, `inv2x2(A)`, `invSym(A)` | 유한 정방 행렬. 성공 시 `{ok:true,singular:false,x}` 또는 `{ok:true,singular:false,matrix}`. `invSym`은 대칭 행렬용이다. |
| `eigSym2x2(A)`, `eigSym3x3(A)` | 대칭 행렬에서 `{ok:true,values,vectors}`. 고유값 내림차순, 각 `vectors[i]`는 해당 고유벡터다. |
| `eig2x2(A)` | 실수 고유값이면 `{real:true,values,vectors}`, 복소 켤레이면 `{real:false,values:[실수부,양의 허수부]}`. |
| `gramSchmidt(vectors)`, `projectOnto(x,unitBasis)` | 전자는 `{ok:true,singular:false,orthogonal,orthonormal}`. 후자는 정규직교 기저를 넘기고 `{coords,proj,residual,projNormSq,resNormSq}`를 읽는다. |
| `posterior({xs,ys,n?,m0?,S0?,sigma2})`, `predict(p,x,sigma2)` | 특성 `[1,x]ᵀ`, `sigma2 > 0`, 대칭 양의 정부호 사전 공분산. 각각 `{mean,cov,n}`과 `{mean,functionVariance,observationVariance}`. |
| `normalPdf(x,mu,variance)`, `sampleWeights(p,seed,count)` | 양의 분산의 정규밀도와 시드 재현 가능한 가중치 벡터 표본. |
| `gaussianEllipse2D(mean,cov,radius,segments=64)`, `ridgeFit(Phi,y,lambda)` | 2차원 등고선 점 배열과 비음수 정규화 계수의 회귀 결과 `{ok:true,singular:false,weights}`. |
| `gmm1dEStep(xs,pis,mus,vars)`, `gmm1dLogLik(xs,pis,mus,vars)` | 1D 가우시안 혼합의 `{resp,Nk,logLik}`, 로그우도 스칼라. 가중치 합은 1, 분산은 양수다. |
| `gmm1dMStep(xs,resp,opts?)` | `{pis,mus,vars}`. `freezePi`·`freezeMu`·`freezeVar`에 대응하는 `pis`·`mus`·`vars`를 `opts`에 넘겨 고정한다. |
| `elboDiscrete(jointProbs,qProbs)` | `{logEvidence,elbo,kl,qPosterior,expectedCompleteLogLik,entropy}`. 결합 항은 음이 아니고 합이 양수여야 한다. `q`가 양수인 곳에서 결합 항도 양수여야 유한한 값을 얻는다. |

선형계·역행렬의 특이는 `{ok:false,singular:true,code,reason}`으로 분기한다. `gramSchmidt`의 선형 종속이나 `ridgeFit`의 특이 실패에는 `code`가 없을 수 있으며, 비대칭 고유값 입력은 `code: 'NOT_SYMMETRIC'`와 `reason`을 준다. 잘못된 차원·범위 등은 `RangeError`가 날 수 있다. 학습 시나리오가 조건을 위반할 수 있다면 값을 쓰기 전에 분기한다.

## 자동화 API와 검사 오류

브라우저의 `window.__ML_LAB__`는 `getState()`, `setMode(key)`, `selectCase(id)`, `setParam(key,value)`, `toggleCond(key,value?)`, `setTraceIndex(index)`, `setSlot(slotId,optionId)`, `pickChoice(stepIdOrIndex,choiceId)`, `resetWorkbench()`, `answerPredict(choiceId)`, `verifyPredict()`, `dismissPredict()`, `focusMatrixCell(row,col,matrixId?)`, `setTheme('light'|'dark')`, `togglePanel('left'|'right',open?)`, `closeDrawer()`, `listProbeStates()`, `applyProbeState(snapshot)`, `destroy()`를 노출한다. 프로브 항목 `{label,state}`를 그대로 `applyProbeState`에 넘길 수 있다. `getState()`는 스냅샷을 반환한다.

| `check.cjs` 코드 | 확인할 곳 |
|---|---|
| `LOAD_ERROR`, `SCHEMA_INVALID` | CommonJS 로드, 필수 필드, 모드별 입력 |
| `MISTAKES_INVALID`, `WORKBENCH_INVALID` | 선택적 실수 목록의 형식, 슬롯의 유효 보기, 전술 개수, 검산식 |
| `EVAL_THROW`, `EVAL_NON_FINITE` | 호출 예외, 객체 반환 여부, 상태별 비유한 수치 |
| `EXTERNAL_URL`, `HEX_IN_SVG`, `SVG_TEXT_NOTATION` | 외부 URL, SVG의 hex 색상, SVG 텍스트에 노출된 수식 표기 |
| `BREAKER_NO_BROKEN_EQ` | 깨진 등호가 관찰되고 해당 상태에 반례가 있는지 |
| `TUNER_INVARIANT_BROKEN`, `TUNER_TARGET_STATIC` | 프로브 상태의 불변량 참, 각 목표 ID의 참·거짓 전환 |
| `TRACE_NO_DIFF` | 양의 인덱스에서 고정·갱신 변수가 함께 있는지 |

기계 검사는 기본·열거된 상태를 검사한다. 중간 조합의 수학적 성질은 [독립 검증](math-validation.md)과 브라우저 조작으로 확인한다.
