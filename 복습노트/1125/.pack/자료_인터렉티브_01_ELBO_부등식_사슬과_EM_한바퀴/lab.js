// Both coordinates are independent observations. Only the mixture weights are fitted.
const initialWeights = [0.5, 0.5];
const means = [0, 0];
const variances = [1, 4];
const isStationary = state => state.caseId === 'stationary';

function workbench(state) {
  const fixed = isStationary(state);
  return {
    problemCue: 'x는 두 독립 관측, z는 각 관측의 숨은 성분 번호, q는 z에 주는 확률분포예요. L은 두 점의 로그우도, B는 그 하한(ELBO)이에요. 모델 파라미터 θ에서 첫 성분 혼합비 π₁만 조정해요.',
    setupSlots: {
      templateTex: 'L(\\theta)=\\slot{0}+\\slot{1}',
      readyNote: 'L−B는 log(q(z)/p(z|x,θ))를 q로 평균 낸 값이에요. 이 간격이 q에서 사후분포로 잰 KL이에요.',
      slots: [
        { id: 'base', label: '하한', def: null, options: [
          { id: 'elbo', label: 'ELBO', tex: 'B(q,\\theta)', valid: true },
          { id: 'joint', label: '결합 로그밀도의 기댓값', tex: '\\mathbb E_q\\log p(x,z|\\theta)', valid: false,
            conflictReason: 'ELBO를 만들려면 이 기댓값에 q의 엔트로피를 더해야 해요.' },
        ] },
        { id: 'gap', label: '간격', def: null, options: [
          { id: 'reverse', label: '사후분포에서 q로', tex: 'D_{\\rm KL}(p\\Vert q)', valid: false,
            conflictReason: 'L−B에서 로그 비율을 평균 낼 때의 가중치는 q예요. 따라서 KL의 첫 인수는 q예요.' },
          { id: 'forward', label: 'q에서 사후분포로', tex: 'D_{\\rm KL}(q\\Vert p(z|x,\\theta))', valid: true },
        ] },
      ],
    },
    decisionSteps: [
      { id: 'touch', goal: '첫 등호', prompt: '갱신 전 혼합비에서 하한을 로그우도와 같게 하려면 어떻게 할까요?', choices: [
        { id: 'drop', label: '엔트로피를 빼고 기댓값만 써요', valid: false,
          conflictTex: '-1.8431+0.6365\\approx-1.2066',
          conflictReason: '첫 관측의 기댓값은 −1.8431이에요. 사후분포의 엔트로피 0.6365를 더해야 그 점의 로그우도와 같아져요.' },
        { id: 'posterior', label: 'q를 현재 사후분포로 맞춰요', valid: true,
          resultTex: 'L(\\theta^t)=B(q^t,\\theta^t)',
          why: 't는 현재 반복 번호예요. E-step에서 qᵗ를 현재 사후분포로 두면 KL이 0이 돼요.' },
      ] },
      { id: 'maximize', goal: 'M-step의 하한', prompt: '혼합비 후보들을 같은 하한 위에서 비교하려면 무엇을 고정해야 할까요?', choices: [
        { id: 'weight', label: 'q를 고정하고 혼합비를 골라요', valid: true,
          resultTex: 'B(q^t,\\theta^t)\\le B(q^t,\\theta^{t+1})',
          why: 'B는 결합 로그밀도의 기댓값 Q와 q의 엔트로피를 더한 값이에요. q를 고정하면 엔트로피가 일정해 Q와 B가 같은 혼합비에서 최대가 돼요. 갱신 전 혼합비도 후보이므로 B는 줄지 않아요.' },
        { id: 'both', label: '각 후보 혼합비에서 q도 다시 맞춰요', valid: false,
          conflictTex: 'B(q^t,\\theta^{t+1})\\quad\\text{vs.}\\quad B(q^{t+1},\\theta^{t+1})',
          conflictReason: 'q를 바꾸면 하한 곡선도 바뀌어요. M-step에서는 E-step에서 정한 q를 모든 후보에 써요.' },
      ] },
      { id: 'ceiling', goal: '새 로그우도', prompt: '새 혼합비의 하한에서 로그우도를 어떻게 구할까요?', choices: [
        { id: 'negative', label: 'KL을 빼서 로그우도를 구해요', valid: false,
          conflictTex: 'D_{\\rm KL}\\ge 0',
          conflictReason: 'L−B=KL이므로 로그우도는 B+KL이에요.' },
        { id: 'positive', label: '하한에 음이 아닌 KL을 더해요', valid: true,
          resultTex: 'B(q^t,\\theta^{t+1})\\le L(\\theta^{t+1})',
          why: '로그우도 증가량 ΔL은 고정한 qᵗ에서의 하한 증가량 ΔB와 새 KL의 합이에요. 둘 다 0 이상이고, qᵗ가 새 사후분포와 같으면 KL은 0이에요.' },
      ] },
    ],
    verifyNote: fixed ? '\\Delta L=0+0=\\log 1=0'
      : '\\Delta L=\\log(19/18)\\approx\\underbrace{0.0279}_{\\Delta B}+\\underbrace{0.0262}_{\\rm KL}=0.0541',
  };
}

const traceSteps = [
  { id: 'start', label: '출발' }, { id: 'first-e', label: '첫 E-step' },
  { id: 'first-m', label: 'M-step' }, { id: 'read', label: '우도비 확인' },
  { id: 'second-e', label: '다음 E-step' },
];
const predict = {
  prompt: 'q를 고정한 M-step 직후, 새 로그우도와 하한은 어떤 관계인가요?',
  options: [
    { id: 'above', label: '로그우도는 하한 이상이에요', correct: true },
    { id: 'below', label: '로그우도가 항상 더 작아요', correct: false },
    { id: 'equal', label: '두 값은 항상 같아요', correct: false },
  ],
  explain: '로그우도에서 하한을 빼면 고정한 q와 새 사후분포 사이의 KL이 남아요. 정리노트 예시에서는 0.0262, 정지점에서는 0이에요.',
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
  const data = fixed ? '(교과서 보충) 두 관측값은 0과 √(16 ln 2/3)이에요.' : '두 관측값은 0과 √(8 ln 2/3)이에요.';
  const details = [
    data + ' q는 각 관측의 숨은 성분 번호 zₙ에 주는 확률분포예요. 두 점 모두 첫 성분 확률 1/2로 시작해요. 두 정규분포의 평균은 0, 분산은 각각 1과 4로 고정해요. θᵗ는 t번째 반복의 모델 파라미터예요.',
    fixed ? '혼합비가 같을 때 두 점의 성분 밀도비는 각각 2:1과 1:2예요. 첫 성분의 사후확률(책임도) 2/3와 1/3을 q에 넣으면 KL이 0이 돼요.'
      : '혼합비가 같을 때 두 점의 성분 밀도비는 각각 2:1과 1:1이에요. 첫 성분의 사후확률(책임도) 2/3와 1/2을 q에 넣으면 KL이 0이 돼요.',
    fixed ? '책임도 평균 (2/3+1/3)/2가 1/2예요. 하한을 최대화해도 혼합비는 그대로예요.'
      : '고정한 두 책임도의 평균 (2/3+1/2)/2=7/12가 하한을 최대화하는 혼합비예요.',
    fixed ? '두 점 모두 갱신 전후의 혼합밀도가 같아서 전체 우도비는 1이에요.'
      : '갱신 후 밀도를 갱신 전 밀도로 나누면 첫 점은 (1+7/12)/(1+1/2)=19/18, 둘째 점은 1이에요. 독립인 두 점의 우도비는 둘을 곱한 19/18이에요.',
    fixed ? '혼합비가 그대로여서 다시 구한 책임도도 같아요. 하한과 로그우도는 계속 같아요.'
      : '혼합비 7/12에서 다시 구한 책임도는 14/19와 7/12예요. q를 갱신하면 하한이 새 로그우도에 닿아요.',
  ];
  const changes = [
    { id: 'pi', label: '첫 성분 혼합비 π₁', before: weightWords[Math.max(0,i-1)], after: weightWords[i], frozen: i !== 2 },
    { id: 'q', label: '두 점의 첫 성분 확률 q', before: qWords[Math.max(0,i-1)], after: qWords[i], frozen: i !== 1 && i !== 4 },
  ];
  if (i === 3) changes.push({ id: 'reading', label: '전체 우도비 (갱신 후÷전)', before: '미확인', after: fixed ? '1' : '19/18', frozen: false });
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
      xLabel: '첫 성분 혼합비 π₁', yLabel: '로그우도(실선) · 하한(점선)',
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
  evaluate(state, ml) {
    if (state.mode === 'step') return experiment(state, ml);
    return { summary: isStationary(state)
      ? '(교과서 보충) 두 점의 첫 성분 책임도는 2/3와 1/3이에요. 평균이 1/2이므로 혼합비가 그대로예요.'
      : '두 점의 첫 성분 책임도는 2/3와 1/2예요. 혼합비는 1/2에서 두 책임도의 평균인 7/12로 바뀌어요.' };
  },
};
