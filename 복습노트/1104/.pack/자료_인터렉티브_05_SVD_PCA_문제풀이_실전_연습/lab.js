// SVD -> PCA problem-solving practice lab (1104 PCA Part 2)
// Pure CommonJS module; no DOM, no network, no external modules.

const SQ2 = Math.SQRT2;
const INV_SQ2 = Math.SQRT1_2;

const CASES = {
  axis2x4: {
    id: 'axis2x4',
    label: '사례 1 · 축 정렬 (2×4)',
    D: 2,
    N: 4,
    thetaOpt: 0,
    X: [
      [3, -3, 3, -3],
      [1, 1, -1, -1],
    ],
    XXT: [
      [36, 0],
      [0, 4],
    ],
    S: [
      [9, 0],
      [0, 1],
    ],
    mu: [36, 4],
    sigma: [6, 2],
    lambda: [9, 1],
    U: [
      [1, 0],
      [0, 1],
    ],
    V: [
      [0.5, 0.5, 0.5, 0.5],
      [-0.5, 0.5, 0.5, -0.5],
      [0.5, -0.5, 0.5, -0.5],
      [-0.5, -0.5, 0.5, 0.5],
    ],
    Z: [
      [3, -3, 3, -3],
      [1, 1, -1, -1],
    ],
    xTex: '\\begin{bmatrix}3&-3&3&-3\\\\1&1&-1&-1\\end{bmatrix}',
    xxtTex: '\\begin{bmatrix}36&0\\\\0&4\\end{bmatrix}',
    u1Tex: '(1,0)^\\top',
    u2Tex: '(0,1)^\\top',
    v1Tex: '\\tfrac{1}{2}(1,-1,1,-1)^\\top',
    v2Tex: '\\tfrac{1}{2}(1,1,-1,-1)^\\top',
    zTex: '\\begin{bmatrix}3&-3&3&-3\\\\1&1&-1&-1\\end{bmatrix}',
    xDomain: [-4.5, 4.5],
    yDomain: [-4.5, 4.5],
  },
  diag2x4: {
    id: 'diag2x4',
    label: '사례 2 · 45° 회전 (2×4)',
    D: 2,
    N: 4,
    thetaOpt: 45,
    X: [
      [3, -3, -1, 1],
      [3, -3, 1, -1],
    ],
    XXT: [
      [20, 16],
      [16, 20],
    ],
    S: [
      [5, 4],
      [4, 5],
    ],
    mu: [36, 4],
    sigma: [6, 2],
    lambda: [9, 1],
    U: [
      [INV_SQ2, -INV_SQ2],
      [INV_SQ2, INV_SQ2],
    ],
    V: [
      [INV_SQ2, 0, INV_SQ2, 0],
      [-INV_SQ2, 0, INV_SQ2, 0],
      [0, INV_SQ2, 0, INV_SQ2],
      [0, -INV_SQ2, 0, INV_SQ2],
    ],
    Z: [
      [3 * SQ2, -3 * SQ2, 0, 0],
      [0, 0, SQ2, -SQ2],
    ],
    xTex: '\\begin{bmatrix}3&-3&-1&1\\\\3&-3&1&-1\\end{bmatrix}',
    xxtTex: '\\begin{bmatrix}20&16\\\\16&20\\end{bmatrix}',
    u1Tex: '\\tfrac{1}{\\sqrt{2}}(1,1)^\\top',
    u2Tex: '\\tfrac{1}{\\sqrt{2}}(-1,1)^\\top',
    v1Tex: '\\tfrac{1}{\\sqrt{2}}(1,-1,0,0)^\\top',
    v2Tex: '\\tfrac{1}{\\sqrt{2}}(0,0,1,-1)^\\top',
    zTex: '\\begin{bmatrix}3\\sqrt{2}&-3\\sqrt{2}&0&0\\\\0&0&\\sqrt{2}&-\\sqrt{2}\\end{bmatrix}',
    xDomain: [-4.5, 4.5],
    yDomain: [-4.5, 4.5],
  },
};

function round2(v) {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

function round3(v) {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) ? 0 : r;
}

function fmtNum(v) {
  const r = round2(v);
  return Number.isInteger(r) ? String(r) : r.toFixed(2);
}

function frobSqDiff(A, B) {
  let s = 0;
  for (let i = 0; i < A.length; i += 1) {
    for (let j = 0; j < A[0].length; j += 1) {
      const d = A[i][j] - B[i][j];
      s += d * d;
    }
  }
  return round2(s);
}

function matVec(A, v) {
  return A.map((row) => row.reduce((acc, a, j) => acc + a * v[j], 0));
}

function makeSigma(c) {
  return [
    [c.sigma[0], 0, 0, 0],
    [0, c.sigma[1], 0, 0],
  ];
}

function buildWorkbench(state) {
  const c = CASES[state.caseId] || CASES.axis2x4;
  return {
    problemCue:
      '고정 입력은 평균 0인 중심화 데이터 행렬 $\\mathbf{X}\\in\\mathbb{R}^{2\\times 4}$이고, ' +
      '구하려는 대상은 SVD 인자 $(\\mathbf{U},\\mathbf{\\Sigma},\\mathbf{V})$와 PCA 분산 $\\lambda_i$·좌표 $\\mathbf{Z}$예요. ' +
      '먼저 작은 $2\\times 2$ 대칭행렬 $\\mathbf{X}\\mathbf{X}^\\top$의 고유분해부터 출발해요.',
    setupSlots: {
      templateTex: '\\mathbf{X}\\mathbf{X}^\\top = \\slot{0}\\,\\slot{1}\\,\\mathbf{U}^\\top',
      readyNote: '작은 2×2 대칭행렬 XXᵀ에서 주성분 축 U와 특잇값 제곱 ΣΣᵀ를 먼저 읽어요.',
      slots: [
        {
          id: 'axisMat',
          label: '왼쪽 직교행렬',
          def: 'V',
          options: [
            {
              id: 'U',
              label: '왼쪽 특이벡터 U',
              tex: '\\mathbf{U}',
              valid: true,
              dimLabel: '2×2',
            },
            {
              id: 'V',
              label: '오른쪽 특이벡터 V',
              tex: '\\mathbf{V}',
              valid: false,
              dimLabel: '4×4',
              conflictTex: '\\mathbf{X}\\mathbf{X}^\\top\\ (2\\times 2) \\neq \\mathbf{V}\\ (4\\times 4)\\cdots',
              conflictReason: 'V는 샘플 공간(4×4)의 직교행렬이라 2×2 행렬 XXᵀ의 고유벡터가 될 수 없어요.',
            },
          ],
        },
        {
          id: 'diagMat',
          label: '가운데 대각행렬',
          def: 'sigma',
          options: [
            {
              id: 'ssT',
              label: '특잇값 제곱 대각행렬 ΣΣᵀ',
              tex: '\\mathbf{\\Sigma}\\mathbf{\\Sigma}^\\top',
              valid: true,
              dimLabel: '2×2',
            },
            {
              id: 'sigma',
              label: '특잇값 행렬 Σ 그대로',
              tex: '\\mathbf{\\Sigma}',
              valid: false,
              dimLabel: '2×4',
              conflictTex: '(2\\times 2)(2\\times 4)(2\\times 2)\\ \\text{곱 불가}',
              conflictReason: 'Σ는 2×4 직사각 행렬이라 뒤에 2×2 Uᵀ를 곱할 수 없고, 제곱(σᵢ²)도 빠졌어요.',
            },
            {
              id: 'sTs',
              label: '반대 곱 ΣᵀΣ',
              tex: '\\mathbf{\\Sigma}^\\top\\mathbf{\\Sigma}',
              valid: false,
              dimLabel: '4×4',
              conflictTex: '(2\\times 2)(4\\times 4)\\ \\text{곱 불가}',
              conflictReason: 'ΣᵀΣ는 4×4 행렬이라 XᵀX에 대응해요. XXᵀ(2×2)에는 ΣΣᵀ가 맞아요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'sigma',
        goal: '1단계 · Σ 채우기',
        prompt: '$\\mathbf{X}\\mathbf{X}^\\top$의 고윳값이 $\\mu_1=36,\\ \\mu_2=4$로 나왔어요. $\\mathbf{\\Sigma}$를 어떻게 적을까요?',
        choices: [
          {
            id: 'rootPad',
            label: '고윳값에 루트 √μᵢ를 씌워 대각선에 넣고 남는 2열은 0으로 채워요',
            valid: true,
            resultTex: '\\mathbf{\\Sigma}=\\begin{bmatrix}6&0&0&0\\\\0&2&0&0\\end{bmatrix}',
            why: 'XXᵀ의 고윳값은 특잇값의 제곱(μᵢ=σᵢ²)이므로 루트를 씌우고, Σ 크기를 X와 같은 2×4로 맞춰요.',
          },
          {
            id: 'noRoot',
            label: '고윳값 36과 4를 루트 없이 그대로 대각선에 넣어요',
            valid: false,
            conflictTex: '\\sigma_1=36\\Rightarrow \\sigma_1^2=1296\\neq 36',
            conflictReason: '36과 4는 σᵢ²이에요. 루트를 빼먹으면 복원 크기가 6배·2배씩 부풀어요.',
          },
          {
            id: 'squareOnly',
            label: '남는 열을 버리고 2×2 정방행렬 diag(6, 2)로 끝내요',
            valid: false,
            conflictTex: '\\mathbf{U}(2\\times 2)\\,\\text{diag}(6,2)(2\\times 2)\\,\\mathbf{V}^\\top(4\\times 4)',
            conflictReason: '완전 SVD에서는 Vᵀ가 4×4이므로 Σ도 2×4여야 행렬 곱 차원이 맞아요.',
          },
        ],
      },
      {
        id: 'pairV',
        goal: '2단계 · V 짝짓기',
        prompt: '주성분 축 $\\mathbf{u}_1,\\mathbf{u}_2$를 구했어요. 오른쪽 특이벡터 $\\mathbf{v}_1,\\mathbf{v}_2$는 어떻게 구할까요?',
        choices: [
          {
            id: 'projDivide',
            label: 'Xᵀuᵢ에서 크기 σᵢ만 떼어 vᵢ = (1/σᵢ)Xᵀuᵢ로 구하고 남는 2열은 직교 단위벡터로 채워요',
            valid: true,
            resultTex: '\\begin{aligned}\\mathbf{v}_1&=' + c.v1Tex + '\\\\\\mathbf{v}_2&=' + c.v2Tex + '\\end{aligned}',
            why: 'Xᵀuᵢ = σᵢvᵢ 관계로 구해야 U와 V의 부호 짝이 자동으로 맞고, XᵀX의 고유벡터도 동시에 돼요.',
          },
          {
            id: 'separateEig',
            label: 'XᵀX를 따로 고유분해해서 부호를 임의로 골라 v₁, v₂에 넣어요',
            valid: false,
            conflictTex: '\\mathbf{X}\\mathbf{v}_1 = -6\\mathbf{u}_1 \\neq 6\\mathbf{u}_1',
            conflictReason: 'XᵀX의 고유벡터는 ± 부호가 자유로워 U와 부호가 어긋나면 UΣVᵀ ≠ X가 돼요.',
          },
          {
            id: 'noTranspose',
            label: '전치 없이 vᵢ = (1/σᵢ)Xuᵢ로 계산해요',
            valid: false,
            conflictTex: '\\mathbf{X}(2\\times 4)\\,\\mathbf{u}_i(2\\times 1)\\ \\text{곱 불가}',
            conflictReason: 'X는 2×4, uᵢ는 2×1이라 곱할 수 없어요. 샘플 공간(ℝ⁴)으로 보내려면 Xᵀ(4×2)를 곱해야 해요.',
          },
        ],
      },
      {
        id: 'pcaVar',
        goal: '3단계 · PCA 분산 λᵢ 읽기',
        prompt: '표본 수 $N=4$이고 특잇값이 $\\sigma_1=6,\\ \\sigma_2=2$예요. 각 주성분 축의 분산 $\\lambda_i$는 얼마일까요?',
        choices: [
          {
            id: 'sqDivN',
            label: '특잇값을 제곱한 뒤 표본 수 N=4로 나눠 λᵢ = σᵢ²/N을 구해요',
            valid: true,
            resultTex: '\\lambda_1=\\frac{6^2}{4}=9,\\quad \\lambda_2=\\frac{2^2}{4}=1',
            why: '공분산 행렬 S = (1/N)XXᵀ = U(ΣΣᵀ/N)Uᵀ이므로 대각성분 σᵢ²/N이 곧 분산 λᵢ예요.',
          },
          {
            id: 'rawSigma',
            label: '특잇값 6과 2를 그대로 각 축의 분산으로 읽어요',
            valid: false,
            conflictTex: '\\lambda_1 \\neq 6,\\quad \\lambda_1+\\lambda_2=10\\neq 6+2',
            conflictReason: 'σᵢ는 길이 단위예요. 제곱해서 N으로 나눠야 분산(길이 제곱 평균)이 돼요.',
          },
          {
            id: 'forgetN',
            label: '제곱만 해서 36과 4를 분산으로 적어요',
            valid: false,
            conflictTex: '\\lambda_1 \\neq 36 = N\\lambda_1',
            conflictReason: 'σᵢ² = 36은 XXᵀ의 고윳값(제곱합)이에요. 공분산 S에는 1/N이 붙어 있으므로 4로 나눠야 해요.',
          },
        ],
      },
      {
        id: 'pcaCoord',
        goal: '4단계 · 주성분 좌표 Z 구하기',
        prompt: '중심화 데이터 $\\mathbf{X}$를 주성분 축 $\\mathbf{U}$ 위로 사영한 새 좌표 $\\mathbf{Z}$를 SVD 인자로 쓰면 무엇일까요?',
        choices: [
          {
            id: 'sigmaVt',
            label: 'Z = UᵀX = ΣVᵀ로 크기 Σ와 방향 Vᵀ를 함께 곱해요',
            valid: true,
            resultTex: '\\begin{aligned}\\mathbf{Z}&=\\mathbf{U}^\\top\\mathbf{X}=\\mathbf{\\Sigma}\\mathbf{V}^\\top\\\\&=' + c.zTex + '\\end{aligned}',
            why: 'Uᵀ(UΣVᵀ)에서 UᵀU=I가 사라져 ΣVᵀ만 남아요. 각 행의 제곱 평균이 정확히 λ₁=9, λ₂=1이에요.',
          },
          {
            id: 'onlyVt',
            label: '크기 Σ는 빼고 방향 행렬 Vᵀ만 좌표로 써요',
            valid: false,
            conflictTex: '\\frac{1}{4}\\|\\mathbf{v}_1\\|^2 = \\frac{1}{4} \\neq \\lambda_1 = 9',
            conflictReason: 'Vᵀ의 각 행은 길이가 1로 정규화돼 있어요. 실제 데이터 좌표 스케일을 살리려면 Σ를 곱해야 해요.',
          },
          {
            id: 'noTransU',
            label: '전치 없이 Z = UX로 계산해요',
            valid: false,
            conflictTex: '(\\mathbf{U}\\mathbf{X})_{1,:}\\ \\text{내적 방향 불일치}',
            conflictReason: '축 uᵢ에 대한 사영 좌표는 내적 uᵢᵀx이므로 열벡터를 행으로 눕힌 Uᵀ를 왼쪽에 곱해야 해요.',
          },
        ],
      },
    ],
    verifyNote:
      '\\begin{aligned}\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top &= \\mathbf{X}\\\\\\lambda_1+\\lambda_2 &= 9+1 = 10 = \\operatorname{tr}(\\mathbf{S})\\end{aligned}',
  };
}

const TRACE_STEPS = [
  { id: 's0', label: '0. 중심화 데이터 X' },
  { id: 's1', label: '1. XXᵀ 고유분해 (U, μᵢ)' },
  { id: 's2', label: '2. 특잇값 Σ = √μᵢ' },
  { id: 's3', label: '3. 크기 떼고 V 완성' },
  { id: 's4', label: '4. PCA 분산 λᵢ와 좌표 Z' },
];

const MISTAKES_COMMON = [
  {
    title: '특잇값 σᵢ를 바로 분산으로 읽기',
    text: 'σᵢ는 데이터 길이 단위예요. 반드시 제곱한 뒤 표본 수 N으로 나눈 σᵢ²/N이 공분산 S의 고윳값(분산) λᵢ예요.',
  },
  {
    title: 'U와 V를 따로 고유분해해 부호 어긋남',
    text: 'XXᵀ와 XᵀX를 따로 풀면 ± 부호가 엇갈려 UΣVᵀ ≠ X가 될 수 있어요. vᵢ = (1/σᵢ)Xᵀuᵢ로 짝을 맞춰야 해요.',
  },
  {
    title: 'PCA 좌표에서 Σ 누락',
    text: 'Vᵀ는 길이 1로 정규화된 상대 위치예요. 실제 주성분 좌표는 Z = UᵀX = ΣVᵀ처럼 크기 Σ를 곱해야 해요.',
  },
];

function buildDataPlot(c, opts) {
  const { showAxes, showEllipse, customAngleDeg, showProj } = opts;
  const pts = [];
  for (let j = 0; j < c.N; j += 1) {
    pts.push({
      x: round2(c.X[0][j]),
      y: round2(c.X[1][j]),
      r: 5.5,
      cls: 'fig-ink',
    });
  }
  const vectors = [];
  const dashedCurves = [];
  const ellipses = [];

  if (showEllipse) {
    const angleDeg = c.thetaOpt;
    ellipses.push({
      cx: 0,
      cy: 0,
      rx: Math.sqrt(c.lambda[0]),
      ry: Math.sqrt(c.lambda[1]),
      angleDeg,
      cls: 'fig-muted',
    });
  }

  if (showAxes) {
    const u1 = [c.U[0][0], c.U[1][0]];
    const u2 = [c.U[0][1], c.U[1][1]];
    vectors.push(
      { x0: 0, y0: 0, x1: round2(u1[0] * 3.4), y1: round2(u1[1] * 3.4), label: 'u₁', cls: 'fig-accent' },
      { x0: 0, y0: 0, x1: round2(u2[0] * 2.4), y1: round2(u2[1] * 2.4), label: 'u₂', cls: 'fig-muted' }
    );
  }

  if (typeof customAngleDeg === 'number') {
    const rad = (customAngleDeg * Math.PI) / 180;
    const q1 = [Math.cos(rad), Math.sin(rad)];
    const q2 = [-Math.sin(rad), Math.cos(rad)];
    vectors.push(
      { x0: 0, y0: 0, x1: round2(q1[0] * 3.4), y1: round2(q1[1] * 3.4), label: 'q₁', cls: 'fig-accent' },
      { x0: 0, y0: 0, x1: round2(q2[0] * 2.4), y1: round2(q2[1] * 2.4), label: 'q₂', cls: 'fig-danger' }
    );
  }

  if (showProj) {
    const u1 = [c.U[0][0], c.U[1][0]];
    for (let j = 0; j < c.N; j += 1) {
      const xj = [c.X[0][j], c.X[1][j]];
      const coord = xj[0] * u1[0] + xj[1] * u1[1];
      const px = round2(coord * u1[0]);
      const py = round2(coord * u1[1]);
      dashedCurves.push({
        points: [
          [round2(xj[0]), round2(xj[1])],
          [px, py],
        ],
        cls: 'fig-muted',
      });
      pts.push({ x: px, y: py, r: 4, cls: 'fig-accent' });
    }
  }

  return {
    title: '중심화 데이터 X와 주성분 축 (D=2, N=4)',
    xLabel: 'x₁',
    yLabel: 'x₂',
    xDomain: c.xDomain,
    yDomain: c.yDomain,
    points: pts,
    vectors,
    dashedCurves,
    ellipses,
    hline: { y: 0, cls: 'fig-muted' },
    vline: { x: 0, cls: 'fig-muted' },
  };
}

function evalSolve(c) {
  return {
    tiles: [
      { id: 'sigma1', label: '첫 특잇값 σ₁', val: c.sigma[0] },
      { id: 'sigma2', label: '둘째 특잇값 σ₂', val: c.sigma[1] },
      { id: 'lambda1', label: '첫 축 분산 λ₁ = σ₁²/N', val: c.lambda[0] },
      { id: 'lambda2', label: '둘째 축 분산 λ₂ = σ₂²/N', val: c.lambda[1] },
    ],
    formula:
      '\\begin{aligned}\\mathbf{X}\\mathbf{X}^\\top &= ' +
      c.xxtTex +
      '\\\\\\sigma_1&=6,\\ \\sigma_2=2 \\implies \\lambda_1=9,\\ \\lambda_2=1\\end{aligned}',
    summary: 'XXᵀ에서 U와 μᵢ를 먼저 구하고, Σ(√μᵢ) → V(크기 떼기) → λᵢ와 Z 순서로 손풀이를 완성해요.',
    stage: {
      plot2d: buildDataPlot(c, { showAxes: true, showEllipse: true, showProj: true }),
      matrixView: {
        id: 'mat-x',
        title: '중심화 데이터 행렬 X (2×4)',
        data: c.X,
      },
    },
  };
}

function evalTrace(c, index, ml) {
  const step = Math.max(0, Math.min(4, index || 0));
  const mu1 = step >= 1 ? c.mu[0] : 0;
  const sig1 = step >= 2 ? c.sigma[0] : 0;
  const v1Norm = step >= 3 ? round2(ml.norm(c.V.map((r) => r[0]))) : 0;
  const lam1 = step >= 4 ? c.lambda[0] : 0;

  let matrixView;
  let formula;
  let summary;

  if (step === 0) {
    matrixView = { id: 'tr-x', title: '0단계 · 중심화 행렬 X (2×4)', data: c.X };
    formula = '\\mathbf{X} = ' + c.xTex + ',\\quad \\text{행 평균} = (0, 0)^\\top,\\ N=4';
    summary = '먼저 각 행의 평균이 0인지(중심화)와 크기 D=2 ≤ N=4를 확인해 XXᵀ부터 풀기로 정해요.';
  } else if (step === 1) {
    matrixView = { id: 'tr-xxt', title: '1단계 · 작은 그람 행렬 XXᵀ (2×2)', data: c.XXT };
    formula = '\\mathbf{X}\\mathbf{X}^\\top = ' + c.xxtTex + ' \\implies \\mu_1=36,\\ \\mu_2=4,\\ \\mathbf{u}_1=' + c.u1Tex;
    summary = '2×2 대칭행렬 XXᵀ를 고유분해해 주성분 축 U와 고윳값 μ₁=36, μ₂=4를 확정해요.';
  } else if (step === 2) {
    matrixView = { id: 'tr-sig', title: '2단계 · 특잇값 행렬 Σ (2×4)', data: makeSigma(c) };
    formula = '\\sigma_1=\\sqrt{36}=6,\\ \\sigma_2=\\sqrt{4}=2 \\implies \\mathbf{\\Sigma}=\\begin{bmatrix}6&0&0&0\\\\0&2&0&0\\end{bmatrix}';
    summary = 'U는 고정해 두고, 고윳값에 루트를 씌운 σ₁=6, σ₂=2로 2×4 대각행렬 Σ를 채워요.';
  } else if (step === 3) {
    matrixView = {
      id: 'tr-v',
      title: '3단계 · 오른쪽 특이벡터 V (4×4)',
      data: c.V.map((row) => row.map((x) => round2(x))),
    };
    formula =
      '\\mathbf{v}_1=\\frac{1}{6}\\mathbf{X}^\\top\\mathbf{u}_1=' +
      c.v1Tex +
      ',\\quad \\mathbf{v}_2=\\frac{1}{2}\\mathbf{X}^\\top\\mathbf{u}_2=' +
      c.v2Tex;
    summary = 'U와 Σ는 고정한 채, Xᵀuᵢ에서 크기 σᵢ만 떼어 방향벡터 V를 짝지어 완성해요.';
  } else {
    matrixView = {
      id: 'tr-z',
      title: '4단계 · 주성분 좌표 Z = ΣVᵀ (2×4)',
      data: c.Z.map((row) => row.map((x) => round2(x))),
    };
    formula =
      '\\lambda_1=\\frac{6^2}{4}=9,\\ \\lambda_2=\\frac{2^2}{4}=1,\\quad \\mathbf{Z}=\\mathbf{U}^\\top\\mathbf{X}=\\mathbf{\\Sigma}\\mathbf{V}^\\top=' +
      c.zTex;
    summary = '확정된 U, Σ, V는 그대로 두고, λᵢ = σᵢ²/N으로 분산과 Z = ΣVᵀ로 좌표를 읽어요.';
  }

  const changes = [
    {
      id: 'c-u',
      label: '축 행렬 U (고윳값 μ₁)',
      before: step === 1 ? '미정' : '확정 (μ₁=36)',
      after: step >= 1 ? '확정 (μ₁=36)' : '미정',
      frozen: step !== 1,
    },
    {
      id: 'c-sig',
      label: '첫 특잇값 σ₁ = √μ₁',
      before: step === 2 ? 0 : step > 2 ? 6 : 0,
      after: sig1,
      frozen: step !== 2,
    },
    {
      id: 'c-v',
      label: 'v₁ 노름 ‖Xᵀu₁/σ₁‖',
      before: step === 3 ? 0 : step > 3 ? 1 : 0,
      after: v1Norm,
      frozen: step !== 3,
    },
    {
      id: 'c-lam',
      label: 'PCA 분산 λ₁ = σ₁²/N',
      before: step === 4 ? 0 : 0,
      after: lam1,
      frozen: step !== 4,
    },
  ];

  return {
    tiles: [
      { id: 'mu1', label: 'XXᵀ 고윳값 μ₁', val: mu1 },
      { id: 'sigma1', label: '특잇값 σ₁', val: sig1 },
      { id: 'v1norm', label: '‖v₁‖ (단위벡터)', val: v1Norm },
      { id: 'lambda1', label: 'PCA 분산 λ₁', val: lam1 },
    ],
    formula,
    summary,
    changes,
    stage: {
      plot2d: buildDataPlot(c, {
        showAxes: step >= 1,
        showEllipse: step >= 4,
        showProj: step >= 4,
      }),
      matrixView,
    },
  };
}

function evalBreak(c, conds, ml) {
  const divideN = conds.divideN !== false;
  const pairV = conds.pairV !== false;
  const keepSigmaInZ = conds.keepSigmaInZ !== false;

  const lam1Est = divideN ? c.lambda[0] : c.sigma[0];
  const lam2Est = divideN ? c.lambda[1] : c.sigma[1];

  // Build V_used (flip v1 if pairV is false)
  const Vused = c.V.map((row) => [pairV ? row[0] : -row[0], row[1], row[2], row[3]]);
  const Sig = makeSigma(c);
  const Xhat = ml.matMul(ml.matMul(c.U, Sig), ml.transpose(Vused));
  const reconErr = frobSqDiff(c.X, Xhat);

  // Build Z_used (ΣVᵀ vs Vᵀ top 2 rows)
  const Vt = ml.transpose(Vused);
  const Zhat = keepSigmaInZ ? ml.matMul(Sig, Vt) : [Vt[0], Vt[1]];
  const zErr = frobSqDiff(c.Z, Zhat);

  const eqChain = [
    {
      lhs: '\\lambda_1\\,',
      rel: '=',
      rhs: '\\frac{\\sigma_1^2}{N} = 9',
      valid: divideN,
      brokenRel: '\\neq',
      brokenReason: '특잇값 σ₁=6을 제곱·N 나눗셈 없이 그대로 분산으로 읽으면 6 ≠ 9로 오차가 3 생겨요.',
    },
    {
      lhs: '\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top',
      rel: '=',
      rhs: '\\mathbf{X}',
      valid: pairV,
      brokenRel: '\\neq',
      brokenReason: 'v₁ 부호만 뒤집으면 첫 성분 σ₁u₁v₁ᵀ의 부호가 반전되어 복원 제곱오차 4σ₁² = 144가 생겨요.',
    },
    {
      lhs: '\\mathbf{Z} = \\mathbf{U}^\\top\\mathbf{X}',
      rel: '=',
      rhs: '\\mathbf{\\Sigma}\\mathbf{V}^\\top',
      valid: pairV && keepSigmaInZ,
      brokenRel: '\\neq',
      brokenReason: !keepSigmaInZ
        ? 'Σ를 빼고 Vᵀ만 쓰면 각 행 제곱합이 36·4가 아니라 1·1로 축소되어 좌표 오차 ' + fmtNum(zErr) + '가 생겨요.'
        : 'v₁ 부호가 뒤집혀 첫 번째 주성분 좌표의 부호가 전부 반대로 뒤집혀요.',
    },
  ];

  const allOk = divideN && pairV && keepSigmaInZ;
  let counterexample = null;
  if (!allOk) {
    if (!divideN) {
      counterexample = {
        title: '함정 1 · σᵢ를 분산으로 착각',
        matrixTex: '\\sigma_1=6,\\quad \\sigma_2=2,\\quad N=4',
        checkTex: '6 \\neq \\frac{6^2}{4}=9,\\quad 6+2=8 \\neq \\operatorname{tr}(\\mathbf{S})=10',
        takeaway: 'σᵢ는 길이 단위예요. 반드시 제곱한 뒤 표본 수 N으로 나눠야 공분산의 분산 λᵢ가 돼요.',
      };
    } else if (!pairV) {
      counterexample = {
        title: '함정 2 · v₁ 부호 단독 반전',
        matrixTex: '\\tilde{\\mathbf{v}}_1=-\\mathbf{v}_1',
        checkTex: '\\mathbf{X}\\tilde{\\mathbf{v}}_1=-6\\mathbf{u}_1\\neq 6\\mathbf{u}_1,\\quad \\|\\mathbf{X}-\\hat{\\mathbf{X}}\\|_F^2=4\\sigma_1^2=144',
        takeaway: 'XᵀX는 부호를 몰라서 v₁과 -v₁을 모두 고유벡터로 줘요. vᵢ=(1/σᵢ)Xᵀuᵢ로 짝을 맞춰야 해요.',
      };
    } else {
      counterexample = {
        title: '함정 3 · 좌표에서 Σ 누락',
        matrixTex: '\\hat{\\mathbf{Z}}=\\mathbf{V}_{1:2}^\\top\\ (\\mathbf{\\Sigma}\\text{ 누락})',
        checkTex: '\\|\\mathbf{z}_1\\|^2=36 \\neq \\|\\mathbf{v}_1\\|^2=1,\\quad \\|\\mathbf{Z}-\\hat{\\mathbf{Z}}\\|_F^2=' + fmtNum(zErr),
        takeaway: 'Vᵀ는 크기 1로 정규화된 방향이에요. 실제 PCA 좌표는 Z = ΣVᵀ처럼 Σ를 곱해 스케일을 복원해야 해요.',
      };
    }
  }

  const branchTree = [
    {
      label: '모두 정상 (SVD ↔ PCA 완전 일치)',
      detail: 'λ₁=9, 복원 오차 0, 좌표 오차 0',
      active: allOk,
    },
    {
      label: '분산 공식 오류 (σᵢ를 그대로 λᵢ로 사용)',
      detail: 'λ̂₁=6 ≠ 9 (길이 단위와 분산 단위 혼동)',
      active: !divideN,
    },
    {
      label: 'U·V 부호 불일치 (v₁만 단독 반전)',
      detail: '복원 제곱오차 4σ₁² = 144 발생',
      active: !pairV,
    },
    {
      label: '좌표 스케일 누락 (Z = Vᵀ만 사용)',
      detail: '좌표 제곱오차 ' + fmtNum(zErr) + ' (Σ 누락)',
      active: !keepSigmaInZ,
    },
  ];

  return {
    tiles: [
      { id: 'lam1Est', label: '계산한 분산 λ̂₁', val: lam1Est },
      { id: 'reconErr', label: '복원 제곱오차 ‖X-X̂‖²', val: reconErr },
      { id: 'zErr', label: '좌표 제곱오차 ‖Z-Ẑ‖²', val: zErr },
    ],
    formula:
      '\\begin{aligned}\\hat{\\lambda}_1&=' +
      fmtNum(lam1Est) +
      '\\ (\\text{정답 }9)\\\\\\|\\mathbf{X}-\\hat{\\mathbf{X}}\\|_F^2&=' +
      fmtNum(reconErr) +
      ',\\ \\|\\mathbf{Z}-\\hat{\\mathbf{Z}}\\|_F^2=' +
      fmtNum(zErr) +
      '\\end{aligned}',
    summary: allOk
      ? '세 전제가 모두 지켜져 분산(9, 1)·복원(X)·좌표(ΣVᵀ)가 오차 0으로 일치해요.'
      : '꺼진 전제 때문에 해당하는 등호가 즉시 깨졌어요. 반례와 분기표에서 깨진 크기를 확인해 보세요.',
    eqChain,
    counterexample,
    branchTree,
    stage: {
      plot2d: buildDataPlot(c, { showAxes: true, showEllipse: true, showProj: false }),
      matrixView: {
        id: 'brk-mat',
        title: !pairV ? '부호가 어긋난 복원 행렬 X̂ = UΣṼᵀ' : !keepSigmaInZ ? 'Σ가 빠진 좌표 행렬 Ẑ = V₁:₂ᵀ' : '정상 복원 행렬 X̂ = UΣVᵀ',
        data: (!keepSigmaInZ && pairV ? Zhat : Xhat).map((row) => row.map((x) => round2(x))),
      },
    },
  };
}

function evalTune(c, thetaDeg, ml) {
  const rad = (thetaDeg * Math.PI) / 180;
  const q1 = [Math.cos(rad), Math.sin(rad)];
  const q2 = [-Math.sin(rad), Math.cos(rad)];

  const Xt = ml.transpose(c.X);
  const w1 = matVec(Xt, q1);
  const w2 = matVec(Xt, q2);

  const crossDot = round3(ml.dot(w1, w2));
  const var1 = round3(ml.dot(w1, w1) / c.N);
  const var2 = round3(ml.dot(w2, w2) / c.N);
  const totalVar = round2(var1 + var2);
  const qDot = round3(ml.dot(q1, q2));

  const isOrthoOut = Math.abs(crossDot) < 1e-2;
  const isMaxVar = Math.abs(var1 - c.lambda[0]) < 1e-2;

  return {
    tiles: [
      { id: 'crossDot', label: '변환 후 내적 (Xᵀq₁)ᵀ(Xᵀq₂)', val: round2(crossDot) },
      { id: 'var1', label: '첫 축 분산 (1/N)‖Xᵀq₁‖²', val: round2(var1) },
      { id: 'var2', label: '둘째 축 분산 (1/N)‖Xᵀq₂‖²', val: round2(var2) },
      { id: 'totalVar', label: '전체 분산 합 (불변량)', val: totalVar },
    ],
    formula:
      '\\begin{aligned}(\\mathbf{X}^\\top\\mathbf{q}_1)^\\top(\\mathbf{X}^\\top\\mathbf{q}_2)&=' +
      fmtNum(crossDot) +
      '\\\\\\tfrac{1}{4}\\|\\mathbf{X}^\\top\\mathbf{q}_1\\|^2&=' +
      fmtNum(var1) +
      ',\\ \\text{합}=' +
      fmtNum(var1) +
      '+' +
      fmtNum(var2) +
      '=10\\end{aligned}',
    summary: isMaxVar
      ? 'q₁이 XXᵀ의 첫 고유벡터 u₁과 일치해서 변환 후 내적이 0이 되고 첫 축 분산이 최댓값 9에 도달했어요!'
      : isOrthoOut
      ? '고유벡터 축에 맞춰져 변환 후 내적은 0이지만, 두 축의 순서가 바뀌어 첫 축 분산이 최솟값 1이에요.'
      : 'q₁, q₂는 서로 직교하지만 XXᵀ의 고유벡터가 아니라서 Xᵀ를 통과한 뒤 직각이 깨졌어요(내적 ≠ 0).',
    invariants: [
      {
        id: 'inv-total',
        label: '전체 분산 합 (1/N)(‖Xᵀq₁‖²+‖Xᵀq₂‖²) = tr(S) = 10 유지',
        val: totalVar,
        ok: Math.abs(totalVar - 10) < 1e-2,
      },
      {
        id: 'inv-qortho',
        label: '입력 직교 축 내적 q₁ᵀq₂ = 0 유지',
        val: round2(qDot),
        ok: Math.abs(qDot) < 1e-6,
      },
    ],
    targets: [
      {
        id: 'tgt-ortho',
        label: '변환 후에도 직교 유지: (Xᵀq₁)ᵀ(Xᵀq₂) = 0 달성',
        achieved: isOrthoOut,
        current: round2(Math.abs(crossDot)),
        goal: 0,
      },
      {
        id: 'tgt-maxvar',
        label: '첫 주성분 분산 최댓값 λ₁ = 9 달성',
        achieved: isMaxVar,
        current: round2(var1),
        goal: 9,
      },
    ],
    stage: {
      plot2d: buildDataPlot(c, {
        showAxes: false,
        showEllipse: true,
        customAngleDeg: thetaDeg,
        showProj: false,
      }),
      matrixView: {
        id: 'tune-gram',
        title: '회전 축 기준 그람 행렬 Qᵀ(XXᵀ)Q (2×2)',
        data: [
          [round2(ml.dot(w1, w1)), round2(crossDot)],
          [round2(crossDot), round2(ml.dot(w2, w2))],
        ],
      },
    },
  };
}

module.exports = {
  id: 'svd-pca-practice-1104',
  title: 'SVD→PCA 문제풀이 실전 연습',
  archetype: 'workbench',
  cases: [
    { id: 'axis2x4', label: CASES.axis2x4.label },
    { id: 'diag2x4', label: CASES.diag2x4.label },
  ],
  modes: [
    {
      key: 'solve',
      label: '손풀이 실전',
      archetype: 'workbench',
      workbench: buildWorkbench,
    },
    {
      key: 'trace',
      label: '단계별 추적',
      archetype: 'trace',
      traceSteps: TRACE_STEPS,
      predict: {
        prompt: '1단계(XXᵀ 고윳값 μ₁=36)에서 4단계(PCA 분산 λ₁)로 넘어갈 때, σ₁과 λ₁은 각각 얼마가 될까요?',
        options: [
          { id: 'a', label: 'σ₁ = 6 (루트), λ₁ = 9 (제곱 후 N=4로 나눔)', correct: true },
          { id: 'b', label: 'σ₁ = 36 (그대로), λ₁ = 36 (그대로)', correct: false },
          { id: 'c', label: 'σ₁ = 6 (루트), λ₁ = 6 (특잇값과 같음)', correct: false },
        ],
        answerId: 'a',
        explain: 'XXᵀ의 고윳값 μ₁=36에 루트를 씌운 σ₁=6이 특잇값이고, σ₁²/N = 36/4 = 9가 PCA 분산 λ₁이에요.',
        check: { before: { traceIndex: 1 }, after: { traceIndex: 4 }, tiles: ['mu1', 'sigma1', 'lambda1'] },
      },
    },
    {
      key: 'break',
      label: '함정 깨보기',
      archetype: 'breaker',
      predict: {
        prompt: 'v₁의 부호만 단독으로 반전(-v₁)시키면 복원 제곱오차 ‖X - UΣṼᵀ‖²는 어떻게 될까요?',
        options: [
          { id: 'err144', label: '첫 성분이 뒤집혀 4σ₁² = 144로 크게 벌어져요', correct: true },
          { id: 'err0', label: '고유벡터는 ±가 자유로우니 복원 오차도 0이에요', correct: false },
        ],
        answerId: 'err144',
        explain: 'u₁과 v₁ 둘 다 같이 뒤집어야 상쇄돼요. v₁만 뒤집으면 σ₁u₁v₁ᵀ가 -σ₁u₁v₁ᵀ가 되어 오차가 (2σ₁)² = 144가 돼요.',
        check: { before: { conds: { pairV: true } }, after: { conds: { pairV: false } }, tiles: ['reconErr'] },
      },
    },
    {
      key: 'tune',
      label: '직교성 조율',
      archetype: 'tuner',
      predict: {
        prompt: '직교 축 q₁(θ), q₂(θ)를 30°에서 0°(고유벡터 방향)로 돌리면 전체 분산 합과 변환 후 내적 (Xᵀq₁)ᵀ(Xᵀq₂)는 어떻게 바뀔까요?',
        options: [
          { id: 'keepZero', label: '전체 분산 합은 10으로 유지되고, 변환 후 내적만 0이 돼요', correct: true },
          { id: 'bothGrow', label: '전체 분산 합과 변환 후 내적이 함께 커져요', correct: false },
        ],
        answerId: 'keepZero',
        explain: '직교 회전에서는 전체 분산 합 tr(S)=10이 항상 불변이고, q₁이 XXᵀ의 고유벡터가 되는 순간에만 Xᵀq₁과 Xᵀq₂가 직교(내적 0)해요.',
        check: { before: { params: { theta: 30 } }, after: { params: { theta: 0 } }, tiles: ['crossDot', 'var1', 'totalVar'] },
      },
    },
  ],
  conds: [
    {
      key: 'divideN',
      mode: 'break',
      label: 'σᵢ²/N으로 분산 계산 (끄면: σᵢ를 그대로 분산 λᵢ로 착각)',
      def: true,
    },
    {
      key: 'pairV',
      mode: 'break',
      label: 'vᵢ = Xᵀuᵢ/σᵢ 부호 짝짓기 유지 (끄면: v₁ 부호만 단독 반전)',
      def: true,
    },
    {
      key: 'keepSigmaInZ',
      mode: 'break',
      label: 'PCA 좌표에 Z = ΣVᵀ 사용 (끄면: 크기 Σ를 빼고 Vᵀ만 사용)',
      def: true,
    },
  ],
  params: [
    {
      key: 'theta',
      mode: 'tune',
      label: '시험 축 회전 각도 θ (°)',
      min: 0,
      max: 90,
      step: 5,
      def: 30,
    },
  ],
  mistakes: {
    solve: MISTAKES_COMMON,
    trace: MISTAKES_COMMON,
    break: MISTAKES_COMMON,
    tune: MISTAKES_COMMON,
  },
  evaluate(state, ml) {
    const c = CASES[state.caseId] || CASES.axis2x4;
    if (state.mode === 'trace') return evalTrace(c, state.traceIndex, ml);
    if (state.mode === 'break') return evalBreak(c, state.conds || {}, ml);
    if (state.mode === 'tune') {
      const th = state.params && typeof state.params.theta === 'number' ? state.params.theta : 30;
      return evalTune(c, th, ml);
    }
    return evalSolve(c);
  },
};
