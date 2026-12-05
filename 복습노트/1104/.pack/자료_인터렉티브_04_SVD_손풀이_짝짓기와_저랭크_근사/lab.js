// 1104 PCA Part 2: SVD hand-calculation pairing, nullspace completion, rank-1 error, and PCA variance link.
const S2 = Math.SQRT1_2;

const CASES = {
  rect2x3: {
    id: 'rect2x3',
    label: '2×3 직사각 행렬 (분모 3 유리수)',
    symName: 'A',
    D: 2,
    N: 3,
    isCenteredPCA: false,
    A: [[4, 2, 4], [2, -2, -1]],
    AAT: [[36, 0], [0, 9]],
    s1: 6,
    s2: 3,
    frobSq: 45,
    U: [[1, 0], [0, 1]],
    Sigma: [[6, 0, 0], [0, 3, 0]],
    V: [
      [2 / 3, 2 / 3, 1 / 3],
      [1 / 3, -2 / 3, 2 / 3],
      [2 / 3, -1 / 3, -2 / 3],
    ],
    A1: [[4, 2, 4], [0, 0, 0]],
    A_tex: '\\begin{bmatrix}4&2&4\\\\2&-2&-1\\end{bmatrix}',
    u1Tex: '(1,0)^\\top',
    u2Tex: '(0,1)^\\top',
    uText: 'u₁=(1, 0)ᵀ, u₂=(0, 1)ᵀ',
    v1CalcTex: '\\mathbf{v}_1&=\\frac{1}{6}\\begin{bmatrix}4&2\\\\2&-2\\\\4&-1\\end{bmatrix}\\begin{bmatrix}1\\\\0\\end{bmatrix}\\\\&=\\tfrac{1}{3}(2,1,2)^\\top',
    v1Tex: '\\tfrac{1}{3}(2,1,2)^\\top',
    v2Tex: '\\tfrac{1}{3}(2,-2,-1)^\\top',
    v3Tex: '\\mathbf{v}_3&=\\tfrac{1}{3}(1,2,-2)^\\top',
    nullLabel: 'v₃=(1, 2, −2)ᵀ/3',
    nullText: 'v₃=(1, 2, −2)ᵀ/3',
    A1Tex: '\\begin{bmatrix}4&2&4\\\\0&0&0\\end{bmatrix}',
    vDisplay: [
      ['2/3', '2/3', '1/3'],
      ['1/3', '-2/3', '2/3'],
      ['2/3', '-1/3', '-2/3'],
    ],
    v12Display: [
      ['2/3', '2/3'],
      ['1/3', '-2/3'],
      ['2/3', '-1/3'],
    ],
    verifyTex: '\\begin{aligned}\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top&=\\mathbf{A},\\quad \\mathbf{A}\\mathbf{v}_3=(0,0)^\\top\\\\\\|\\mathbf{A}-\\mathbf{A}_1\\|_F^2&=4+4+1=9=\\sigma_2^2\\end{aligned}',
  },
  centered2x4: {
    id: 'centered2x4',
    label: '중심화 데이터 X (2×4, PCA 연결)',
    symName: 'X',
    D: 2,
    N: 4,
    isCenteredPCA: true,
    A: [[2, -2, 1, -1], [2, -2, -1, 1]],
    AAT: [[10, 6], [6, 10]],
    s1: 4,
    s2: 2,
    frobSq: 20,
    U: [[S2, S2], [S2, -S2]],
    Sigma: [[4, 0, 0, 0], [0, 2, 0, 0]],
    V: [
      [S2, 0, S2, 0],
      [-S2, 0, S2, 0],
      [0, S2, 0, S2],
      [0, -S2, 0, S2],
    ],
    A1: [[2, -2, 0, 0], [2, -2, 0, 0]],
    A_tex: '\\begin{bmatrix}2&-2&1&-1\\\\2&-2&-1&1\\end{bmatrix}',
    u1Tex: '\\tfrac{1}{\\sqrt2}(1,1)^\\top',
    u2Tex: '\\tfrac{1}{\\sqrt2}(1,-1)^\\top',
    uText: 'u₁=(1, 1)ᵀ/√2, u₂=(1, −1)ᵀ/√2',
    v1CalcTex: '\\mathbf{v}_1&=\\frac{1}{4\\sqrt2}\\begin{bmatrix}2&2\\\\-2&-2\\\\1&-1\\\\-1&1\\end{bmatrix}\\begin{bmatrix}1\\\\1\\end{bmatrix}\\\\&=\\tfrac{1}{\\sqrt2}(1,-1,0,0)^\\top',
    v1Tex: '\\tfrac{1}{\\sqrt2}(1,-1,0,0)^\\top',
    v2Tex: '\\tfrac{1}{\\sqrt2}(0,0,1,-1)^\\top',
    v3Tex: '\\mathbf{v}_3&=\\tfrac{1}{\\sqrt2}(1,1,0,0)^\\top\\\\\\mathbf{v}_4&=\\tfrac{1}{\\sqrt2}(0,0,1,1)^\\top',
    nullLabel: 'v₃=(1,1,0,0)ᵀ/√2, v₄=(0,0,1,1)ᵀ/√2',
    nullText: 'v₃=(1, 1, 0, 0)ᵀ/√2, v₄=(0, 0, 1, 1)ᵀ/√2',
    A1Tex: '\\begin{bmatrix}2&-2&0&0\\\\2&-2&0&0\\end{bmatrix}',
    vDisplay: [
      ['1/√2', '0', '1/√2', '0'],
      ['-1/√2', '0', '1/√2', '0'],
      ['0', '1/√2', '0', '1/√2'],
      ['0', '-1/√2', '0', '1/√2'],
    ],
    v12Display: [
      ['1/√2', '0'],
      ['-1/√2', '0'],
      ['0', '1/√2'],
      ['0', '-1/√2'],
    ],
    verifyTex: '\\begin{aligned}\\lambda_1&=\\tfrac{\\sigma_1^2}{4}=4,\\quad \\lambda_2=\\tfrac{\\sigma_2^2}{4}=1\\\\\\|\\mathbf{X}-\\mathbf{X}_1\\|_F^2&=4=\\sigma_2^2=4J_1^\\star\\end{aligned}',
  },
};

function getCase(state) {
  return CASES[state.caseId] || CASES.rect2x3;
}

function fmt(v, digits = 2) {
  if (Math.abs(v) < 1e-10) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return Number(v.toFixed(digits)).toString();
}

function matDiffFrobSq(A, B) {
  let sum = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      const d = A[i][j] - B[i][j];
      sum += d * d;
    }
  }
  return sum;
}

function roundMatrix(M) {
  return M.map(row => row.map(v => (Math.abs(v) < 1e-10 ? 0 : Number(v.toFixed(2)))));
}

function flipFirstCol(V) {
  return V.map(row => row.map((v, j) => (j === 0 ? -v : v)));
}

function workbench(state) {
  const c = getCase(state);
  const sym = c.symName;
  return {
    problemCue:
      '고정 입력 행렬 ' + sym + ' (' + c.D + '×' + c.N + ')의 특잇값 분해 ' + sym + '=UΣVᵀ를 손으로 구해요. ' +
      '구할 대상은 직교행렬 U(' + c.D + '×' + c.D + '), 대각 특잇값 행렬 Σ(' + c.D + '×' + c.N + '), 직교행렬 V(' + c.N + '×' + c.N + ')이고, ' +
      '계산 도구로 크기가 작은 2×2 대칭행렬 ' + sym + sym + 'ᵀ를 먼저 써요.',
    setupSlots: {
      templateTex: '\\mathbf{' + sym + '}\\mathbf{' + sym + '}^\\top=\\slot{0}\\,(\\slot{1})\\,\\mathbf{U}^\\top',
      readyNote: '2×2 대칭행렬 ' + sym + sym + 'ᵀ의 정규직교 고유벡터를 고윳값이 큰 순서로 세우면 U의 열(' + c.uText + ')이 되고, 고윳값이 특잇값의 제곱 σᵢ²이에요.',
      slots: [
        {
          id: 'left',
          label: '왼쪽 직교행렬',
          def: null,
          options: [
            { id: 'U', label: '왼쪽 특이벡터 U (2×2)', tex: '\\mathbf{U}', valid: true },
            {
              id: 'V',
              label: '오른쪽 특이벡터 V (' + c.N + '×' + c.N + ')',
              tex: '\\mathbf{V}',
              valid: false,
              conflictTex: '\\mathbf{V}\\in\\mathbb{R}^{' + c.N + '\\times ' + c.N + '},\\; \\mathbf{' + sym + '}\\mathbf{' + sym + '}^\\top\\in\\mathbb{R}^{2\\times 2}',
              conflictReason: sym + sym + 'ᵀ는 2×2 행렬이라 ' + c.N + '×' + c.N + ' 행렬 V는 곱할 수 없어요. V는 반대 순서 ' + sym + 'ᵀ' + sym + '의 고유벡터예요.',
            },
          ],
        },
        {
          id: 'mid',
          label: '가운데 대각행렬',
          def: null,
          options: [
            { id: 'sst', label: 'ΣΣᵀ (2×2, 대각 σᵢ²)', tex: '\\mathbf{\\Sigma}\\mathbf{\\Sigma}^\\top', valid: true },
            {
              id: 'sts',
              label: 'ΣᵀΣ (' + c.N + '×' + c.N + ')',
              tex: '\\mathbf{\\Sigma}^\\top\\mathbf{\\Sigma}',
              valid: false,
              conflictTex: '\\mathbf{\\Sigma}^\\top\\mathbf{\\Sigma}\\in\\mathbb{R}^{' + c.N + '\\times ' + c.N + '}',
              conflictReason: 'ΣᵀΣ는 ' + c.N + '×' + c.N + ' 크기라 2×2 행렬 U 사이에 들어갈 수 없어요.',
            },
            {
              id: 's',
              label: 'Σ 그대로 (2×' + c.N + ')',
              tex: '\\mathbf{\\Sigma}',
              valid: false,
              conflictTex: '\\begin{aligned}\\mathbf{' + sym + '}\\mathbf{' + sym + '}^\\top&=(\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top)(\\mathbf{V}\\mathbf{\\Sigma}^\\top\\mathbf{U}^\\top)\\\\&=\\mathbf{U}(\\mathbf{\\Sigma}\\mathbf{\\Sigma}^\\top)\\mathbf{U}^\\top\\end{aligned}',
              conflictReason: sym + '와 ' + sym + 'ᵀ를 곱하면 Σ가 두 번 만나 ΣΣᵀ가 돼요. 고윳값은 σᵢ가 아니라 제곱인 σᵢ²이에요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'pair',
        goal: '오른쪽 특이벡터 짝짓기',
        prompt: sym + sym + 'ᵀ에서 ' + c.uText + '와 σ₁=' + c.s1 + ', σ₂=' + c.s2 + '를 구했어요. 짝이 맞는 v₁, v₂는 어떻게 구할까요?',
        choices: [
          {
            id: 'formula',
            label: 'vᵢ = ' + sym + 'ᵀuᵢ / σᵢ로 uᵢ에서 직접 계산해 부호를 맞춰요',
            valid: true,
            resultTex: '\\begin{aligned}' + c.v1CalcTex + '\\\\\\mathbf{v}_2&=' + c.v2Tex + '\\end{aligned}',
            why: sym + 'ᵀ = VΣᵀUᵀ 양변 오른쪽에 U를 곱하면 UᵀU = I₂라 ' + sym + 'ᵀU = VΣᵀ이고, i번째 열을 읽으면 ' + sym + 'ᵀuᵢ = σᵢvᵢ예요(σᵢ > 0일 때 나눠 vᵢ를 구해요). uᵢ에서 바로 뽑아야 부호가 정확히 짝지어져요.',
          },
          {
            id: 'separate',
            label: sym + 'ᵀ' + sym + '의 고유벡터를 따로 풀어 아무 부호나 골라 넣어요',
            valid: false,
            conflictTex: '\\mathbf{' + sym + '}(-\\mathbf{v}_1)=-\\sigma_1\\mathbf{u}_1\\neq \\sigma_1\\mathbf{u}_1',
            conflictReason: 'v₁과 −v₁ 모두 ' + sym + 'ᵀ' + sym + '의 고유벡터예요. 부호가 반대로 뽑히면(예: −v₁) 해당 겹의 부호가 뒤집혀 UΣVᵀ ≠ ' + sym + '가 돼요.',
          },
          {
            id: 'notrans',
            label: 'vᵢ = ' + sym + 'uᵢ / σᵢ를 계산해요',
            valid: false,
            conflictTex: '(2\\times ' + c.N + ')(2\\times 1)\\text{ 곱셈 불가}',
            conflictReason: sym + '는 2×' + c.N + ', uᵢ는 2×1이라 곱셈 차원이 맞지 않아요. ' + sym + 'ᵀ(' + c.N + '×2)를 곱해야 ' + c.N + '×1 벡터가 나와요.',
          },
        ],
      },
      {
        id: 'nullspace',
        goal: '남은 직교 열 보충',
        prompt: '양의 특잇값은 2개뿐이지만 V는 ' + c.N + '×' + c.N + ' 정방 직교행렬이어야 해요. 남은 열은 어떻게 채울까요?',
        choices: [
          {
            id: 'orth',
            label: c.N === 3
              ? 'v₁, v₂에 모두 수직인 단위벡터(영공간 ' + sym + 'v = 0)를 구해 마지막 열을 채워요'
              : 'v₁, v₂에 수직이면서 서로도 직교하는 단위벡터(영공간 ' + sym + 'v = 0의 정규직교 기저)로 채워요',
            valid: true,
            resultTex: '\\begin{aligned}' + c.v3Tex + '\\\\\\mathbf{' + sym + '}\\mathbf{v}_k&=\\mathbf{0}\\;(k>2),\\quad \\mathbf{V}^\\top\\mathbf{V}=\\mathbf{I}_{' + c.N + '}\\end{aligned}',
            why: sym + '의 행은 v₁, v₂의 선형결합이라 둘에 수직인 벡터는 자동으로 ' + sym + 'v = 0을 만족해요. ' +
              (c.N === 3
                ? '지금은 남은 열이 v₃ 하나뿐이지만, N≥4처럼 남은 열이 2개 이상이면 보충 열끼리도 직교해야 VᵀV = I_N이 성립해요.'
                : '남은 열이 2개(v₃, v₄)이므로 보충 열끼리도 직교(v₃ᵀv₄ = 0)해야 VᵀV = I₄가 성립해요.'),
          },
          {
            id: 'div0',
            label: 'σ₃ = 0을 그대로 넣어 ' + sym + 'ᵀu₃ / 0으로 계산해요',
            valid: false,
            conflictTex: '\\sigma_3=0\\;(\\text{0 나눗셈 불가,\\;}\\mathbf{u}_3\\text{ 없음})',
            conflictReason: '0으로 나눌 수 없을 뿐더러 2×' + c.N + ' 행렬에는 세 번째 왼쪽 특이벡터 u₃ 자체가 존재하지 않아요.',
          },
          {
            id: 'zerovec',
            label: '특잇값이 없으니 남는 열을 영벡터 0으로 채워요',
            valid: false,
            conflictTex: '\\mathbf{0}^\\top\\mathbf{0}=0\\neq 1\\implies \\mathbf{V}^\\top\\mathbf{V}\\neq\\mathbf{I}_{' + c.N + '}',
            conflictReason: '영벡터를 열로 넣으면 길이가 1이 아니어서 V가 직교행렬이 아니게 돼요.',
          },
        ],
      },
      {
        id: 'lowrank',
        goal: '랭크-1 근사와 제곱오차',
        prompt: '첫 겹만 남긴 랭크-1 근사 ' + sym + '₁ = σ₁u₁v₁ᵀ의 전체 제곱오차 ‖' + sym + ' − ' + sym + '₁‖_F²는 무엇과 같을까요?',
        choices: [
          {
            id: 'sq',
            label: c.isCenteredPCA
              ? '버린 특잇값 제곱 σ₂² = 4 (표본당 평균 오차 J₁* = σ₂²/4 = λ₂ = 1)'
              : '버린 특잇값 제곱 σ₂² = 9',
            valid: true,
            resultTex: c.isCenteredPCA
              ? '\\begin{aligned}\\mathbf{X}_1&=\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^\\top\\\\&=' + c.A1Tex + '\\\\\\|\\mathbf{X}-\\mathbf{X}_1\\|_F^2&=\\sigma_2^2=4=4\\lambda_2=4J_1^\\star\\end{aligned}'
              : '\\begin{aligned}\\mathbf{A}_1&=\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^\\top\\\\&=' + c.A1Tex + '\\\\\\|\\mathbf{A}-\\mathbf{A}_1\\|_F^2&=\\sigma_2^2=3^2=9\\end{aligned}',
            why: 'u₂, v₂가 단위벡터(‖u₂‖=‖v₂‖=1)라 잔차 겹 σ₂u₂v₂ᵀ의 원소 제곱합은 σ₂²‖u₂‖²‖v₂‖² = σ₂²이에요(버린 겹이 여럿이면 겹끼리 직교해 각 σᵢ²을 더해요).' +
              (c.isCenteredPCA ? ' 중심화 데이터(N=4)에서는 4로 나누면 PCA 최소 복원오차 J₁* = λ₂ = 1이 돼요.' : ''),
          },
          {
            id: 'nosq',
            label: '버린 특잇값 자체인 σ₂ = ' + c.s2,
            valid: false,
            conflictTex: '\\sigma_2=' + c.s2 + '\\neq ' + (c.s2 * c.s2) + '=\\sigma_2^2',
            conflictReason: 'Frobenius 노름의 제곱은 원소 차이의 제곱합이에요. 특잇값 σ₂가 아니라 제곱 σ₂²=' + (c.s2 * c.s2) + '이 오차예요.',
          },
          {
            id: 'diff',
            label: '두 특잇값 제곱의 차 σ₁² − σ₂² = ' + (c.s1 * c.s1 - c.s2 * c.s2),
            valid: false,
            conflictTex: '\\mathbf{' + sym + '}-\\mathbf{' + sym + '}_1=\\sigma_2\\mathbf{u}_2\\mathbf{v}_2^\\top',
            conflictReason: '첫 겹 σ₁u₁v₁ᵀ를 남기고 뺐으므로 잔차에는 σ₁ 항이 전혀 없고 둘째 겹 σ₂u₂v₂ᵀ만 남아요.',
          },
        ],
      },
    ],
    verifyNote: c.verifyTex,
  };
}

function buildEnergyPlot(c, keptLayers, errSq, title) {
  const s1sq = c.s1 * c.s1;
  const s2sq = c.s2 * c.s2;
  const maxY = Math.ceil(c.frobSq * 1.2);
  const keptEnergy = keptLayers === 0 ? 0 : keptLayers === 1 ? s1sq : c.frobSq;
  return {
    title: title || '특잇값 제곱 에너지와 복원 오차 비교',
    xLabel: '항목 (1: 첫 겹 σ₁², 2: 둘째 겹 σ₂², 3: 잔차·오차)',
    yLabel: '원소 제곱합 (Frobenius²)',
    xDomain: [0.4, 3.6],
    yDomain: [0, maxY],
    hline: { y: c.frobSq, label: '전체 에너지 ' + c.frobSq, cls: 'fig-muted' },
    vectors: [
      { x0: 1, y0: 0, x1: 1, y1: s1sq, label: 'σ₁²=' + s1sq, cls: keptLayers >= 1 ? 'fig-accent' : 'fig-muted' },
      { x0: 2, y0: 0, x1: 2, y1: s2sq, label: 'σ₂²=' + s2sq, cls: keptLayers >= 2 ? 'fig-accent' : 'fig-muted' },
      { x0: 3, y0: 0, x1: 3, y1: errSq, label: '오차 ' + fmt(errSq), cls: errSq > 1e-9 ? 'fig-danger' : 'fig-accent' },
    ],
    points: [
      { x: 1, y: keptEnergy > 0 ? s1sq : 0, r: 4, cls: 'fig-accent' },
    ],
  };
}

function evalDerive(state) {
  const c = getCase(state);
  const sym = c.symName;
  return {
    tiles: [
      { id: 's1', label: '첫 특잇값 σ₁', val: c.s1 },
      { id: 's2', label: '둘째 특잇값 σ₂', val: c.s2 },
      { id: 'frob', label: '원소 제곱합 ‖' + sym + '‖²', val: c.frobSq },
      { id: 'err1', label: '랭크-1 오차 σ₂²', val: c.s2 * c.s2 },
    ],
    formula: c.isCenteredPCA
      ? '\\begin{aligned}\\mathbf{X}\\mathbf{X}^\\top&=\\begin{bmatrix}10&6\\\\6&10\\end{bmatrix},\\; \\sigma_1=4,\\;\\sigma_2=2\\\\\\mathbf{u}_1&=' + c.u1Tex + ',\\;\\mathbf{u}_2=' + c.u2Tex + '\\\\\\lambda_1&=\\frac{16}{4}=4,\\quad \\lambda_2=\\frac{4}{4}=1\\end{aligned}'
      : '\\begin{aligned}\\mathbf{A}\\mathbf{A}^\\top&=\\begin{bmatrix}36&0\\\\0&9\\end{bmatrix},\\; \\sigma_1=6,\\;\\sigma_2=3\\\\\\mathbf{u}_1&=' + c.u1Tex + ',\\;\\mathbf{u}_2=' + c.u2Tex + '\\\\\\|\\mathbf{A}\\|_F^2&=36+9=45\\end{aligned}',
    summary:
      'Frobenius 노름의 제곱(‖·‖² 또는 ‖·‖_F²)은 행렬의 모든 원소를 제곱해 더한 값이에요. ' +
      (c.isCenteredPCA ? '중심화 데이터(N=4)에서는 XXᵀ의 고윳값 σᵢ²을 N=4로 나눈 값 λᵢ = σᵢ²/4가 PCA 공분산 S = XXᵀ/4의 고윳값(주성분 분산)이에요. ' : '') +
      '슬롯과 전술을 차례로 골라 ' + sym + '=UΣVᵀ를 완성해 보세요.',
    stage: {
      plot2d: buildEnergyPlot(c, 1, c.s2 * c.s2, '랭크-1 근사 시 남는 에너지(σ₁²)와 버리는 오차(σ₂²)'),
      matrixView: { id: 'input', title: '입력 행렬 ' + sym + ' (' + c.D + '×' + c.N + ')', data: c.A },
    },
  };
}

function evalBreak(state, ml) {
  const c = getCase(state);
  const sym = c.symName;
  const pairSign = Boolean(state.conds.pairSign);
  const transposeV = Boolean(state.conds.transposeV);

  const Vused = pairSign ? c.V : flipFirstCol(c.V);
  const rightFactor = transposeV ? ml.transpose(Vused) : Vused;
  const US = ml.matMul(c.U, c.Sigma);
  const Ahat = ml.matMul(US, rightFactor);
  const errSq = matDiffFrobSq(c.A, Ahat);

  const v1 = Vused.map(row => row[0]);
  const Av1 = [ml.dot(c.A[0], v1), ml.dot(c.A[1], v1)];
  const s1u1 = [c.s1 * c.U[0][0], c.s1 * c.U[1][0]];
  const pairMatch = Math.abs(Av1[0] - s1u1[0]) + Math.abs(Av1[1] - s1u1[1]) < 1e-9;

  const eqChain = [
    {
      lhs: '\\mathbf{' + sym + '}\\mathbf{' + sym + '}^\\top',
      rel: '=',
      rhs: '\\mathbf{U}(\\mathbf{\\Sigma}\\mathbf{\\Sigma}^\\top)\\mathbf{U}^\\top',
      valid: true,
      brokenRel: '\\neq',
      brokenReason: '',
    },
    {
      lhs: '\\mathbf{' + sym + '}\\mathbf{v}_1\\,',
      rel: '=',
      rhs: '\\sigma_1\\mathbf{u}_1\\,',
      valid: pairMatch,
      brokenRel: '\\neq',
      brokenReason: 'v₁의 부호만 뒤집으면 ' + sym + 'v₁ = −σ₁u₁이 되어 왼쪽 특이벡터 u₁과 정반대 방향을 가리켜요. 그래도 ' + sym + sym + 'ᵀ와 ' + sym + 'ᵀ' + sym + '의 고유방정식은 여전히 성립해서 따로 풀면 실수를 놓치기 쉬워요.',
    },
    {
      lhs: '\\mathbf{' + sym + '}\\,',
      rel: '=',
      rhs: transposeV ? '\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top\\,' : '\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}\\,',
      valid: errSq < 1e-9,
      brokenRel: '\\neq',
      brokenReason: !pairSign && transposeV
        ? '첫 겹 σ₁u₁v₁ᵀ의 부호가 통째로 반전되어 복원 행렬이 −σ₁u₁v₁ᵀ + σ₂u₂v₂ᵀ가 되고, 제곱오차가 4σ₁² = ' + fmt(errSq) + '만큼 터져요.'
        : pairSign && !transposeV
          ? 'V는 대칭행렬이 아니므로(V ≠ Vᵀ) 전치를 빼면 1·2행의 열 계수가 뒤섞여 제곱오차 ' + fmt(errSq) + '이 생겨요.'
          : '부호 불일치와 Vᵀ 전치 누락이 겹쳐 복원 행렬이 원래 ' + sym + '에서 제곱오차 ' + fmt(errSq) + '만큼 어긋나요.',
    },
  ];

  let counterexample = null;
  if (errSq >= 1e-9) {
    if (!pairSign && transposeV) {
      counterexample = {
        title: 'v₁ 부호 단독 반전 반례',
        matrixTex: '\\begin{aligned}\\mathbf{v}_1^{\\prime}&=-\\mathbf{v}_1\\\\\\hat{\\mathbf{' + sym + '}}&=-\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^\\top+\\sigma_2\\mathbf{u}_2\\mathbf{v}_2^\\top\\end{aligned}',
        checkTex: '\\begin{aligned}\\mathbf{' + sym + '}-\\hat{\\mathbf{' + sym + '}}&=2\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^\\top\\\\\\|\\mathbf{' + sym + '}-\\hat{\\mathbf{' + sym + '}}\\|_F^2&=4\\sigma_1^2=' + fmt(errSq) + '\\end{aligned}',
        takeaway: '고유벡터는 ± 부호가 자유롭지만 SVD에서는 uᵢ와 vᵢ가 ' + sym + 'vᵢ=σᵢuᵢ로 한 쌍이므로 한쪽 부호만 바꾸면 4σ₁² 오차가 생겨요.',
      };
    } else if (pairSign && !transposeV) {
      counterexample = {
        title: 'Vᵀ 전치 누락 반례 (UΣV ≠ UΣVᵀ)',
        matrixTex: '\\mathbf{V}\\neq\\mathbf{V}^\\top,\\qquad \\hat{\\mathbf{' + sym + '}}=\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}',
        checkTex: '\\|\\mathbf{' + sym + '}-\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}\\|_F^2=' + fmt(errSq) + '>0',
        takeaway: '오른쪽 특이벡터 v₁, v₂는 V의 열이므로 곱셈에서 행으로 눕히려면 반드시 전치 Vᵀ를 써야 해요.',
      };
    } else {
      counterexample = {
        title: '부호 반전 + 전치 누락 복합 반례',
        matrixTex: '\\mathbf{v}_1^{\\prime}=-\\mathbf{v}_1,\\qquad \\hat{\\mathbf{' + sym + '}}=\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^{\\prime}',
        checkTex: '\\|\\mathbf{' + sym + '}-\\hat{\\mathbf{' + sym + '}}\\|_F^2=' + fmt(errSq) + '>0',
        takeaway: '짝짓기 부호와 Vᵀ 전치가 모두 어긋나면 ' + sym + sym + 'ᵀ만 보고는 오류를 못 찾지만 실제 복원은 완전히 깨져요.',
      };
    }
  }

  const branchTree = [
    {
      label: '정상 복원 (오차 0)',
      detail: '부호 짝짓기와 Vᵀ 전치 모두 유지',
      active: pairSign && transposeV,
    },
    {
      label: '부호 불일치 (오차 4σ₁²=' + fmt(4 * c.s1 * c.s1) + ')',
      detail: 'v₁ 단독 반전으로 첫 겹 부호 역전',
      active: !pairSign && transposeV,
    },
    {
      label: '전치 누락 (V ≠ Vᵀ)',
      detail: 'UΣV 계산으로 행·열 계수 뒤섞임',
      active: pairSign && !transposeV,
    },
    {
      label: '복합 오류 (부호 + 전치)',
      detail: '짝짓기 식과 복원 행렬 모두 파손',
      active: !pairSign && !transposeV,
    },
  ];

  const maxY = Math.max(c.frobSq, Math.ceil(errSq * 1.15)) + 10;

  return {
    tiles: [
      { id: 'err', label: '복원 오차 ‖' + sym + '−' + sym + '̂‖²', val: fmt(errSq) },
      { id: 'gram', label: sym + sym + 'ᵀ 일치 여부', val: '일치' },
      { id: 'pair', label: sym + 'v₁ · u₁ 부호', val: pairMatch ? '+σ₁ (일치)' : '−σ₁ (반전)' },
      { id: 'frob', label: '원본 에너지 ‖' + sym + '‖²', val: c.frobSq },
    ],
    formula: errSq < 1e-9
      ? '\\begin{aligned}\\hat{\\mathbf{' + sym + '}}&=\\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top=\\mathbf{' + sym + '}\\\\\\|\\mathbf{' + sym + '}-\\hat{\\mathbf{' + sym + '}}\\|_F^2&=0\\end{aligned}'
      : '\\begin{aligned}\\|\\mathbf{' + sym + '}-\\hat{\\mathbf{' + sym + '}}\\|_F^2&=' + fmt(errSq) + '\\neq 0\\\\(\\mathbf{' + sym + '}\\mathbf{' + sym + '}^\\top&\\text{ 는 여전히 일치})\\end{aligned}',
    eqChain,
    counterexample,
    branchTree,
    summary: errSq < 1e-9
      ? 'uᵢ와 vᵢ가 정확히 짝지어지고 Vᵀ로 전치해 곱했으므로 복원 오차가 0이에요.'
      : sym + sym + 'ᵀ의 고유분해는 여전히 맞지만 실제 복원 행렬 ' + sym + '̂는 원본 ' + sym + '와 제곱오차 ' + fmt(errSq) + '만큼 달라요.',
    stage: {
      plot2d: {
        title: '원본 에너지 대비 복원 제곱오차 ‖' + sym + ' − ' + sym + '̂‖_F²',
        xLabel: '항목 (1: 원본 에너지 ‖' + sym + '‖_F², 2: 복원 오차)',
        yLabel: '원소 제곱합 (Frobenius²)',
        xDomain: [0.4, 2.6],
        yDomain: [0, maxY],
        hline: { y: c.frobSq, label: '원본 에너지 ' + c.frobSq, cls: 'fig-muted' },
        vectors: [
          { x0: 1, y0: 0, x1: 1, y1: c.frobSq, label: '원본 ' + c.frobSq, cls: 'fig-accent' },
          { x0: 2, y0: 0, x1: 2, y1: errSq, label: '오차 ' + fmt(errSq), cls: errSq > 1e-9 ? 'fig-danger' : 'fig-accent' },
        ],
      },
      matrixView: {
        id: 'recon',
        title: '복원 결과 ' + sym + '̂ (' + (transposeV ? 'UΣVᵀ' : 'UΣV') + ')',
        data: roundMatrix(Ahat),
      },
    },
  };
}

const traceSteps = [
  { id: 'start', label: '입력 행렬 확인' },
  { id: 'left', label: '그람 행렬로 U·Σ 확정' },
  { id: 'right', label: 'v₁, v₂ 짝짓기 계산' },
  { id: 'null', label: '영공간 열로 V 완성' },
  { id: 'rank1', label: '랭크-1 근사와 오차' },
];

function evalTrace(state) {
  const c = getCase(state);
  const sym = c.symName;
  const idx = state.traceIndex;

  const uStatus = idx >= 1 ? c.uText : '미정';
  const sStatus = idx >= 1 ? 'σ₁=' + c.s1 + ', σ₂=' + c.s2 : '미정';
  const v12Status = idx >= 2 ? '확정 (2열)' : '미정';
  const vNullStatus = idx >= 3 ? c.nullLabel : '비어 있음';
  const rankStatus = idx >= 4 ? '랭크-1 (오차 ' + (c.s2 * c.s2) + ')' : '전체 (' + c.D + '겹)';

  const uPrev = idx >= 2 ? c.uText : '미정';
  const sPrev = idx >= 2 ? 'σ₁=' + c.s1 + ', σ₂=' + c.s2 : '미정';
  const v12Prev = idx >= 3 ? '확정 (2열)' : '미정';
  const vNullPrev = idx >= 4 ? c.nullLabel : '비어 있음';
  const rankPrev = '전체 (' + c.D + '겹)';

  const changes = [
    { id: 'u', label: '왼쪽 특이벡터 U', before: uPrev, after: uStatus, frozen: idx !== 1 },
    { id: 'sigma', label: '특잇값 Σ', before: sPrev, after: sStatus, frozen: idx !== 1 },
    { id: 'v12', label: '짝지은 v₁, v₂', before: v12Prev, after: v12Status, frozen: idx !== 2 },
    { id: 'vnull', label: '영공간 보충 열', before: vNullPrev, after: vNullStatus, frozen: idx !== 3 },
    { id: 'rank', label: '근사 겹 수', before: rankPrev, after: rankStatus, frozen: idx !== 4 },
  ];

  const formulas = [
    '\\mathbf{' + sym + '}=' + c.A_tex + '\\in\\mathbb{R}^{' + c.D + '\\times ' + c.N + '}',
    '\\begin{aligned}\\mathbf{' + sym + '}\\mathbf{' + sym + '}^\\top&=\\mathbf{U}(\\mathbf{\\Sigma}\\mathbf{\\Sigma}^\\top)\\mathbf{U}^\\top,\\quad \\sigma_1=' + c.s1 + ',\\;\\sigma_2=' + c.s2 + '\\\\\\mathbf{u}_1&=' + c.u1Tex + ',\\quad \\mathbf{u}_2=' + c.u2Tex + '\\end{aligned}',
    '\\begin{aligned}' + c.v1CalcTex + '\\\\\\mathbf{v}_2&=' + c.v2Tex + '\\end{aligned}',
    '\\begin{aligned}' + c.v3Tex + '\\\\\\mathbf{' + sym + '}\\mathbf{v}_k&=\\mathbf{0}\\;(k>2),\\quad \\mathbf{V}^\\top\\mathbf{V}=\\mathbf{I}_{' + c.N + '}\\end{aligned}',
    c.isCenteredPCA
      ? '\\begin{aligned}\\mathbf{X}_1&=\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^\\top=' + c.A1Tex + '\\\\\\|\\mathbf{X}-\\mathbf{X}_1\\|_F^2&=\\sigma_2^2=4=4\\lambda_2\\end{aligned}'
      : '\\begin{aligned}\\mathbf{A}_1&=\\sigma_1\\mathbf{u}_1\\mathbf{v}_1^\\top=' + c.A1Tex + '\\\\\\|\\mathbf{A}-\\mathbf{A}_1\\|_F^2&=\\sigma_2^2=9\\end{aligned}',
  ];

  const summaries = [
    sym + '는 ' + c.D + '×' + c.N + ' 가로로 긴 행렬이에요. ' + c.N + '×' + c.N + '인 ' + sym + 'ᵀ' + sym + '보다 작은 2×2 행렬 ' + sym + sym + 'ᵀ에서 출발해요.',
    '2×2 대칭행렬 ' + sym + sym + 'ᵀ를 고유분해해 정규직교 열 ' + c.uText + '와 특잇값 σ₁=' + c.s1 + ', σ₂=' + c.s2 + '를 확정해요.' +
      (c.isCenteredPCA ? ' 특잇값의 제곱(XXᵀ의 고윳값 σ₁²=16, σ₂²=4)을 N=4로 나누면 PCA 분산 λ₁=4, λ₂=1이에요.' : ''),
    'U와 Σ를 고정한 채 vᵢ = ' + sym + 'ᵀuᵢ/σᵢ에 대입해요. 이렇게 계산해야 uᵢ와 vᵢ의 부호가 자동으로 짝지어져요.',
    c.N === 3
      ? 'U, Σ, v₁, v₂를 고정한 채, v₁·v₂에 모두 수직인 단위벡터(' + c.nullText + ')로 V의 마지막 열을 채워요. 이 열은 영공간(' + sym + 'v=0)이라 Σ의 0열과 맞물려요.'
      : 'U, Σ, v₁, v₂를 고정한 채, v₁·v₂에 수직이면서 서로도 직교하는 단위벡터(' + c.nullText + ')로 V의 나머지 열을 채워요. 이 열들은 영공간(' + sym + 'v=0)의 정규직교 기저라 Σ의 0열과 맞물려요.',
    'U, Σ, V를 고정한 채 첫 겹만 남기면 랭크-1 근사 ' + sym + '₁이 돼요. 단위벡터 u₂, v₂로 만든 잔차 겹 σ₂u₂v₂ᵀ의 제곱합은 정확히 σ₂²=' + (c.s2 * c.s2) + '이에요.',
  ];

  const matrices = [
    { id: 'step0', title: '입력 행렬 ' + sym, data: c.A },
    { id: 'step1', title: '작은 그람 행렬 ' + sym + sym + 'ᵀ (2×2)', data: c.AAT },
    { id: 'step2', title: '짝지은 [v₁ v₂] (' + c.N + '×2)', data: c.v12Display },
    { id: 'step3', title: '완성한 직교행렬 V (' + c.N + '×' + c.N + ')', data: c.vDisplay },
    { id: 'step4', title: '랭크-1 근사 ' + sym + '₁ = σ₁u₁v₁ᵀ', data: c.A1 },
  ];

  const errNow = idx === 4 ? c.s2 * c.s2 : 0;
  const keptNow = idx === 4 ? 1 : 2;
  let plot2d;
  if (c.isCenteredPCA && idx === 4) {
    plot2d = {
      title: '중심화 4점(X)과 첫 주성분 축(u₁) 사영 복원(X₁)',
      xLabel: '특성 1',
      yLabel: '특성 2',
      xDomain: [-3.8, 3.8],
      yDomain: [-2.2, 2.2],
      curves: [
        { points: [[-2.5, -2.5], [2.5, 2.5]], cls: 'fig-accent', label: 'u₁ 축' },
      ],
      dashedCurves: [
        { points: [[1, -1], [0, 0]], cls: 'fig-danger' },
        { points: [[-1, 1], [0, 0]], cls: 'fig-danger' },
      ],
      points: [
        { x: 2, y: 2, r: 5, label: '표본 1 (오차 0)', cls: 'fig-accent' },
        { x: -2, y: -2, r: 5, label: '표본 2 (오차 0)', cls: 'fig-accent' },
        { x: 1, y: -1, r: 5, label: '표본 3 (잔차 √2)', cls: 'fig-danger' },
        { x: -1, y: 1, r: 5, label: '표본 4 (잔차 √2)', cls: 'fig-danger' },
        { x: 0, y: 0, r: 4, label: '사영점', cls: 'fig-ink' },
      ],
    };
  } else {
    plot2d = buildEnergyPlot(c, keptNow, errNow, '단계별 특잇값 제곱 에너지와 근사 오차');
  }

  return {
    tiles: [
      { id: 'step', label: '진행 단계', val: (idx + 1) + ' / 5' },
      { id: 's1sq', label: '첫 겹 에너지 σ₁²', val: c.s1 * c.s1 },
      { id: 's2sq', label: '둘째 겹 에너지 σ₂²', val: c.s2 * c.s2 },
      { id: 'err', label: '현재 근사 오차', val: errNow },
    ],
    formula: formulas[idx],
    summary: summaries[idx],
    changes,
    stage: {
      plot2d,
      matrixView: matrices[idx],
    },
  };
}

module.exports = {
  id: '1104-svd-pairing-lowrank',
  title: 'SVD 손풀이 짝짓기와 저랭크 근사',
  modes: [
    { key: 'derive', label: '손풀이 경로', archetype: 'workbench', workbench },
    {
      key: 'break',
      label: '복원 전제 깨기',
      archetype: 'breaker',
      predict: {
        prompt: 'AAᵀ와 AᵀA의 고유벡터를 따로 구해 v₁의 부호만 반대로 고르면 복원 UΣVᵀ는 어떻게 될까요?',
        options: [
          { id: 'wrong', label: 'AAᵀ는 여전히 맞지만 첫 겹 부호가 뒤집혀 복원이 깨져요', correct: true },
          { id: 'fine', label: '고유벡터는 부호가 자유로우므로 UΣVᵀ = A가 그대로 성립해요', correct: false },
        ],
        answerId: 'wrong',
        explain: 'v₁의 부호만 뒤집어 v₁\' = −v₁로 쓰면 Av₁\' = −σ₁u₁이 되어 첫 겹 σ₁u₁(v₁\')ᵀ가 −σ₁u₁v₁ᵀ로 반전돼요. 그래서 복원 제곱오차가 4σ₁²만큼 커져요.',
        check: { before: { conds: { pairSign: true, transposeV: true } }, after: { conds: { pairSign: false, transposeV: true } }, tiles: ['err', 'pair'] },
      },
    },
    {
      key: 'trace',
      label: '단계별 조립',
      archetype: 'trace',
      traceSteps,
      predict: {
        prompt: '전체 SVD를 완성한 뒤 5단계에서 첫 겹(랭크-1)만 남기면 전체 제곱오차 ‖A − A₁‖_F²는 얼마가 될까요?',
        options: [
          { id: 's2sq', label: '버린 특잇값의 제곱 σ₂²과 같아요', correct: true },
          { id: 's2', label: '버린 특잇값 자체인 σ₂와 같아요', correct: false },
          { id: 'zero', label: '첫 겹이 가장 크므로 오차는 0이에요', correct: false },
        ],
        answerId: 's2sq',
        explain: 'u₂, v₂가 단위벡터라 잔차 겹 σ₂u₂v₂ᵀ의 원소 제곱합은 정확히 σ₂²(사례 1은 9, 사례 2는 4)이에요.',
        check: { before: { traceIndex: 3 }, after: { traceIndex: 4 }, tiles: ['err', 's2sq'] },
      },
    },
  ],
  cases: [
    { id: 'rect2x3', label: '2×3 직사각 행렬 (분모 3 유리수)' },
    { id: 'centered2x4', label: '중심화 데이터 X (2×4, PCA 연결)' },
  ],
  conds: [
    { key: 'pairSign', mode: 'break', label: 'u₁·v₁ 부호 짝짓기 유지 (끄면: v₁ 부호만 단독 반전)', def: true },
    { key: 'transposeV', mode: 'break', label: '우변에 Vᵀ 전치 유지 (끄면: V를 전치 없이 곱함)', def: true },
  ],
  evaluate(state, ml) {
    if (state.mode === 'break') return evalBreak(state, ml);
    if (state.mode === 'trace') return evalTrace(state);
    return evalDerive(state);
  },
};
