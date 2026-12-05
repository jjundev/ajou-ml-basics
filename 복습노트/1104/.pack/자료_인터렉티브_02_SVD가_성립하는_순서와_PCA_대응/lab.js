// SVD가 성립하는 논리 순서와 PCA 1:1 대응 실험 (1104 PCA Part 2)

const CASES = {
  'axis-4pt': {
    id: 'axis-4pt',
    label: '사례 1: 축 정렬 2×4 (암산)',
    N: 4,
    X: [
      [2, -2, 2, -2],
      [1, 1, -1, -1],
    ],
    xTex: '\\begin{bmatrix}2 & -2 & 2 & -2\\\\ 1 & 1 & -1 & -1\\end{bmatrix}',
    xxtTex: '\\begin{bmatrix}16 & 0\\\\ 0 & 4\\end{bmatrix}',
    mu1: 16,
    mu2: 4,
    s1Tex: '4',
    s2Tex: '2',
    u1Tex: '\\begin{bmatrix}1\\\\ 0\\end{bmatrix}',
    u2Tex: '\\begin{bmatrix}0\\\\ 1\\end{bmatrix}',
    v1Tex: '\\tfrac{1}{2}(1,-1,1,-1)^\\top',
    v2Tex: '\\tfrac{1}{2}(1,1,-1,-1)^\\top',
    sigmaTex: '\\begin{bmatrix}4 & 0 & 0 & 0\\\\ 0 & 2 & 0 & 0\\end{bmatrix}',
    domain: [-5, 5],
  },
  'diag-3pt': {
    id: 'diag-3pt',
    label: '사례 2: 대각 축 2×3',
    N: 3,
    X: [
      [4, -2, -2],
      [2, -4, 2],
    ],
    xTex: '\\begin{bmatrix}4 & -2 & -2\\\\ 2 & -4 & 2\\end{bmatrix}',
    xxtTex: '\\begin{bmatrix}24 & 12\\\\ 12 & 24\\end{bmatrix}',
    mu1: 36,
    mu2: 12,
    s1Tex: '6',
    s2Tex: '2\\sqrt{3}',
    u1Tex: '\\tfrac{1}{\\sqrt{2}}\\begin{bmatrix}1\\\\ 1\\end{bmatrix}',
    u2Tex: '\\tfrac{1}{\\sqrt{2}}\\begin{bmatrix}1\\\\ -1\\end{bmatrix}',
    v1Tex: '\\tfrac{1}{\\sqrt{2}}(1,-1,0)^\\top',
    v2Tex: '\\tfrac{1}{\\sqrt{6}}(1,1,-2)^\\top',
    sigmaTex: '\\begin{bmatrix}6 & 0 & 0\\\\ 0 & 2\\sqrt{3} & 0\\end{bmatrix}',
    domain: [-6, 6],
  },
};

function r3(v) {
  const n = Math.round(v * 1000) / 1000;
  return Object.is(n, -0) ? 0 : n;
}

function r2(v) {
  const n = Math.round(v * 100) / 100;
  return Object.is(n, -0) ? 0 : n;
}

function computeSVD(c, ml, shift) {
  const N = c.N;
  const X = c.X.map((row) => row.map((v) => v + shift));
  const Xt = ml.transpose(X);
  const XXt = ml.matMul(X, Xt);
  const Strue = ml.matMul(c.X, ml.transpose(c.X)).map((row) => row.map((v) => v / N));
  const MdivN = XXt.map((row) => row.map((v) => v / N));

  const eig = ml.eigSym2x2(XXt);
  const eigTrue = ml.eigSym2x2(Strue);
  const mu1 = eig.values[0];
  const mu2 = eig.values[1];
  const s1 = Math.sqrt(Math.max(0, mu1));
  const s2 = Math.sqrt(Math.max(0, mu2));

  // Orient u1, u2 deterministically (first non-zero component positive)
  function orient(vec) {
    if (Math.abs(vec[0]) > 1e-9) return vec[0] < 0 ? vec.map((x) => -x) : vec.slice();
    return vec[1] < 0 ? vec.map((x) => -x) : vec.slice();
  }
  const u1 = orient(eig.vectors[0]);
  const u2 = orient(eig.vectors[1]);
  const U = [
    [u1[0], u2[0]],
    [u1[1], u2[1]],
  ];

  // v_i = (1 / sigma_i) * X^T u_i
  const XtU = ml.matMul(Xt, U);
  const v1 = XtU.map((row) => row[0] / s1);
  const v2 = XtU.map((row) => row[1] / s2);

  // PCA coordinates Z = U^T X = Sigma V^T (2 x N)
  const Z = ml.matMul(ml.transpose(U), X);

  return {
    N,
    X,
    Xt,
    XXt,
    Strue,
    MdivN,
    mu1,
    mu2,
    s1,
    s2,
    lambda1True: eigTrue.values[0],
    lambda2True: eigTrue.values[1],
    u1,
    u2,
    U,
    v1,
    v2,
    Z,
  };
}

function buildWorkbench(state) {
  const c = CASES[state.caseId] || CASES['axis-4pt'];
  const N = c.N;
  return {
    problemCue:
      '고정된 중심화 데이터 행렬 $\\mathbf X \\in \\mathbb R^{2\\times ' +
      N +
      '}$가 주어졌어요. $\\mathbf X=\\mathbf U\\mathbf\\Sigma\\mathbf V^\\top$를 미리 가정하지 않고, 대칭행렬의 고유분해(스펙트럼 정리)에서 출발해 정규직교 행렬 $\\mathbf V, \\mathbf U$와 특잇값 $\\mathbf\\Sigma$를 차례로 구성해요.',
    setupSlots: {
      templateTex: '\\mathbf M = \\slot{0}',
      readyNote: '대칭행렬 $\\mathbf X^\\top\\mathbf X$는 정규직교 고유벡터 $\\mathbf v_1,\\dots,\\mathbf v_' + N + '$가 항상 존재하고, $\\mathbf v^\\top(\\mathbf X^\\top\\mathbf X)\\mathbf v=\\|\\mathbf X\\mathbf v\\|^2\\ge 0$이므로 고윳값은 모두 $\\mu_i\\ge 0$이에요.',
      slots: [
        {
          id: 'sym',
          label: '출발 대칭행렬',
          def: null,
          options: [
            {
              id: 'xtx',
              label: '대칭행렬 XᵀX',
              tex: '\\mathbf X^\\top\\mathbf X',
              valid: true,
              dimLabel: N + '×' + N,
            },
            {
              id: 'rawx',
              label: '직사각 행렬 X 그대로',
              tex: '\\mathbf X',
              valid: false,
              dimLabel: '2×' + N,
              conflictTex: '\\det(\\mathbf X - \\mu\\mathbf I)\\text{ 정의 불가}',
              conflictReason:
                '$\\mathbf X$는 $2\\times ' + N + '$ 직사각 행렬이라 행렬식과 고유분해 $\\mathbf X\\mathbf v=\\mu\\mathbf v$ 자체가 성립하지 않아요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'xv_orth',
        goal: '1단계 · Xvᵢ의 직교성과 길이',
        prompt: '$\\mathbf X^\\top\\mathbf X\\mathbf v_i=\\mu_i\\mathbf v_i$를 만족하는 정규직교 축 $\\mathbf v_i$를 $\\mathbf X$에 통과시키면 어떤 성질이 나올까요?',
        choices: [
          {
            id: 'orth_norm',
            label: '서로 다른 Xvᵢ와 Xvⱼ의 내적은 0이고, 길이는 √μᵢ가 돼요',
            valid: true,
            resultTex: '\\begin{aligned}(\\mathbf X\\mathbf v_i)^\\top(\\mathbf X\\mathbf v_j)&=\\mathbf v_i^\\top(\\mathbf X^\\top\\mathbf X\\mathbf v_j)\\\\ &=\\mu_j(\\mathbf v_i^\\top\\mathbf v_j)=0\\ (i\\ne j)\\\\ \\|\\mathbf X\\mathbf v_i\\|&=\\sqrt{\\mu_i}=:\\sigma_i\\end{aligned}',
            why: '$\\mathbf v_i^\\top\\mathbf v_j=0$($i\\ne j$)과 $\\mathbf v_i^\\top\\mathbf v_i=1$을 내적 식에 그대로 대입하면 출력 벡터도 자동으로 직교하고 길이가 $\\sqrt{\\mu_i}$로 정해져요.',
          },
          {
            id: 'same_vec',
            label: '고유벡터 성질처럼 Xvᵢ = μᵢvᵢ가 그대로 성립해요',
            valid: false,
            conflictTex: '\\mathbf X\\mathbf v_i\\in\\mathbb R^2\\;\\neq\\;\\mu_i\\mathbf v_i\\in\\mathbb R^{' + N + '}',
            conflictReason: '$\\mathbf X\\mathbf v_i$는 2차원 벡터이고 $\\mathbf v_i$는 ' + N + '차원 벡터라 차원이 달라 등호를 쓸 수 없어요.',
          },
        ],
      },
      {
        id: 'u_def',
        goal: '2단계 · 왼쪽 특이벡터 uᵢ 정의',
        prompt: '직교하는 출력 벡터 $\\mathbf X\\mathbf v_i$($\\sigma_i>0$)로 정규직교 열벡터 $\\mathbf u_i$를 만들려면 무엇으로 나눠야 할까요?',
        choices: [
          {
            id: 'div_sigma',
            label: '자기 길이인 σᵢ = √μᵢ로 나눠 단위벡터 uᵢ를 정의해요',
            valid: true,
            resultTex: '\\begin{aligned}\\mathbf u_i &:= \\frac{\\mathbf X\\mathbf v_i}{\\sigma_i}\\\\ \\mathbf X\\mathbf v_i &= \\sigma_i\\mathbf u_i\\end{aligned}',
            why: '이미 서로 직교하는 $\\mathbf X\\mathbf v_i$를 자기 길이 $\\sigma_i$로 나누면 길이가 1이 되어 자동으로 정규직교 행렬 $\\mathbf U$의 열이 돼요.',
          },
          {
            id: 'div_mu',
            label: '고윳값 μᵢ로 나눠 uᵢ = (1/μᵢ)Xvᵢ로 정의해요',
            valid: false,
            conflictTex: '\\left\\|\\frac{\\mathbf X\\mathbf v_i}{\\mu_i}\\right\\| = \\frac{\\sqrt{\\mu_i}}{\\mu_i} = \\frac{1}{\\sqrt{\\mu_i}} \\neq 1',
            conflictReason: '$\\mathbf X\\mathbf v_i$의 길이는 $\\mu_i$가 아니라 $\\sqrt{\\mu_i}$예요. $\\mu_i$로 나누면 길이가 1이 아니어서 직교행렬 $\\mathbf U$가 깨져요.',
          },
        ],
      },
      {
        id: 'factor',
        goal: '3단계 · 행렬 분해 X = UΣVᵀ 완성',
        prompt: '$\\sigma_i>0$인 열의 $\\mathbf X\\mathbf v_i=\\sigma_i\\mathbf u_i$와 나머지 열의 $\\mathbf X\\mathbf v_i=\\mathbf 0$($\\sigma_i=0$)을 모아 쓴 $\\mathbf X\\mathbf V=\\mathbf U\\mathbf\\Sigma$에서 $\\mathbf X$만 남기려면 어느 쪽에 무엇을 곱할까요?',
        choices: [
          {
            id: 'right_vt',
            label: '양변 오른쪽에 Vᵀ를 곱해 VVᵀ = I로 소거해요',
            valid: true,
            resultTex: '\\begin{aligned}\\mathbf X\\mathbf V\\mathbf V^\\top &= \\mathbf U\\mathbf\\Sigma\\mathbf V^\\top\\\\ \\mathbf X &= \\mathbf U\\mathbf\\Sigma\\mathbf V^\\top\\end{aligned}',
            why: '$\\mathbf V$는 $' + N + '\\times ' + N + '$ 직교행렬이므로 $\\mathbf V\\mathbf V^\\top=\\mathbf I_' + N + '$이 되어 $\\mathbf X=\\mathbf U\\mathbf\\Sigma\\mathbf V^\\top$가 순환논리 없이 증명돼요.',
          },
          {
            id: 'left_vt',
            label: '양변 왼쪽에 Vᵀ를 곱해 V를 없애요',
            valid: false,
            conflictTex: '\\mathbf V^\\top_{' + N + '\\times ' + N + '}\\mathbf X_{2\\times ' + N + '}\\text{ 곱셈 불가}',
            conflictReason: '$\\mathbf V^\\top$의 열 개수(' + N + ')와 $\\mathbf X$의 행 개수(2)가 달라 왼쪽에서는 곱할 수 없어요.',
          },
        ],
      },
      {
        id: 'pca_link',
        goal: '4단계 · 공분산 S = (1/N)XXᵀ에 대입해 PCA 읽기',
        prompt: '증명한 $\\mathbf X=\\mathbf U\\mathbf\\Sigma\\mathbf V^\\top$를 공분산 식 $\\mathbf S=\\frac{1}{N}\\mathbf X\\mathbf X^\\top$에 넣으면 무엇이 사라지고 무엇이 남을까요?',
        choices: [
          {
            id: 'cancel_v',
            label: '가운데 VᵀV = I가 사라지고 U(ΣΣᵀ/N)Uᵀ가 남아 λᵢ = σᵢ²/N을 얻어요',
            valid: true,
            resultTex: '\\begin{aligned}\\mathbf S &= \\mathbf U\\left(\\frac{\\mathbf\\Sigma\\mathbf\\Sigma^\\top}{' + N + '}\\right)\\mathbf U^\\top\\\\ \\lambda_1&=\\frac{' + c.mu1 + '}{' + N + '}=' + (c.mu1 / N) + ',\\; \\lambda_2=\\frac{' + c.mu2 + '}{' + N + '}=' + (c.mu2 / N) + '\\end{aligned}',
            why: '공분산 행렬 $\\mathbf S=\\mathbf P\\mathbf\\Lambda\\mathbf P^\\top$와 구조가 같아 $\\mathbf U$가 주성분 축이고 대각 원소 $\\sigma_i^2/N$이 각 축의 분산 $\\lambda_i$가 돼요.',
          },
          {
            id: 'no_div_n',
            label: '특잇값 σᵢ 자체가 바로 공분산 행렬 S의 고윳값 λᵢ예요',
            valid: false,
            conflictTex: '\\sigma_1 = ' + c.s1Tex + ' \\neq \\lambda_1 = ' + (c.mu1 / N),
            conflictReason: '$\\sigma_i$는 데이터 $\\mathbf X$의 길이 단위이고 분산 $\\lambda_i$는 제곱 평균 단위예요. 제곱한 뒤 표본 수 $N=' + N + '$으로 나눠야 해요.',
          },
        ],
      },
    ],
    verifyNote:
      '\\begin{aligned}\\mathbf S&=\\frac{1}{' +
      N +
      '}\\mathbf X\\mathbf X^\\top\\\\ \\lambda_1&=\\frac{' +
      c.mu1 +
      '}{' +
      N +
      '}=' +
      c.mu1 / N +
      ',\\quad \\lambda_2=\\frac{' +
      c.mu2 +
      '}{' +
      N +
      '}=' +
      c.mu2 / N +
      '\\end{aligned}',
  };
}

const TRACE_STEPS = [
  { id: 'start', label: '중심화 X 확인' },
  { id: 'gram', label: 'XXᵀ 고윳값 μᵢ' },
  { id: 'sigma_u', label: 'Σ(√μᵢ)와 U 확정' },
  { id: 'v_coord', label: 'V와 좌표 Z=ΣVᵀ' },
  { id: 'pca_read', label: '공분산 S와 분산 λᵢ' },
];

const MISTAKES = [
  { title: '루트 누락', text: 'XXᵀ의 고윳값 μᵢ가 아니라 √μᵢ를 특잇값 Σ에 넣어야 해요.' },
  { title: 'N으로 나누기 누락', text: '특잇값 제곱 σᵢ²을 표본 수 N으로 나눠야 공분산 고윳값(분산) λᵢ가 돼요.' },
  { title: '중심화 누락', text: '각 행의 평균이 0이어야 (1/N)XXᵀ가 공분산 행렬 S와 일치해요.' },
];

function makePlot(c, svd, opts) {
  const dom = c.domain;
  const pts = [];
  for (let j = 0; j < svd.N; j++) {
    pts.push({
      x: r3(svd.X[0][j]),
      y: r3(svd.X[1][j]),
      r: 6,
      cls: 'fig-ink',
    });
  }
  const vectors = [];
  if (opts.showAxes) {
    const scale1 = opts.scaleByStd ? Math.sqrt(svd.mu1 / svd.N) : 2.2;
    const scale2 = opts.scaleByStd ? Math.sqrt(svd.mu2 / svd.N) : 1.6;
    vectors.push({
      x0: 0,
      y0: 0,
      x1: r3(svd.u1[0] * scale1),
      y1: r3(svd.u1[1] * scale1),
      label: opts.scaleByStd ? '√λ₁·u₁' : 'u₁',
      cls: 'fig-accent',
    });
    vectors.push({
      x0: 0,
      y0: 0,
      x1: r3(svd.u2[0] * scale2),
      y1: r3(svd.u2[1] * scale2),
      label: opts.scaleByStd ? '√λ₂·u₂' : 'u₂',
      cls: 'fig-danger',
    });
  }
  const dashedCurves = [];
  if (opts.showProj) {
    for (let j = 0; j < svd.N; j++) {
      const z1 = svd.Z[0][j];
      const px = z1 * svd.u1[0];
      const py = z1 * svd.u1[1];
      dashedCurves.push({
        points: [
          [r3(svd.X[0][j]), r3(svd.X[1][j])],
          [r3(px), r3(py)],
        ],
        cls: 'fig-muted',
      });
    }
  }
  const badges = opts.badge ? [{ text: opts.badge, cls: opts.badgeCls || 'fig-accent' }] : [];
  return {
    title: opts.title,
    xLabel: 'x₁',
    yLabel: 'x₂',
    xDomain: dom,
    yDomain: dom,
    hline: { y: 0, cls: 'fig-muted' },
    vline: { x: 0, cls: 'fig-muted' },
    points: pts,
    vectors,
    dashedCurves,
    badges,
  };
}

module.exports = {
  id: 'svd-pca-order',
  title: 'SVD가 성립하는 순서와 PCA 대응',
  archetype: 'workbench',
  modes: [
    { key: 'derive', label: '왜 성립할까', archetype: 'workbench', workbench: buildWorkbench },
    {
      key: 'trace',
      label: '손풀이 순서',
      archetype: 'trace',
      traceSteps: TRACE_STEPS,
      predict: {
        prompt: '1단계에서 XXᵀ의 첫 고윳값 μ₁을 구한 뒤, 2단계 특잇값 σ₁은 어떻게 정해질까요?',
        options: [
          { id: 'sqrt', label: '고윳값에 루트를 씌운 √μ₁이 돼요', correct: true },
          { id: 'same', label: '고윳값 μ₁을 그대로 Σ에 넣어요', correct: false },
        ],
        answerId: 'sqrt',
        explain: 'XXᵀ = U(ΣΣᵀ)Uᵀ이므로 대각 성분은 σᵢ² = μᵢ예요. 따라서 특잇값은 루트를 씌운 σ₁ = √μ₁입니다.',
        check: { before: { traceIndex: 1 }, after: { traceIndex: 2 }, tiles: ['active_val'] },
      },
    },
    {
      key: 'break',
      label: '전제 깨보기',
      archetype: 'breaker',
      predict: {
        prompt: '특잇값에 루트를 빼고 XXᵀ의 고윳값 μᵢ를 Σ에 그대로 넣으면, σ₁²/N으로 계산한 분산은 어떻게 될까요?',
        options: [
          { id: 'too_big', label: '실제 분산 λ₁보다 μ₁배 커져서 등호가 깨져요', correct: true },
          { id: 'same', label: '표본 수 N으로 나누므로 실제 분산 λ₁과 같아요', correct: false },
        ],
        answerId: 'too_big',
        explain: 'Σ에 μ₁을 그대로 넣으면 ΣΣᵀ/N의 대각 원소가 μ₁²/N이 되어 실제 분산 μ₁/N보다 μ₁배 부풀어 올라요.',
        check: {
          before: { conds: { useRoot: true, centered: true } },
          after: { conds: { useRoot: false, centered: true } },
          tiles: ['lambda1_est'],
        },
      },
    },
  ],
  cases: [
    { id: 'axis-4pt', label: CASES['axis-4pt'].label },
    { id: 'diag-3pt', label: CASES['diag-3pt'].label },
  ],
  conds: [
    {
      key: 'useRoot',
      mode: 'break',
      label: '특잇값에 루트 적용 (끄면: XXᵀ 고윳값 μᵢ를 Σ에 그대로 대입)',
      def: true,
    },
    {
      key: 'centered',
      mode: 'break',
      label: '데이터 평균 0 중심화 유지 (끄면: 모든 점에 (+2, +2) 이동 추가)',
      def: true,
    },
  ],
  mistakes: { derive: MISTAKES, trace: MISTAKES, break: MISTAKES },
  evaluate(state, ml) {
    const c = CASES[state.caseId] || CASES['axis-4pt'];

    if (state.mode === 'derive') {
      const svd = computeSVD(c, ml, 0);
      return {
        tiles: [
          { id: 'mu1', label: '첫 고윳값 μ₁', val: r3(svd.mu1) },
          { id: 'sigma1', label: '첫 특잇값 σ₁=√μ₁', val: r3(svd.s1) },
          { id: 'lambda1', label: '첫 축 분산 λ₁=σ₁²/N', val: r3(svd.lambda1True) },
          { id: 'lambda2', label: '둘째 축 분산 λ₂=σ₂²/N', val: r3(svd.lambda2True) },
        ],
        formula:
          '\\begin{aligned}\\mathbf X\\mathbf X^\\top&=' +
          c.xxtTex +
          '\\\\ \\sigma_1&=' +
          c.s1Tex +
          ',\\;\\sigma_2=' +
          c.s2Tex +
          '\\\\ \\lambda_1&=\\frac{' +
          c.mu1 +
          '}{' +
          c.N +
          '}=' +
          r3(svd.lambda1True) +
          ',\\;\\lambda_2=\\frac{' +
          c.mu2 +
          '}{' +
          c.N +
          '}=' +
          r3(svd.lambda2True) +
          '\\end{aligned}',
        stage: {
          plot2d: makePlot(c, svd, {
            title: '중심화 데이터와 주성분 축 u₁, u₂',
            showAxes: true,
            scaleByStd: true,
            showProj: false,
          }),
          matrixView: {
            title: '중심화 데이터 행렬 X (2 × ' + c.N + ')',
            data: svd.X.map((row) => row.map(r2)),
          },
        },
        summary: 'XᵀX의 직교 고유벡터 V에서 출발하면 Xvᵢ의 직교성이 따라오고, 이를 정규화해 U를 정의하면 X = UΣVᵀ가 성립해요.',
      };
    }

    if (state.mode === 'trace') {
      const svd = computeSVD(c, ml, 0);
      const idx = state.traceIndex;
      const energy = r3(svd.mu1 + svd.mu2);
      let activeVal = energy;
      let activeLabel = '전체 제곱합 tr(XXᵀ)';
      let formula = '\\mathbf X=' + c.xTex + ',\\quad N=' + c.N;
      let matrixView = {
        title: '중심화 데이터 행렬 X (2 × ' + c.N + ')',
        data: svd.X.map((row) => row.map(r2)),
      };
      let plotOpts = {
        title: '0단계: 중심화 데이터 점 배치',
        showAxes: false,
        scaleByStd: false,
        showProj: false,
      };
      let summary = '각 행의 합이 0인 중심화 데이터 행렬 X에서 출발해요.';

      if (idx === 1) {
        activeVal = r3(svd.mu1);
        activeLabel = 'XXᵀ 첫 고윳값 μ₁';
        formula = '\\mathbf X\\mathbf X^\\top=' + c.xxtTex + ',\\quad \\mu_1=' + c.mu1 + ',\\;\\mu_2=' + c.mu2;
        matrixView = {
          title: '작은 정방행렬 XXᵀ (2 × 2)',
          data: svd.XXt.map((row) => row.map(r2)),
        };
        plotOpts = {
          title: '1단계: XXᵀ의 고윳값 μ₁, μ₂ 계산',
          showAxes: false,
          scaleByStd: false,
          showProj: false,
          badge: 'μ₁=' + r2(svd.mu1) + ', μ₂=' + r2(svd.mu2),
        };
        summary = 'X가 2×' + c.N + '이므로 더 작은 2×2 정방행렬 XXᵀ를 만들어 고윳값 μ₁, μ₂를 먼저 구해요.';
      } else if (idx === 2) {
        activeVal = r3(svd.s1);
        activeLabel = '첫 특잇값 σ₁ = √μ₁';
        formula = '\\mathbf\\Sigma=' + c.sigmaTex + ',\\quad \\mathbf u_1=' + c.u1Tex + ',\\;\\mathbf u_2=' + c.u2Tex;
        const sigmaMat = [
          Array.from({ length: c.N }, (_, j) => (j === 0 ? r2(svd.s1) : 0)),
          Array.from({ length: c.N }, (_, j) => (j === 1 ? r2(svd.s2) : 0)),
        ];
        matrixView = {
          title: '특잇값 행렬 Σ (2 × ' + c.N + ')',
          data: sigmaMat,
        };
        plotOpts = {
          title: '2단계: 왼쪽 특이벡터 u₁, u₂와 특잇값 Σ 확정',
          showAxes: true,
          scaleByStd: false,
          showProj: false,
          badge: 'σ₁=' + r2(svd.s1) + ', σ₂=' + r2(svd.s2),
        };
        summary = '고윳값에 루트를 씌워 Σ를 채우고, XXᵀ의 정규직교 고유벡터를 열로 세워 U를 확정해요.';
      } else if (idx === 3) {
        activeVal = r3(svd.Z[0][0]);
        activeLabel = '첫 표본의 주성분 좌표 z₁₁';
        formula = '\\mathbf v_i=\\frac{1}{\\sigma_i}\\mathbf X^\\top\\mathbf u_i,\\quad \\mathbf Z=\\mathbf U^\\top\\mathbf X=\\mathbf\\Sigma\\mathbf V^\\top';
        matrixView = {
          title: '주성분 좌표 Z = ΣVᵀ (2 × ' + c.N + ')',
          data: svd.Z.map((row) => row.map(r2)),
        };
        plotOpts = {
          title: '3단계: V 완성 및 주성분 축 사영 좌표 Z = ΣVᵀ',
          showAxes: true,
          scaleByStd: false,
          showProj: true,
        };
        summary = '관계식 vᵢ=(1/σᵢ)Xᵀuᵢ로 부호 짝이 맞는 V를 구하면, ΣVᵀ가 곧 각 표본의 주성분 좌표예요.';
      } else if (idx === 4) {
        activeVal = r3(svd.lambda1True);
        activeLabel = '첫 축 분산 λ₁ = σ₁²/N';
        formula =
          '\\mathbf S=\\mathbf U\\left(\\frac{\\mathbf\\Sigma\\mathbf\\Sigma^\\top}{' +
          c.N +
          '}\\right)\\mathbf U^\\top,\\quad \\lambda_1=\\frac{' +
          c.mu1 +
          '}{' +
          c.N +
          '}=' +
          r3(svd.lambda1True) +
          ',\\;\\lambda_2=\\frac{' +
          c.mu2 +
          '}{' +
          c.N +
          '}=' +
          r3(svd.lambda2True);
        matrixView = {
          title: '공분산 행렬 S = (1/' + c.N + ')XXᵀ (2 × 2)',
          data: svd.Strue.map((row) => row.map(r2)),
        };
        plotOpts = {
          title: '4단계: VᵀV=I 소거 후 공분산 분산 λ₁, λ₂ 읽기',
          showAxes: true,
          scaleByStd: true,
          showProj: true,
          badge: 'λ₁=' + r2(svd.lambda1True) + ', λ₂=' + r2(svd.lambda2True),
        };
        summary = 'S=(1/N)XXᵀ에서 가운데 VᵀV=I가 사라져, U가 주성분 축이고 σᵢ²/N이 분산 λᵢ임을 바로 읽어요.';
      }

      const changes = [
        {
          id: 'energy',
          label: '전체 제곱합 tr(XXᵀ) (불변)',
          before: energy,
          after: energy,
          frozen: true,
        },
        {
          id: 'mu',
          label: 'XXᵀ 고윳값 (μ₁, μ₂)',
          before: idx >= 2 ? r2(svd.mu1) + ', ' + r2(svd.mu2) : '미계산',
          after: idx >= 1 ? r2(svd.mu1) + ', ' + r2(svd.mu2) : '미계산',
          frozen: idx !== 1,
        },
        {
          id: 'sigma',
          label: '특잇값 (σ₁, σ₂)',
          before: idx >= 3 ? r2(svd.s1) + ', ' + r2(svd.s2) : '미계산',
          after: idx >= 2 ? r2(svd.s1) + ', ' + r2(svd.s2) : '미계산',
          frozen: idx !== 2,
        },
        {
          id: 'v_coord',
          label: '오른쪽 특이벡터 V · 좌표 Z',
          before: idx >= 4 ? 'Z = ΣVᵀ 완성' : '미계산',
          after: idx >= 3 ? 'Z = ΣVᵀ 완성' : '미계산',
          frozen: idx !== 3,
        },
        {
          id: 'pca_var',
          label: 'PCA 분산 (λ₁, λ₂)',
          before: '미계산',
          after: idx >= 4 ? r2(svd.lambda1True) + ', ' + r2(svd.lambda2True) : '미계산',
          frozen: idx !== 4,
        },
      ];

      return {
        tiles: [
          { id: 'active_val', label: activeLabel, val: activeVal },
          { id: 'sigma1', label: '첫 특잇값 σ₁', val: r3(svd.s1) },
          { id: 'lambda1', label: '첫 축 분산 λ₁', val: r3(svd.lambda1True) },
        ],
        formula,
        stage: {
          plot2d: makePlot(c, svd, plotOpts),
          matrixView,
        },
        changes,
        summary,
      };
    }

    // breaker mode
    const useRoot = !!state.conds.useRoot;
    const centered = !!state.conds.centered;
    const shift = centered ? 0 : 2;
    const svd = computeSVD(c, ml, shift);

    const usedS1 = useRoot ? svd.s1 : svd.mu1;
    const usedS2 = useRoot ? svd.s2 : svd.mu2;
    const lambda1Est = (usedS1 * usedS1) / svd.N;
    const lambda2Est = (usedS2 * usedS2) / svd.N;

    // Reconstruction error ||U Sigma_used V^T - X||_F
    let reconErrSq = 0;
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < svd.N; j++) {
        const xHat = usedS1 * svd.u1[i] * svd.v1[j] + usedS2 * svd.u2[i] * svd.v2[j];
        const diff = xHat - svd.X[i][j];
        reconErrSq += diff * diff;
      }
    }
    const reconErr = Math.sqrt(reconErrSq);

    const eqChain = [
      {
        lhs: '\\mathbf X',
        rel: '=',
        rhs: '\\mathbf U\\mathbf\\Sigma\\mathbf V^\\top',
        valid: useRoot,
        brokenRel: '\\neq',
        brokenReason:
          '특잇값에 루트를 빼서 $\\Sigma$에 $\\mu_1=' +
          r2(svd.mu1) +
          '$를 그대로 넣었기 때문에 첫 축 크기가 $\\sqrt{\\mu_1}=' +
          r2(svd.s1) +
          '$배 과장돼요(복원 오차 ' +
          r2(reconErr) +
          ').',
      },
      {
        lhs: '\\mathbf S',
        rel: '=',
        rhs: '\\frac{1}{N}\\mathbf X\\mathbf X^\\top',
        valid: centered,
        brokenRel: '\\neq',
        brokenReason:
          '평균이 $\\bar{\\mathbf x}=(2,2)^\\top\\ne\\mathbf 0$이라 $\\frac{1}{N}\\mathbf X\\mathbf X^\\top = \\mathbf S + \\bar{\\mathbf x}\\bar{\\mathbf x}^\\top$로 평균 제곱항 $\\begin{bmatrix}4&4\\\\4&4\\end{bmatrix}$이 섞여요.',
      },
      {
        lhs: '\\lambda_1\\,',
        rel: '=',
        rhs: '\\frac{\\sigma_1^2}{N}',
        valid: useRoot && centered,
        brokenRel: '\\neq',
        brokenReason: !useRoot && !centered
          ? '평균 이동으로 $\\mu_1$이 ' + r2(svd.mu1) + '로 커진 데다 루트까지 빠져 $\\sigma_1^2/N=' + r2(lambda1Est) + '\\neq' + r2(svd.lambda1True) + '$가 돼요.'
          : !useRoot
            ? '루트를 빼서 $\\mu_1^2/N=' + r2(lambda1Est) + '$이 되므로 실제 분산 $\\lambda_1=' + r2(svd.lambda1True) + '$보다 ' + r2(svd.mu1) + '배 커져요.'
            : '중심화가 깨져 평균 이동 에너지가 섞인 $\\sigma_1^2/N=' + r2(lambda1Est) + '$이 나오므로 실제 분산 $\\lambda_1=' + r2(svd.lambda1True) + '$과 달라요.',
      },
    ];

    let counterexample = null;
    if (!useRoot && !centered) {
      counterexample = {
        title: '루트 누락 + 중심화 누락 동시 반례',
        matrixTex: '\\mathbf X_{\\text{shift}}=\\begin{bmatrix}4&0&4&0\\\\ 3&3&1&1\\end{bmatrix}',
        checkTex: '\\lambda_1=4,\\quad \\frac{\\mu_1^2}{4}\\neq 4',
        takeaway: '평균을 0으로 맞춘 뒤 XXᵀ 고윳값에 루트를 씌워야 X=UΣVᵀ와 λᵢ=σᵢ²/N이 모두 성립해요.',
      };
    } else if (!useRoot) {
      counterexample = {
        title: '루트 누락 최소 반례',
        matrixTex: '\\mathbf X=\\begin{bmatrix}2&-2\\\\ 0&0\\end{bmatrix},\\quad \\mathbf X\\mathbf X^\\top=\\begin{bmatrix}8&0\\\\ 0&0\\end{bmatrix}',
        checkTex: '\\mu_1=8,\\; \\lambda_1=\\frac{8}{2}=4,\\quad \\frac{\\mu_1^2}{2}=\\frac{64}{2}=32\\neq 4',
        takeaway: 'XXᵀ의 고윳값은 특잇값의 제곱(σᵢ²)이에요. 루트를 빼면 분산 추정치가 μᵢ배 부풀어 올라요.',
      };
    } else if (!centered) {
      counterexample = {
        title: '중심화 누락 최소 반례',
        matrixTex: '\\mathbf X=\\begin{bmatrix}1&-1\\\\ 0&0\\end{bmatrix}+\\begin{bmatrix}2&2\\\\ 2&2\\end{bmatrix}=\\begin{bmatrix}3&1\\\\ 2&2\\end{bmatrix}',
        checkTex: '\\mathbf S=\\begin{bmatrix}1&0\\\\ 0&0\\end{bmatrix},\\quad \\frac{1}{2}\\mathbf X\\mathbf X^\\top=\\begin{bmatrix}5&4\\\\ 4&4\\end{bmatrix}\\neq\\mathbf S',
        takeaway: '평균을 빼지 않으면 원점에서 점 구름 중심까지의 이동 방향이 첫 주성분으로 섞여 들어가요.',
      };
    }

    const rootOnlyEst = (c.mu1 * c.mu1) / c.N;
    const branchTree = [
      {
        label: '정상 상태 (루트 O · 중심화 O)',
        detail: 'X = UΣVᵀ와 λ₁ = σ₁²/N = ' + r2(svd.lambda1True) + '이 모두 성립해요.',
        active: useRoot && centered,
      },
      {
        label: '루트 누락 (Σ에 μᵢ 대입)',
        detail: '각 축 성분이 σᵢ배 과장되고 σ₁²/N = ' + r2(rootOnlyEst) + ' ≠ ' + r2(svd.lambda1True) + '이 돼요.',
        active: !useRoot && centered,
      },
      {
        label: '중심화 누락 (평균 (+2, +2) 이동)',
        detail: '(1/N)XXᵀ에 평균 외적 항이 더해져 축과 분산이 모두 왜곡돼요.',
        active: useRoot && !centered,
      },
      {
        label: '두 전제 모두 위반',
        detail: '원점 이동 왜곡과 제곱 스케일 과장이 겹쳐 복원과 분산 모두 깨져요.',
        active: !useRoot && !centered,
      },
    ];

    return {
      tiles: [
        { id: 'lambda1_true', label: '실제 분산 λ₁', val: r3(svd.lambda1True) },
        { id: 'lambda1_est', label: '계산한 σ₁²/N', val: r3(lambda1Est) },
        { id: 'recon_err', label: '복원 오차 ‖X−UΣVᵀ‖', val: r3(reconErr) },
      ],
      formula:
        '\\begin{aligned}\\lambda_1^{\\text{true}}&=' +
        r2(svd.lambda1True) +
        '\\\\ \\frac{\\sigma_{1,\\text{used}}^2}{' +
        svd.N +
        '}&=\\frac{' +
        r2(usedS1) +
        '^2}{' +
        svd.N +
        '}=' +
        r2(lambda1Est) +
        ',\\;\\lambda_2^{\\text{used}}=' +
        r2(lambda2Est) +
        '\\end{aligned}',
      stage: {
        plot2d: makePlot(c, svd, {
          title: centered ? '중심화 데이터와 추정 축' : '평균 (+2, +2) 이동으로 왜곡된 축',
          showAxes: true,
          scaleByStd: true,
          showProj: false,
          badge: useRoot && centered ? '정상 일치' : '전제 위반',
          badgeCls: useRoot && centered ? 'fig-accent' : 'fig-danger',
        }),
        matrixView: {
          title: '(1/' + svd.N + ')XXᵀ 행렬 (실제 S와 비교)',
          data: svd.MdivN.map((row) => row.map(r2)),
        },
      },
      eqChain,
      counterexample,
      branchTree,
      summary:
        useRoot && centered
          ? '루트와 중심화가 모두 지켜져 X = UΣVᵀ와 λᵢ = σᵢ²/N이 정확히 일치해요.'
          : '전제를 끄면 어느 등호가 왜 깨지는지 등호 사슬과 반례에서 확인해 보세요.',
    };
  },
};
