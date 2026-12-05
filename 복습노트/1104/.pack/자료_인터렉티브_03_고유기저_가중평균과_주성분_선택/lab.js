// 1104 PCA Part 2: Spectral weighted average, upper bound, condition breaking, and variance-error tuning.
const CASES = {
  note4: {
    id: 'note4',
    label: '정리노트 네 점 (λ₁=3, λ₂=1)',
    S: [[2, 1], [1, 2]],
    S_tex: '\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}',
    l1: 3,
    l2: 1,
    trace: 4,
    p1: [Math.SQRT1_2, Math.SQRT1_2],
    p2: [Math.SQRT1_2, -Math.SQRT1_2],
    pText: 'p₁=(1, 1)ᵀ/√2, p₂=(1, −1)ᵀ/√2',
    p1Tex: '\\tfrac{1}{\\sqrt2}(1,1)^\\top',
    p2Tex: '\\tfrac{1}{\\sqrt2}(1,-1)^\\top',
    se1Tex: '(2,1)^\\top',
    s12: 1,
    pts: [
      [Math.sqrt(3), Math.sqrt(3)],
      [-Math.sqrt(3), -Math.sqrt(3)],
      [1, -1],
      [-1, 1],
    ],
    // Non-symmetric counterexample with the exact same eigenvalues (3, 1)
    M: [[3, 4], [0, 1]],
    M_tex: '\\begin{bmatrix}3&4\\\\0&1\\end{bmatrix}',
    asymDiagSum: 16,      // 3*(9/2) + 1*(5/2) = 16
    asymCross: -12,       // (3+1)*(-3*sqrt(5)/2)*(2/sqrt(5)) = -12
    asymQuad: 4,          // (3+4+0+1)/2 = 4 > 3
    asymWsum: 7,          // 9/2 + 5/2 = 7
    verifyTex: '\\begin{aligned}\\mathbf{p}_1&=\\tfrac{1}{\\sqrt2}(1,1)^\\top,\\;\\mathbf{p}_2=\\tfrac{1}{\\sqrt2}(1,-1)^\\top\\\\V((1,0)^\\top)&=3\\cdot\\tfrac12+1\\cdot\\tfrac12=2=S_{11}\\\\V(\\mathbf{p}_1)+V(\\mathbf{p}_2)&=3+1=4=\\operatorname{tr}(\\mathbf{S})\\end{aligned}',
    xDom: [-3.44, 3.44],
    yDom: [-2.0, 2.0],
  },
  skew61: {
    id: 'skew61',
    label: '기울어진 타원 (λ₁=6, λ₂=1)',
    S: [[5, 2], [2, 2]],
    S_tex: '\\begin{bmatrix}5&2\\\\2&2\\end{bmatrix}',
    l1: 6,
    l2: 1,
    trace: 7,
    p1: [2 / Math.sqrt(5), 1 / Math.sqrt(5)],
    p2: [-1 / Math.sqrt(5), 2 / Math.sqrt(5)],
    pText: 'p₁=(2, 1)ᵀ/√5, p₂=(−1, 2)ᵀ/√5',
    p1Tex: '\\tfrac{1}{\\sqrt5}(2,1)^\\top',
    p2Tex: '\\tfrac{1}{\\sqrt5}(-1,2)^\\top',
    se1Tex: '(5,2)^\\top',
    s12: 2,
    pts: [
      [Math.sqrt(12 / 5) * 2, Math.sqrt(12 / 5) * 1],
      [-Math.sqrt(12 / 5) * 2, -Math.sqrt(12 / 5) * 1],
      [-Math.sqrt(2 / 5) * 1, Math.sqrt(2 / 5) * 2],
      [Math.sqrt(2 / 5) * 1, -Math.sqrt(2 / 5) * 2],
    ],
    // Non-symmetric counterexample with the exact same eigenvalues (6, 1)
    M: [[6, 10], [0, 1]],
    M_tex: '\\begin{bmatrix}6&10\\\\0&1\\end{bmatrix}',
    asymDiagSum: 29.5,    // 6*(9/2) + 1*(5/2) = 59/2 = 29.5
    asymCross: -21,       // (6+1)*(-3*sqrt(5)/2)*(2/sqrt(5)) = -21
    asymQuad: 8.5,        // (6+10+0+1)/2 = 17/2 = 8.5 > 6
    asymWsum: 7,          // 9/2 + 5/2 = 7
    verifyTex: '\\begin{aligned}\\mathbf{p}_1&=\\tfrac{1}{\\sqrt5}(2,1)^\\top,\\;\\mathbf{p}_2=\\tfrac{1}{\\sqrt5}(-1,2)^\\top\\\\V((1,0)^\\top)&=6\\cdot\\tfrac45+1\\cdot\\tfrac15=5=S_{11}\\\\V(\\mathbf{p}_1)+V(\\mathbf{p}_2)&=6+1=7=\\operatorname{tr}(\\mathbf{S})\\end{aligned}',
    xDom: [-4.65, 4.65],
    yDom: [-2.7, 2.7],
  },
};

function getCase(state) {
  return CASES[state.caseId] || CASES.note4;
}

function fmt(v, digits = 2) {
  if (Math.abs(v) < 1e-10) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return Number(v.toFixed(digits)).toString();
}

function quadForm(M, b, ml) {
  const Mb = [
    M[0][0] * b[0] + M[0][1] * b[1],
    M[1][0] * b[0] + M[1][1] * b[1],
  ];
  return ml.dot(b, Mb);
}

function workbench(state) {
  const c = getCase(state);
  return {
    problemCue:
      '고정된 대칭 공분산 행렬 S는 고윳값 λ₁=' + c.l1 + ', λ₂=' + c.l2 +
      '을 가져요. 지금 찾으려는 미지수는 분산 V(b)=bᵀSb를 최대로 만드는 단위 방향 b이고, 풀이에 빌려 쓸 기준축(도구)은 S의 정규직교 고유기저 ' + c.pText + '예요.',
    setupSlots: {
      templateTex: '\\mathbf{b}=\\slot{0},\\quad \\sum_{i=1}^{2} c_i^2=\\slot{1}',
      readyNote: '후보 방향 b를 정규직교 고유기저로 펼치고 길이 제곱을 1로 고정해야 방향끼리 공정하게 비교해요.',
      slots: [
        {
          id: 'basis',
          label: '후보 b 전개',
          def: null,
          options: [
            {
              id: 'eigen',
              label: '고유기저 가중합 c₁p₁+c₂p₂',
              tex: 'c_1\\mathbf{p}_1+c_2\\mathbf{p}_2',
              valid: true,
            },
            {
              id: 'std',
              label: '표준기저 가중합 x₁e₁+x₂e₂',
              tex: 'x_1\\mathbf{e}_1+x_2\\mathbf{e}_2',
              valid: false,
              conflictTex: '\\mathbf{S}\\mathbf{e}_1=' + c.se1Tex + '\\neq\\lambda\\mathbf{e}_1',
              conflictReason: '표준축은 S의 고유벡터가 아니라서 bᵀSb를 펼쳤을 때 비대각 교차항 2S₁₂x₁x₂가 사라지지 않아요.',
            },
            {
              id: 'fixed',
              label: '계수 없는 합 p₁+p₂',
              tex: '\\mathbf{p}_1+\\mathbf{p}_2',
              valid: false,
              conflictTex: '\\|\\mathbf{p}_1+\\mathbf{p}_2\\|^2=2\\neq 1',
              conflictReason: '가중치 c₁, c₂를 고정하면 다른 후보 방향 b를 비교할 수 없고 단위벡터 조건도 깨져요.',
            },
          ],
        },
        {
          id: 'norm',
          label: '단위 길이 제약',
          def: null,
          options: [
            {
              id: 'one',
              label: '제곱합 = 1',
              tex: '1',
              valid: true,
            },
            {
              id: 'sum',
              label: '단순 합 c₁+c₂',
              tex: 'c_1+c_2',
              valid: false,
              conflictTex: '(-1)^2+0^2=1\\neq -1+0',
              conflictReason: '좌표 cᵢ는 음수일 수 있어요. 정규직교 기저에서 단위벡터의 길이 제곱은 항상 제곱합 c₁²+c₂²=1이에요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'expand',
        goal: '교차항 소거',
        prompt: 'bᵀSb = (c₁p₁ᵀ+c₂p₂ᵀ) S (c₁p₁+c₂p₂)를 네 항으로 펼칠 때 교차항(c₁c₂ 항)은 왜 사라질까요?',
        choices: [
          {
            id: 'ortho',
            label: 'Spᵢ = λᵢpᵢ로 행렬 곱을 숫자 곱으로 바꾼 뒤, 직교성 p₁ᵀp₂ = 0으로 교차항을 지워요',
            valid: true,
            resultTex:
              '\\begin{aligned}V(\\mathbf{b})&=(c_1\\mathbf{p}_1^\\top+c_2\\mathbf{p}_2^\\top)(' + c.l1 + 'c_1\\mathbf{p}_1+' + c.l2 + 'c_2\\mathbf{p}_2)\\\\' +
              '&=' + c.l1 + 'c_1^2\\underbrace{\\mathbf{p}_1^\\top\\mathbf{p}_1}_{1}+' + c.l2 + 'c_1c_2\\underbrace{\\mathbf{p}_1^\\top\\mathbf{p}_2}_{0}\\\\' +
              '&\\quad+' + c.l1 + 'c_2c_1\\underbrace{\\mathbf{p}_2^\\top\\mathbf{p}_1}_{0}+' + c.l2 + 'c_2^2\\underbrace{\\mathbf{p}_2^\\top\\mathbf{p}_2}_{1}\\\\' +
              '&=' + c.l1 + 'c_1^2+' + c.l2 + 'c_2^2\\end{aligned}',
            why: '실수 대칭 공분산 S는 정규직교 고유기저 p₁, p₂를 항상 고를 수 있어요. Spᵢ = λᵢpᵢ를 먼저 적용하면 같은 축 내적은 1, 다른 축 내적은 0이라 교차항 두 개가 통째로 0이 돼요.',
          },
          {
            id: 's12',
            label: 'S가 원래 대각행렬이라 비대각 원소 S₁₂ = 0으로 버려요',
            valid: false,
            conflictTex: 'S_{12}=' + c.s12 + '\\neq 0',
            conflictReason: '주어진 공분산 S의 비대각 원소는 ' + c.s12 + '이라 0이 아니에요. 표준기저가 아니라 고유기저로 옮겼기 때문에 교차항이 0이 돼요.',
          },
          {
            id: 'drop',
            label: 'c₁c₂ 항은 크기가 작다고 보고 근사적으로 생략해요',
            valid: false,
            conflictTex: '\\mathbf{p}_1^\\top\\mathbf{S}\\mathbf{p}_2=\\lambda_2\\mathbf{p}_1^\\top\\mathbf{p}_2=0',
            conflictReason: '근사가 아니라 정확한 대수적 소거예요. 고유벡터 조건과 직교성이 정확히 0을 만들어요.',
          },
        ],
      },
      {
        id: 'bound',
        goal: '상한과 첫 축 확정',
        prompt: 'V(b) = ' + c.l1 + 'c₁² + ' + c.l2 + 'c₂² (c₁² + c₂² = 1)에서 최댓값과 첫 주성분 축 b₁을 어떻게 확정할까요?',
        choices: [
          {
            id: 'attain',
            label: '모든 고윳값을 λ₁=' + c.l1 + '로 올려 상한을 잡은 뒤, c₁=±1, c₂=0(b₁=±p₁)을 대입해 등호 도달을 확인해요',
            valid: true,
            resultTex: '\\begin{aligned}V(\\mathbf{b})&\\le ' + c.l1 + '(c_1^2+c_2^2)=' + c.l1 + '\\\\\\mathbf{b}_1&=\\pm\\mathbf{p}_1\\text{ 에서 등호}\\end{aligned}',
            why: '넘을 수 없는 상한 ' + c.l1 + '을 먼저 보이고, 실제로 ' + c.l1 + '을 만드는 단위벡터 ±p₁을 제시해야 최댓값이 확정돼요.',
          },
          {
            id: 'onlybound',
            label: '부등식 V(b) ≤ ' + c.l1 + '만 얻으면 후보를 대입하지 않아도 최댓값이 ' + c.l1 + '이에요',
            valid: false,
            conflictTex: 'V(\\mathbf{b})\\le ' + (c.l1 + 5) + '\\;(\\text{상한일 뿐 최댓값 아님})',
            conflictReason: '상한만으로는 그 값에 도달하는 방향이 있는지 알 수 없어요. 등호를 만드는 c₁=±1, c₂=0을 대입해 b₁=±p₁을 확인해야 해요.',
          },
          {
            id: 'bothone',
            label: 'c₁ = 1, c₂ = 1을 넣어 두 고윳값을 모두 더한 ' + c.trace + '을 최댓값으로 잡아요',
            valid: false,
            conflictTex: 'c_1^2+c_2^2=1^2+1^2=2\\neq 1',
            conflictReason: '단위벡터 제약 c₁²+c₂²=1을 어겨 길이가 √2인 벡터가 돼요. 가중평균의 무게 합은 1을 넘을 수 없어요.',
          },
        ],
      },
      {
        id: 'second',
        goal: '둘째 축의 직교 제약',
        prompt: '첫 축 b₁ = p₁을 고른 뒤 두 번째 주성분 축 b₂를 찾을 때는 어떤 조건을 걸어야 할까요?',
        choices: [
          {
            id: 'orth2',
            label: '이미 고른 p₁과 직교(p₁ᵀb₂ = c₁ = 0)를 걸어 남은 V(b₂) = ' + c.l2 + 'c₂² ≤ ' + c.l2 + '에서 b₂ = ±p₂를 골라요',
            valid: true,
            resultTex: '\\begin{aligned}c_1=0&\\implies V(\\mathbf{b}_2)=' + c.l2 + 'c_2^2=' + c.l2 + '\\\\\\mathbf{b}_2&=\\pm\\mathbf{p}_2\\end{aligned}',
            why: 'c₁=0으로 첫 축 성분을 비워야 새 축이 이미 담은 분산을 중복하지 않고 남은 분산 λ₂=' + c.l2 + '을 담아요.',
          },
          {
            id: 'repeat',
            label: '직교 제약 없이 같은 분산 최대화 식을 한 번 더 풀어요',
            valid: false,
            conflictTex: '\\mathbf{b}_2=\\pm\\mathbf{p}_1=\\pm\\mathbf{b}_1',
            conflictReason: '제약이 없으면 또 최대 고윳값 축인 ±p₁이 나와 첫 축과 같은 정보만 두 번 담게 돼요.',
          },
          {
            id: 'unnorm2',
            label: 'p₁과 수직이기만 하면 되므로 단위 길이 조건은 풀어요',
            valid: false,
            conflictTex: 'V(3\\mathbf{p}_2)=9\\cdot' + c.l2 + '=' + (9 * c.l2) + '>\\lambda_1=' + c.l1,
            conflictReason: '길이를 1로 묶지 않으면 둘째 축 벡터를 늘려 분산을 임의로 키울 수 있어 축 비교가 무의미해져요.',
          },
        ],
      },
    ],
    verifyNote: c.verifyTex,
  };
}

function buildEllipsePoints(c, samples = 72) {
  const pts = [];
  const a = Math.sqrt(c.l1);
  const b = Math.sqrt(c.l2);
  for (let i = 0; i <= samples; i++) {
    const t = (2 * Math.PI * i) / samples;
    const x = a * Math.cos(t) * c.p1[0] + b * Math.sin(t) * c.p2[0];
    const y = a * Math.cos(t) * c.p1[1] + b * Math.sin(t) * c.p2[1];
    pts.push([x, y]);
  }
  return pts;
}

function evalDerive(state, ml) {
  const c = getCase(state);
  const phi = Math.PI / 4;
  const c1 = Math.cos(phi);
  const c2 = Math.sin(phi);
  const b = [c1 * c.p1[0] + c2 * c.p2[0], c1 * c.p1[1] + c2 * c.p2[1]];
  const bPerp = [-c2 * c.p1[0] + c1 * c.p2[0], -c2 * c.p1[1] + c1 * c.p2[1]];
  const V = quadForm(c.S, b, ml);
  const ellipsePts = buildEllipsePoints(c);

  return {
    tiles: [
      { id: 'l1', label: '최대 고윳값 λ₁', val: c.l1 },
      { id: 'l2', label: '둘째 고윳값 λ₂', val: c.l2 },
      { id: 'trace', label: '전체 분산 tr(S)', val: c.trace },
      { id: 'v45', label: 'p₁에서 45° 분산 V(b)', val: fmt(V) },
    ],
    formula:
      '\\begin{aligned}V(\\mathbf{b})&=' + c.l1 + 'c_1^2+' + c.l2 + 'c_2^2\\le ' + c.l1 + '\\\\' +
      'V(\\mathbf{b}_{45^\\circ})&=' + c.l1 + '\\cdot 0.5+' + c.l2 + '\\cdot 0.5=' + fmt(V) + '\\end{aligned}',
    summary:
      '첫 고유축 p₁에서 φ=45° 기울인 단위 후보 b(가중치 c₁²=0.5, c₂²=0.5)의 분산은 ' + fmt(V) +
      '이에요. 가운데 작업대에서 고유기저 전개로 상한 λ₁=' + c.l1 + '과 둘째 축 p₂를 유도해 보세요.',
    stage: {
      plot2d: {
        title: '네 표본과 공분산 타원 · 단위 후보 b(파랑)와 수직 축 b⊥(빨강)',
        xLabel: 'x₁',
        yLabel: 'x₂ · 회색 타원(√λ₁, √λ₂), 파랑 b, 빨강 b⊥',
        xDomain: c.xDom,
        yDomain: c.yDom,
        curves: [
          { points: ellipsePts, cls: 'fig-muted' },
          {
            points: [
              [-c.p1[0] * Math.sqrt(c.l1) * 1.15, -c.p1[1] * Math.sqrt(c.l1) * 1.15],
              [c.p1[0] * Math.sqrt(c.l1) * 1.15, c.p1[1] * Math.sqrt(c.l1) * 1.15],
            ],
            cls: 'fig-muted',
          },
        ],
        dashedCurves: [
          {
            points: [
              [-c.p2[0] * Math.sqrt(c.l2) * 1.25, -c.p2[1] * Math.sqrt(c.l2) * 1.25],
              [c.p2[0] * Math.sqrt(c.l2) * 1.25, c.p2[1] * Math.sqrt(c.l2) * 1.25],
            ],
            cls: 'fig-muted',
          },
        ],
        points: c.pts.map(pt => ({ x: pt[0], y: pt[1], r: 4, cls: 'fig-ink' })),
        vectors: [
          { x0: 0, y0: 0, x1: b[0], y1: b[1], cls: 'fig-accent' },
          { x0: 0, y0: 0, x1: bPerp[0], y1: bPerp[1], cls: 'fig-danger' },
        ],
      },
      matrixView: {
        id: 'cov',
        title: '공분산 행렬 S',
        data: c.S,
      },
    },
  };
}

function evalTune(state, ml) {
  const c = getCase(state);
  const phiDeg = state.params.phi;
  const phi = (phiDeg * Math.PI) / 180;
  const c1 = Math.cos(phi);
  const c2 = Math.sin(phi);
  const c1sq = c1 * c1;
  const c2sq = c2 * c2;

  const b = [c1 * c.p1[0] + c2 * c.p2[0], c1 * c.p1[1] + c2 * c.p2[1]];
  const bPerp = [-c2 * c.p1[0] + c1 * c.p2[0], -c2 * c.p1[1] + c1 * c.p2[1]];

  const V = quadForm(c.S, b, ml);
  const J1 = quadForm(c.S, bPerp, ml);
  const wSum = c1sq + c2sq;
  const totalVar = V + J1;

  const vCurve = [];
  const jCurve = [];
  for (let deg = 0; deg <= 90; deg += 3) {
    const r = (deg * Math.PI) / 180;
    const cs = Math.cos(r) * Math.cos(r);
    const sn = Math.sin(r) * Math.sin(r);
    vCurve.push([deg, c.l1 * cs + c.l2 * sn]);
    jCurve.push([deg, c.l1 * sn + c.l2 * cs]);
  }

  const maxAchieved = Math.abs(V - c.l1) < 1e-9;
  const minErrAchieved = Math.abs(J1 - c.l2) < 1e-9;

  const exactAngle = phiDeg % 30 === 0 || phiDeg === 45;
  const eqOp = exactAngle ? '=' : '\\approx';

  return {
    tiles: [
      { id: 'c1sq', label: '첫 축 비중 c₁²', val: fmt(c1sq) },
      { id: 'c2sq', label: '둘째 축 비중 c₂²', val: fmt(c2sq) },
      { id: 'v', label: '남긴 분산 V(b)', val: fmt(V) },
      { id: 'j1', label: '버린 분산(오차) J₁', val: fmt(J1) },
    ],
    formula:
      '\\begin{aligned}V(\\mathbf{b})&' + eqOp + c.l1 + '\\cdot' + fmt(c1sq) + '+' + c.l2 + '\\cdot' + fmt(c2sq) + eqOp + fmt(V) + '\\le ' + c.l1 + '\\\\' +
      'J_1(\\mathbf{b})&=V(\\mathbf{b}_\\perp)' + eqOp + c.l1 + '\\cdot' + fmt(c2sq) + '+' + c.l2 + '\\cdot' + fmt(c1sq) + eqOp + fmt(J1) + '\\end{aligned}',
    invariants: [
      { id: 'wsum', label: '가중치 제곱합 c₁² + c₂² = 1', ok: Math.abs(wSum - 1) < 1e-9 },
      { id: 'trace', label: '남긴 분산 + 버린 오차 = tr(S) = ' + c.trace, ok: Math.abs(totalVar - c.trace) < 1e-9 },
    ],
    targets: [
      { id: 'maxVar', label: '첫 축 분산 최댓값 달성 (V = λ₁ = ' + c.l1 + ')', achieved: maxAchieved },
      { id: 'minErr', label: '복원오차 최솟값 달성 (J₁ = λ₂ = ' + c.l2 + ')', achieved: minErrAchieved },
    ],
    summary: maxAchieved
      ? 'φ=0°에서 수직으로 버린 축 b⊥ = −c₂p₁ + c₁p₂가 p₂와 일치해요. 모든 무게(c₁²=1)가 p₁에 실려 남긴 분산이 최댓값 ' + c.l1 + ', 버린 오차가 최솟값 ' + c.l2 + '이 돼요.'
      : '각도 φ=' + phiDeg + '°에서 b = c₁p₁ + c₂p₂의 수직 축은 b⊥ = −c₂p₁ + c₁p₂라 버린 오차는 J₁(b) = V(b⊥) = λ₁c₂² + λ₂c₁²이에요. 합 tr(S)=' + c.trace + '은 일정하지만 남긴 분산이 ' + fmt(V) + '로 줄고 오차가 ' + fmt(J1) + '로 늘어요.',
    stage: {
      plot2d: {
        title: '고유축 p₁과의 각도 φ에 따른 남긴 분산 V(b)와 버린 오차 J₁(b)',
        xLabel: '첫 고유축 p₁과의 각도 φ (도)',
        yLabel: '남긴 분산 V(실선) · 버린 오차 J₁(점선) · 합 tr(S)',
        xDomain: [0, 90],
        yDomain: [0, c.trace + 1],
        hline: { y: c.trace, cls: 'fig-muted' },
        vline: { x: phiDeg, cls: 'fig-muted' },
        curves: [{ points: vCurve, cls: 'fig-accent' }],
        dashedCurves: [{ points: jCurve, cls: 'fig-danger' }],
        points: [
          { x: phiDeg, y: V, r: 5, cls: 'fig-accent' },
          { x: phiDeg, y: J1, r: 5, cls: 'fig-danger' },
        ],
      },
      matrixView: {
        id: 'cov',
        title: '공분산 행렬 S',
        data: c.S,
      },
    },
  };
}

function evalBreak(state, ml) {
  const c = getCase(state);
  const unit = Boolean(state.conds.unit);
  const sym = Boolean(state.conds.sym);
  const scale = unit ? 1 : 2;
  const scaleSq = scale * scale;
  const M = sym ? c.S : c.M;
  const matChar = sym ? 'S' : 'M';
  const matSym = sym ? '\\mathbf{S}' : '\\mathbf{M}';

  const b0 = sym ? c.p1 : [Math.SQRT1_2, Math.SQRT1_2];
  const b = [scale * b0[0], scale * b0[1]];
  const actualQ = quadForm(M, b, ml);
  const wSum = sym ? scaleSq : c.asymWsum * scaleSq;
  const diagSum = sym ? c.l1 * scaleSq : c.asymDiagSum * scaleSq;
  const crossTerm = sym ? 0 : c.asymCross * scaleSq;

  const curvePts = [];
  let maxCurve = c.l1;
  for (let deg = 0; deg <= 180; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const u = [scale * Math.cos(rad), scale * Math.sin(rad)];
    const val = quadForm(M, u, ml);
    curvePts.push([deg, val]);
    if (val > maxCurve) maxCurve = val;
  }

  const testDeg = sym
    ? ((Math.atan2(c.p1[1], c.p1[0]) * 180) / Math.PI + 180) % 180
    : 45;
  const yMax = Math.max(c.l1 * 1.45, Math.ceil(maxCurve * 1.18));

  const eqChain = [
    {
      lhs: '\\sum_{i=1}^{2} c_i^2\\,',
      rel: '=',
      rhs: '1',
      valid: unit && sym,
      brokenRel: '\\neq',
      brokenReason: !sym && !unit
        ? '길이 2배(b=2b₀)와 비직교 고유기저가 겹쳐 계수 제곱합이 4×7 = ' + fmt(wSum) + '으로 1에서 크게 벗어나요.'
        : !unit
          ? '방향벡터 길이가 2가 되어 제곱합 c₁² + c₂² = 4로 4배 부풀어요.'
          : '비대칭 행렬 M의 고유벡터가 직교하지 않아 단위벡터 b₀인데도 c₁² + c₂² = ' + fmt(wSum) + '이 돼요.',
    },
    {
      lhs: '\\mathbf{b}^\\top' + matSym + '\\mathbf{b}',
      rel: '=',
      rhs: '\\lambda_1 c_1^2+\\lambda_2 c_2^2\\,',
      valid: sym,
      brokenRel: '\\neq',
      brokenReason: '비직교 고유벡터(v₁ᵀv₂ ≠ 0) 때문에 교차항 ' + fmt(crossTerm) + '이 소거되지 않고 살아남아 제곱항 합(λ₁c₁²+λ₂c₂²) ' + fmt(diagSum) + '과 합쳐진 ' + fmt(actualQ) + '이 돼요.',
    },
    {
      lhs: '\\max_{\\|\\mathbf{b}\\|=' + scale + '}\\mathbf{b}^\\top' + matSym + '\\mathbf{b}',
      rel: '=',
      rhs: '\\lambda_1\\,',
      valid: unit && sym,
      brokenRel: '\\neq',
      brokenReason: !unit && sym
        ? '길이 2배(‖b‖=2)로 분산이 4배(4λ₁ = ' + fmt(actualQ) + ')가 되어 고윳값 상한 λ₁ = ' + c.l1 + '을 넘어요.'
        : unit && !sym
          ? '단위벡터 b₀에서 b₀ᵀMb₀ = ' + fmt(actualQ) + ' > λ₁ = ' + c.l1 + '이므로 최댓값이 λ₁을 넘어요.'
          : '길이 2배(b=2b₀)와 비대칭 행렬 M의 비직교성이 겹쳐 이차형식 값이 ' + fmt(actualQ) + '으로 상한 λ₁=' + c.l1 + '을 크게 초과해요.',
    },
  ];

  let counterexample = null;
  if (!unit || !sym) {
    if (!unit && sym) {
      counterexample = {
        title: '길이가 2인 후보 벡터 반례',
        matrixTex: '\\mathbf{S}=' + c.S_tex + ',\\quad \\mathbf{b}=2\\mathbf{p}_1\\;(\\|\\mathbf{b}\\|=2)',
        checkTex: '\\begin{aligned}c_1^2+c_2^2&=4\\neq 1\\\\\\mathbf{b}^\\top\\mathbf{S}\\mathbf{b}&=4\\lambda_1=' + fmt(actualQ) + '>\\lambda_1=' + c.l1 + '\\end{aligned}',
        takeaway: '대칭 공분산이라도 ‖b‖=1을 풀면 벡터 길이를 키워 분산을 얼마든지 부풀릴 수 있어요.',
      };
    } else if (unit && !sym) {
      counterexample = {
        title: '(교과서 보충) 비대칭 행렬의 비직교 고유벡터 반례',
        matrixTex: '\\begin{aligned}\\mathbf{M}&=' + c.M_tex + ',\\quad \\mathbf{v}_1^\\top\\mathbf{v}_2=\\tfrac{2}{\\sqrt5}\\\\\\mathbf{v}_1&=(1,0)^\\top,\\;\\mathbf{v}_2=\\tfrac{1}{\\sqrt5}(2,-1)^\\top\\end{aligned}',
        checkTex: '\\begin{aligned}\\mathbf{b}_0&=\\tfrac{1}{\\sqrt2}(1,1)^\\top=\\tfrac{3}{\\sqrt2}\\mathbf{v}_1-\\tfrac{\\sqrt5}{\\sqrt2}\\mathbf{v}_2\\\\\\mathbf{b}_0^\\top\\mathbf{M}\\mathbf{b}_0&=' + fmt(diagSum) + fmt(crossTerm) + '=' + fmt(actualQ) + '>\\lambda_1=' + c.l1 + '\\end{aligned}',
        takeaway: '비직교 고유기저 때문에 단위벡터 b₀에서도 c₁²+c₂²=7로 부풀고(제곱항 합 λ₁c₁²+λ₂c₂²=' + fmt(diagSum) + ') 교차항 ' + fmt(crossTerm) + '도 소거되지 않아, 합 ' + fmt(actualQ) + '이 λ₁=' + c.l1 + '을 넘어요.',
      };
    } else {
      counterexample = {
        title: '(교과서 보충) 길이 2배 + 비대칭 복합 반례',
        matrixTex: '\\begin{aligned}\\mathbf{M}&=' + c.M_tex + '\\\\\\mathbf{b}&=2\\mathbf{b}_0=2\\bigl(\\tfrac{3}{\\sqrt2}\\mathbf{v}_1-\\tfrac{\\sqrt5}{\\sqrt2}\\mathbf{v}_2\\bigr)\\end{aligned}',
        checkTex: '\\begin{aligned}c_1^2+c_2^2&=4\\cdot 7=' + fmt(wSum) + '\\\\\\mathbf{b}^\\top\\mathbf{M}\\mathbf{b}&=' + fmt(diagSum) + fmt(crossTerm) + '=' + fmt(actualQ) + '>\\lambda_1=' + c.l1 + '\\end{aligned}',
        takeaway: '단위 비대칭 반례 b₀을 2배(b=2b₀)하면 제곱합·제곱항 합·교차항·이차형식이 모두 4배가 되어 세 등식이 동시에 무너져요.',
      };
    }
  }

  const branchTree = [
    {
      label: '정상: 단위벡터 + 대칭 공분산',
      detail: '교차항 0, 모든 단위 방향에서 bᵀSb ≤ λ₁=' + c.l1 + ' 성립',
      active: unit && sym,
    },
    {
      label: '길이 위반 (‖b‖=2)',
      detail: '대칭이라 교차항은 0이지만 V(2b)=4V(b)로 4배 확대',
      active: !unit && sym,
    },
    {
      label: '(교과서 보충) 대칭성 위반 (M ≠ Mᵀ)',
      detail: '비직교 고유기저로 c₁²+c₂²=7 부풀림 + 교차항 생존 → ' + fmt(c.asymQuad) + ' > ' + c.l1,
      active: unit && !sym,
    },
    {
      label: '복합 위반: 길이 2배 + 비대칭',
      detail: '단위 비대칭 반례의 4배(' + fmt(4 * c.asymQuad) + ')로 세 등식 모두 파손',
      active: !unit && !sym,
    },
  ];

  const formula = sym
    ? '\\mathbf{b}^\\top\\mathbf{S}\\mathbf{b}=' + c.l1 + '\\cdot' + fmt(scaleSq) + '+' + c.l2 + '\\cdot 0=' + fmt(actualQ) + (unit ? '=\\lambda_1' : '>\\lambda_1=' + c.l1)
    : '\\begin{aligned}\\mathbf{b}^\\top\\mathbf{M}\\mathbf{b}&=\\underbrace{' + fmt(diagSum) + '}_{\\lambda_1c_1^2+\\lambda_2c_2^2}\\underbrace{' + fmt(crossTerm) + '}_{(\\lambda_1+\\lambda_2)c_1c_2\\mathbf{v}_1^\\top\\mathbf{v}_2}\\\\&=' + fmt(actualQ) + '>\\lambda_1=' + c.l1 + '\\end{aligned}';

  return {
    tiles: [
      { id: 'quad', label: '실제 bᵀ' + matChar + 'b', val: fmt(actualQ) },
      { id: 'bound', label: '최대 고윳값 λ₁', val: c.l1 },
      { id: 'wsum', label: '계수 제곱합 ∑cᵢ²', val: fmt(wSum) },
      { id: 'cross', label: '살아남은 교차항', val: fmt(crossTerm) },
    ],
    formula,
    eqChain,
    counterexample,
    branchTree,
    summary: unit && sym
      ? '두 전제가 모두 켜져 있어 모든 단위 방향에서 bᵀSb가 고윳값 범위 [' + c.l2 + ', ' + c.l1 + '] 안에 머물고 p₁에서 정확히 ' + c.l1 + '에 닿아요.'
      : '실선 곡선이 점선 천장 λ₁=' + c.l1 + ' 위로 뚫고 올라가요. 아래 등호 사슬과 최소 반례에서 어느 항 때문에 깨졌는지 확인해 보세요.',
    stage: {
      plot2d: {
        title: '방향각 θ에 따른 이차형식 b(θ)ᵀ' + matChar + 'b(θ)와 고윳값 상한 λ₁',
        xLabel: '방향각 θ (도)',
        yLabel: '이차형식 bᵀ' + matChar + 'b(실선) · 상한 λ₁=' + c.l1 + '(점선)',
        xDomain: [0, 180],
        yDomain: [-0.5, yMax],
        hline: { y: c.l1, cls: 'fig-danger' },
        curves: [{ points: curvePts, cls: unit && sym ? 'fig-accent' : 'fig-danger' }],
        points: [{ x: testDeg, y: actualQ, r: 5, cls: unit && sym ? 'fig-accent' : 'fig-danger' }],
      },
      matrixView: {
        id: 'mat',
        title: sym ? '대칭 공분산 S' : '비대칭 행렬 M (고윳값 동일)',
        data: M,
      },
    },
  };
}

module.exports = {
  id: '1104-spectral-weighted-pca',
  title: '고유기저 가중평균과 주성분 선택',
  modes: [
    { key: 'derive', label: '유도', archetype: 'workbench', workbench },
    {
      key: 'break',
      label: '전제 깨기',
      archetype: 'breaker',
      predict: {
        prompt: '고윳값(λ₁, λ₂)은 그대로 두고 행렬의 대칭성만 깨서 비대칭 행렬 M을 만들면, 단위벡터 b에서도 bᵀMb가 λ₁을 넘을 수 있을까요?',
        options: [
          { id: 'exceed', label: '넘을 수 있어요 (비직교 고유기저 때문에 가중평균 제약이 깨져요)', correct: true },
          { id: 'stay', label: '고윳값이 같으므로 항상 λ₁ 이하예요', correct: false },
        ],
        answerId: 'exceed',
        explain: '비대칭 행렬 M에서는 고유벡터가 직교하지 않아 단위벡터 b₀=(1,1)ᵀ/√2에서도 c₁²+c₂²=7로 부풀고(제곱항 합 λ₁c₁²+λ₂c₂²=16) 교차항 −12도 남아, 합 16−12=4가 λ₁=3을 넘어요(사례 2는 29.5−21=8.5 > 6).',
        check: { before: { conds: { unit: true, sym: true } }, after: { conds: { unit: true, sym: false } }, tiles: ['quad', 'wsum'] },
      },
    },
    {
      key: 'tune',
      label: '분산·오차 조율',
      archetype: 'tuner',
      predict: {
        prompt: '후보 축 각도 φ를 45°에서 0°(첫 고유축 p₁)로 돌리면 남긴 분산 V(b)와 버린 오차 J₁의 합은 어떻게 될까요?',
        options: [
          { id: 'const', label: 'V는 λ₁로 커지고 J₁은 λ₂로 줄지만, 합 tr(S)는 일정해요', correct: true },
          { id: 'grow', label: 'V가 커지므로 V + J₁ 합도 함께 커져요', correct: false },
          { id: 'bothzero', label: '최적 축에서는 버린 오차 J₁이 항상 0이 돼요', correct: false },
        ],
        answerId: 'const',
        explain: '전체 분산 tr(S) = λ₁ + λ₂는 정규직교 기저를 어떻게 돌려도 불변이에요. 그래서 남긴 분산을 최대로 하면 버린 오차 J₁ = λ₂가 최소가 돼요.',
        check: { before: { params: { phi: 45 } }, after: { params: { phi: 0 } }, tiles: ['v', 'j1'] },
      },
    },
  ],
  cases: [
    { id: 'note4', label: '정리노트 네 점 (λ₁=3, λ₂=1)' },
    { id: 'skew61', label: '기울어진 타원 (λ₁=6, λ₂=1)' },
  ],
  conds: [
    { key: 'unit', mode: 'break', label: '단위벡터 길이 1 유지 (끄면: 길이 2배 확대)', def: true },
    { key: 'sym', mode: 'break', label: '대칭행렬과 직교 고유기저 유지 (끄면: 비대칭 전단 추가)', def: true },
  ],
  params: [
    { key: 'phi', mode: 'tune', label: '첫 고유축 p₁과의 각도 φ (°)', min: 0, max: 90, step: 15, def: 45 },
  ],
  evaluate(state, ml) {
    if (state.mode === 'break') return evalBreak(state, ml);
    if (state.mode === 'tune') return evalTune(state, ml);
    return evalDerive(state, ml);
  },
};
