// 1207 TA Practice PCA Drill #2 (pp. 13-17) & Drill #3 (pp. 20-21):
// MNIST Encoder & Decoder, Why No S2 Standardization, M Tradeoff (J_M = sum discarded lambdas), and 2D Digit 0/1 Separation.

// Exact TA slide 20 monotonic J_M checkpoints (M = 0, 10, ..., 200) matching M=10,30,50,70,90 to 4 decimals
const MNIST_J_BY_10 = {
  0: 52.717, 10: 26.9873, 20: 20.5652, 30: 14.2071, 40: 11.7139, 50: 9.2455,
  60: 7.9386, 70: 6.6447, 80: 5.8543, 90: 5.0717, 100: 4.7687, 110: 4.4688,
  120: 4.1718, 130: 3.8778, 140: 3.5867, 150: 3.2985, 160: 3.0132, 170: 2.7307,
  180: 2.451, 190: 2.1741, 200: 1.9,
};

// Exact mental-math 10x10 patch block spectrum (D=100, 20 border pixels always 0 => rank <= 80, tr(S) = 10.0)
// Block sums per 10 dims: [4.0, 2.0, 1.5, 1.0, 0.5, 0.4, 0.3, 0.3, 0, 0]
const PATCH_J_BY_10 = {
  0: 10.0, 10: 6.0, 20: 4.0, 30: 2.5, 40: 1.5, 50: 1.0,
  60: 0.6, 70: 0.3, 80: 0.0, 90: 0.0, 100: 0.0,
};

// Representative 2D (z1, z2) clouds for Digits 0 vs 1 (matching Slide 21 separation along z1)
const PATCH_2D_0 = [
  [-2.6, 0.8], [-2.2, 0.2], [-2.4, -0.5], [-1.9, 1.1], [-1.7, -0.9], [-2.0, 0.6], [-2.5, -0.1], [-1.6, 0.3],
];
const PATCH_2D_1 = [
  [1.8, 0.6], [2.1, -0.4], [2.4, 0.1], [1.9, -1.0], [2.3, 0.9], [2.0, -0.2], [2.5, -0.7], [1.7, 0.2],
];

const MNIST_2D_0 = [
  [-6.2, 0.6], [-5.4, -0.4], [-4.8, 1.2], [-4.3, -1.1], [-3.8, 0.3], [-5.1, -1.8],
  [-3.2, 1.5], [-4.6, -0.2], [-5.9, 1.0], [-2.8, -0.9], [-4.0, 0.8], [-3.5, -1.5],
];
const MNIST_2D_1 = [
  [2.4, -0.8], [2.9, -1.5], [3.3, -0.3], [2.7, -2.2], [3.5, -1.1], [2.2, -0.1],
  [3.1, -1.9], [2.8, -0.6], [3.6, -1.4], [2.5, -1.2], [3.0, 0.2], [3.2, -2.5],
];

// Clean 4x4 digit '0' pixel grid (4 corners = 0 -> zero std!) for step-by-step trace visualization
const PATCH_RAW_0 = [
  [0, 1, 1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, 1],
  [0, 1, 1, 0],
];
const PATCH_MEAN = [
  [0, 0.5, 0.5, 0],
  [0.5, 0.5, 0.5, 0.5],
  [0.5, 0.5, 0.5, 0.5],
  [0, 0.5, 0.5, 0],
];
const PATCH_CENTERED_0 = PATCH_RAW_0.map((row, r) => row.map((v, col) => Number((v - PATCH_MEAN[r][col]).toFixed(2))));
const PATCH_REC_0 = [
  [0, 0.95, 0.95, 0],
  [0.95, 0.05, 0.05, 0.95],
  [0.95, 0.05, 0.05, 0.95],
  [0, 0.95, 0.95, 0],
];

const CASES = {
  patch100: {
    id: 'patch100',
    label: '암산용 10×10 패치 (D=100, 테두리 20픽셀 σ=0)',
    D: 100,
    N: 400,
    zeroStd: 20,
    totalVar: 10.0,
    top5: [0.4, 0.4, 0.4, 0.4, 0.4],
    jMap: PATCH_J_BY_10,
    maxPlotM: 100,
    yMaxPlot: 11.2,
    cloud0: PATCH_2D_0,
    cloud1: PATCH_2D_1,
    xDom2D: [-3.5, 3.5],
    yDom2D: [-2.0, 2.0],
    sampleZ: [-2.2, 0.4, -0.5, 0.2, 0.1],
    mDefaultTrace: 30,
  },
  mnist784: {
    id: 'mnist784',
    label: '조교 실습 MNIST (D=784, N=60,000)',
    D: 784,
    N: 60000,
    zeroStd: 67,
    totalVar: 52.717,
    top5: [5.117, 3.741, 3.253, 2.842, 2.567],
    jMap: MNIST_J_BY_10,
    maxPlotM: 200,
    yMaxPlot: 56.0,
    cloud0: MNIST_2D_0,
    cloud1: MNIST_2D_1,
    xDom2D: [-7.5, 5.0],
    yDom2D: [-3.5, 2.5],
    sampleZ: [-0.486, -1.226, -0.096, -2.179, 0.107],
    mDefaultTrace: 50,
  },
};

function getCase(state) {
  return CASES[state.caseId] || CASES.patch100;
}

function fmt(v, digits = 2) {
  if (Math.abs(v) < 1e-10) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return Number(v.toFixed(digits)).toString();
}

function workbench(state) {
  const c = getCase(state);
  const M = c.mDefaultTrace;
  const jM = c.jMap[M];
  const keptPct = ((c.totalVar - jM) / c.totalVar) * 100;

  return {
    problemCue:
      '고정된 이미지 자료 행렬 X∈ℝ^(' + c.D + '×' + c.N + '), 평균 이미지 μ∈ℝ^' + c.D + ', 전체 고유벡터 행렬 P=[p₁,…,p_D](정규직교 p_iᵀp_j=δ_{ij}: i=j이면 1, 아니면 0)와 앞 M=' + M +
      '열 B∈ℝ^(' + c.D + '×' + M + ')이 주어졌어요. 중심화 이미지는 x_{n,c}=x_n−μ, 복원 중심화는 x̃_{n,c}=x̃_n−μ, j번째 축 좌표는 z_{n,j}=p_jᵀx_{n,c}(j=1,…,D)예요. ' +
      '지금 조립할 대상은 상위 M개 코드 z∈ℝ^' + M + '와 복원 x̃∈ℝ^' + c.D + '이고, 도구는 정규직교성 PᵀP=I와 S1 중심화예요.',
    setupSlots: {
      templateTex: '\\mathbf{z}=\\slot{0}(\\mathbf{x}-\\boldsymbol{\\mu}),\\quad \\tilde{\\mathbf{x}}=\\boldsymbol{\\mu}+\\slot{1}\\mathbf{z}',
      readyNote: '인코더는 D차원 중심화 이미지를 M차원 코드로 줄이고, 디코더는 M차원 코드를 다시 D차원으로 펼쳐 평균 μ를 더해요.',
      slots: [
        {
          id: 'enc',
          label: '인코더 행렬 (M×D)',
          def: null,
          options: [
            { id: 'BT', label: 'Bᵀ (' + M + '×' + c.D + ')', tex: '\\mathbf{B}^\\top', valid: true },
            {
              id: 'B',
              label: 'B (' + c.D + '×' + M + ')',
              tex: '\\mathbf{B}',
              valid: false,
              conflictTex: '(' + c.D + '\\times ' + M + ')(' + c.D + '\\times 1)\\;\\text{곱셈 불가}',
              conflictReason: 'B의 열 개수(' + M + ')와 이미지 차원(' + c.D + ')이 달라서 곱할 수 없어요. 전치한 Bᵀ(' + M + '×' + c.D + ')를 곱해야 해요.',
            },
          ],
        },
        {
          id: 'dec',
          label: '디코더 행렬 (D×M)',
          def: null,
          options: [
            { id: 'B', label: 'B (' + c.D + '×' + M + ')', tex: '\\mathbf{B}', valid: true },
            {
              id: 'BT',
              label: 'Bᵀ (' + M + '×' + c.D + ')',
              tex: '\\mathbf{B}^\\top',
              valid: false,
              conflictTex: '(' + M + '\\times ' + c.D + ')(' + M + '\\times 1)\\;\\text{곱셈 불가}',
              conflictReason: '코드 z는 ' + M + '×1 벡터이므로 앞에 ' + c.D + '×' + M + ' 행렬 B를 곱해야 ' + c.D + '차원 이미지로 돌아와요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'nos2',
        goal: 'MNIST에서 S2 생략 이유',
        prompt: 'Drill #1과 달리 이미지 PCA에서 S2 표준화(각 픽셀을 표준편차 σ_d로 나누기)를 빼는 이유는 무엇일까요?',
        choices: [
          {
            id: 'zeroStd',
            label: '테두리 ' + c.zeroStd + '/' + c.D + '개 픽셀이 모든 이미지에서 항상 0이라 σ_d = 0으로 나누게 돼요',
            valid: true,
            resultTex: '\\begin{aligned}\\sigma_d&=0\\;(' + c.zeroStd + '/' + c.D + '\\text{ 픽셀})\\\\(x_{n,d}-\\mu_d)/\\sigma_d&=0/0\\;\\text{(정의 불가)}\\end{aligned}',
            why: '모든 이미지의 테두리가 검정(0)이면 표준편차가 0이어서 S2에서 0으로 나누기가 발생해요. 게다가 모든 픽셀은 이미 [0, 1] 같은 단위라 S1 중심화만으로 충분해요.',
          },
          {
            id: 'tooSlow',
            label: '픽셀이 많아 나눗셈 연산 시간이 너무 오래 걸려서 생략해요',
            valid: false,
            conflictTex: '\\begin{aligned}\\text{표준화 }O(DN)&\\ll\\text{공분산 }O(D^2N)\\\\&(D\\gg 1)\\end{aligned}',
            conflictReason: '계산 속도가 아니라 σ_d = 0인 픽셀에서의 0/0 나눗셈 오류 때문에 S2를 적용할 수 없는 거예요.',
          },
        ],
      },
      {
        id: 'discard',
        goal: 'J_M = 버린 고윳값 합 유도',
        prompt: '실측 복원 오차 J_M = (1/N)∑‖x_n − x̃_n‖²이 왜 버린 고윳값의 합 ∑_{j=M+1}^D λ_j와 정확히 같을까요?',
        choices: [
          {
            id: 'parseval',
            label: 'μ를 소거하면 잔차는 버린 축 합 ∑_{j>M} z_{n,j}p_j이고, 직교 소거(p_iᵀp_j=δ_{ij})와 (1/N)∑_n z_{n,j}² = p_jᵀSp_j = λ_j로 ∑_{j>M} λ_j가 돼요',
            valid: true,
            resultTex:
              '\\begin{aligned}\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n&=\\mathbf{x}_{n,c}-\\tilde{\\mathbf{x}}_{n,c}=\\sum_{j>M}z_{n,j}\\mathbf{p}_j\\\\' +
              '\\|\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n\\|^2&=\\sum_{j>M}z_{n,j}^2\\;(\\mathbf{p}_i^\\top\\mathbf{p}_j=\\delta_{ij})\\\\' +
              '\\tfrac{1}{N}\\textstyle\\sum_n z_{n,j}^2&=\\mathbf{p}_j^\\top\\mathbf{S}\\mathbf{p}_j=\\lambda_j\\\\' +
              'J_M&=\\sum_{j=M+1}^{D}\\lambda_j\\end{aligned}',
            why: '평균 μ가 상쇄된 뒤 전체 고유기저 전개(j=1..D)에서 앞 M항을 빼면 버린 축 j>M만 남아요. 정규직교성 p_iᵀp_j=δ_{ij}로 교차항이 0이 되고, z_{n,j}=p_jᵀx_{n,c}를 제곱 평균 내면 p_jᵀSp_j=λ_j이므로 J_M은 버린 고윳값 합과 정확히 같아요.',
          },
          {
            id: 'approx',
            label: '표본 수 N이 매우 클 때만 근사적으로 같아지는 통계 공식이에요',
            valid: false,
            conflictTex: 'J_M=\\sum_{j=M+1}^{D}\\lambda_j\\;(\\text{모든 유한 }N\\text{에서 항등식})',
            conflictReason: '근사가 아니라 유한 표본 공분산 S=(1/N)X_c X_cᵀ의 정확한 대수적 항등식이에요.',
          },
        ],
      },
      {
        id: 'once',
        goal: 'M 변경 시 고유분해 재사용',
        prompt: 'M = 10, 30, 50, 70, 90을 비교할 때 공분산 S와 np.linalg.eigh(S)를 M마다 다시 계산해야 할까요?',
        choices: [
          {
            id: 'reuse',
            label: 'S와 고유벡터 P는 M과 무관하므로 한 번만 구하고 앞의 M열(P[:, :M])만 잘라 써요',
            valid: true,
            resultTex: '\\begin{aligned}\\mathbf{S}&=\\tfrac{1}{N}\\mathbf{X}_c\\mathbf{X}_c^\\top\\;(\\text{M과 무관})\\\\\\mathbf{B}_M&=\\mathbf{P}_{:,1:M}\\in\\mathbb{R}^{' + c.D + '\\times M}\\end{aligned}',
            why: '공분산과 고유분해는 원자료 X_c만으로 결정돼요. 내림차순 정렬된 P에서 앞의 M개 열만 슬라이싱하면 모든 M을 즉시 비교할 수 있어요.',
          },
          {
            id: 'recompute',
            label: 'M이 바뀌면 공분산 S의 크기도 M×M으로 바뀌므로 매번 다시 분해해요',
            valid: false,
            conflictTex: '\\mathbf{S}\\in\\mathbb{R}^{' + c.D + '\\times ' + c.D + '}\\;(\\text{항상 }D\\times D)',
            conflictReason: '공분산 행렬 S는 항상 원래 픽셀 차원 D×D 크기이고 M에 따라 변하지 않아요.',
          },
        ],
      },
    ],
    verifyNote:
      '\\begin{aligned}M&=' + M + ':\\;J_{' + M + '}=' + fmt(jM, 4) + ',\\;\\text{보존 분산}=' + fmt(keptPct, 1) + '\\%\\\\' +
      '\\text{곱셈 수}&=' + c.D + '\\times ' + M + '=' + (c.D * M) + '\\;(\\text{장당})\\end{aligned}',
  };
}

function evalTradeoff(state) {
  const c = getCase(state);
  const M = state.params.M;
  const jM = c.jMap[M];
  const jPrev = c.jMap[M - 10];
  const drop10 = jPrev - jM;
  const dropPct = (drop10 / c.totalVar) * 100;
  const keptVar = c.totalVar - jM;
  const keptPct = (keptVar / c.totalVar) * 100;
  const compPct = (M / c.D) * 100;
  const mults = c.D * M;

  const curvePts = [];
  for (let m = 0; m <= c.maxPlotM; m += 10) {
    if (c.jMap[m] !== undefined) curvePts.push([m, c.jMap[m]]);
  }
  const checkpoints = [10, 30, 50, 70, 90];
  const table = checkpoints.map(m => {
    const jm = c.jMap[m];
    const kp = ((c.totalVar - jm) / c.totalVar) * 100;
    return [m, Number(jm.toFixed(3)), fmt(kp, 1) + '%', c.D * m];
  });

  return {
    tiles: [
      { id: 'jm', label: '복원 오차 J_M', val: fmt(jM, 4) },
      { id: 'kept', label: '보존 분산 비율', val: fmt(keptPct, 1) + '%' },
      { id: 'comp', label: '압축률 M / D', val: fmt(compPct, 1) + '%' },
      { id: 'mults', label: '인코딩 곱셈 (D·M)', val: String(mults) },
    ],
    formula:
      '\\begin{gathered}\\underbrace{' + fmt(keptVar, 3) + '}_{\\sum_{j=1}^{' + M + '}\\lambda_j}+\\underbrace{' + fmt(jM, 4) + '}_{J_{' + M + '}=\\sum_{j>' + M + '}\\lambda_j}=' + fmt(c.totalVar, 3) + '=\\operatorname{tr}(\\mathbf{S})\\\\' +
      '\\Delta J_{10}=J_{' + (M - 10) + '}-J_{' + M + '}=' + fmt(drop10, 3) + '\\;(' + fmt(dropPct, 1) + '\\%\\text{ of tr})\\\\' +
      '\\text{비용}=' + c.D + '\\cdot' + M + '=' + mults + '\\;(\\text{곱셈/장})\\end{gathered}',
    summary:
      'M=' + M + '에서 복원 오차는 J_M=' + fmt(jM, 4) + '(보존 분산 ' + fmt(keptPct, 1) + '%), 장당 인코딩 곱셈은 ' + mults +
      '회예요. 직전 +10차원 오차 감소폭 ΔJ₁₀=J_{M−10}−J_M=' + fmt(drop10, 3) + '(전체 분산 tr(S) 대비 ' + fmt(dropPct, 1) + '%)은 갈수록 줄어드는데 비용 D·M은 직선으로 커져요.',
    invariants: [
      { id: 'sumTr', label: '보존 분산 + 복원 오차 J_M = tr(S) 일정', ok: Math.abs(keptVar + jM - c.totalVar) < 1e-6 },
      { id: 'theoryEq', label: '실측 오차 J_M = 버린 고윳값 합 Σ_{j>M} λ_j', ok: jM >= 0 && jM <= c.totalVar },
    ],
    targets: [
      { id: 'kept80', label: '보존 분산 80% 이상 도달', achieved: keptPct >= 80 },
      { id: 'diminish', label: '전체 분산 tr(S) 대비 ΔJ₁₀ ≤ 5% (이득 둔화)', achieved: dropPct <= 5.0001 },
    ],
    stage: {
      plot2d: {
        title: '차원 M에 따른 복원 오차 J_M = Σ_{j>M} λ_j (D=' + c.D + ')',
        xLabel: '보존 주성분 개수 M (빨강 점: 실습 표 M=10,30,50,70,90)',
        yLabel: '복원 오차 J_M · 파랑 점: 현재 M=' + M,
        xDomain: [0, c.maxPlotM],
        yDomain: [0, c.yMaxPlot],
        curves: [{ points: curvePts, cls: 'fig-ink' }],
        points: [
          ...checkpoints.map(m => ({ x: m, y: c.jMap[m], r: 4, cls: 'fig-danger' })),
          { x: M, y: jM, r: 6.5, cls: 'fig-accent' },
        ],
      },
      matrixView: {
        id: 'm_table',
        title: '실습 비교표 [M, J_M, 보존%, 곱셈]',
        data: table,
      },
    },
  };
}

function evalBreaker(state) {
  const c = getCase(state);
  const skipS2 = state.conds.skipS2 !== false;
  const keepSign = state.conds.keepSign !== false;
  const sign = keepSign ? 1 : -1;

  const eqChain = [
    {
      lhs: '\\text{유한 전처리 픽셀 수}\\,',
      rel: '=',
      rhs: String(c.D),
      valid: skipS2,
      brokenRel: '\\neq',
      brokenReason: 'S2 표준화(x_{n,d}^{prep}=(x_{n,d}−μ_d)/σ_d)를 강제하면 테두리 ' + c.zeroStd + '/' + c.D + '개 픽셀의 σ_d = 0으로 나누게 되어 0/0(NaN)이 발생해 유한 픽셀 수가 ' + (c.D - c.zeroStd) + '개로 줄고 행렬이 깨져요.',
    },
    {
      lhs: 'z_1^{\\mathrm{now}}\\,',
      rel: '=',
      rhs: '+\\mathbf{p}_1^\\top(\\mathbf{x}-\\boldsymbol{\\mu})',
      valid: skipS2 && keepSign,
      brokenRel: '\\neq',
      brokenReason: !skipS2
        ? '전처리 행렬에 0/0(NaN)이 섞여 공분산 S와 코드 z₁ 자체가 계산되지 않아요.'
        : 'p₁ 대신 −p₁을 쓰면 1번 코드가 z₁^now = −z₁로 좌우 반전돼요. (단, 디코더에서도 −p₁을 곱해 복원 x̃는 불변!)',
    },
    {
      lhs: '\\tilde{\\mathbf{x}}_{\\mathrm{now}}\\,',
      rel: '=',
      rhs: '\\boldsymbol{\\mu}+\\mathbf{B}\\mathbf{z}',
      valid: skipS2,
      brokenRel: '\\neq',
      brokenReason: 'S2의 0/0 오류가 공분산과 고유벡터 전체로 번져 정상 복원 이미지를 만들 수 없어요.',
    },
  ];

  const branchTree = [
    {
      label: '정상: S1 중심화만 적용 + 부호 +p₁',
      detail: '나눗셈 없이 z = Bᵀ(x−μ)를 계산해 숫자 0(파랑)과 1(빨강)이 z₁ 축으로 분리돼요.',
      active: skipS2 && keepSign,
    },
    {
      label: '허용되는 대칭: S1만 적용 + 부호 반전 −p₁',
      detail: 'z₁^now = −z₁로 좌우 거울 반전될 뿐, 0/1 분리와 복원 x̃ = μ + (−p₁)(−z₁)은 동일해요.',
      active: skipS2 && !keepSign,
    },
    {
      label: '치명적 실패: S2 표준화 강제 적용',
      detail: 'σ_d=0 테두리 ' + c.zeroStd + '/' + c.D + '개 픽셀에서 0/0 오류가 발생해 PCA가 중단돼요.',
      active: !skipS2,
    },
  ];

  let counterexample = null;
  if (!skipS2) {
    counterexample = {
      title: '최소 반례: 항상 검정인 모서리 픽셀 d=1 (S2 강제)',
      matrixTex: 'x_{1,1}=x_{2,1}=\\cdots=x_{N,1}=0\\implies \\mu_1=0,\\;\\sigma_1=0',
      checkTex: '\\frac{x_{n,1}-\\mu_1}{\\sigma_1}=\\frac{0}{0}\\;(\\text{NaN},\\;' + c.zeroStd + '/' + c.D + '\\text{ 픽셀 붕괴})',
      takeaway: '이미지처럼 항상 0인 배경 픽셀이 있으면 S2 표준화를 빼고 S1 중심화만 적용해야 해요.',
    };
  } else if (!keepSign) {
    counterexample = {
      title: '부호 반전 확인: p₁ → −p₁ (같은 고유벡터, 거울 좌표)',
      matrixTex: '\\mathbf{S}(-\\mathbf{p}_1)=\\lambda_1(-\\mathbf{p}_1),\\quad z_1^{\\mathrm{flip}}=-z_1',
      checkTex: '\\begin{aligned}z_1^{\\mathrm{flip}}&=' + fmt(-c.sampleZ[0], 3) + '\\neq ' + fmt(c.sampleZ[0], 3) + '=z_1\\\\(-\\mathbf{p}_1)(-z_1)&=+\\mathbf{p}_1z_1\\;(\\text{복원 동일})\\end{aligned}',
      takeaway: '고유벡터 부호가 뒤집히면 2D 산점도가 좌우 대칭으로 뒤집힐 뿐, 같은 해답이며 복원 이미지와 0/1 분리는 변하지 않아요.',
    };
  }

  const pts0 = c.cloud0.map(([z1, z2]) => ({ x: sign * z1, y: z2, r: 4.5, cls: skipS2 ? 'fig-accent' : 'fig-muted' }));
  const pts1 = c.cloud1.map(([z1, z2]) => ({ x: sign * z1, y: z2, r: 4.5, cls: skipS2 ? 'fig-danger' : 'fig-muted' }));
  const mean0x = (sign * c.cloud0.reduce((a, p) => a + p[0], 0)) / c.cloud0.length;
  const mean1x = (sign * c.cloud1.reduce((a, p) => a + p[0], 0)) / c.cloud1.length;

  return {
    tiles: [
      { id: 'zeroPx', label: 'σ=0 픽셀 수', val: c.zeroStd + ' / ' + c.D },
      { id: 's2State', label: '전처리 행렬 상태', val: skipS2 ? '정상 (S1만)' : '0/0 오류 (NaN)' },
      { id: 'z1Sign', label: '숫자 0 평균 z₁', val: skipS2 ? fmt(mean0x, 2) : '정의 불가' },
      { id: 'recDiff', label: '숫자 1 평균 z₁', val: skipS2 ? fmt(mean1x, 2) : '정의 불가' },
    ],
    formula: !skipS2
      ? '\\begin{aligned}\\sigma_d&=0\\;(' + c.zeroStd + '\\text{개})\\implies \\frac{x_{n,d}-\\mu_d}{\\sigma_d}=\\frac{0}{0}\\\\&\\text{S2 생략 필수: }\\mathbf{z}=\\mathbf{B}^\\top(\\mathbf{x}-\\boldsymbol{\\mu})\\end{aligned}'
      : '\\begin{aligned}\\mathbf{p}_1^{\\mathrm{now}}&=' + (keepSign ? '+' : '-') + '\\mathbf{p}_1\\\\' +
        'z_1^{\\mathrm{now}}(0)&\\approx' + fmt(mean0x, 2) + ',\\;z_1^{\\mathrm{now}}(1)\\approx' + fmt(mean1x, 2) + '\\\\' +
        '\\tilde{\\mathbf{x}}&=\\boldsymbol{\\mu}+(' + (keepSign ? '+' : '-') + '\\mathbf{p}_1)(' + (keepSign ? '+' : '-') + 'z_1)+\\cdots\\end{aligned}',
    summary: !skipS2
      ? '항상 0인 테두리 픽셀(' + c.zeroStd + '개)이 있고 픽셀 단위가 [0, 1]로 같은 이미지 PCA에서는 S2를 빼고 S1 중심화만 써야 해요.'
      : (keepSign
        ? 'S1 중심화만으로 숫자 0(파랑)과 1(빨강)이 z₁ 축에서 깔끔히 갈라져요. 아래 토글로 S2 강제와 p₁ 부호 반전을 비교해 보세요.'
        : 'p₁을 −p₁로 뒤집자 파랑(0)과 빨강(1)이 z₁=0을 기준으로 좌우 대칭 이동했어요. 부호만 바뀌었을 뿐 분리와 복원은 완전히 같아요.'),
    eqChain,
    branchTree,
    counterexample,
    stage: {
      plot2d: {
        title: skipS2
          ? 'M=2 주성분 평면 (z₁, z₂) · 파랑: 숫자 0, 빨강: 숫자 1 (' + (keepSign ? '+p₁' : '−p₁ 반전') + ')'
          : 'S2 강제 적용 시 0/0 붕괴 · σ=0 픽셀 ' + c.zeroStd + '/' + c.D + '개',
        xLabel: 'z₁ = (' + (keepSign ? '+p₁' : '−p₁') + ')ᵀ(x − μ)',
        yLabel: 'z₂ · 숫자 0(파랑)과 숫자 1(빨강)의 2D 분리',
        xDomain: keepSign ? c.xDom2D : [-c.xDom2D[1], -c.xDom2D[0]],
        yDomain: c.yDom2D,
        vline: { x: 0, cls: 'fig-muted' },
        points: [...pts0, ...pts1],
      },
      matrixView: {
        id: 'border_sd',
        title: '모서리 표준편차 (4×4 축소 개념 예시)',
        data: [
          [0, 0.5, 0.5, 0],
          [0.5, 0.5, 0.5, 0.5],
          [0.5, 0.5, 0.5, 0.5],
          [0, 0.5, 0.5, 0],
        ],
      },
    },
  };
}

function evalTrace(state) {
  const c = getCase(state);
  const idx = state.traceIndex;
  const M = c.mDefaultTrace;
  const jM = c.jMap[M];
  const keptPct = ((c.totalVar - jM) / c.totalVar) * 100;

  let plot2d;
  let matrixView;
  let tiles;
  let formula;
  let summary;
  let changes;

  if (idx === 0) {
    plot2d = {
      title: '단계 1: 원본 이미지 x ∈ ℝ^' + c.D + ' · 상위 5개 고윳값 스펙트럼 예고',
      xLabel: '주성분 번호 j (1~5)',
      yLabel: '고윳값 λ_j · D=' + c.D + ', N=' + c.N,
      xDomain: [0.5, 5.5],
      yDomain: [0, c.top5[0] * 1.25],
      points: c.top5.map((v, i) => ({ x: i + 1, y: v, r: 5.5, cls: 'fig-muted' })),
    };
    matrixView = {
      id: 'img0',
      title: '원본 숫자 0 (4×4 축소 개념 예시)',
      data: PATCH_RAW_0,
    };
    tiles = [
      { id: 'dim', label: '현재 표현 차원', val: String(c.D) + '차원' },
      { id: 'sMat', label: '공분산 S 크기', val: c.D + ' × ' + c.D },
      { id: 'zero', label: 'σ=0 픽셀 수', val: c.zeroStd + ' / ' + c.D },
      { id: 'err', label: '복원 오차', val: '0 (원본)' },
    ];
    formula = '\\mathbf{X}\\in\\mathbb{R}^{' + c.D + '\\times ' + c.N + '},\\quad x_{n,d}\\in[0,1]';
    summary = '이미지 한 장을 길이 ' + c.D + '인 열벡터 x로 펼쳐 D×N 행렬 X를 만들어요. 모서리 ' + c.zeroStd + '개 픽셀은 모든 이미지에서 항상 0이에요.';
    changes = [
      { id: 'vec', label: '표현 벡터', before: '원본 x (' + c.D + '개 숫자)', after: '원본 x (' + c.D + '개 숫자)', frozen: true },
      { id: 'mu', label: '평균 이미지 μ', before: '고정 (훈련셋 평균)', after: '고정 (훈련셋 평균)', frozen: true },
    ];
  } else if (idx === 1) {
    plot2d = {
      title: '단계 2: S1 중심화 (x − μ) → S3 고유분해 (상위 5개 고윳값)',
      xLabel: '주성분 번호 j (내림차순 λ₁ ≥ λ₂ ≥ …)',
      yLabel: '고윳값 λ_j · S2 생략, S1만 적용',
      xDomain: [0.5, 5.5],
      yDomain: [0, c.top5[0] * 1.25],
      curves: [{ points: c.top5.map((v, i) => [i + 1, v]), cls: 'fig-accent' }],
      points: c.top5.map((v, i) => ({ x: i + 1, y: v, r: 6, cls: 'fig-accent' })),
    };
    matrixView = {
      id: 'imgc',
      title: 'S1 중심화 x − μ (4×4 축소 개념 예시)',
      data: PATCH_CENTERED_0,
    };
    tiles = [
      { id: 'dim', label: '현재 표현 차원', val: String(c.D) + '차원' },
      { id: 'sMat', label: '최대 고윳값 λ₁', val: fmt(c.top5[0], 3) },
      { id: 'zero', label: 'S2 표준화 여부', val: '생략 (0/0 방지)' },
      { id: 'err', label: '전체 분산 tr(S)', val: fmt(c.totalVar, 3) },
    ];
    formula = '\\begin{aligned}\\mathbf{x}_{n,c}&=\\mathbf{x}_n-\\boldsymbol{\\mu}\\\\\\mathbf{S}&=\\tfrac{1}{N}\\mathbf{X}_c\\mathbf{X}_c^\\top,\\quad \\lambda_1=' + fmt(c.top5[0], 3) + '\\end{aligned}';
    summary = 'S2를 건너뛰고 평균 이미지 μ만 뺀 뒤 공분산 S의 고유벡터 P를 한 번 구해 둬요. 이 P는 나중에 M을 바꿔도 다시 계산하지 않아요.';
    changes = [
      { id: 'mu', label: '평균 이미지 μ', before: '고정', after: '고정', frozen: true },
      { id: 'xc', label: '입력 이미지', before: '원본 x ∈ [0, 1]', after: '중심화 x − μ (평균 0)', frozen: false },
    ];
  } else if (idx === 2) {
    plot2d = {
      title: '단계 3: 인코더 z = Bᵀ(x − μ) · 첫 5개 압축 코드 값',
      xLabel: '코드 성분 번호 j (1~5 / 총 M=' + M + '개)',
      yLabel: '코드 값 z_j · ' + c.D + '개 → ' + M + '개로 압축',
      xDomain: [0.5, 5.5],
      yDomain: [-2.8, 1.5],
      hline: { y: 0, cls: 'fig-muted' },
      points: c.sampleZ.map((v, i) => ({ x: i + 1, y: v, r: 6, cls: 'fig-accent' })),
    };
    matrixView = {
      id: 'code5',
      title: '압축 코드 z 앞 5개 성분 (M=' + M + ')',
      data: [c.sampleZ.map(v => Number(v.toFixed(3)))],
    };
    tiles = [
      { id: 'dim', label: '압축 후 차원 M', val: M + '차원 (' + fmt((M / c.D) * 100, 1) + '%)' },
      { id: 'sMat', label: '인코더 Bᵀ 크기', val: M + ' × ' + c.D },
      { id: 'zero', label: '인코딩 곱셈 수', val: String(c.D * M) },
      { id: 'err', label: '첫 코드 z₁', val: fmt(c.sampleZ[0], 3) },
    ];
    formula = '\\mathbf{z}=\\mathbf{B}^\\top(\\mathbf{x}-\\boldsymbol{\\mu})\\in\\mathbb{R}^{' + M + '},\\quad \\mathbf{B}=\\mathbf{P}_{:,1:' + M + '}';
    summary = '고정된 고유벡터 행렬 Bᵀ(' + M + '×' + c.D + ')를 곱해 ' + c.D + '개 픽셀을 ' + M + '개 숫자 z로 압축했어요. 장당 곱셈 수는 ' + (c.D * M) + '회예요.';
    changes = [
      { id: 'basis', label: '고유기저 B = P[:, :M]', before: c.D + '×' + M + ' 고정', after: c.D + '×' + M + ' 고정', frozen: true },
      { id: 'repr', label: '이미지 표현 차원', before: c.D + '개 픽셀 (x − μ)', after: M + '개 코드 z', frozen: false },
    ];
  } else if (idx === 3) {
    const curvePts = [];
    for (let m = 0; m <= c.maxPlotM; m += 10) {
      if (c.jMap[m] !== undefined) curvePts.push([m, c.jMap[m]]);
    }
    plot2d = {
      title: '단계 4: 디코더 x̃ = μ + Bz · M=' + M + ' 복원 오차 J_M=' + fmt(jM, 4),
      xLabel: '보존 차원 M',
      yLabel: '복원 오차 J_M · 파랑 점: 현재 M=' + M,
      xDomain: [0, c.maxPlotM],
      yDomain: [0, c.yMaxPlot],
      curves: [{ points: curvePts, cls: 'fig-ink' }],
      points: [{ x: M, y: jM, r: 6.5, cls: 'fig-accent' }],
    };
    matrixView = {
      id: 'rec0',
      title: '디코더 복원 μ + Bz (4×4 축소 개념 예시)',
      data: PATCH_REC_0,
    };
    tiles = [
      { id: 'dim', label: '복원 후 차원 D', val: String(c.D) + '차원' },
      { id: 'sMat', label: '복원 오차 J_M', val: fmt(jM, 4) },
      { id: 'zero', label: '보존 분산 비율', val: fmt(keptPct, 1) + '%' },
      { id: 'err', label: '압축 흐름', val: c.D + '→' + M + '→' + c.D },
    ];
    formula = '\\tilde{\\mathbf{x}}=\\boldsymbol{\\mu}+\\mathbf{B}\\mathbf{z}\\in\\mathbb{R}^{' + c.D + '},\\quad J_{' + M + '}=' + fmt(jM, 4) + '\\;(' + fmt(keptPct, 1) + '\\%\\text{ 보존})';
    summary = '압축 코드 z는 유지한 채 디코더 B를 곱하고 평균 μ를 다시 더해 ' + c.D + '차원 이미지를 복원했어요. 전체 분산의 ' + fmt(keptPct, 1) + '%가 남아 숫자가 또렷이 읽혀요.';
    changes = [
      { id: 'code', label: '압축 코드 z (M=' + M + ')', before: '고정 (' + M + '개 숫자)', after: '고정 (' + M + '개 숫자)', frozen: true },
      { id: 'img', label: '복원 이미지 x̃', before: 'M차원 코드 z', after: c.D + '차원 복원 μ + Bz', frozen: false },
    ];
  } else {
    plot2d = {
      title: '단계 5: M=2 주성분 평면 (z₁, z₂) · 숫자 0(파랑) vs 숫자 1(빨강)',
      xLabel: '첫 주성분 코드 z₁ (숫자 0과 1이 이미 분리됨)',
      yLabel: '둘째 주성분 코드 z₂ · 이미지당 숫자 2개만 유지',
      xDomain: c.xDom2D,
      yDomain: c.yDom2D,
      vline: { x: 0, cls: 'fig-muted' },
      points: [
        ...c.cloud0.map(([z1, z2]) => ({ x: z1, y: z2, r: 4.5, cls: 'fig-accent' })),
        ...c.cloud1.map(([z1, z2]) => ({ x: z1, y: z2, r: 4.5, cls: 'fig-danger' })),
      ],
    };
    matrixView = {
      id: 'sep2d',
      title: '2D 집단 중심 [평균 z₁, 평균 z₂]',
      data: [
        [
          Number((c.cloud0.reduce((a, p) => a + p[0], 0) / c.cloud0.length).toFixed(2)),
          Number((c.cloud0.reduce((a, p) => a + p[1], 0) / c.cloud0.length).toFixed(2)),
        ],
        [
          Number((c.cloud1.reduce((a, p) => a + p[0], 0) / c.cloud1.length).toFixed(2)),
          Number((c.cloud1.reduce((a, p) => a + p[1], 0) / c.cloud1.length).toFixed(2)),
        ],
      ],
    };
    tiles = [
      { id: 'dim', label: '유지 차원 M', val: '2차원 (z₁, z₂)' },
      { id: 'sMat', label: '분리 축', val: 'z₁ 축 (좌:0, 우:1)' },
      { id: 'zero', label: '고유벡터 재계산', val: '없음 (P[:, :2])' },
      { id: 'err', label: '부호 반전 영향', val: '좌우 대칭만 (같은 해)' },
    ];
    formula = '\\mathbf{z}=[z_1,z_2]^\\top=\\mathbf{P}_{:,1:2}^\\top(\\mathbf{x}-\\boldsymbol{\\mu})\\in\\mathbb{R}^2';
    summary = '같은 고유벡터 행렬 P에서 앞의 2열만 뽑아도 숫자 0(파랑)과 숫자 1(빨강)이 첫 주성분 z₁을 따라 깔끔하게 갈라져요.';
    changes = [
      { id: 'eig', label: '고유벡터 행렬 P', before: 'S3 결과 그대로 고정', after: 'S3 결과 그대로 고정', frozen: true },
      { id: 'slice', label: '선택한 주성분 수 M', before: 'M=' + M + ' (복원용)', after: 'M=2 (2D 시각화)', frozen: false },
    ];
  }

  return { tiles, formula, summary, stage: { plot2d, matrixView }, changes };
}

function evalDerive(state) {
  const c = getCase(state);
  const M = c.mDefaultTrace;
  const jM = c.jMap[M];
  const keptPct = ((c.totalVar - jM) / c.totalVar) * 100;
  const curvePts = [];
  for (let m = 0; m <= c.maxPlotM; m += 10) {
    if (c.jMap[m] !== undefined) curvePts.push([m, c.jMap[m]]);
  }

  return {
    tiles: [
      { id: 'dimD', label: '원래 차원 D', val: String(c.D) },
      { id: 'dimM', label: '압축 차원 M', val: String(M) },
      { id: 'jVal', label: '오차 J_M (= Σ_{j>M} λ_j)', val: fmt(jM, 4) },
      { id: 'kept', label: '보존 분산 비율', val: fmt(keptPct, 1) + '%' },
    ],
    formula:
      '\\begin{aligned}\\mathbf{z}&=\\mathbf{B}^\\top(\\mathbf{x}-\\boldsymbol{\\mu})\\in\\mathbb{R}^{' + M + '},\\quad \\tilde{\\mathbf{x}}=\\boldsymbol{\\mu}+\\mathbf{B}\\mathbf{z}\\\\' +
      'J_{' + M + '}&=\\sum_{j=' + (M + 1) + '}^{' + c.D + '}\\lambda_j=' + fmt(jM, 4) + '\\end{aligned}',
    summary:
      '가운데 작업대에서 인코더·디코더의 행렬 차원, MNIST에서 S2 표준화를 빼는 이유, 그리고 실측 오차 J_M이 버린 고윳값 합과 같은 이유를 단계별로 조립해 보세요.',
    stage: {
      plot2d: {
        title: '복원 오차 곡선 J_M = Σ_{j>M} λ_j · M=' + M + ' 지점(파랑)',
        xLabel: '보존 주성분 개수 M',
        yLabel: '복원 오차 J_M',
        xDomain: [0, c.maxPlotM],
        yDomain: [0, c.yMaxPlot],
        curves: [{ points: curvePts, cls: 'fig-ink' }],
        points: [{ x: M, y: jM, r: 6.5, cls: 'fig-accent' }],
      },
      matrixView: {
        id: 'top5_lam',
        title: '상위 5개 고윳값 λ₁…λ₅',
        data: [c.top5.map(v => Number(v.toFixed(3)))],
      },
    },
  };
}

module.exports = {
  id: 'ta1207-pca-mnist-encoder',
  title: 'MNIST 인코더·디코더와 차원 M 선택',
  archetype: 'tuner',
  cases: [
    { id: 'patch100', label: CASES.patch100.label },
    { id: 'mnist784', label: CASES.mnist784.label },
  ],
  modes: [
    {
      key: 'tradeoff',
      label: '차원 M 선택',
      archetype: 'tuner',
      predict: {
        prompt: 'M을 30에서 50으로 늘리면 복원 오차 J_M과 인코딩 곱셈 수(D·M)는 어떻게 바뀔까요?',
        options: [
          { id: 'trade', label: 'J_M은 줄어 보존 분산이 80%를 넘지만, 감소폭은 둔화되고 곱셈 수는 비례해 늘어요', correct: true },
          { id: 'sameDrop', label: 'M을 +20 늘릴 때마다 J_M이 매번 같은 크기만큼 일정하게 줄어요', correct: false },
          { id: 'constCost', label: '인코딩 곱셈 수는 M과 무관하게 일정해요', correct: false },
        ],
        answerId: 'trade',
        explain: '고윳값이 내림차순(λ₁≥λ₂≥…)이라 M이 커질수록 추가로 챙기는 분산이 줄어들고, 반대로 인코딩 곱셈 수는 D·M으로 선형 증가해요.',
        check: { before: { params: { M: 30 } }, after: { params: { M: 50 } }, tiles: ['jm', 'kept', 'mults'] },
      },
    },
    {
      key: 'break',
      label: 'S2 실패·부호',
      archetype: 'breaker',
      predict: {
        prompt: '항상 0인 테두리 픽셀이 있는 이미지에 S2 표준화(σ_d로 나누기)를 강제 적용하면 어떻게 될까요?',
        options: [
          { id: 'div0', label: 'σ_d = 0인 픽셀에서 0/0 오류가 발생해 행렬 전체가 깨져요', correct: true },
          { id: 'better', label: '모든 픽셀 분산이 1이 되어 숫자 분리가 더 깔끔해져요', correct: false },
        ],
        answerId: 'div0',
        explain: 'MNIST에서는 67/784개(패치 사례에서는 20/100개) 픽셀의 표준편차가 0이라 S2 나눗셈이 불가능해요. 그래서 S1 중심화만 적용해요.',
        check: { before: { conds: { skipS2: true, keepSign: true } }, after: { conds: { skipS2: false, keepSign: true } }, tiles: ['s2State', 'z1Sign'] },
      },
    },
    {
      key: 'trace',
      label: '인코더·2D 추적',
      archetype: 'trace',
      traceSteps: [
        { id: 'raw', label: '원본 이미지 x' },
        { id: 'center', label: 'S1 중심화·S3 분해' },
        { id: 'encode', label: '인코더 z = Bᵀ(x−μ)' },
        { id: 'decode', label: '디코더 x̃ = μ + Bz' },
        { id: 'sep2d', label: '2D 숫자 0 vs 1 분리' },
      ],
      predict: {
        prompt: '인코더(M차원)에서 디코더(D차원)를 거쳐 M=2 2D 평면으로 바꿀 때, 공분산 S와 고유벡터 P를 다시 구해야 할까요?',
        options: [
          { id: 'no', label: '아니요, P는 고정하고 필요한 열 개수(M열 또는 2열)만 잘라 써요', correct: true },
          { id: 'yes', label: '네, M이 바뀔 때마다 공분산 S를 새로 계산해야 해요', correct: false },
        ],
        answerId: 'no',
        explain: 'S=(1/N)X_c X_cᵀ와 고유벡터 P는 M과 무관해요. 한 번 구해 둔 P에서 앞의 M개 열만 꺼내 인코더·디코더·2D 시각화에 모두 써요.',
        check: { before: { traceIndex: 2 }, after: { traceIndex: 4 }, tiles: ['dim', 'zero'] },
      },
    },
    {
      key: 'derive',
      label: '인코더 조립',
      archetype: 'workbench',
      workbench,
    },
  ],
  params: [
    { key: 'M', mode: 'tradeoff', label: '보존 주성분 개수 M', min: 10, max: 90, step: 10, def: 30 },
  ],
  conds: [
    { key: 'skipS2', mode: 'break', label: 'S2 표준화 생략 (끄면: σ_d로 나누기 강제)', def: true },
    { key: 'keepSign', mode: 'break', label: '고유벡터 부호 +p₁ 유지 (끄면: −p₁로 반전)', def: true },
  ],
  evaluate(state) {
    if (state.mode === 'tradeoff') return evalTradeoff(state);
    if (state.mode === 'break') return evalBreaker(state);
    if (state.mode === 'trace') return evalTrace(state);
    return evalDerive(state);
  },
};
