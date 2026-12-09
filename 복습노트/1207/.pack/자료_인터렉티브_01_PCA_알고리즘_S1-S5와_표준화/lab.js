// 1207 TA Practice PCA Drill #1: PCA Algorithm S1-S5, Centering/Standardization, Encoder/Decoder & Undo.
const TA_PTS = [
  [12.2263, 100.0], [6.8352, 66.0588], [8.0821, 69.2001], [9.0188, 73.839], [6.0277, 59.9055],
  [8.0052, 65.2328], [7.9978, 55.0775], [3.6132, 57.1608], [10.5441, 76.0515], [9.5012, 83.9921],
  [6.4364, 59.2081], [7.5711, 49.3416], [9.2632, 71.5249], [7.3466, 81.009], [7.3931, 62.4251],
  [4.3669, 47.2754], [9.3865, 62.1103], [8.3097, 59.6338], [8.6861, 67.6998], [4.1837, 44.0231],
  [12.1267, 95.9224], [8.3858, 66.8067], [7.0322, 65.5904], [13.0727, 98.6985], [7.8865, 81.1327],
  [4.3733, 53.392], [6.9869, 67.442], [2.2792, 54.5925], [10.6235, 75.4465], [6.9588, 48.3537],
  [6.1436, 67.395], [10.6812, 85.4333], [3.8723, 57.2926], [9.3386, 64.3731], [2.839, 48.1721],
  [6.3446, 56.8892], [4.9895, 54.7657], [11.6549, 92.4643], [12.4154, 97.2201], [7.1765, 71.1424],
  [10.1018, 80.2951], [7.55, 72.5148], [9.4202, 72.8604], [6.1179, 60.7317], [3.7292, 46.9892],
  [3.4923, 51.7201], [8.9578, 91.6918], [13.619, 95.4878], [8.6735, 67.2783], [6.6885, 59.1624],
];

const CASES = {
  toy4: {
    id: 'toy4',
    label: '암산용 4명 (단위 차 1:5, r=0.8)',
    pts: [[4, 43], [4, 49], [6, 51], [6, 57]],
    rawXDom: [2, 8],
    rawYDom: [38, 62],
    cXDom: [-3, 3],
    cYDom: [-10, 10],
    zDom: [-2.4, 2.4],
  },
  ta50: {
    id: 'ta50',
    label: '조교 실습 50명 (seed=7, 공부시간·시험점수)',
    pts: TA_PTS,
    rawXDom: [1, 15],
    rawYDom: [35, 105],
    cXDom: [-7, 7],
    cYDom: [-30, 35],
    zDom: [-2.8, 2.8],
  },
};

function getCase(state) {
  return CASES[state.caseId] || CASES.ta50;
}

function fmt(v, digits = 2) {
  if (Math.abs(v) < 1e-10) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return Number(v.toFixed(digits)).toString();
}

function computeStats(pts, ml) {
  const N = pts.length;
  let sum1 = 0;
  let sum2 = 0;
  for (let i = 0; i < N; i++) {
    sum1 += pts[i][0];
    sum2 += pts[i][1];
  }
  const mu = [sum1 / N, sum2 / N];
  const Xc = pts.map(([x1, x2]) => [x1 - mu[0], x2 - mu[1]]);
  let v1 = 0;
  let v2 = 0;
  for (let i = 0; i < N; i++) {
    v1 += Xc[i][0] * Xc[i][0];
    v2 += Xc[i][1] * Xc[i][1];
  }
  const sd = [Math.sqrt(v1 / N), Math.sqrt(v2 / N)];
  const X = Xc.map(([c1, c2]) => [c1 / sd[0], c2 / sd[1]]);

  function covOf(arr) {
    let s11 = 0;
    let s12 = 0;
    let s22 = 0;
    for (let i = 0; i < N; i++) {
      s11 += arr[i][0] * arr[i][0];
      s12 += arr[i][0] * arr[i][1];
      s22 += arr[i][1] * arr[i][1];
    }
    return [[s11 / N, s12 / N], [s12 / N, s22 / N]];
  }

  function eigenOf(S) {
    const eig = ml.eigSym2x2(S);
    const l1 = eig.values[0];
    const l2 = eig.values[1];
    let p1 = eig.vectors[0].slice();
    let p2 = eig.vectors[1].slice();
    if (p1[0] < 0) p1 = [-p1[0], -p1[1]];
    if (p2[0] < 0) p2 = [-p2[0], -p2[1]];
    const angleDeg = (Math.atan2(p1[1], p1[0]) * 180) / Math.PI;
    return { l1, l2, p1, p2, angleDeg };
  }

  const S = covOf(X);
  const eig = eigenOf(S);
  const p1 = eig.p1;
  const codes = X.map(([x1, x2]) => p1[0] * x1 + p1[1] * x2);
  const Xtilde = codes.map(z => [p1[0] * z, p1[1] * z]);
  const Xrec = Xtilde.map(([t1, t2]) => [t1 * sd[0] + mu[0], t2 * sd[1] + mu[1]]);

  return { N, mu, sd, Xc, X, S, eig, codes, Xtilde, Xrec, covOf, eigenOf };
}

function workbench(state, ml) {
  const c = getCase(state);
  const st = computeStats(c.pts, ml);
  const r = st.S[0][1];
  const x0 = c.pts[0];
  const x0Std = st.X[0];
  const x0Tilde = st.Xtilde[0];
  const x0Rec = st.Xrec[0];
  const wrongUndo1 = (x0Tilde[0] + st.mu[0]) * st.sd[0];
  const wrongUndo2 = (x0Tilde[1] + st.mu[1]) * st.sd[1];

  return {
    problemCue:
      '고정된 표준화 자료 행렬 X∈ℝ^(2×N) (N=' + st.N + ', 각 열이 학생 1명)과 첫 고유벡터 열행렬 B=[p₁]∈ℝ^(2×1)이 주어졌어요. ' +
      '지금 구할 대상은 1차원 압축 코드 Z와 복원 자료 X̃, 그리고 원래 단위로 되돌린 X_rec(성분 d=1 공부시간, d=2 시험점수)예요. 풀이에 쓰는 도구는 단위길이 조건 p₁ᵀp₁=1과 전처리 상수 μ=(' +
      fmt(st.mu[0]) + ', ' + fmt(st.mu[1]) + ')ᵀ, σ=(' + fmt(st.sd[0]) + ', ' + fmt(st.sd[1]) + ')ᵀ예요.',
    setupSlots: {
      templateTex: '\\mathbf{Z}=\\slot{0}\\mathbf{X},\\qquad \\tilde{\\mathbf{X}}=\\slot{1}\\mathbf{Z}',
      readyNote: 'p₁이 단위벡터(BᵀB = p₁ᵀp₁ = 1)라 역행렬 없이 인코더 Bᵀ(1×2)를 곱한 BᵀX가 곧바로 직교 사영 코드 Z(1×N)가 되고, 디코더 B(2×1)는 이를 2×N 좌표로 펼쳐요.',
      slots: [
        {
          id: 'enc',
          label: '인코더 (2→1차원)',
          def: null,
          options: [
            { id: 'BT', label: 'Bᵀ (1×2 행렬)', tex: '\\mathbf{B}^\\top', valid: true },
            {
              id: 'B',
              label: 'B (2×1 행렬)',
              tex: '\\mathbf{B}',
              valid: false,
              conflictTex: '(2\\times 1)(2\\times ' + st.N + ')\\;\\text{곱셈 불가}',
              conflictReason: 'B는 2×1 열벡터이고 X는 2×' + st.N + ' 행렬이라 안쪽 차원(1과 2)이 맞지 않아 곱할 수 없어요.',
            },
          ],
        },
        {
          id: 'dec',
          label: '디코더 (1→2차원)',
          def: null,
          options: [
            { id: 'B', label: 'B (2×1 행렬)', tex: '\\mathbf{B}', valid: true },
            {
              id: 'BT',
              label: 'Bᵀ (1×2 행렬)',
              tex: '\\mathbf{B}^\\top',
              valid: false,
              conflictTex: '(1\\times 2)(1\\times ' + st.N + ')\\;\\text{곱셈 불가}',
              conflictReason: 'Z는 1×' + st.N + ' 행렬이에요. 앞에 2×1 행렬 B를 곱해야 원래 2×' + st.N + ' 공간으로 복원돼요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'deg45',
        goal: '표준화 2D에서 45° 이유',
        prompt: '표준화 뒤 S = [[1, r], [r, 1]] (r=' + fmt(r, 4) + ' > 0)의 첫 고유벡터가 우연이 아니라 항상 45°인 이유는 무엇일까요?',
        choices: [
          {
            id: 'sym11',
            label: 'S[1, 1]ᵀ=(1+r)[1, 1]ᵀ와 S[1, −1]ᵀ=(1−r)[1, −1]ᵀ에서 r>0이면 1+r이 더 커서 단위화한 p₁=(1/√2)[1, 1]ᵀ가 첫 축이에요',
            valid: true,
            resultTex:
              '\\begin{aligned}\\mathbf{S}\\begin{bmatrix}1\\\\1\\end{bmatrix}&=(1+' + fmt(r, 4) + ')\\begin{bmatrix}1\\\\1\\end{bmatrix}=' + fmt(1 + r, 4) + '\\begin{bmatrix}1\\\\1\\end{bmatrix}\\\\' +
              '\\lambda_1&=1+r>' + fmt(1 - r, 4) + '=\\lambda_2\\\\\\mathbf{p}_1&=\\tfrac{1}{\\sqrt2}(1,1)^\\top\\end{aligned}',
            why: '두 대각 원소가 S2 표준화로 모두 1이 되어 [1, 1]ᵀ의 고윳값은 1+r, 수직 방향 [1, −1]ᵀ의 고윳값은 1−r이에요. r>0이면 1+r > 1−r이므로 길이 √2로 나눠 단위화한 p₁=(1/√2)[1, 1]ᵀ가 첫 고유벡터가 돼요.',
          },
          {
            id: 'slope1',
            label: '원래 시험점수와 공부시간의 기울기가 1이라서 45°가 나와요',
            valid: false,
            conflictTex: '\\sigma_2/\\sigma_1=' + fmt(st.sd[1] / st.sd[0]) + '\\neq 1',
            conflictReason: '원자료에서는 시험점수 표준편차가 공부시간보다 약 ' + fmt(st.sd[1] / st.sd[0]) + '배 커요. S2로 두 분산을 1로 맞췄기 때문에 45°가 된 거예요.',
          },
          {
            id: 'always',
            label: '2차원 데이터는 전처리와 무관하게 첫 주성분이 항상 45°예요',
            valid: false,
            conflictTex: '\\mathbf{S}_c\\text{ 의 }\\mathbf{p}_1\\text{ 각도}\\approx ' + fmt(st.eigenOf(st.covOf(st.Xc)).angleDeg, 1) + '^\\circ\\neq 45^\\circ',
            conflictReason: 'S2를 생략한 중심화 공분산 S_c에서는 첫 고유벡터가 약 ' + fmt(st.eigenOf(st.covOf(st.Xc)).angleDeg, 1) + '°로 기울어요.',
          },
        ],
      },
      {
        id: 'sign',
        goal: '고유벡터 부호 불변성',
        prompt: 'np.linalg.eigh(S)가 p₁ 대신 −p₁을 돌려주면 S4 투영 결과 X̃ = BBᵀX는 바뀔까요?',
        choices: [
          {
            id: 'same',
            label: '코드 Z의 부호만 뒤집히고 (−p₁)(−p₁)ᵀ = p₁p₁ᵀ이므로 투영점 X̃는 완전히 같아요',
            valid: true,
            resultTex: '\\begin{aligned}\\tilde{\\mathbf{X}}&=(-\\mathbf{p}_1)(-\\mathbf{p}_1)^\\top\\mathbf{X}\\\\&=(-1)^2\\mathbf{p}_1\\mathbf{p}_1^\\top\\mathbf{X}=\\mathbf{p}_1\\mathbf{p}_1^\\top\\mathbf{X}\\end{aligned}',
            why: 'p₁과 −p₁은 같은 직선을 만들고, 인코더와 디코더에서 마이너스가 두 번 곱해져 상쇄돼요.',
          },
          {
            id: 'flip',
            label: '투영점 X̃의 좌표도 모두 −X̃로 뒤집혀요',
            valid: false,
            conflictTex: '\\begin{aligned}(-\\mathbf{p}_1)(-\\mathbf{p}_1^\\top\\mathbf{x})&=+\\mathbf{p}_1(\\mathbf{p}_1^\\top\\mathbf{x})\\\\&\\neq -\\tilde{\\mathbf{x}}\\end{aligned}',
            conflictReason: '인코더 z=(−p₁)ᵀx에서 부호가 한 번, 디코더 (−p₁)z에서 한 번 더 뒤집혀 원래 투영점으로 돌아와요.',
          },
        ],
      },
      {
        id: 'undo',
        goal: 'S5 역변환 순서',
        prompt: 'S1(평균 μ 빼기) → S2(표준편차 σ 나누기)를 거친 투영점 x̃를 원래 단위로 되돌리는 S5 식은 무엇일까요?',
        choices: [
          {
            id: 'rev',
            label: '전처리 역순으로 표준편차 σ_d를 먼저 곱한 뒤 평균 μ_d를 더해요',
            valid: true,
            resultTex: '\\begin{aligned}x_{\\mathrm{rec},d}&=\\sigma_d\\tilde{x}_d+\\mu_d\\;(d=1,2)\\\\1\\text{번 학생: }&(' + fmt(x0Tilde[0]) + ',' + fmt(x0Tilde[1]) + ')\\to(' + fmt(x0Rec[0]) + ',' + fmt(x0Rec[1]) + ')\\end{aligned}',
            why: 'x = (x_raw − μ)/σ를 x_raw에 대해 풀면 양변에 σ를 곱해 σx = x_raw − μ를 얻은 뒤 μ를 더해야 해요.',
          },
          {
            id: 'sameOrder',
            label: '평균 μ_d를 먼저 더한 뒤 표준편차 σ_d를 곱해요',
            valid: false,
            conflictTex: '\\begin{aligned}(\\tilde{x}_1+\\mu_1)\\sigma_1&=' + fmt(wrongUndo1) + '\\\\(\\tilde{x}_2+\\mu_2)\\sigma_2&=' + fmt(wrongUndo2) + '\\end{aligned}',
            conflictReason: '평균 μ_d에 σ_d까지 곱해져 시험점수가 ' + fmt(wrongUndo2) + '점처럼 완전히 틀어진 단위가 나와요.',
          },
        ],
      },
    ],
    verifyNote:
      '\\begin{aligned}\\mathbf{x}_{1,\\mathrm{raw}}&=(' + fmt(x0[0]) + ',\\,' + fmt(x0[1]) + ')^\\top\\xrightarrow{\\text{S1,S2}}(' + fmt(x0Std[0]) + ',\\,' + fmt(x0Std[1]) + ')^\\top\\\\' +
      '&\\xrightarrow{\\text{S4}}(' + fmt(x0Tilde[0]) + ',\\,' + fmt(x0Tilde[1]) + ')^\\top\\xrightarrow{\\text{S5}}(' + fmt(x0Rec[0]) + ',\\,' + fmt(x0Rec[1]) + ')^\\top\\end{aligned}',
  };
}

function evalTrace(state, ml) {
  const c = getCase(state);
  const st = computeStats(c.pts, ml);
  const idx = state.traceIndex;
  const x0Raw = c.pts[0];
  const x0C = st.Xc[0];
  const x0S = st.X[0];
  const x0T = st.Xtilde[0];
  const x0R = st.Xrec[0];

  const r = st.S[0][1];
  const l1 = st.eig.l1;
  const l2 = st.eig.l2;
  const p1 = st.eig.p1;
  const p2 = st.eig.p2;

  const meanStr = '(' + fmt(st.mu[0]) + ', ' + fmt(st.mu[1]) + ')';
  const stdStr = '(' + fmt(st.sd[0]) + ', ' + fmt(st.sd[1]) + ')';
  const zeroMean = '(0, 0)';
  const unitStd = '(1, 1)';
  const rStr = fmt(r, 4);
  const p1Str = '(' + fmt(p1[0], 4) + ', ' + fmt(p1[1], 4) + ')';

  let plot2d;
  let matrixView;
  let tiles;
  let formula;
  let summary;
  let changes;

  if (idx === 0) {
    plot2d = {
      title: '(a) 원자료 X_raw · 공부시간(x₁)과 시험점수(x₂)',
      xLabel: 'x₁ (공부시간 [h])',
      yLabel: 'x₂ (시험점수) · 검정: 원자료 N=' + st.N,
      xDomain: c.rawXDom,
      yDomain: c.rawYDom,
      points: c.pts.map(([x1, x2], i) => ({ x: x1, y: x2, r: i === 0 ? 5.5 : 3.5, cls: i === 0 ? 'fig-accent' : 'fig-ink' })),
    };
    matrixView = {
      id: 'stats',
      title: '원자료 요약 [평균, 표준편차]',
      data: [[Number(st.mu[0].toFixed(2)), Number(st.sd[0].toFixed(2))], [Number(st.mu[1].toFixed(2)), Number(st.sd[1].toFixed(2))]],
    };
    tiles = [
      { id: 'mean', label: '현재 평균 (x₁, x₂)', val: meanStr },
      { id: 'std', label: '현재 표준편차 (σ₁, σ₂)', val: stdStr },
      { id: 'p1Angle', label: '첫 축 각도 (현재)', val: '미계산' },
      { id: 'pt1', label: '1번 학생 좌표', val: '(' + fmt(x0Raw[0]) + ', ' + fmt(x0Raw[1]) + ')' },
    ];
    formula = '\\boldsymbol{\\mu}=\\begin{bmatrix}' + fmt(st.mu[0]) + '\\\\' + fmt(st.mu[1]) + '\\end{bmatrix},\\quad \\boldsymbol{\\sigma}=\\begin{bmatrix}' + fmt(st.sd[0]) + '\\\\' + fmt(st.sd[1]) + '\\end{bmatrix}';
    summary = '원자료에서는 시험점수 축 표준편차(' + fmt(st.sd[1]) + ')가 공부시간(' + fmt(st.sd[0]) + ')보다 약 ' + fmt(st.sd[1] / st.sd[0]) + '배 커요. 파란 점은 1번 학생이에요.';
    changes = [
      { id: 'mu', label: '평균 μ', before: meanStr, after: meanStr, frozen: true },
      { id: 'sd', label: '표준편차 σ', before: stdStr, after: stdStr, frozen: true },
    ];
  } else if (idx === 1) {
    const Sc = st.covOf(st.Xc);
    const eigC = st.eigenOf(Sc);
    plot2d = {
      title: '(b) S1 중심화 · 원점 이동, 시험점수 축이 여전히 훨씬 김',
      xLabel: 'x₁ − μ₁',
      yLabel: 'x₂ − μ₂ · 평균 (0, 0), 표준편차는 불변',
      xDomain: c.cXDom,
      yDomain: c.cYDom,
      hline: { y: 0, cls: 'fig-muted' },
      vline: { x: 0, cls: 'fig-muted' },
      points: st.Xc.map(([x1, x2], i) => ({ x: x1, y: x2, r: i === 0 ? 5.5 : 3.5, cls: i === 0 ? 'fig-accent' : 'fig-ink' })),
    };
    matrixView = {
      id: 'covc',
      title: '중심화 공분산 S_c = (1/N)X_c X_cᵀ',
      data: [[Number(Sc[0][0].toFixed(2)), Number(Sc[0][1].toFixed(2))], [Number(Sc[1][0].toFixed(2)), Number(Sc[1][1].toFixed(2))]],
    };
    tiles = [
      { id: 'mean', label: '현재 평균 (x₁, x₂)', val: zeroMean },
      { id: 'std', label: '현재 표준편차 (σ₁, σ₂)', val: stdStr },
      { id: 'p1Angle', label: 'S_c 기준 p₁ 각도', val: fmt(eigC.angleDeg, 1) + '°' },
      { id: 'pt1', label: '1번 학생 (중심화)', val: '(' + fmt(x0C[0]) + ', ' + fmt(x0C[1]) + ')' },
    ];
    formula = '\\mathbf{x}_{n,c}=\\mathbf{x}_n-\\boldsymbol{\\mu},\\quad \\mathbf{S}_c=\\begin{bmatrix}' + fmt(Sc[0][0]) + '&' + fmt(Sc[0][1]) + '\\\\' + fmt(Sc[1][0]) + '&' + fmt(Sc[1][1]) + '\\end{bmatrix}';
    summary = 'S1 중심화로 평균은 (0, 0)이 되었지만 표준편차는 ' + stdStr + '로 그대로예요. 이 상태로 PCA를 하면 점수 축이 분산을 지배해 p₁이 ' + fmt(eigC.angleDeg, 1) + '°로 기울어요.';
    changes = [
      { id: 'mu', label: '평균 μ', before: meanStr, after: zeroMean, frozen: false },
      { id: 'sd', label: '표준편차 σ', before: stdStr, after: stdStr, frozen: true },
      { id: 'corr', label: '상관계수 r', before: rStr, after: rStr, frozen: true },
    ];
  } else if (idx === 2) {
    plot2d = {
      title: '(c) S2 표준화 · 두 축 모두 평균 0, 분산 1 (무차원)',
      xLabel: '(x₁ − μ₁)/σ₁',
      yLabel: '(x₂ − μ₂)/σ₂ · 단위 제거 완료',
      xDomain: c.zDom,
      yDomain: c.zDom,
      hline: { y: 0, cls: 'fig-muted' },
      vline: { x: 0, cls: 'fig-muted' },
      points: st.X.map(([x1, x2], i) => ({ x: x1, y: x2, r: i === 0 ? 5.5 : 3.5, cls: i === 0 ? 'fig-accent' : 'fig-ink' })),
    };
    matrixView = {
      id: 'covs',
      title: '표준화 공분산 S = (1/N)X Xᵀ',
      data: [[Number(st.S[0][0].toFixed(4)), Number(st.S[0][1].toFixed(4))], [Number(st.S[1][0].toFixed(4)), Number(st.S[1][1].toFixed(4))]],
    };
    tiles = [
      { id: 'mean', label: '현재 평균 (x₁, x₂)', val: zeroMean },
      { id: 'std', label: '현재 표준편차 (σ₁, σ₂)', val: unitStd },
      { id: 'p1Angle', label: '상관계수 r (=S₁₂)', val: rStr },
      { id: 'pt1', label: '1번 학생 (표준화)', val: '(' + fmt(x0S[0]) + ', ' + fmt(x0S[1]) + ')' },
    ];
    formula = 'x_{n,d}\\leftarrow\\frac{x_{n,d}-\\mu_d}{\\sigma_d},\\quad \\mathbf{S}=\\begin{bmatrix}1&' + rStr + '\\\\' + rStr + '&1\\end{bmatrix}';
    summary = 'S2 표준화로 두 축의 표준편차가 모두 1이 되었어요. 평균 (0, 0)과 상관계수 r=' + rStr + '은 변하지 않고, 공분산 S는 대각이 모두 1인 대칭행렬이 돼요.';
    changes = [
      { id: 'mu', label: '평균 μ', before: zeroMean, after: zeroMean, frozen: true },
      { id: 'sd', label: '표준편차 σ', before: stdStr, after: unitStd, frozen: false },
      { id: 'corr', label: '상관계수 r', before: rStr, after: rStr, frozen: true },
    ];
  } else if (idx === 3) {
    const v1 = [2 * Math.sqrt(l1) * p1[0], 2 * Math.sqrt(l1) * p1[1]];
    const v2 = [2 * Math.sqrt(l2) * p2[0], 2 * Math.sqrt(l2) * p2[1]];
    plot2d = {
      title: '(d) S3 고유벡터 · 화살표 길이 2√λᵢ (파랑 p₁, 빨강 p₂)',
      xLabel: 'x₁ (표준화)',
      yLabel: 'x₂ · λ₁=' + fmt(l1, 4) + ' (45°), λ₂=' + fmt(l2, 4) + ' (−45°, p₁에 직교)',
      xDomain: c.zDom,
      yDomain: c.zDom,
      hline: { y: 0, cls: 'fig-muted' },
      vline: { x: 0, cls: 'fig-muted' },
      points: st.X.map(([x1, x2]) => ({ x: x1, y: x2, r: 3.5, cls: 'fig-ink' })),
      vectors: [
        { x0: 0, y0: 0, x1: v1[0], y1: v1[1], cls: 'fig-accent' },
        { x0: 0, y0: 0, x1: v2[0], y1: v2[1], cls: 'fig-danger' },
      ],
    };
    matrixView = {
      id: 'eigmat',
      title: '고유벡터 행렬 P = [p₁, p₂]',
      data: [[Number(p1[0].toFixed(4)), Number(p2[0].toFixed(4))], [Number(p1[1].toFixed(4)), Number(p2[1].toFixed(4))]],
    };
    tiles = [
      { id: 'mean', label: '고윳값 λ₁ (1+r)', val: fmt(l1, 4) },
      { id: 'std', label: '고윳값 λ₂ (1−r)', val: fmt(l2, 4) },
      { id: 'p1Angle', label: '첫 고유벡터 p₁ 각도', val: fmt(st.eig.angleDeg, 1) + '°' },
      { id: 'pt1', label: '화살표 길이 2√λ₁', val: fmt(2 * Math.sqrt(l1), 2) },
    ];
    formula = '\\mathbf{S}\\mathbf{p}_1=' + fmt(l1, 4) + '\\mathbf{p}_1,\\quad \\mathbf{p}_1=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\1\\end{bmatrix}\\;(45^\\circ),\\quad \\lambda_1+\\lambda_2=2';
    summary = '표준화 점 X는 그대로 두고 S의 고윳값·고유벡터를 구했어요. 대각이 모두 1이고 양의 상관(r=' + rStr + '>0)이므로 p₁은 정확히 45°이고, 파란 화살표(2√λ₁=' + fmt(2 * Math.sqrt(l1)) + ')가 가장 크게 퍼진 방향을 가리켜요.';
    changes = [
      { id: 'data', label: '표준화 자료 X', before: '고정 (평균 0, 분산 1)', after: '고정 (평균 0, 분산 1)', frozen: true },
      { id: 'eig', label: '주성분 축 p₁, λ₁', before: '미계산', after: p1Str + ', λ₁=' + fmt(l1, 4), frozen: false },
    ];
  } else if (idx === 4) {
    const seg = 2.2;
    plot2d = {
      title: '(e) S4 투영 (M=1) · 45° 주성분 직선 위의 투영점 X̃',
      xLabel: 'x₁ (표준화)',
      yLabel: 'x₂ · 회색: 표준화 점, 파랑: 투영점 X̃=BZ',
      xDomain: c.zDom,
      yDomain: c.zDom,
      curves: [{ points: [[-seg * p1[0], -seg * p1[1]], [seg * p1[0], seg * p1[1]]], cls: 'fig-ink' }],
      points: [
        ...st.X.map(([x1, x2]) => ({ x: x1, y: x2, r: 3, cls: 'fig-muted' })),
        ...st.Xtilde.map(([x1, x2], i) => ({ x: x1, y: x2, r: i === 0 ? 5.5 : 3.5, cls: i === 0 ? 'fig-danger' : 'fig-accent' })),
      ],
    };
    matrixView = {
      id: 'proj1',
      title: '1번 학생 S4 [표준화 x, 투영 x̃]',
      data: [[Number(x0S[0].toFixed(3)), Number(x0T[0].toFixed(3))], [Number(x0S[1].toFixed(3)), Number(x0T[1].toFixed(3))]],
    };
    tiles = [
      { id: 'mean', label: '압축 차원 M / D', val: '1 / 2' },
      { id: 'std', label: '1번 코드 z₁ = p₁ᵀx₁', val: fmt(st.codes[0], 3) },
      { id: 'p1Angle', label: '보존 분산 비율', val: fmt((l1 / (l1 + l2)) * 100, 1) + '%' },
      { id: 'pt1', label: '1번 투영점 x̃₁', val: '(' + fmt(x0T[0]) + ', ' + fmt(x0T[1]) + ')' },
    ];
    formula =
      '\\begin{aligned}z_1&=\\tfrac{1}{\\sqrt2}(' + fmt(x0S[0]) + ')+\\tfrac{1}{\\sqrt2}(' + fmt(x0S[1]) + ')=' + fmt(st.codes[0], 3) + '\\\\' +
      '\\tilde{\\mathbf{x}}_1&=z_1\\mathbf{p}_1=(' + fmt(x0T[0]) + ',\\,' + fmt(x0T[1]) + ')^\\top\\end{aligned}';
    summary = 'S3에서 찾은 주성분 축 B=[p₁]은 고정하고 모든 점을 1차원 코드 Z=BᵀX로 압축한 뒤 직선 위 점 X̃=BZ로 내렸어요. p₂ 방향 잔차(λ₂=' + fmt(l2, 4) + ')만 버려졌어요.';
    changes = [
      { id: 'basis', label: '주성분 축 B = [p₁]', before: p1Str, after: p1Str, frozen: true },
      { id: 'proj', label: '1번 학생 좌표', before: '(' + fmt(x0S[0]) + ', ' + fmt(x0S[1]) + ')', after: '(' + fmt(x0T[0]) + ', ' + fmt(x0T[1]) + ')', frozen: false },
    ];
  } else {
    plot2d = {
      title: '(f) S5 역변환 (Undo) · 원래 단위로 복원한 직선 위 점',
      xLabel: 'x₁ (공부시간 [h])',
      yLabel: 'x₂ (시험점수) · 회색: 원자료, 파랑: 복원 X_rec',
      xDomain: c.rawXDom,
      yDomain: c.rawYDom,
      points: [
        ...c.pts.map(([x1, x2]) => ({ x: x1, y: x2, r: 3.2, cls: 'fig-muted' })),
        ...st.Xrec.map(([x1, x2], i) => ({ x: x1, y: x2, r: i === 0 ? 5.5 : 3.5, cls: i === 0 ? 'fig-danger' : 'fig-accent' })),
      ],
    };
    matrixView = {
      id: 'rec1',
      title: '1번 학생 S5 [원자료, 복원 X_rec]',
      data: [[Number(x0Raw[0].toFixed(2)), Number(x0R[0].toFixed(2))], [Number(x0Raw[1].toFixed(2)), Number(x0R[1].toFixed(2))]],
    };
    tiles = [
      { id: 'mean', label: '복원 평균 (x₁, x₂)', val: meanStr },
      { id: 'std', label: '1번 학생 원자료', val: '(' + fmt(x0Raw[0]) + ', ' + fmt(x0Raw[1]) + ')' },
      { id: 'p1Angle', label: '1번 학생 복원값', val: '(' + fmt(x0R[0]) + ', ' + fmt(x0R[1]) + ')' },
      { id: 'pt1', label: '1번 코드 z₁ (고정)', val: fmt(st.codes[0], 3) },
    ];
    formula = '\\begin{aligned}\\text{1번 학생 }d=1:&\\;(' + fmt(x0T[0]) + ')\\cdot' + fmt(st.sd[0]) + '+' + fmt(st.mu[0]) + '=' + fmt(x0R[0]) + '\\\\d=2:&\\;(' + fmt(x0T[1]) + ')\\cdot' + fmt(st.sd[1]) + '+' + fmt(st.mu[1]) + '=' + fmt(x0R[1]) + '\\end{aligned}';
    summary = '1차원 코드 Z는 유지한 채 각 축에 표준편차 σ_d를 곱하고 평균 μ_d를 더해 원래 단위로 되돌렸어요. 1번 학생 (' + fmt(x0Raw[0]) + ', ' + fmt(x0Raw[1]) + ')이 (' + fmt(x0R[0]) + ', ' + fmt(x0R[1]) + ')으로 복원돼요.';
    changes = [
      { id: 'code', label: '1차원 코드 z₁', before: fmt(st.codes[0], 3), after: fmt(st.codes[0], 3), frozen: true },
      { id: 'coord', label: '1번 학생 좌표 (원래 단위)', before: '(' + fmt(x0T[0]) + ', ' + fmt(x0T[1]) + ')', after: '(' + fmt(x0R[0]) + ', ' + fmt(x0R[1]) + ')', frozen: false },
    ];
  }

  return { tiles, formula, summary, stage: { plot2d, matrixView }, changes };
}

function evalBreaker(state, ml) {
  const c = getCase(state);
  const st = computeStats(c.pts, ml);
  const doCenter = state.conds.center !== false;
  const doStd = state.conds.standardize !== false;

  const working = c.pts.map(([x1, x2]) => {
    const a1 = doCenter ? x1 - st.mu[0] : x1;
    const a2 = doCenter ? x2 - st.mu[1] : x2;
    return [doStd ? a1 / st.sd[0] : a1, doStd ? a2 / st.sd[1] : a2];
  });

  const N = working.length;
  let m1 = 0;
  let m2 = 0;
  for (let i = 0; i < N; i++) {
    m1 += working[i][0];
    m2 += working[i][1];
  }
  m1 /= N;
  m2 /= N;

  const S = st.covOf(working);
  const rawS22 = st.covOf(c.pts)[1][1];
  const eig = st.eigenOf(S);
  const ratio = S[1][1] / S[0][0];
  const l1Share = (eig.l1 / (eig.l1 + eig.l2)) * 100;

  const meanZero = doCenter;
  const diagUnit = doCenter && doStd;
  const is45 = doCenter && doStd;

  const eqChain = [
    {
      lhs: '\\frac{1}{N}\\sum_{n=1}^{N}\\mathbf{x}_n\\,',
      rel: '=',
      rhs: '\\mathbf{0}',
      valid: meanZero,
      brokenRel: '\\neq',
      brokenReason: 'S1 중심화를 끄면 현재 평균 μ_now가 (' + fmt(m1) + ', ' + fmt(m2) + ')ᵀ로 남아요. 이때 (1/N)XXᵀ에 μ_now μ_nowᵀ가 더해져 순수 퍼짐(공분산)이 아니게 돼요.',
    },
    {
      lhs: '(S_{11},\\,S_{22})\\,',
      rel: '=',
      rhs: '(1,\\,1)',
      valid: diagUnit,
      brokenRel: '\\neq',
      brokenReason: doCenter
        ? 'S2 표준화를 끄면 (S₁₁, S₂₂)=(' + fmt(S[0][0]) + ', ' + fmt(S[1][1]) + ')로 시험점수 분산이 공부시간의 ' + fmt(ratio, 1) + '배가 돼요.'
        : 'S1 중심화가 빠져 제곱평균에 평균 제곱(' + fmt(m1 * m1) + ', ' + fmt(m2 * m2) + ')이 섞여 (S₁₁, S₂₂)=(' + fmt(S[0][0]) + ', ' + fmt(S[1][1]) + ')가 돼요.',
    },
    {
      lhs: '\\mathbf{p}_1\\,',
      rel: '=',
      rhs: '\\tfrac{1}{\\sqrt2}(1,1)^\\top\\;(45^\\circ)',
      valid: is45,
      brokenRel: '\\neq',
      brokenReason: !doCenter
        ? '평균 벡터 μ_now가 지배해 p₁ 각도가 ' + fmt(eig.angleDeg, 1) + '°(원점→μ_now 방향)로 끌려가요.'
        : '점수 축 분산이 ' + fmt(ratio, 1) + '배 커서 p₁이 공부시간 비중 ' + fmt(eig.p1[0], 3) + ', 점수 비중 ' + fmt(eig.p1[1], 3) + '(' + fmt(eig.angleDeg, 1) + '°)으로 기울어요.',
    },
  ];

  const branchTree = [
    {
      label: '정상: S1 중심화 + S2 표준화',
      detail: '평균 (0,0), 대각 (S₁₁, S₂₂)=(1,1)이고 양의 상관(r>0)이므로 두 축이 공정하게 비교되어 p₁이 정확히 45°에 놓여요.',
      active: doCenter && doStd,
    },
    {
      label: '실패 분기 1: S2 표준화 생략 (단위 지배)',
      detail: '점수 표준편차가 ' + fmt(st.sd[1] / st.sd[0]) + '배 커서 S₂₂가 S₁₁을 압도해요. p₁이 약 81°(점수 축)로 기울어요.',
      active: doCenter && !doStd,
    },
    {
      label: '실패 분기 2: S1 중심화 생략 (스케일 평균 편향)',
      detail: 'S2 나눗셈만 적용돼 (1/N)XXᵀ = S + μ_now μ_nowᵀ (μ_now=(μ₁/σ₁, μ₂/σ₂)ᵀ)가 되므로, 원점에서 μ_now를 향하는 방향으로 p₁이 끌려가요.',
      active: !doCenter && doStd,
    },
    {
      label: '실패 분기 3: S1·S2 모두 생략 (원자료 2차 모멘트)',
      detail: '큰 평균과 큰 단위가 겹쳐 원자료 제곱평균의 S₂₂=' + fmt(rawS22) + '가 전체를 삼키고 p₁이 원점→원자료 평균 μ 방향으로 쏠려요.',
      active: !doCenter && !doStd,
    },
  ];

  let counterexample = null;
  if (!doCenter || !doStd) {
    if (doCenter && !doStd) {
      counterexample = {
        title: '최소 반례: 단위만 5배 다른 4점 (S2 생략)',
        matrixTex: '\\begin{aligned}\\mathbf{S}_c&=\\begin{bmatrix}1&4\\\\4&25\\end{bmatrix}\\\\&(\\sigma_1=1,\\;\\sigma_2=5)\\end{aligned}',
        checkTex: '\\begin{aligned}\\mathbf{p}_1&\\approx(0.16,\\,0.99)^\\top\\;(80.8^\\circ)\\neq 45^\\circ\\\\S_{22}/S_{11}&=25\\end{aligned}',
        takeaway: '같은 상관 r=0.8이라도 단위(표준편차)를 맞추지 않으면 큰 단위 축이 첫 주성분을 거의 독점해요.',
      };
    } else if (!doCenter && doStd) {
      counterexample = {
        title: '최소 반례: 평균을 빼지 않고 σ로만 나눈 4점 (S1 생략)',
        matrixTex: '\\begin{aligned}\\mathbf{S}+\\boldsymbol{\\mu}_{\\mathrm{now}}\\boldsymbol{\\mu}_{\\mathrm{now}}^\\top&=\\begin{bmatrix}26&50.8\\\\50.8&101\\end{bmatrix}\\\\\\boldsymbol{\\mu}_{\\mathrm{now}}&=(5/1,\\,50/5)^\\top=(5,10)^\\top\\end{aligned}',
        checkTex: '\\begin{aligned}\\mathbf{p}_1&\\approx 63.2^\\circ\\approx\\arctan(10/5)=63.4^\\circ\\\\&(S_{11},S_{22})=(26,101)\\neq(1,1)\\end{aligned}',
        takeaway: '표준편차로 나누더라도 평균을 빼지 않으면 스케일된 평균 μ_now=(5,10)ᵀ 방향이 공분산을 압도해요.',
      };
    } else {
      counterexample = {
        title: '최소 반례: S1·S2를 모두 생략한 4점 (원자료 2차 모멘트)',
        matrixTex: '\\begin{aligned}\\mathbf{S}_c+\\boldsymbol{\\mu}\\boldsymbol{\\mu}^\\top&=\\begin{bmatrix}26&254\\\\254&2525\\end{bmatrix}\\\\\\boldsymbol{\\mu}&=(5,50)^\\top\\end{aligned}',
        checkTex: '\\begin{aligned}\\mu_2^2&=2500\\gg \\sigma_2^2=25\\\\\\mathbf{p}_1&\\approx 84.3^\\circ\\;(\\boldsymbol{\\mu}\\text{ 방향})\\end{aligned}',
        takeaway: '중심화와 표준화를 모두 생략하면 원자료 평균 μ=(5,50)ᵀ 방향이 첫 고유벡터를 완전히 지배해요.',
      };
    }
  }

  // Build plot2d with normalized scale view so vector direction is clearly readable
  const xs = working.map(p => p[0]);
  const ys = working.map(p => p[1]);
  const minX = Math.min(0, ...xs);
  const maxX = Math.max(0, ...xs);
  const minY = Math.min(0, ...ys);
  const maxY = Math.max(0, ...ys);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const padX = spanX * 0.2;
  const padY = spanY * 0.2;
  const arrowLenX = spanX * 0.42;
  const arrowLenY = spanY * 0.42;
  const scaleV = Math.min(arrowLenX / Math.max(Math.abs(eig.p1[0]), 0.15), arrowLenY / Math.max(Math.abs(eig.p1[1]), 0.15));

  return {
    tiles: [
      { id: 'p1Angle', label: '첫 고유벡터 p₁ 각도', val: fmt(eig.angleDeg, 1) + '°' },
      { id: 'sRatio', label: '대각 분산비 S₂₂/S₁₁', val: fmt(ratio, 2) },
      { id: 'l1Share', label: 'λ₁ 비중 (λ₁/tr)', val: fmt(l1Share, 1) + '%' },
      { id: 'meanNorm', label: '평균 크기 ‖μ_now‖', val: fmt(Math.hypot(m1, m2), 2) },
    ],
    formula:
      '\\begin{aligned}\\mathbf{S}_{\\mathrm{now}}&=\\begin{bmatrix}' + fmt(S[0][0]) + '&' + fmt(S[0][1]) + '\\\\' + fmt(S[1][0]) + '&' + fmt(S[1][1]) + '\\end{bmatrix}\\\\' +
      '\\mathbf{p}_1&=(' + fmt(eig.p1[0], 3) + ',\\,' + fmt(eig.p1[1], 3) + ')^\\top\\;(' + fmt(eig.angleDeg, 1) + '^\\circ)\\end{aligned}',
    summary: (doCenter && doStd)
      ? 'S1과 S2를 모두 적용해 S₁₁=S₂₂=1이고, 첫 주성분 p₁이 정확히 45°에서 두 변수의 공통 변동(' + fmt(l1Share, 1) + '%)을 잡아요.'
      : '전처리를 끄자 첫 고유벡터 p₁이 ' + fmt(eig.angleDeg, 1) + '°로 기울고 대각비 S₂₂/S₁₁이 ' + fmt(ratio, 2) + '로 무너졌어요.',
    eqChain,
    branchTree,
    counterexample,
    stage: {
      plot2d: {
        title: '현재 전처리 행렬의 데이터와 첫 고유벡터 p₁ (' + fmt(eig.angleDeg, 1) + '°)',
        xLabel: doStd ? 'x₁ (표준편차 나눔)' : 'x₁ (원래 시간 단위)',
        yLabel: (doStd ? 'x₂ (표준편차 나눔)' : 'x₂ (원래 점수 단위)') + ' · 파랑 p₁, 회색 45° 기준',
        xDomain: [minX - padX, maxX + padX],
        yDomain: [minY - padY, maxY + padY],
        hline: { y: 0, cls: 'fig-muted' },
        vline: { x: 0, cls: 'fig-muted' },
        points: working.map(([x1, x2]) => ({ x: x1, y: x2, r: 3.5, cls: 'fig-ink' })),
        vectors: [
          { x0: 0, y0: 0, x1: eig.p1[0] * scaleV, y1: eig.p1[1] * scaleV, cls: is45 ? 'fig-accent' : 'fig-danger' },
        ],
      },
      matrixView: {
        id: 's_now',
        title: '계산된 (1/N)XXᵀ',
        data: [[Number(S[0][0].toFixed(2)), Number(S[0][1].toFixed(2))], [Number(S[1][0].toFixed(2)), Number(S[1][1].toFixed(2))]],
      },
    },
  };
}

function evalDerive(state, ml) {
  const c = getCase(state);
  const st = computeStats(c.pts, ml);
  const p1 = st.eig.p1;
  const x0S = st.X[0];
  const x0T = st.Xtilde[0];
  const seg = 2.2;

  return {
    tiles: [
      { id: 'dimX', label: '자료 X 크기', val: '2 × ' + st.N },
      { id: 'dimB', label: '기저 B 크기 (M=1)', val: '2 × 1' },
      { id: 'z0', label: '1번 코드 z₁', val: fmt(st.codes[0], 3) },
      { id: 'rec0', label: '1번 S5 복원', val: '(' + fmt(st.Xrec[0][0]) + ', ' + fmt(st.Xrec[0][1]) + ')' },
    ],
    formula:
      '\\mathbf{Z}=\\mathbf{B}^\\top\\mathbf{X}\\in\\mathbb{R}^{1\\times ' + st.N + '},\\quad ' +
      '\\tilde{\\mathbf{X}}=\\mathbf{B}\\mathbf{Z},\\quad x_{\\mathrm{rec},d}=\\sigma_d\\tilde{x}_d+\\mu_d',
    summary:
      '1번 학생의 표준화 좌표 (' + fmt(x0S[0]) + ', ' + fmt(x0S[1]) + ')를 p₁에 투영하면 (' + fmt(x0T[0]) + ', ' + fmt(x0T[1]) + ')이고, S5 역변환 뒤 (' +
      fmt(st.Xrec[0][0]) + ', ' + fmt(st.Xrec[0][1]) + ')가 돼요. 작업대에서 인코더·디코더·역변환 순서를 조립해 보세요.',
    stage: {
      plot2d: {
        title: '표준화 공간의 S4 투영 · 1번 학생(빨강)과 주성분 직선 p₁',
        xLabel: 'x₁ (표준화)',
        yLabel: 'x₂ · 회색: 표준화 점, 파랑: 투영점, 빨강: 1번 학생',
        xDomain: c.zDom,
        yDomain: c.zDom,
        curves: [
          { points: [[-seg * p1[0], -seg * p1[1]], [seg * p1[0], seg * p1[1]]], cls: 'fig-ink' },
        ],
        dashedCurves: [
          { points: [x0S, x0T], cls: 'fig-danger' },
        ],
        points: [
          ...st.X.map(([x1, x2]) => ({ x: x1, y: x2, r: 3, cls: 'fig-muted' })),
          ...st.Xtilde.map(([x1, x2]) => ({ x: x1, y: x2, r: 3.5, cls: 'fig-accent' })),
          { x: x0S[0], y: x0S[1], r: 5.5, cls: 'fig-danger' },
        ],
      },
      matrixView: {
        id: 'cov_derive',
        title: '표준화 공분산 S',
        data: [[Number(st.S[0][0].toFixed(4)), Number(st.S[0][1].toFixed(4))], [Number(st.S[1][0].toFixed(4)), Number(st.S[1][1].toFixed(4))]],
      },
    },
  };
}

module.exports = {
  id: 'ta1207-pca-s1-s5',
  title: 'PCA 알고리즘 S1–S5와 표준화',
  archetype: 'trace',
  cases: [
    { id: 'ta50', label: CASES.ta50.label },
    { id: 'toy4', label: CASES.toy4.label },
  ],
  modes: [
    {
      key: 'trace',
      label: 'S1–S5 추적 (p.7–12)',
      archetype: 'trace',
      traceSteps: [
        { id: 'raw', label: '원자료 X_raw (p.7)' },
        { id: 's1', label: 'S1 중심화 (p.7)' },
        { id: 's2', label: 'S2 표준화 (p.7)' },
        { id: 's3', label: 'S3 고유벡터 (p.9)' },
        { id: 's4', label: 'S4 투영 M=1 (p.12)' },
        { id: 's5', label: 'S5 역변환 Undo (p.12)' },
      ],
      predict: {
        prompt: 'S1 중심화만 마친 상태와 S2 표준화까지 마친 S3 상태를 비교하면, 첫 고유벡터 p₁의 각도는 어떻게 바뀔까요?',
        options: [
          { id: 'deg45', label: '점수 축(약 81°)에서 정확히 45°로 바뀌어요', correct: true },
          { id: 'same', label: '약 81° 그대로 유지돼요', correct: false },
          { id: 'zero', label: '0°(공부시간 축)으로 바뀌어요', correct: false },
        ],
        answerId: 'deg45',
        explain: 'S2 표준화로 두 축의 분산이 모두 1이 되어 S=[[1, r], [r, 1]]이 되므로, r>0일 때 첫 고유벡터가 정확히 45°로 정렬돼요.',
        check: { before: { traceIndex: 1 }, after: { traceIndex: 3 }, tiles: ['p1Angle'] },
      },
    },
    {
      key: 'break',
      label: '전처리 깨기',
      archetype: 'breaker',
      predict: {
        prompt: 'S2 표준편차 나누기는 유지하고 S1 중심화(평균 빼기)만 끄면, 첫 고유벡터 p₁은 어디를 향할까요?',
        options: [
          { id: 'meanDir', label: '원점에서 스케일된 평균 μ_now=(μ₁/σ₁, μ₂/σ₂)ᵀ 방향(4명 약 63°, 50명 약 57°)으로 끌려가요', correct: true },
          { id: 'still45', label: '표준편차로 나눴으므로 여전히 45°를 유지해요', correct: false },
        ],
        answerId: 'meanDir',
        explain: 'S1을 생략하면 (1/N)XXᵀ = S + μ_now μ_nowᵀ가 되어 데이터 퍼짐보다 평균 제곱항이 훨씬 커지므로 p₁이 μ_now 방향(4명 사례 약 63.2°)으로 쏠려요.',
        check: { before: { conds: { center: true, standardize: true } }, after: { conds: { center: false, standardize: true } }, tiles: ['p1Angle', 'meanNorm'] },
      },
    },
    {
      key: 'derive',
      label: 'S4–S5 조립',
      archetype: 'workbench',
      workbench,
    },
  ],
  conds: [
    { key: 'center', mode: 'break', label: 'S1 중심화 유지 (끄면: 평균 μ 빼기 생략)', def: true },
    { key: 'standardize', mode: 'break', label: 'S2 표준화 유지 (끄면: 표준편차 σ 나누기 생략)', def: true },
  ],
  evaluate(state, ml) {
    if (state.mode === 'trace') return evalTrace(state, ml);
    if (state.mode === 'break') return evalBreaker(state, ml);
    return evalDerive(state, ml);
  },
};
