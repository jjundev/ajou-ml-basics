// 1209 TA Practice EM Drill #1: Mean & Covariance (p.7), 16-Point GMM & EM S1-S3 (pp.8-14).
const TA16_PTS = [
  [-1.455436, 1.028351], [-1.866258, 1.649177], [-1.170283, 0.842316], [-1.514429, 0.445512],
  [-0.548822, 1.476062], [-0.522436, 0.819415], [3.846637, 2.023448], [-1.267446, -0.314314],
  [3.280379, 2.221665], [0.485186, 0.487002], [3.935493, 1.974806], [-0.024301, -0.048307],
  [-0.908353, -0.217424], [-0.565904, 0.177501], [1.521192, 0.983357], [-2.53977, -0.980644],
];

const TOY4_PTS = [
  [-2.0, -1.0], [-2.0, 1.0], [2.0, -1.0], [2.0, 1.0],
];

const CONTOUR_LEVELS = [0.1, 0.3, 0.6, 0.9];
const CONTOUR_RADII = CONTOUR_LEVELS.map(lv => Math.sqrt(-2 * Math.log(lv)));

const CASES = {
  ta16: {
    id: 'ta16',
    label: '조교 실습 16점 (seed=181, 원형 6 + 직선 10)',
    pts: TA16_PTS,
    mu0: [[-2.0, -1.0], [2.0, 2.0]],
    Sig0: [[[1, 0], [0, 1]], [[1, 0], [0, 1]]],
    pi0: [0.5, 0.5],
    xDom: [-4.0, 5.0],
    yDom: [-2.5, 3.5],
  },
  toy4: {
    id: 'toy4',
    label: '암산용 대칭 4점 (±2, ±1)',
    pts: TOY4_PTS,
    mu0: [[-2.0, 0.0], [2.0, 0.0]],
    Sig0: [[[1, 0], [0, 1]], [[1, 0], [0, 1]]],
    pi0: [0.5, 0.5],
    xDom: [-4.5, 4.5],
    yDom: [-3.0, 3.0],
  },
};

function fmt(v, d = 2) {
  if (!Number.isFinite(v)) return '0';
  if (Math.abs(v) < 1e-10) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return Number(v.toFixed(d)).toString();
}

function gauss2d(pt, mu, Sig) {
  const dx = pt[0] - mu[0];
  const dy = pt[1] - mu[1];
  const a = Sig[0][0];
  const b = Sig[0][1];
  const c = Sig[1][1];
  const det = a * c - b * b;
  const safeDet = det > 1e-12 ? det : 1e-12;
  const inv00 = c / safeDet;
  const inv01 = -b / safeDet;
  const inv11 = a / safeDet;
  const quad = dx * dx * inv00 + 2 * dx * dy * inv01 + dy * dy * inv11;
  return Math.exp(-0.5 * quad) / (2 * Math.PI * Math.sqrt(safeDet));
}

function logLik2d(pts, mus, Sigs, pis) {
  let L = 0;
  for (let n = 0; n < pts.length; n++) {
    let mix = 0;
    for (let k = 0; k < pis.length; k++) {
      mix += pis[k] * gauss2d(pts[n], mus[k], Sigs[k]);
    }
    L += Math.log(mix > 1e-300 ? mix : 1e-300);
  }
  return L;
}

function eStep2d(pts, mus, Sigs, pis) {
  const N = pts.length;
  const K = pis.length;
  const R = [];
  const Nk = new Array(K).fill(0);
  for (let n = 0; n < N; n++) {
    const row = new Array(K);
    let s = 0;
    for (let k = 0; k < K; k++) {
      const v = pis[k] * gauss2d(pts[n], mus[k], Sigs[k]);
      row[k] = v;
      s += v;
    }
    const denom = s > 1e-300 ? s : 1;
    for (let k = 0; k < K; k++) {
      row[k] /= denom;
      Nk[k] += row[k];
    }
    R.push(row);
  }
  return { R, Nk };
}

function mStep2d(pts, R, opts = {}) {
  const N = pts.length;
  const K = R[0].length;
  const Nk = new Array(K).fill(0);
  const mus = [];
  const Sigs = [];
  const pis = [];
  for (let k = 0; k < K; k++) {
    let nk = 0;
    let mx = 0;
    let my = 0;
    for (let n = 0; n < N; n++) {
      nk += R[n][k];
      mx += R[n][k] * pts[n][0];
      my += R[n][k] * pts[n][1];
    }
    const safeNk = nk > 1e-9 ? nk : 1e-9;
    Nk[k] = nk;
    const mu = [mx / safeNk, my / safeNk];
    mus.push(mu);
    let s11 = 0;
    let s12 = 0;
    let s22 = 0;
    for (let n = 0; n < N; n++) {
      const dx = pts[n][0] - mu[0];
      const dy = pts[n][1] - mu[1];
      s11 += R[n][k] * dx * dx;
      s12 += R[n][k] * dx * dy;
      s22 += R[n][k] * dy * dy;
    }
    const cov12 = opts.diagOnly ? 0 : s12 / safeNk;
    Sigs.push([
      [Math.max(s11 / safeNk, 1e-4), cov12],
      [cov12, Math.max(s22 / safeNk, 1e-4)],
    ]);
    pis.push(nk / N);
  }
  return { mus, Sigs, pis, Nk };
}

function fitOneGaussian(pts) {
  const N = pts.length;
  let mx = 0;
  let my = 0;
  for (let n = 0; n < N; n++) {
    mx += pts[n][0];
    my += pts[n][1];
  }
  const mu = [mx / N, my / N];
  let s11 = 0;
  let s12 = 0;
  let s22 = 0;
  for (let n = 0; n < N; n++) {
    const dx = pts[n][0] - mu[0];
    const dy = pts[n][1] - mu[1];
    s11 += dx * dx;
    s12 += dx * dy;
    s22 += dy * dy;
  }
  const Sig = [[s11 / N, s12 / N], [s12 / N, s22 / N]];
  const L = logLik2d(pts, [mu], [Sig], [1.0]);
  return { mu, Sig, L };
}

function runEmHistory(c, opts = {}) {
  let mus = c.mu0.map(v => v.slice());
  let Sigs = c.Sig0.map(M => [M[0].slice(), M[1].slice()]);
  let pis = c.pi0.slice();
  const Lhist = [logLik2d(c.pts, mus, Sigs, pis)];
  const snaps = { 0: { mus, Sigs, pis, R: null, Nk: null, L: Lhist[0] } };
  let iter = 0;
  for (let t = 1; t <= 200; t++) {
    let R;
    let Nk;
    if (opts.uniformResp) {
      R = c.pts.map(() => [0.5, 0.5]);
      Nk = [c.pts.length * 0.5, c.pts.length * 0.5];
    } else {
      const es = eStep2d(c.pts, mus, Sigs, pis);
      R = es.R;
      Nk = es.Nk;
    }
    if (t === 1) {
      snaps.e1 = { mus, Sigs, pis, R, Nk, L: Lhist[0] };
    }
    const ms = mStep2d(c.pts, R, opts);
    mus = ms.mus;
    Sigs = ms.Sigs;
    pis = ms.pis;
    const Lt = logLik2d(c.pts, mus, Sigs, pis);
    Lhist.push(Lt);
    iter = t;
    if (t === 1 || t === 10) {
      snaps[t] = { mus, Sigs, pis, R, Nk: ms.Nk, L: Lt };
    }
    if (Lt - Lhist[Lhist.length - 2] < 1e-6) break;
  }
  const finalE = opts.uniformResp
    ? { R: c.pts.map(() => [0.5, 0.5]), Nk: [c.pts.length * 0.5, c.pts.length * 0.5] }
    : eStep2d(c.pts, mus, Sigs, pis);
  snaps.final = { mus, Sigs, pis, R: finalE.R, Nk: finalE.Nk, L: Lhist[Lhist.length - 1], iter };
  return { snaps, Lhist, iter };
}

function contourEllipses(mu, Sig, ml, cls, radii) {
  const eig = ml.eigSym2x2(Sig);
  const l1 = Math.max(eig.values[0], 1e-6);
  const l2 = Math.max(eig.values[1], 1e-6);
  const angleDeg = (Math.atan2(eig.vectors[0][1], eig.vectors[0][0]) * 180) / Math.PI;
  return radii.map(r => ({
    cx: mu[0],
    cy: mu[1],
    rx: r * Math.sqrt(l1),
    ry: r * Math.sqrt(l2),
    angleDeg,
    cls,
  }));
}

function ellipseCurve(mu, Sig, ml, radius, cls) {
  return {
    points: ml.gaussianEllipse2D(mu, Sig, radius, 56),
    cls,
  };
}

function getCase(state) {
  return CASES[state.caseId] || CASES.ta16;
}

function workbench(state) {
  const c = getCase(state);
  const es = eStep2d(c.pts, c.mu0, c.Sig0, c.pi0);
  const ms = mStep2d(c.pts, es.R);
  return {
    problemCue:
      '고정된 관측 데이터 X={x₁,…,x_N} (N=' + c.pts.length + ')과 현재 모수 θ⁽ᵗ⁾={μₖ, Σₖ, πₖ}가 주어졌어요. ' +
      '먼저 E-step에서 각 점의 책임도 rₙₖ를 구하고, 다음 M-step에서 rₙₖ를 고정한 채 새로운 평균 μₖ, 공분산 Σₖ, 혼합비 πₖ를 계산해요.',
    setupSlots: {
      templateTex: 'r_{nk} = \\frac{\\slot{0}}{\\slot{1}}',
      readyNote: '분자는 성분 k의 가중 밀도 πₖ N(xₙ|μₖ,Σₖ), 분모는 모든 성분 j=1…K의 합이라서 각 점마다 ∑ₖ rₙₖ = 1이 보장돼요.',
      slots: [
        {
          id: 'num',
          label: '분자 (성분 k의 가중 밀도)',
          def: 'pi_gauss',
          options: [
            {
              id: 'pi_gauss',
              label: 'πₖ N(xₙ | μₖ, Σₖ)',
              tex: '\\pi_k \\mathcal{N}(\\mathbf{x}_n \\mid \\boldsymbol{\\mu}_k, \\boldsymbol{\\Sigma}_k)',
              valid: true,
              dimLabel: '스칼라 (≥0)',
            },
            {
              id: 'gauss_only',
              label: 'N(xₙ | μₖ, Σₖ) (πₖ 생략)',
              tex: '\\mathcal{N}(\\mathbf{x}_n \\mid \\boldsymbol{\\mu}_k, \\boldsymbol{\\Sigma}_k)',
              valid: false,
              conflictTex: 'r_{nk} \\propto \\mathcal{N}(\\mathbf{x}_n \\mid \\boldsymbol{\\mu}_k, \\boldsymbol{\\Sigma}_k)',
              conflictReason: '사전 혼합비 πₖ를 빼면 전체 데이터에서 각 성분이 차지하는 비중(선험 확률)이 무시돼요.',
            },
          ],
        },
        {
          id: 'den',
          label: '분모 (전체 성분 정규화 합)',
          def: null,
          options: [
            {
              id: 'sum_j',
              label: '∑ⱼ πⱼ N(xₙ | μⱼ, Σⱼ)',
              tex: '\\sum_{j=1}^K \\pi_j \\mathcal{N}(\\mathbf{x}_n \\mid \\boldsymbol{\\mu}_j, \\boldsymbol{\\Sigma}_j)',
              valid: true,
              dimLabel: '스칼라 p(xₙ)',
            },
            {
              id: 'sum_n',
              label: '∑ₘ πₖ N(xₘ | μₖ, Σₖ) (데이터 합)',
              tex: '\\sum_{m=1}^N \\pi_k \\mathcal{N}(\\mathbf{x}_m \\mid \\boldsymbol{\\mu}_k, \\boldsymbol{\\Sigma}_k)',
              valid: false,
              conflictTex: '\\sum_{k=1}^K r_{nk} \\neq 1',
              conflictReason: '성분 j가 아니라 데이터 m으로 나누면 한 점 xₙ에 대한 성분 확률 합 ∑ₖ rₙₖ = 1이 깨져요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'step_mu',
        goal: 'M-step에서 새 평균 μₖ를 구할 때 나눗셈 분모를 고르세요.',
        prompt: '유효 표본수 Nₖ = ∑ₙ rₙₖ를 정의했을 때, 새 평균 μₖ의 올바른 식은?',
        choices: [
          {
            id: 'div_nk',
            label: 'μₖ = (1 / Nₖ) ∑ₙ rₙₖ xₙ (가중평균)',
            valid: true,
            resultTex: '\\begin{aligned}\\boldsymbol{\\mu}_k^{\\text{new}} &= \\frac{1}{N_k}\\sum_{n=1}^N r_{nk}\\mathbf{x}_n,\\\\ N_k &= \\sum_{n=1}^N r_{nk}\\end{aligned}',
            why: '각 점이 지분 rₙₖ만큼 기여하므로 가중치 총합 Nₖ로 나눠야 성분 k의 무게중심이 돼요. 첫 M-step에서 N₁=' + fmt(ms.Nk[0]) + ', N₂=' + fmt(ms.Nk[1]) + '이에요.',
          },
          {
            id: 'div_n',
            label: 'μₖ = (1 / N) ∑ₙ rₙₖ xₙ (전체 개수 N으로 나눔)',
            valid: false,
            conflictTex: '\\frac{1}{N}\\sum_{n=1}^N r_{nk}\\mathbf{x}_n = \\pi_k \\boldsymbol{\\mu}_k^{\\text{new}}',
            conflictReason: '가중치 합 Nₖ가 아니라 전체 N으로 나누면 평균이 πₖ배만큼 원점 쪽으로 축소돼 버려요.',
          },
        ],
      },
      {
        id: 'step_cov_pi',
        goal: 'M-step의 공분산 Σₖ와 혼합비 πₖ를 완성하세요.',
        prompt: '방금 구한 새 평균 μₖ와 Nₖ로 Σₖ, πₖ를 갱신하는 식은?',
        choices: [
          {
            id: 'weighted_cov_pi',
            label: 'Σₖ = (1/Nₖ)∑ₙ rₙₖ(xₙ−μₖ)(xₙ−μₖ)ᵀ,  πₖ = Nₖ/N',
            valid: true,
            resultTex: '\\begin{aligned}\\boldsymbol{\\Sigma}_k^{\\text{new}} &= \\frac{1}{N_k}\\sum_{n=1}^N r_{nk}\\mathbf{d}_{nk}\\mathbf{d}_{nk}^\\top\\\\ \\mathbf{d}_{nk}&=\\mathbf{x}_n-\\boldsymbol{\\mu}_k,\\;\\pi_k^{\\text{new}}=\\frac{N_k}{N}\\end{aligned}',
            why: '공분산은 새 평균 μₖ 기준 편차 외적을 rₙₖ로 가중평균하고, 혼합비 πₖ는 전체 N 중 성분 k의 유효 지분 Nₖ/N으로 갱신해요. 첫 M-step에서 π=[' + fmt(ms.pis[0]) + ', ' + fmt(ms.pis[1]) + ']이에요.',
          },
          {
            id: 'unweighted_cov',
            label: 'Σₖ = (1/N)∑ₙ (xₙ−μₖ)(xₙ−μₖ)ᵀ (rₙₖ 없이 전체 점 사용)',
            valid: false,
            conflictTex: '\\boldsymbol{\\Sigma}_k \\text{ ignores } r_{nk}',
            conflictReason: '책임도 rₙₖ를 빼고 모든 점을 동일하게 넣으면 두 성분이 서로 다른 클러스터 모양을 학습할 수 없어요.',
          },
        ],
      },
    ],
    verifyNote:
      '검산: N₁ + N₂ = ' + fmt(ms.Nk[0]) + ' + ' + fmt(ms.Nk[1]) + ' = ' + c.pts.length + ' = N이고, π₁ + π₂ = ' + fmt(ms.pis[0] + ms.pis[1]) + ' = 1이 항상 성립해요.',
  };
}

module.exports = {
  id: 'gmm-em-s1-s3-1209',
  title: 'GMM 공분산과 EM S1–S3 단계별 실습',
  archetype: 'trace',
  cases: [
    { id: 'ta16', label: CASES.ta16.label },
    { id: 'toy4', label: CASES.toy4.label },
  ],
  params: [
    { key: 'v1', label: 'Var(x₁) (가로 퍼짐)', min: 0.4, max: 3.0, step: 0.2, def: 1.0, mode: 'cov_tuner' },
    { key: 'v2', label: 'Var(x₂) (세로 퍼짐)', min: 0.4, max: 3.0, step: 0.2, def: 1.0, mode: 'cov_tuner' },
    { key: 'rho', label: '상관계수 ρ (기울기)', min: -0.8, max: 0.8, step: 0.2, def: 0.0, mode: 'cov_tuner' },
  ],
  conds: [
    { key: 'twoComp', label: 'K=2 두 가우시안 사용 (끄면: K=1 단일 가우시안, p.8)', def: true, mode: 'premise_break' },
    { key: 'fullCov', label: '전체 공분산 Σ 사용 (끄면: 비대각 Cov=0 강제)', def: true, mode: 'premise_break' },
    { key: 'bayesResp', label: '베이즈 책임도 rₙₖ 사용 (끄면: 균등 0.5 고정)', def: true, mode: 'premise_break' },
  ],
  modes: [
    {
      key: 'em_trace',
      label: 'EM 반복 (S1–S3)',
      archetype: 'trace',
      traceSteps: [
        { id: 's1', label: 'S1 초기화 (p.9)' },
        { id: 's2', label: 'S2 첫 E-step: 책임도 rₙₖ (p.10)' },
        { id: 's3', label: 'S3 첫 M-step: 모수 갱신 (p.11)' },
        { id: 't10', label: '10회 반복 스냅샷 (p.13)' },
        { id: 'conv', label: '수렴 결과 (p.14)' },
      ],
      predict: {
        prompt: 'S1 초기화에서 첫 E-step(S2)을 거쳐 첫 M-step(S3)을 수행하면 로그우도 L은 어떻게 바뀔까요?',
        options: [
          { id: 'inc', label: '초기값보다 커져요 (단조 증가)', correct: true },
          { id: 'same', label: '책임도만 바뀌므로 그대로 유지돼요', correct: false },
          { id: 'dec', label: '타원이 커져서 우도가 줄어들어요', correct: false },
        ],
        answerId: 'inc',
        explain: 'M-step은 고정된 책임도 rₙₖ 아래 Q 함수를 최대화하므로 로그우도 L(θ)가 초기값보다 반드시 크거나 같아져요.',
        check: { before: { traceIndex: 0 }, after: { traceIndex: 2 }, tiles: ['L', 'pi1'] },
      },
    },
    {
      key: 'cov_tuner',
      label: '공분산 Σ와 2D 타원 (p.7)',
      archetype: 'tuner',
      predict: {
        prompt: 'Var(x₁)=2.0, Var(x₂)=1.0에서 상관계수 ρ를 0에서 0.8로 높이면 타원과 trace(Σ)는 어떻게 바뀔까요?',
        options: [
          { id: 'tilt', label: '타원은 오른쪽 위로 기울고, 대각합 trace(Σ)=λ₁+λ₂는 3으로 유지돼요', correct: true },
          { id: 'grow', label: '타원 면적(det Σ)과 trace(Σ)가 함께 커져요', correct: false },
        ],
        answerId: 'tilt',
        explain: '비대각 성분 Cov(x₁,x₂)가 커지면 타원이 기울고 두 고유값의 차이가 벌어지지만, 대각합 λ₁+λ₂ = Var(x₁)+Var(x₂)는 변하지 않아요.',
        check: {
          before: { params: { v1: 2.0, v2: 1.0, rho: 0.0 } },
          after: { params: { v1: 2.0, v2: 1.0, rho: 0.8 } },
          tiles: ['cov12', 'trace', 'det'],
        },
      },
    },
    {
      key: 'premise_break',
      label: '전제 깨기 (K=1·대각Σ·균등r)',
      archetype: 'breaker',
      predict: {
        prompt: '두 군집(원형 6점 + 기울어진 직선 10점)에 K=1 단일 가우시안(p.8)을 쓰면 로그우도 L은 어떻게 될까요?',
        options: [
          { id: 'drop', label: '두 모양을 한 타원으로 덮어야 해서 L이 크게 떨어져요', correct: true },
          { id: 'same', label: '데이터가 같으니 L은 거의 같아요', correct: false },
        ],
        answerId: 'drop',
        explain: '16점 실습에서 K=2 EM 수렴 우도는 −36.51이지만 K=1 단일 가우시안은 −49.51로 설명력이 크게 떨어져요.',
        check: {
          before: { conds: { twoComp: true, fullCov: true, bayesResp: true } },
          after: { conds: { twoComp: false, fullCov: true, bayesResp: true } },
          tiles: ['L_cur', 'L_gap'],
        },
      },
    },
    {
      key: 'em_workbench',
      label: 'E/M-step 수식 조립',
      archetype: 'workbench',
      workbench,
    },
  ],
  evaluate(state, ml) {
    const c = getCase(state);
    const mode = state.mode || 'em_trace';

    if (mode === 'em_trace') {
      const idx = Math.max(0, Math.min(4, state.traceIndex || 0));
      const { snaps, iter } = runEmHistory(c);
      const oneG = fitOneGaussian(c.pts);
      const s0 = snaps[0];
      const se1 = snaps.e1;
      const s1 = snaps[1];
      const s10 = snaps[10] || snaps.final;
      const sf = snaps.final;

      const cur = idx === 0 ? s0 : idx === 1 ? se1 : idx === 2 ? s1 : idx === 3 ? s10 : sf;
      const showColors = idx >= 1;
      const points = c.pts.map((pt, n) => {
        if (!showColors) {
          return { x: pt[0], y: pt[1], r: 4.5, cls: 'fig-muted' };
        }
        const r2 = cur.R[n][1];
        const cls = r2 >= 0.7 ? 'fig-accent' : r2 <= 0.3 ? 'fig-danger' : 'fig-ink';
        return { x: pt[0], y: pt[1], r: 4.5, cls };
      });
      points.push({ x: cur.mus[0][0], y: cur.mus[0][1], r: 5.5, label: 'μ₁', cls: 'fig-danger' });
      points.push({ x: cur.mus[1][0], y: cur.mus[1][1], r: 5.5, label: 'μ₂', cls: 'fig-accent' });

      const ellipses = [
        ...contourEllipses(cur.mus[0], cur.Sigs[0], ml, 'fig-danger', [CONTOUR_RADII[0], CONTOUR_RADII[1], CONTOUR_RADII[2]]),
        ...contourEllipses(cur.mus[1], cur.Sigs[1], ml, 'fig-accent', [CONTOUR_RADII[0], CONTOUR_RADII[1], CONTOUR_RADII[2]]),
      ];
      const dashedCurves = [];
      if (idx === 2) {
        dashedCurves.push(ellipseCurve(s0.mus[0], s0.Sigs[0], ml, CONTOUR_RADII[1], 'fig-danger'));
        dashedCurves.push(ellipseCurve(s0.mus[1], s0.Sigs[1], ml, CONTOUR_RADII[1], 'fig-accent'));
      }

      const titleMap = [
        'S1: 초기 가우시안 2개 (p.9)',
        'S2: 첫 E-step 책임도 rₙₖ 색칠 (p.10)',
        'S3: 첫 M-step 갱신 (점선: S1, 실선: 갱신 후, p.11)',
        '10회 반복 후 GMM 등고선 (p.13)',
        '수렴 완료 (' + iter + '회 반복, p.14)',
      ];

      let changes = [];
      if (idx === 1) {
        changes = [
          { id: 'mu', label: '모수 μ₁, μ₂ (고정)', before: '[' + fmt(s0.mus[0][0]) + ',' + fmt(s0.mus[0][1]) + ']', after: '[' + fmt(s0.mus[0][0]) + ',' + fmt(s0.mus[0][1]) + ']', frozen: true },
          { id: 'pi', label: '혼합비 π (고정)', before: '[' + fmt(s0.pis[0]) + ', ' + fmt(s0.pis[1]) + ']', after: '[' + fmt(s0.pis[0]) + ', ' + fmt(s0.pis[1]) + ']', frozen: true },
          { id: 'nk', label: '유효 표본수 [N₁, N₂]', before: '미계산', after: '[' + fmt(se1.Nk[0]) + ', ' + fmt(se1.Nk[1]) + ']', frozen: false },
          { id: 'r6', label: '겹침 점 책임도 rₙ₁ (최대 변화)', before: '균등 0.50', after: fmt(se1.R[Math.min(5, c.pts.length - 1)][0]), frozen: false },
        ];
      } else if (idx === 2) {
        changes = [
          { id: 'r_fix', label: '책임도 rₙₖ·[N₁,N₂] (고정)', before: '[' + fmt(se1.Nk[0]) + ', ' + fmt(se1.Nk[1]) + ']', after: '[' + fmt(s1.Nk[0]) + ', ' + fmt(s1.Nk[1]) + ']', frozen: true },
          { id: 'pi_upd', label: '혼합비 [π₁, π₂]', before: '[' + fmt(s0.pis[0]) + ', ' + fmt(s0.pis[1]) + ']', after: '[' + fmt(s1.pis[0]) + ', ' + fmt(s1.pis[1]) + ']', frozen: false },
          { id: 'mu1_upd', label: '성분 1 중심 μ₁', before: '[' + fmt(s0.mus[0][0]) + ', ' + fmt(s0.mus[0][1]) + ']', after: '[' + fmt(s1.mus[0][0]) + ', ' + fmt(s1.mus[0][1]) + ']', frozen: false },
          { id: 'L_upd', label: '로그우도 L(θ)', before: fmt(s0.L), after: fmt(s1.L), frozen: false },
        ];
      } else if (idx === 3) {
        changes = [
          { id: 'sum_pi', label: '확률합 π₁+π₂ (불변량)', before: '1', after: '1', frozen: true },
          { id: 'pi_10', label: '혼합비 [π₁, π₂]', before: '[' + fmt(s1.pis[0]) + ', ' + fmt(s1.pis[1]) + ']', after: '[' + fmt(s10.pis[0]) + ', ' + fmt(s10.pis[1]) + ']', frozen: false },
          { id: 'L_10', label: '로그우도 L(θ)', before: fmt(s1.L), after: fmt(s10.L), frozen: false },
        ];
      } else if (idx === 4) {
        changes = [
          { id: 'sum_pi', label: '확률합 π₁+π₂ (불변량)', before: '1', after: '1', frozen: true },
          { id: 'one_g', label: '비교 기준 K=1 우도 (p.8)', before: fmt(oneG.L), after: fmt(oneG.L), frozen: true },
          { id: 'pi_f', label: '최종 혼합비 [π₁, π₂]', before: '[' + fmt(s10.pis[0]) + ', ' + fmt(s10.pis[1]) + ']', after: '[' + fmt(sf.pis[0]) + ', ' + fmt(sf.pis[1]) + ']', frozen: false },
          { id: 'L_f', label: '최종 로그우도 L(θ)', before: fmt(s10.L), after: fmt(sf.L), frozen: false },
        ];
      }

      const curNk = cur.Nk || [c.pts.length * 0.5, c.pts.length * 0.5];
      return {
        tiles: [
          { id: 'L', label: '로그우도 L(θ)', val: fmt(cur.L) },
          { id: 'pi1', label: '혼합비 π₁ / π₂', val: fmt(cur.pis[0]) + ' / ' + fmt(cur.pis[1]) },
          { id: 'Nk', label: '유효 표본수 N₁ / N₂', val: fmt(curNk[0]) + ' / ' + fmt(curNk[1]) },
          { id: 'L1', label: '참고: K=1 우도 (p.8)', val: fmt(oneG.L) },
        ],
        formula:
          '\\mathcal{L}(\\theta) = \\sum_{n=1}^{' + c.pts.length + '} \\log\\!\\Big(' +
          fmt(cur.pis[0]) + '\\,\\mathcal{N}_1(\\mathbf{x}_n) + ' + fmt(cur.pis[1]) + '\\,\\mathcal{N}_2(\\mathbf{x}_n)\\Big) = ' + fmt(cur.L),
        summary:
          idx === 0
            ? 'S1(p.9): 두 가우시안을 μ₁=[' + fmt(s0.mus[0][0]) + ',' + fmt(s0.mus[0][1]) + ']ᵀ, μ₂=[' + fmt(s0.mus[1][0]) + ',' + fmt(s0.mus[1][1]) + ']ᵀ, Σ=I, π=[0.5,0.5]로 초기화해요.'
            : idx === 1
              ? 'S2(p.10): 모수를 고정한 채 각 점의 책임도 rₙₖ를 계산해 색칠해요. 유효 표본수는 N₁=' + fmt(se1.Nk[0]) + ', N₂=' + fmt(se1.Nk[1]) + '이에요.'
              : idx === 2
                ? 'S3(p.11): 책임도를 고정한 채 가중평균으로 모수를 갱신하면 점선(S1)에서 실선으로 이동하며 L이 ' + fmt(s0.L) + ' → ' + fmt(s1.L) + '로 커져요.'
                : idx === 3
                  ? '10회 반복(p.13): 두 가우시안이 원형 덩어리와 기울어진 직선 클러스터로 서서히 분리되며 L=' + fmt(s10.L) + '에 도달해요.'
                  : '수렴 완료(' + iter + '회, p.14): L이 ' + fmt(s0.L) + ' → ' + fmt(sf.L) + '로 단조 증가해 수렴했고, K=1 단일 가우시안(' + fmt(oneG.L) + ')보다 데이터를 훨씬 잘 설명해요.',
        changes,
        stage: {
          plot2d: {
            title: titleMap[idx],
            xLabel: 'x₁',
            yLabel: 'x₂',
            xDomain: c.xDom,
            yDomain: c.yDom,
            points,
            ellipses,
            dashedCurves,
          },
          matrixView: {
            id: 'params',
            title: '현재 단계 GMM 모수 (성분 1·2)',
            data: [
              ['성분 k', 'πₖ', 'μₖ,₁', 'μₖ,₂', 'Var(x₁)', 'Cov(x₁,x₂)', 'Var(x₂)'],
              ['k = 1', fmt(cur.pis[0]), fmt(cur.mus[0][0]), fmt(cur.mus[0][1]), fmt(cur.Sigs[0][0][0]), fmt(cur.Sigs[0][0][1]), fmt(cur.Sigs[0][1][1])],
              ['k = 2', fmt(cur.pis[1]), fmt(cur.mus[1][0]), fmt(cur.mus[1][1]), fmt(cur.Sigs[1][0][0]), fmt(cur.Sigs[1][0][1]), fmt(cur.Sigs[1][1][1])],
            ],
          },
        },
      };
    }

    if (mode === 'cov_tuner') {
      const v1 = state.params.v1 !== undefined ? state.params.v1 : 1.0;
      const v2 = state.params.v2 !== undefined ? state.params.v2 : 1.0;
      const rho = state.params.rho !== undefined ? state.params.rho : 0.0;
      const cov12 = rho * Math.sqrt(v1 * v2);
      const Sig = [[v1, cov12], [cov12, v2]];
      const mu = [0.5, 0.5];
      const eig = ml.eigSym2x2(Sig);
      const l1 = eig.values[0];
      const l2 = eig.values[1];
      const tr = v1 + v2;
      const det = v1 * v2 - cov12 * cov12;
      const ellipses = contourEllipses(mu, Sig, ml, 'fig-ink', CONTOUR_RADII);
      const s1 = Math.sqrt(l1);
      const s2 = Math.sqrt(l2);
      const vectors = [
        { x0: mu[0], y0: mu[1], x1: mu[0] + eig.vectors[0][0] * s1, y1: mu[1] + eig.vectors[0][1] * s1, cls: 'fig-accent' },
        { x0: mu[0], y0: mu[1], x1: mu[0] + eig.vectors[1][0] * s2, y1: mu[1] + eig.vectors[1][1] * s2, cls: 'fig-danger' },
      ];

      return {
        tiles: [
          { id: 'cov12', label: '비대각 Cov(x₁,x₂)', val: fmt(cov12) },
          { id: 'trace', label: '대각합 trace(Σ)=λ₁+λ₂', val: fmt(tr) },
          { id: 'det', label: '행렬식 det(Σ)=λ₁λ₂', val: fmt(det) },
          { id: 'eigs', label: '고유값 λ₁ / λ₂', val: fmt(l1) + ' / ' + fmt(l2) },
        ],
        formula:
          '\\boldsymbol{\\Sigma} = \\begin{bmatrix} ' + fmt(v1) + ' & ' + fmt(cov12) + ' \\\\ ' + fmt(cov12) + ' & ' + fmt(v2) +
          ' \\end{bmatrix},\\quad \\operatorname{tr}(\\boldsymbol{\\Sigma}) = ' + fmt(v1) + ' + ' + fmt(v2) + ' = ' + fmt(l1) + ' + ' + fmt(l2) + ' = ' + fmt(tr),
        summary:
          Math.abs(cov12) < 1e-6
            ? '비대각 Cov=0이라 타원이 x₁·x₂ 좌표축에 나란하게 정렬돼요(p.7 round/wide 사례). ρ를 움직여 기울기를 만들어 보세요.'
            : '비대각 Cov=' + fmt(cov12) + '이 0이 아니라서 타원이 대각선으로 기울어져요(p.7 tilted 사례). 고유벡터가 타원의 주축 방향이에요.',
        invariants: [
          { id: 'pd', label: '양의 정부호 유지 (det(Σ) = λ₁λ₂ > 0)', ok: det > 0 },
          { id: 'tr_eq', label: '대각합 불변: Var(x₁)+Var(x₂) = λ₁+λ₂', ok: Math.abs(tr - (l1 + l2)) < 1e-6 },
        ],
        targets: [
          { id: 'tilted', label: '기울어진 타원 달성 (|Cov(x₁,x₂)| ≥ 0.4)', achieved: Math.abs(cov12) >= 0.4 },
          { id: 'wide', label: '가로로 넓은 퍼짐 달성 (Var(x₁) ≥ 2.0)', achieved: v1 >= 2.0 },
        ],
        stage: {
          plot2d: {
            title: '2D 가우시안 등고선 (높이 10·30·60·90%, p.7)',
            xLabel: 'x₁',
            yLabel: 'x₂',
            xDomain: [-4.0, 5.0],
            yDomain: [-2.5, 3.5],
            points: [{ x: mu[0], y: mu[1], r: 5, cls: 'fig-danger' }],
            ellipses,
            vectors,
          },
          matrixView: {
            id: 'cov',
            title: '공분산 행렬 Σ',
            data: [
              ['Σ', 'x₁', 'x₂'],
              ['x₁', fmt(v1), fmt(cov12)],
              ['x₂', fmt(cov12), fmt(v2)],
            ],
          },
        },
      };
    }

    if (mode === 'premise_break') {
      const twoComp = state.conds.twoComp !== false;
      const fullCov = state.conds.fullCov !== false;
      const bayesResp = state.conds.bayesResp !== false;

      const baseline = runEmHistory(c).snaps.final;
      const oneG = fitOneGaussian(c.pts);
      const curRun = !twoComp
        ? {
            mus: [oneG.mu],
            Sigs: [fullCov ? oneG.Sig : [[oneG.Sig[0][0], 0], [0, oneG.Sig[1][1]]]],
            pis: [1.0],
            L: logLik2d(c.pts, [oneG.mu], [fullCov ? oneG.Sig : [[oneG.Sig[0][0], 0], [0, oneG.Sig[1][1]]]], [1.0]),
          }
        : runEmHistory(c, { diagOnly: !fullCov, uniformResp: !bayesResp }).snaps.final;

      const Lgap = baseline.L - curRun.L;
      const muDist = curRun.mus.length >= 2
        ? Math.hypot(curRun.mus[0][0] - curRun.mus[1][0], curRun.mus[0][1] - curRun.mus[1][1])
        : 0;
      const covMax = Math.max(...curRun.Sigs.map(S => Math.abs(S[0][1])));

      const eq1Ok = twoComp && curRun.L > oneG.L + 0.5;
      const eq2Ok = fullCov;
      const eq3Ok = !twoComp ? false : bayesResp && muDist > 0.5;
      const anyBroken = !twoComp || !fullCov || !bayesResp;

      const ellipses = [];
      const points = c.pts.map(pt => ({ x: pt[0], y: pt[1], r: 4.5, cls: 'fig-muted' }));
      for (let k = 0; k < curRun.mus.length; k++) {
        const cls = k === 0 ? 'fig-danger' : 'fig-accent';
        ellipses.push(...contourEllipses(curRun.mus[k], curRun.Sigs[k], ml, cls, [CONTOUR_RADII[0], CONTOUR_RADII[1], CONTOUR_RADII[2]]));
        points.push({ x: curRun.mus[k][0], y: curRun.mus[k][1], r: 5.5, label: 'μ' + (k + 1), cls });
      }

      const eqChain = [
        {
          lhs: 'L(\\theta)',
          rel: '>',
          rhs: '\\mathcal{L}_{K=1}=' + fmt(oneG.L),
          valid: eq1Ok,
          brokenRel: '\\neq',
          brokenReason: !twoComp
            ? 'K=1 단일 가우시안은 원형 덩어리와 직선 클러스터를 타원 하나로 덮어 L=' + fmt(curRun.L) + '에 머물러요(p.8).'
            : '전제가 깨져 K=2인데도 K=1(' + fmt(oneG.L) + ')보다 우도가 높지 않아요.',
        },
        {
          lhs: '\\Sigma_2(1,2)',
          rel: '=',
          rhs: fmt(baseline.Sigs[1][0][1]),
          valid: eq2Ok && Math.abs(curRun.Sigs[curRun.Sigs.length - 1][0][1] - baseline.Sigs[1][0][1]) < 0.05,
          brokenRel: '\\neq',
          brokenReason: '비대각 공분산을 0으로 강제하면 타원이 좌표축에만 정렬돼 기울어진 직선 클러스터를 따라가지 못하고 L이 ' + fmt(Lgap) + '만큼 손실돼요.',
        },
        {
          lhs: '\\|\\boldsymbol{\\mu}_1-\\boldsymbol{\\mu}_2\\|',
          rel: '=',
          rhs: fmt(Math.hypot(baseline.mus[0][0] - baseline.mus[1][0], baseline.mus[0][1] - baseline.mus[1][1])),
          valid: eq3Ok && Math.abs(muDist - Math.hypot(baseline.mus[0][0] - baseline.mus[1][0], baseline.mus[0][1] - baseline.mus[1][1])) < 0.2,
          brokenRel: '\\neq',
          brokenReason: !twoComp
            ? '성분이 1개뿐이라 두 군집을 분리하는 중심 거리가 존재하지 않아요.'
            : '책임도를 모든 점에 0.5로 고정하면 두 가우시안이 모두 전체 평균으로 수렴해 겹쳐 버려요(∥μ₁−μ₂∥=0).',
        },
      ];

      let counterexample = null;
      if (anyBroken) {
        counterexample = !twoComp
          ? {
              title: '반례: 두 군집을 K=1 타원 하나로 적합 (p.8)',
              matrixTex: '\\mathbf{x}_1=(-2,0)^\\top,\\;\\mathbf{x}_2=(2,0)^\\top',
              checkTex: '\\mathcal{L}_{K=1}=' + fmt(curRun.L) + ' < \\mathcal{L}_{K=2}=' + fmt(baseline.L),
              takeaway: '서로 떨어진 두 군집을 가우시안 하나로 덮으면 빈 가운데 공간에 밀도를 낭비해 로그우도가 급감해요.',
            }
          : !bayesResp
            ? {
                title: '반례: 균등 책임도 rₙ₁=rₙ₂=0.5 고정',
                matrixTex: '\\boldsymbol{\\mu}_1^{\\text{new}} = \\boldsymbol{\\mu}_2^{\\text{new}} = \\frac{1}{N}\\sum_{n=1}^N \\mathbf{x}_n',
                checkTex: '\\|\\boldsymbol{\\mu}_1 - \\boldsymbol{\\mu}_2\\| = ' + fmt(muDist) + ',\\quad \\mathcal{L}=' + fmt(curRun.L),
                takeaway: 'E-step에서 점마다 다른 책임도 rₙₖ를 계산하지 않으면 M-step이 두 성분을 똑같은 평균으로 끌어당겨요.',
              }
            : {
                title: '반례: 대각 공분산(Cov=0) 강제',
                matrixTex: '\\boldsymbol{\\Sigma}_2 = \\begin{bmatrix} ' + fmt(curRun.Sigs[1][0][0]) + ' & 0 \\\\ 0 & ' + fmt(curRun.Sigs[1][1][1]) + ' \\end{bmatrix}',
                checkTex: '\\mathcal{L}_{\\text{대각}}=' + fmt(curRun.L) + ' < \\mathcal{L}_{\\text{전체}}=' + fmt(baseline.L),
                takeaway: '기울어진 직선 클러스터는 비대각 Cov(x₁,x₂)가 있어야 얇고 길게 감쌀 수 있어요.',
              };
      }

      return {
        tiles: [
          { id: 'L_cur', label: '현재 로그우도 L', val: fmt(curRun.L) },
          { id: 'L_gap', label: '기준(K=2 전체Σ) 대비 손실', val: fmt(Math.max(0, Lgap)) },
          { id: 'mu_dist', label: '두 중심 거리 ∥μ₁−μ₂∥', val: fmt(muDist) },
          { id: 'cov_max', label: '최대 |Cov(x₁,x₂)|', val: fmt(covMax) },
        ],
        formula:
          '\\mathcal{L}_{\\text{현재}} = ' + fmt(curRun.L) + ',\\qquad \\mathcal{L}_{K=2,\\text{전체}\\Sigma} = ' + fmt(baseline.L) +
          ',\\qquad \\Delta\\mathcal{L} = ' + fmt(curRun.L - baseline.L),
        summary: anyBroken
          ? '전제가 깨져 모델 설명력이 무너졌어요. 기준 K=2 전체 공분산(' + fmt(baseline.L) + ') 대비 로그우도가 ' + fmt(Math.max(0, Lgap)) + ' 낮아졌어요.'
          : '모든 전제가 유지돼 두 가우시안이 원형·직선 클러스터를 정확히 분리하고 L=' + fmt(curRun.L) + '을 달성해요.',
        eqChain,
        counterexample,
        stage: {
          plot2d: {
            title: anyBroken ? '전제 위반 결과 (L=' + fmt(curRun.L) + ')' : '정상 K=2 전체 공분산 GMM (L=' + fmt(curRun.L) + ')',
            xLabel: 'x₁',
            yLabel: 'x₂',
            xDomain: c.xDom,
            yDomain: c.yDom,
            points,
            ellipses,
          },
        },
      };
    }

    // em_workbench stage
    const es = eStep2d(c.pts, c.mu0, c.Sig0, c.pi0);
    const ms = mStep2d(c.pts, es.R);
    return {
      tiles: [
        { id: 'N1', label: '유효 표본수 N₁', val: fmt(ms.Nk[0]) },
        { id: 'N2', label: '유효 표본수 N₂', val: fmt(ms.Nk[1]) },
        { id: 'pi', label: '첫 M-step π₁ / π₂', val: fmt(ms.pis[0]) + ' / ' + fmt(ms.pis[1]) },
        { id: 'L1', label: '첫 M-step 우도 L', val: fmt(logLik2d(c.pts, ms.mus, ms.Sigs, ms.pis)) },
      ],
      formula:
        'N_1 = ' + fmt(ms.Nk[0]) + ',\\; N_2 = ' + fmt(ms.Nk[1]) +
        ',\\quad \\pi_1 = \\frac{' + fmt(ms.Nk[0]) + '}{' + c.pts.length + '} = ' + fmt(ms.pis[0]),
      summary: '오른쪽 수식 조립 단계를 따라 E-step 베이즈 정규화와 M-step 가중평균 공식을 완성해 보세요.',
      stage: {
        plot2d: {
          title: '첫 E-step → M-step 가중평균 이동 (p.10–11)',
          xLabel: 'x₁',
          yLabel: 'x₂',
          xDomain: c.xDom,
          yDomain: c.yDom,
          points: [
            ...c.pts.map((pt, n) => ({ x: pt[0], y: pt[1], r: 4.5, cls: es.R[n][1] >= 0.5 ? 'fig-accent' : 'fig-danger' })),
            { x: ms.mus[0][0], y: ms.mus[0][1], r: 5.5, label: 'μ₁', cls: 'fig-danger' },
            { x: ms.mus[1][0], y: ms.mus[1][1], r: 5.5, label: 'μ₂', cls: 'fig-accent' },
          ],
          ellipses: [
            ...contourEllipses(ms.mus[0], ms.Sigs[0], ml, 'fig-danger', [CONTOUR_RADII[1]]),
            ...contourEllipses(ms.mus[1], ms.Sigs[1], ml, 'fig-accent', [CONTOUR_RADII[1]]),
          ],
          dashedCurves: [
            ellipseCurve(c.mu0[0], c.Sig0[0], ml, CONTOUR_RADII[1], 'fig-danger'),
            ellipseCurve(c.mu0[1], c.Sig0[1], ml, CONTOUR_RADII[1], 'fig-accent'),
          ],
        },
      },
    };
  },
};
