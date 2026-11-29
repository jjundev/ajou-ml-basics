// Both coordinates are independent observations. Only the mixture weights are fitted.
const initialWeights = [0.5, 0.5];
const means = [0, 0];
const variances = [1, 4];
const isStationary = state => state.caseId === 'stationary';
const mistakes = [
  { title: '엔트로피의 자리', text: '완전 데이터 로그우도의 기댓값에 q의 엔트로피를 더해야 ELBO가 돼요.' },
  { title: '고정할 분포', text: 'M-step에서는 E-step에서 구한 책임도를 고정하고 혼합비를 골라요.' },
  { title: '같아지는 조건', text: '현재 q가 현재 혼합비의 사후분포와 같으면 KL은 0이에요.' },
];

function workbench(state) {
  const fixed = isStationary(state);
  return {
    problemCue: '두 독립 관측을 x, 숨은 성분을 z, 성분에 줄 확률분포를 q라고 해요. L은 두 점의 로그우도, B는 ELBO예요. KL은 q와 사후분포의 차이를 재요. 평균과 분산은 고정하고 θ 중 첫 성분의 혼합비 π₁만 골라요. 둘째 혼합비는 1−π₁예요.',
    setupSlots: {
      templateTex: 'L(\\theta)=\\slot{0}+\\slot{1}',
      readyNote: '로그우도에서 하한 B를 빼면 q로 평균 낸 log(q(z)/p(z|x,θ))가 남아요. 이 값이 q에서 사후분포로 잰 KL이에요.',
      slots: [
        { id: 'base', label: '하한', def: null, options: [
          { id: 'elbo', label: 'ELBO', tex: 'B(q,\\theta)', valid: true },
          { id: 'joint', label: '결합 로그밀도의 기댓값', tex: '\\mathbb E_q\\log p(x,z|\\theta)', valid: false,
            conflictReason: '결합 로그밀도의 기댓값에는 q의 엔트로피가 빠져 있어요.' },
        ] },
        { id: 'gap', label: '간격', def: null, options: [
          { id: 'reverse', label: '사후분포에서 q로', tex: 'D_{\\rm KL}(p\\Vert q)', valid: false,
            conflictReason: '로그우도에서 하한을 빼면 q로 평균 낸 log(q(z)/p(z|x,θ))가 남아요. 그래서 KL의 첫 인수는 q이고 둘째는 사후분포예요.' },
          { id: 'forward', label: 'q에서 사후분포로', tex: 'D_{\\rm KL}(q\\Vert p(z|x,\\theta))', valid: true },
        ] },
      ],
    },
    decisionSteps: [
      { id: 'touch', goal: '① 출발점에서 등호 만들기', prompt: '옛 혼합비에서 하한을 로그우도에 어떻게 붙일까요?', choices: [
        { id: 'drop', label: '엔트로피를 빼고 기댓값만 써요', valid: false,
          conflictTex: '-1.8431+0.6365\\approx-1.2066',
          conflictReason: '첫 관측 하나만 보면 기댓값은 −1.8431이에요. 사후분포의 엔트로피 0.6365를 더해야 그 점의 로그우도 −1.2066이 돼요.' },
        { id: 'posterior', label: 'q를 옛 사후분포로 맞춰요', valid: true,
          resultTex: 'L(\\theta^t)=B(q^t,\\theta^t)',
          why: '위첨자 t는 현재 반복 번호예요. E-step에서 qᵗ를 현재 사후분포로 두면 KL이 0이어서 첫 등호가 생겨요.' },
      ] },
      { id: 'maximize', goal: '② 같은 하한에서 혼합비 고르기', prompt: '어떤 두 값을 비교해야 다음 부등식이 생길까요?', choices: [
        { id: 'weight', label: 'q를 고정하고 혼합비를 골라요', valid: true,
          resultTex: 'B(q^t,\\theta^t)\\le B(q^t,\\theta^{t+1})',
          why: 'Q는 결합 로그밀도의 기댓값이고, B=Q+H(qᵗ)에서 엔트로피 H(qᵗ)는 고정돼요. 따라서 Q를 최대화하면 같은 하한 B도 최대가 돼요. 옛 혼합비도 후보예요. 그래서 하한은 줄지 않아요.' },
        { id: 'both', label: '각 후보 혼합비에서 q도 다시 맞춰요', valid: false,
          conflictTex: 'B(q^t,\\theta^{t+1})\\quad\\text{vs.}\\quad B(q^{t+1},\\theta^{t+1})',
          conflictReason: 'q까지 다시 맞추면 후보마다 하한 곡선이 달라져요. M-step은 옛 책임도로 만든 한 곡선 위에서 최대점을 찾아요.' },
      ] },
      { id: 'ceiling', goal: '③ 새 로그우도에 연결하기', prompt: '새 혼합비에서 하한과 로그우도 중 어느 쪽이 클까요?', choices: [
        { id: 'negative', label: 'KL을 빼서 로그우도를 구해요', valid: false,
          conflictTex: 'D_{\\rm KL}\\ge 0',
          conflictReason: '로그우도에서 하한을 뺀 값이 KL이에요. 하한에 KL을 더하면 로그우도가 돼요.' },
        { id: 'positive', label: '하한에 음이 아닌 KL을 더해요', valid: true,
          resultTex: 'B(q^t,\\theta^{t+1})\\le L(\\theta^{t+1})',
          why: '세 줄을 이으면 로그우도는 줄지 않아요. 검산식의 ΔB는 qᵗ를 고정한 하한 상승량이고, KL은 qᵗ에서 새 사후분포로 잰 간격이에요. 둘이 같은 분포면 마지막도 등호예요.' },
      ] },
    ],
    verifyNote: fixed ? '\\Delta L=0+0=\\log 1=0'
      : '\\Delta L=\\log(19/18)\\approx\\underbrace{0.0279}_{\\Delta B}+\\underbrace{0.0262}_{\\rm KL}=0.0541',
  };
}

const traceSteps = [
  { id: 'start', label: '출발' }, { id: 'first-e', label: 'E₁ · 하한 밀착' },
  { id: 'first-m', label: 'M₁ · 고정 q 위 최대화' }, { id: 'read', label: '새 로그우도 확인' },
  { id: 'second-e', label: 'E₂ · 다음 밀착' },
];
const predict = {
  prompt: 'q는 각 관측이 어느 성분에서 나왔는지에 줄 확률이에요. 이 q를 고정한 M-step 직후, 새 로그우도는 하한과 비교해 어디에 있을까요? 주 예에서는 첫 성분 혼합비 π₁이 1/2에서 7/12로 옮겨요.',
  options: [
    { id: 'above', label: '하한 이상이에요', correct: true },
    { id: 'below', label: '하한보다 항상 낮아요', correct: false },
    { id: 'equal', label: '언제나 하한과 같아요', correct: false },
  ],
  explain: '옛 q와 새 사후분포 사이의 KL만큼 로그우도가 높아요. 주 예의 틈은 0.0262예요. 정지점에서는 혼합비와 사후분포가 유지돼 틈이 0이에요.',
  check: { before: { traceIndex: 1 }, after: { traceIndex: 3 } },
};

function experiment(state, ml) {
  const fixed = isStationary(state);
  const xs = [0, Math.sqrt((fixed ? 16 : 8) * Math.log(2) / 3)];
  const densities = xs.map(x => variances.map(v => ml.normalPdf(x, 0, v)));
  const first = ml.gmm1dEStep(xs, initialWeights, means, variances);
  const next = ml.gmm1dMStep(xs, first.resp, { freezeMu: true, freezeVar: true, mus: means, vars: variances });
  const second = ml.gmm1dEStep(xs, next.pis, means, variances);
  const i = state.traceIndex;
  const q = i === 0 ? [initialWeights, initialWeights] : i === 4 ? second.resp : first.resp;
  const pi = i < 2 ? 0.5 : next.pis[0];
  function values(weight) {
    const terms = densities.map(([a, b], n) => ml.elboDiscrete([weight * a, (1 - weight) * b], q[n]));
    return {
      likelihood: terms[0].logEvidence + terms[1].logEvidence,
      bound: terms[0].elbo + terms[1].elbo, gap: terms[0].kl + terms[1].kl,
    };
  }
  const current = values(pi);
  const grid = [...new Set([...Array.from({ length: 81 }, (_, k) => (10 + k) / 100), fixed ? 0.5 : 7/12])].sort((a,b) => a-b);
  const samples = grid.map(weight => ({ weight, ...values(weight) }));
  const qStart = '(1/2, 1/2)';
  const qFirst = fixed ? '(2/3, 1/3)' : '(2/3, 1/2)';
  const qSecond = fixed ? qFirst : '(14/19, 7/12)';
  const qWords = [qStart, qFirst, qFirst, qFirst, qSecond];
  const weightWords = ['1/2', '1/2', fixed ? '1/2' : '7/12', fixed ? '1/2' : '7/12', fixed ? '1/2' : '7/12'];
  const data = fixed ? '(교과서 보충) 둘째 점은 √(16 ln 2/3)예요. ' : '둘째 점은 √(8 ln 2/3)예요. ';
  const details = [
    data + '첫 점은 0이에요. x는 두 관측 (x₁, x₂), zₙ은 n번째 관측의 성분 번호예요. θ는 모델의 파라미터이고 위첨자 t는 갱신 전 반복을 뜻해요. 평균 0과 분산 1·4를 고정하고 π₁만 갱신해요. 처음에는 두 점 모두 첫 성분 확률을 1/2로 놓아요.',
    fixed ? '두 점의 성분 밀도비가 2와 1/2라서 첫 성분 책임도는 2/3와 1/3이에요. 옛 혼합비에서 두 곡선이 닿아요.'
      : '첫 점의 성분 밀도비는 2이고 둘째 점에서는 두 밀도가 같아요. 첫 성분 책임도는 2/3와 1/2예요. π₁=1/2에서 두 곡선이 닿아요.',
    fixed ? '책임도 평균 (2/3+1/3)/2가 1/2예요. 하한을 최대화해도 혼합비는 그대로예요.'
      : '첫 성분의 유효 개수는 2/3+1/2=7/6이에요. 두 점으로 나눈 7/12에서 옛 q의 하한이 가장 높아요.',
    fixed ? '두 점 모두 혼합밀도가 그대로예요. 우도비는 1이고 로그우도와 하한의 틈은 0이에요.'
      : '첫 점의 혼합밀도비는 (1+7/12)/(1+1/2)=19/18이고 둘째 점은 1이에요. 전체 로그우도가 ln(19/18)만큼 올라요.',
    fixed ? '같은 혼합비의 사후분포를 다시 구하니 두 책임도도 그대로예요. 등호인 채 한 바퀴를 마쳐요.'
      : '새 혼합비에서 책임도를 다시 구해요. 두 점의 첫 성분 확률이 14/19와 7/12가 되면서 하한이 새 로그우도에 닿아요.',
  ];
  const changes = [
    { id: 'pi', label: '첫 성분 혼합비 π₁', before: weightWords[Math.max(0,i-1)], after: weightWords[i], frozen: i !== 2 },
    { id: 'q', label: '두 점의 첫 성분 확률 q', before: qWords[Math.max(0,i-1)], after: qWords[i], frozen: i !== 1 && i !== 4 },
  ];
  if (i === 3) changes.push({ id: 'reading', label: '두 점의 우도비 판독', before: '미확인', after: fixed ? '1' : '19/18', frozen: false });
  return {
    tiles: [
      { id: 'pi', label: '혼합비 π₁', val: weightWords[i] },
      { id: 'likelihood', label: '로그우도 · 실선', val: current.likelihood.toFixed(4) },
      { id: 'bound', label: '하한 · 점선', val: current.bound.toFixed(4) },
      { id: 'gap', label: 'KL 간격', val: Math.abs(current.gap).toFixed(4) },
    ],
    summary: details[i], changes,
    formula: [
      'q(z_n=1)=1/2', 'q^t(z)=p(z|x,\\theta^t)',
      '\\pi_1^{t+1}=\\tfrac12\\sum_{n=1}^{2}q^t(z_n=1)',
      fixed ? '\\Delta L=\\log 1=0' : '\\Delta L=\\log(19/18)',
      'q^{t+1}(z)=p(z|x,\\theta^{t+1})',
    ][i],
    stage: { plot2d: {
      title: '첫 성분 혼합비에 따른 두 점의 로그우도와 현재 q의 하한',
      xLabel: '첫 성분 혼합비 π₁', yLabel: '두 점의 합  ·  실선 로그우도  /  점선 하한',
      xDomain: [0.1, 0.9], yDomain: fixed ? [-4.8,-3.4] : [-4.9,-2.7],
      curves: [{ cls: 'fig-ink', points: samples.map(s => [s.weight, s.likelihood]) }],
      dashedCurves: [{ cls: 'fig-accent', points: samples.map(s => [s.weight, s.bound]) }],
      vline: { x: pi, cls: 'fig-muted' },
      points: [{ x: pi, y: current.likelihood, cls: 'fig-ink', r: 4 }, { x: pi, y: current.bound, cls: 'fig-accent', r: 2.5 }],
    } },
  };
}

module.exports = {
  id: '1125-em-elbo', title: 'ELBO 부등식 사슬과 EM 한 바퀴',
  modes: [
    { key: 'chain', label: '부등식 사슬', archetype: 'workbench', workbench },
    { key: 'step', label: 'EM 한 바퀴', archetype: 'trace', traceSteps, predict },
  ],
  cases: [{ id: 'lecture', label: '정리노트 예시' }, { id: 'stationary', label: '정지점 (교과서 보충)' }],
  mistakes: { chain: mistakes, step: mistakes },
  evaluate(state, ml) {
    if (state.mode === 'step') return experiment(state, ml);
    return { summary: isStationary(state)
      ? '(교과서 보충) 두 점의 첫 성분 책임도가 2/3와 1/3이면 평균은 1/2예요. 혼합비가 유지될 때 부등식에서 등호가 되는 곳을 찾아보세요.'
      : '첫 성분 책임도 2/3와 1/2의 평균은 7/12예요. 혼합비를 1/2에서 그 값으로 옮길 때 로그우도가 줄지 않는 이유를 세 줄로 이어요.' };
  },
};
