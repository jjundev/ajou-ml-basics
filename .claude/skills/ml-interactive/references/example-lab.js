// One projection problem, four decisions. evaluate receives the shared MLCore as ml.
const x = [3, 2];
const direction = [2, 0];
const mistakes = [
  { title: '계수와 좌표', text: '계수에 방향벡터를 곱해야 평면 위의 점을 얻어요.' },
  { title: '방향의 길이', text: '단위벡터인지 확인한 뒤에만 분모를 생략해요.' },
  { title: '잔차의 방향', text: '원래 벡터에서 근사 벡터를 빼서 잔차를 구해요.' },
];

const workbench = {
  problemCue: '벡터 $x=(3,2)^T$를 $u=(2,0)^T$가 만드는 직선에 투영해요. 투영점을 $tu$로 놓아요.',
  setupSlots: {
    templateTex: 'r=x-\\slot{0}',
    readyNote: '관측점에서 직선 위의 점을 빼면 잔차가 돼요.',
    slots: [{ id: 'term', label: '뺄 항', def: 'u', options: [
      { id: 'u', label: '방향벡터', tex: 'u', valid: false, conflictReason: '이 식은 계수를 1로 고정해서 다른 점을 비교할 수 없어요.' },
      { id: 'tu', label: '계수와 방향벡터의 곱', tex: 'tu', valid: true },
    ] }],
  },
  decisionSteps: [
    { id: 'orthogonal', goal: '직각 조건', prompt: '잔차가 직선에 수직이라는 사실을 어떻게 식으로 쓸까요?', choices: [
      { id: 'dot', label: '잔차와 방향벡터의 내적을 구해서 그 값이 0이 되도록 계수를 정해요', valid: true,
        resultTex: 'u^T(x-tu)=0', why: '두 벡터의 내적이 0이면 직교해요.' },
      { id: 'zero', label: '잔차의 두 좌표를 모두 0으로 놓아요', valid: false,
        conflictTex: '2-0t=0', conflictReason: '직선 위의 점은 두 번째 좌표가 항상 0이에요.' },
    ] },
    { id: 'divide', goal: '계수 구하기', prompt: '괄호를 풀면 어떤 수로 나눠야 할까요?', choices: [
      { id: 'squared', label: '방향벡터 길이의 제곱으로 나눠요', valid: true,
        resultTex: 't=\\frac{u^Tx}{u^Tu}=\\frac{6}{4}', why: '괄호를 풀면 계수 t 앞에 내적 $u^Tu$가 남아요.' },
      { id: 'length', label: '방향벡터 길이로 나눠요', valid: false,
        conflictTex: 't=6/2=3', conflictReason: '이 값은 단위방향을 따라 잰 길이예요. 여기서는 길이 2인 방향벡터의 계수를 구해요.' },
    ] },
  ],
  verifyNote: 'u^T(x-1.5u)=(2,0)(0,2)^T=0',
};

function prediction(prompt, options, explain, before, after, tile) {
  return {
    prompt, options: options.map((label, i) => ({ id: String(i), label, correct: i === 0 })),
    answerId: '0', explain, check: { before, after, tiles: [tile] },
  };
}

module.exports = {
  id: 'projection-example', title: '직선 위에서 가장 가까운 점', archetype: 'workbench',
  modes: [
    { key: 'derive', label: '출발식', archetype: 'workbench', workbench },
    { key: 'break', label: '조건', archetype: 'breaker', predict: prediction(
      '방향벡터의 길이를 1에서 2로 늘리면 같은 투영점을 나타내는 계수는 어떻게 될까요?',
      ['절반이 돼요', '두 배가 돼요'], '방향벡터가 두 배 길어져도 투영점은 같아서 계수는 절반이 돼요.',
      { conds: { unit: true } }, { conds: { unit: false } }, 'coefficient') },
    { key: 'tune', label: '조율', archetype: 'tuner', predict: prediction(
      '계수가 0에서 1.5로 바뀌면 잔차의 첫 좌표는 어떻게 될까요?',
      ['0이 돼요', '3으로 유지돼요'], '근사점이 (3, 0)까지 이동해서 첫 좌표의 오차가 사라져요.',
      { params: { t: 0 } }, { params: { t: 1.5 } }, 'residual') },
    { key: 'trace', label: '추적', archetype: 'trace',
      traceSteps: [{ id: 'start', label: '출발' }, { id: 'first', label: '가로 맞춤' }, { id: 'second', label: '세로 맞춤' }],
      predict: prediction('가로 좌표를 맞춘 직후에는 어느 잔차가 남을까요?',
        ['세로 잔차가 남아요', '가로 잔차가 남아요'], '첫 단계에서는 세로 계수를 0에 고정해요.',
        { traceIndex: 0 }, { traceIndex: 1 }, 'remaining') },
  ],
  conds: [{ key: 'unit', mode: 'break', label: '단위벡터 사용', def: true }],
  params: [{ key: 't', mode: 'tune', label: '가로 계수', min: 0, max: 1.5, def: 0, step: 0.25 }],
  mistakes: { derive: mistakes, break: mistakes, tune: mistakes, trace: mistakes },
  evaluate(state, ml) {
    const unit = state.mode === 'break' && state.conds.unit;
    const u = unit ? [1, 0] : direction;
    const t = ml.dot(u, x) / ml.dot(u, u);
    const tiles = [{ id: 'coefficient', label: '투영 계수', val: t }];
    if (state.mode === 'break') return {
      tiles, eqChain: [{ lhs: 't', rel: '=', rhs: 'u^Tx', valid: unit, brokenRel: '\\ne',
        brokenReason: '방향벡터 길이가 2이므로 길이의 제곱인 4로 나눠요.' }],
      counterexample: unit ? null : { title: '길이 2인 방향', matrixTex: 'u=(2,0)^T',
        checkTex: 'u^Tx=6,\\quad t=6/4\\ne6', takeaway: '직선이 같아도 방향벡터 길이가 바뀌면 계수도 바뀌어요.' },
      summary: '방향벡터의 길이를 바꾸며 식을 확인해요.',
    };
    if (state.mode === 'tune') {
      const estimate = state.params.t * u[0];
      const residual = x[0] - estimate;
      return { tiles: [{ id: 'residual', label: '가로 잔차', val: residual }],
        invariants: [{ id: 'sum', label: '가로 근사값과 잔차의 합은 3', val: estimate + residual, ok: estimate + residual === x[0] }],
        targets: [{ id: 'zero', label: '가로 잔차를 0으로 맞춰요', achieved: residual === 0, current: residual, goal: 0 }],
        summary: '세로 좌표는 고정하고 가로 계수만 조절해요.' };
    }
    if (state.mode === 'trace') {
      const index = state.traceIndex;
      const a = index >= 1 ? t : 0;
      const b = index >= 2 ? x[1] : 0;
      return {
        tiles: [{ id: 'remaining', label: '잔차 길이', val: ml.norm([x[0] - a * u[0], x[1] - b]) }],
        stage: {
          plot2d: { title: '목표점과 현재 근사점', xLabel: '가로', yLabel: '세로', xDomain: [-1, 4], yDomain: [-1, 3],
            points: [{ x: x[0], y: x[1], cls: 'fig-muted', r: 9 }, { x: a * u[0], y: b, cls: 'fig-accent' }] },
          matrixView: { title: '목표점과 근사점 (열)', data: [[x[0], a * u[0]], [x[1], b]] },
        },
        changes: [
          { id: 'a', label: '가로 계수', before: index === 2 ? t : 0, after: a, frozen: index !== 1 },
          { id: 'b', label: '세로 계수', before: 0, after: b, frozen: index !== 2 },
        ],
        summary: '목표점을 가로 방향 (2, 0)과 세로 방향 (0, 1)의 조합으로 맞춰요.',
      };
    }
    return { tiles: [{ id: 'len', label: '방향벡터 길이', val: ml.norm(u) }], summary: '잔차가 직선에 수직인 점을 찾아요.' };
  },
};
