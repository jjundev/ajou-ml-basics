// 1207 TA Practice PCA Drill #1 (pp. 10-11) & Drill #3 (pp. 18-19):
// Optimal projection coordinate, direction sweep, V(b) = lambda1 cos^2 + lambda2 sin^2, and V + J = tr(S).
const TA_PTS_RAW = [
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

function standardize(pts) {
  const N = pts.length;
  let m1 = 0;
  let m2 = 0;
  for (let i = 0; i < N; i++) {
    m1 += pts[i][0];
    m2 += pts[i][1];
  }
  m1 /= N;
  m2 /= N;
  let v1 = 0;
  let v2 = 0;
  for (let i = 0; i < N; i++) {
    v1 += (pts[i][0] - m1) ** 2;
    v2 += (pts[i][1] - m2) ** 2;
  }
  const s1 = Math.sqrt(v1 / N);
  const s2 = Math.sqrt(v2 / N);
  return pts.map(([a, b]) => [(a - m1) / s1, (b - m2) / s2]);
}

const TA_STD = standardize(TA_PTS_RAW);
const P1 = [Math.SQRT1_2, Math.SQRT1_2];
const P2 = [Math.SQRT1_2, -Math.SQRT1_2];

const CASES = {
  toy4: {
    id: 'toy4',
    label: '암산용 4점 (λ₁=4, λ₂=1, tr=5)',
    pts: [[2, 2], [-2, -2], [1, -1], [-1, 1]],
    S: [[2.5, 1.5], [1.5, 2.5]],
    l1: 4,
    l2: 1,
    tr: 5,
    focus: [1, -1],
    yMaxSweep: 5.8,
    errMax: 7.0,
  },
  ta50: {
    id: 'ta50',
    label: '조교 실습 50명 (seed=7, 표준화 후)',
    pts: TA_STD,
    S: (() => {
      const N = TA_STD.length;
      let s11 = 0;
      let s12 = 0;
      let s22 = 0;
      for (let i = 0; i < N; i++) {
        s11 += TA_STD[i][0] * TA_STD[i][0];
        s12 += TA_STD[i][0] * TA_STD[i][1];
        s22 += TA_STD[i][1] * TA_STD[i][1];
      }
      return [[s11 / N, s12 / N], [s12 / N, s22 / N]];
    })(),
    l1: null,
    l2: null,
    tr: 2,
    focus: TA_STD[11], // argmax |p2^T x|, exact Slide 18 point
    yMaxSweep: 2.55,
    errMax: 5.2,
  },
};
CASES.ta50.l1 = 1 + CASES.ta50.S[0][1];
CASES.ta50.l2 = 1 - CASES.ta50.S[0][1];

function getCase(state) {
  return CASES[state.caseId] || CASES.ta50;
}

function fmt(v, digits = 2) {
  if (Math.abs(v) < 1e-10) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return Number(v.toFixed(digits)).toString();
}

function fmtSigned(v, digits = 2) {
  const clean = Math.abs(v) < 1e-10 ? 0 : v;
  return (clean >= 0 ? '+' : '') + fmt(clean, digits);
}

function quadForm(S, b, ml) {
  const Sb = [S[0][0] * b[0] + S[0][1] * b[1], S[1][0] * b[0] + S[1][1] * b[1]];
  return ml.dot(b, Sb);
}

function meanResidualSq(pts, b, zOffset) {
  const N = pts.length;
  let total = 0;
  for (let i = 0; i < N; i++) {
    const x = pts[i];
    const z = b[0] * x[0] + b[1] * x[1] + zOffset;
    const rx = x[0] - z * b[0];
    const ry = x[1] - z * b[1];
    total += rx * rx + ry * ry;
  }
  return total / N;
}

function workbench(state, ml) {
  const c = getCase(state);
  const x = c.focus;
  const zOpt = ml.dot(P1, x);
  const perpSq = (x[0] - zOpt * P1[0]) ** 2 + (x[1] - zOpt * P1[1]) ** 2;

  return {
    problemCue:
      '고정된 중심화 데이터 X(공분산 S=(1/N)∑x_n x_nᵀ, tr(S)=' + fmt(c.tr) + ', 최대 고윳값 λ₁=' + fmt(c.l1, 4) + '의 단위 고유벡터 p₁=(1/√2)(1,1)ᵀ, λ₂=' + fmt(c.l2, 4) +
      ')가 주어졌어요. 투영 분산은 V(b)=(1/N)∑z_n²=bᵀSb, 잔차 오차는 J(b)=(1/N)∑‖x_n−x̃_n‖²이에요. 지금 찾을 대상은 1차원 투영 좌표 z와 최적 단위 방향 b(‖b‖=1)이고, 풀이에 쓰는 도구는 직교 조건 bᵀ(x−zb)=0과 피타고라스 분해예요.',
    setupSlots: {
      templateTex: '\\tilde{\\mathbf{x}}_n=\\slot{0}\\mathbf{x}_n,\\quad \\|\\mathbf{x}_n\\|^2=\\|\\tilde{\\mathbf{x}}_n\\|^2+\\slot{1}',
      readyNote: '단위방향 b로의 투영점은 bbᵀx_n이고, 직각삼각형의 빗변 제곱은 투영 제곱과 잔차 제곱의 합이에요.',
      slots: [
        {
          id: 'projMat',
          label: '투영 행렬 (2×2)',
          def: null,
          options: [
            { id: 'outer', label: '외적 bbᵀ (2×2 행렬)', tex: '\\mathbf{b}\\mathbf{b}^\\top', valid: true },
            {
              id: 'inner',
              label: '내적 bᵀb (스칼라 1)',
              tex: '\\mathbf{b}^\\top\\mathbf{b}',
              valid: false,
              conflictTex: '(\\mathbf{b}^\\top\\mathbf{b})\\mathbf{x}_n=1\\cdot\\mathbf{x}_n=\\mathbf{x}_n',
              conflictReason: 'bᵀb는 스칼라 1이라 x_n을 전혀 직선 위로 내리지 못해요. 스칼라 좌표 (bᵀx_n)에 방향 b를 곱한 (bbᵀ)x_n이 투영점이에요.',
            },
          ],
        },
        {
          id: 'resSq',
          label: '남은 잔차 항',
          def: null,
          options: [
            { id: 'sq', label: '잔차 길이의 제곱', tex: '\\|\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n\\|^2', valid: true },
            {
              id: 'nosq',
              label: '제곱 없는 잔차 길이',
              tex: '\\|\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n\\|',
              valid: false,
              conflictTex: fmt(x[0] * x[0] + x[1] * x[1]) + '\\neq ' + fmt(zOpt * zOpt) + '+' + fmt(Math.sqrt(perpSq)),
              conflictReason: '피타고라스 정리 a²+b²=c²에서는 세 항 모두 길이의 제곱이어야 등호가 맞아요.',
            },
          ],
        },
      ],
    },
    decisionSteps: [
      {
        id: 'optz',
        goal: '최적 좌표 z = bᵀx 유도',
        prompt: '단위방향 b(bᵀb=1)를 고정하고 E(z) = ‖x−zb‖² = ‖x‖² − 2zbᵀx + z²을 최소화하려면 z를 어떻게 정할까요?',
        choices: [
          {
            id: 'derivz',
            label: 'z에 대한 포물선을 미분해 dE/dz = −2bᵀx + 2z = 0으로 두어 z = bᵀx를 얻어요',
            valid: true,
            resultTex: '\\begin{aligned}\\frac{d}{dz}\\|\\mathbf{x}-z\\mathbf{b}\\|^2&=-2\\mathbf{b}^\\top\\mathbf{x}+2z=0\\\\z&=\\mathbf{b}^\\top\\mathbf{x}\\;(\\text{직교투영})\\end{aligned}',
            why: 'bᵀb=1이므로 z²의 계수가 1인 아래로 볼록한 포물선이 돼요. 꼭짓점 z=bᵀx에서 잔차 x−zb가 b와 정확히 수직이에요.',
          },
          {
            id: 'normx',
            label: '좌표 z를 데이터 길이 ‖x‖로 두어요',
            valid: false,
            conflictTex: '\\|\\mathbf{x}-\\|\\mathbf{x}\\|\\mathbf{b}\\|^2\\ge \\|\\mathbf{x}-(\\mathbf{b}^\\top\\mathbf{x})\\mathbf{b}\\|^2',
            conflictReason: '‖x‖는 b와 x 사이의 각도를 무시한 크기라 직선 위 가장 가까운 점이 아니에요.',
          },
        ],
      },
      {
        id: 'pythag',
        goal: '교차항 소거와 피타고라스',
        prompt: '‖x_n‖² = ‖x̃_n + (x_n−x̃_n)‖²을 전개할 때 교차항 2x̃_nᵀ(x_n−x̃_n)이 0이 되는 이유는 무엇일까요?',
        choices: [
          {
            id: 'orth',
            label: 'x̃_n = (bᵀx_n)b이고 bᵀb=1이므로 bᵀ(x_n−x̃_n) = bᵀx_n − bᵀx_n = 0이 돼요',
            valid: true,
            resultTex: '\\begin{aligned}\\tilde{\\mathbf{x}}_n^\\top(\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n)&=z_n(\\mathbf{b}^\\top\\mathbf{x}_n-z_n\\underbrace{\\mathbf{b}^\\top\\mathbf{b}}_{1})\\\\&=z_n(z_n-z_n)=0\\end{aligned}',
            why: '투영점 x̃_n은 직선 방향, 잔차 x_n−x̃_n은 직선에 수직이라 내적이 0이에요. 그래서 ‖x_n‖² = ‖x̃_n‖² + ‖x_n−x̃_n‖²가 정확히 성립해요.',
          },
          {
            id: 'avgZero',
            label: '한 점에서는 0이 아니지만 N개 평균을 내면 상쇄돼요',
            valid: false,
            conflictTex: '\\mathbf{b}^\\top(\\mathbf{x}_n-z_n\\mathbf{b})=0\\;(\\text{모든 }n\\text{마다})',
            conflictReason: '평균이 아니라 각 데이터 점 n 하나하나에서 이미 직각삼각형이 성립해 교차항이 정확히 0이에요.',
          },
        ],
      },
      {
        id: 'equiv',
        goal: '분산 최대 = 잔차 최소',
        prompt: '피타고라스 식을 N개 점에 대해 평균 내면 왜 argmax V(b)와 argmin J(b)가 같아질까요?',
        choices: [
          {
            id: 'constSum',
            label: '좌변 평균 tr(S)=(1/N)∑‖x_n‖²=' + fmt(c.tr) + '이 상수이고 ‖x̃_n‖²=z_n² (z_n 평균 0)이라 V(b)+J(b)=tr(S)에서 argmax V = argmin J가 돼요',
            valid: true,
            resultTex:
              '\\begin{aligned}\\operatorname{tr}(\\mathbf{S})&=\\tfrac{1}{N}\\textstyle\\sum\\|\\mathbf{x}_n\\|^2=' + fmt(c.tr) + '\\\\' +
              '&=V(\\mathbf{b})+J(\\mathbf{b})\\\\' +
              '\\arg\\max V&=\\arg\\min J=\\pm\\mathbf{p}_1\\end{aligned}',
            why: '중심화 공분산 S=(1/N)∑x_n x_nᵀ의 대각합 tr(S)는 (1/N)∑‖x_n‖²으로 b에 무관한 상수예요. 직교투영에서 ‖x̃_n‖²=z_n²‖b‖²=z_n²이고 z_n의 평균이 0이므로 첫 항이 V(b), 둘째 항이 J(b)가 되어 V+J=tr(S)가 성립하고, V(b)≤λ₁(λ₁>λ₂)과 합치면 최적 축이 ±p₁이에요.',
          },
          {
            id: 'bothZero',
            label: '최적 방향 p₁에서는 분산 V와 잔차 J가 모두 0이 돼요',
            valid: false,
            conflictTex: 'V(\\mathbf{p}_1)=' + fmt(c.l1, 4) + ',\\;J(\\mathbf{p}_1)=' + fmt(c.l2, 4) + '>0',
            conflictReason: 'p₁에서는 V가 최댓값 λ₁=' + fmt(c.l1, 4) + ', J가 최솟값 λ₂=' + fmt(c.l2, 4) + '이 돼요. 둘의 합은 항상 tr(S)=' + fmt(c.tr) + '이에요.',
          },
        ],
      },
    ],
    verifyNote:
      '\\begin{aligned}z_{\\mathrm{opt}}&=\\mathbf{p}_1^\\top\\mathbf{x}=' + fmt(zOpt, 4) + ',\\;\\|\\mathbf{x}_\\perp\\|^2=' + fmt(perpSq, 4) + '\\\\' +
      'V(\\mathbf{p}_1)+J(\\mathbf{p}_1)&=' + fmt(c.l1, 4) + '+' + fmt(c.l2, 4) + '=' + fmt(c.tr) + '=\\operatorname{tr}(\\mathbf{S})\\end{aligned}',
  };
}

function evalSweep(state, ml) {
  const c = getCase(state);
  const thetaDeg = state.params.theta;
  const theta = (thetaDeg * Math.PI) / 180;
  const b = [Math.cos(theta), Math.sin(theta)];
  const phiDeg = thetaDeg - 45;
  const phi = (phiDeg * Math.PI) / 180;
  const cos2 = Math.cos(phi) ** 2;
  const sin2 = Math.sin(phi) ** 2;

  const V = quadForm(c.S, b, ml);
  const J = meanResidualSq(c.pts, b, 0);
  const Vformula = c.l1 * cos2 + c.l2 * sin2;
  const total = V + J;

  const vCurve = [];
  const jCurve = [];
  for (let deg = 0; deg <= 180; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const u = [Math.cos(rad), Math.sin(rad)];
    const vVal = quadForm(c.S, u, ml);
    vCurve.push([deg, vVal]);
    jCurve.push([deg, c.tr - vVal]);
  }

  const refAngles = [0, 30, 45, 90, 135];
  const refTable = refAngles.map(deg => {
    const rad = (deg * Math.PI) / 180;
    const u = [Math.cos(rad), Math.sin(rad)];
    const vVal = quadForm(c.S, u, ml);
    return [deg + '°', Number(vVal.toFixed(2)), Number((c.tr - vVal).toFixed(2))];
  });

  const isMaxV = Math.abs(V - c.l1) < 1e-6;
  const isMinJ = Math.abs(J - c.l2) < 1e-6;

  return {
    tiles: [
      { id: 'V', label: '투영 분산 V(θ)', val: fmt(V, 4) },
      { id: 'J', label: '잔차 오차 J(θ)', val: fmt(J, 4) },
      { id: 'sum', label: '합 V + J (= tr(S))', val: fmt(total, 4) },
      { id: 'cos2', label: 'p₁ 비중 cos²φ', val: fmt(cos2, 3) },
    ],
    formula:
      '\\begin{aligned}\\mathbf{b}&=\\cos\\phi\\,\\mathbf{p}_1+\\sin\\phi\\,\\mathbf{p}_2\\\\' +
      'V(\\theta)&=\\lambda_1\\cos^2\\phi+\\lambda_2\\sin^2\\phi\\le\\lambda_1\\\\' +
      'V(' + thetaDeg + '^\\circ)&=' + fmt(c.l1, 4) + '\\cdot' + fmt(cos2, 3) + '+' + fmt(c.l2, 4) + '\\cdot' + fmt(sin2, 3) + '=' + fmt(Vformula, 4) + '\\\\' +
      'V+J&=' + fmt(V, 4) + '+' + fmt(J, 4) + '=' + fmt(total, 4) + '=\\operatorname{tr}(\\mathbf{S})\\end{aligned}',
    summary:
      'θ=' + thetaDeg + '°(첫 고유벡터 p₁=45° 기준 각도 차 φ=θ−45°=' + phiDeg + '°)에서 투영 분산 V(θ)=bᵀSb=' + fmt(V, 4) + ', 잔차 오차 J(θ)=(1/N)∑‖x_n−x̃_n‖²=' + fmt(J, 4) +
      '이에요. b를 고유기저로 펼치면 V는 λ₁, λ₂의 가중평균이고, V+J는 항상 tr(S)=' + fmt(c.tr) + '에 고정돼요.',
    invariants: [
      { id: 'trSum', label: '피타고라스 합 V(θ) + J(θ) = tr(S) 일정', ok: Math.abs(total - c.tr) < 1e-6 },
      { id: 'weightOne', label: '가중평균 비중 cos²φ + sin²φ = 1', ok: Math.abs(cos2 + sin2 - 1) < 1e-9 },
    ],
    targets: [
      { id: 'maxV', label: '최대 분산 V = λ₁ 도달 (θ = 45°)', achieved: isMaxV },
      { id: 'minJ', label: '최소 잔차 J = λ₂ 도달 (θ = 45°)', achieved: isMinJ },
    ],
    stage: {
      plot2d: {
        title: '방향각 θ 스윕 · 파랑 V(θ), 빨강 J(θ), 검정 점선 V+J=tr(S)',
        xLabel: '방향각 θ [°] (실습 비교각 0, 30, 45, 90, 135°)',
        yLabel: '값 · 파랑 V(θ)=bᵀSb, 빨강 J(θ), 점선 tr(S)=' + fmt(c.tr),
        xDomain: [0, 180],
        yDomain: [0, c.yMaxSweep],
        hline: [
          { y: c.tr, cls: 'fig-ink' },
          { y: c.l1, cls: 'fig-muted' },
        ],
        vline: { x: 45, cls: 'fig-muted' },
        curves: [
          { points: vCurve, cls: 'fig-accent' },
          { points: jCurve, cls: 'fig-danger' },
        ],
        points: [
          ...refAngles.map(deg => {
            const rad = (deg * Math.PI) / 180;
            const u = [Math.cos(rad), Math.sin(rad)];
            return { x: deg, y: quadForm(c.S, u, ml), r: 3.5, cls: 'fig-ink' };
          }),
          { x: thetaDeg, y: V, r: 6, cls: 'fig-accent' },
          { x: thetaDeg, y: J, r: 6, cls: 'fig-danger' },
        ],
      },
      matrixView: {
        id: 'angles',
        title: '실습 5개 각도 [θ, V, J]',
        data: refTable,
      },
    },
  };
}

function evalCoord(state, ml) {
  const c = getCase(state);
  const x = c.focus;
  const dz = state.params.dz;
  const zOpt = ml.dot(P1, x);
  const z = zOpt + dz;
  const cand = [z * P1[0], z * P1[1]];
  const optPt = [zOpt * P1[0], zOpt * P1[1]];
  const res = [x[0] - cand[0], x[1] - cand[1]];
  const err = res[0] * res[0] + res[1] * res[1];
  const minErr = (x[0] - optPt[0]) ** 2 + (x[1] - optPt[1]) ** 2;
  const dotRes = P1[0] * res[0] + P1[1] * res[1]; // equals -dz

  const curve = [];
  for (let i = 0; i <= 80; i++) {
    const d = -2 + (4 * i) / 80;
    const zVal = zOpt + d;
    curve.push([zVal, minErr + d * d]);
  }

  const isOrtho = Math.abs(dotRes) < 1e-6;
  const isMin = Math.abs(err - minErr) < 1e-6;

  return {
    tiles: [
      { id: 'zCur', label: '현재 후보 좌표 z', val: fmt(z, 4) },
      { id: 'err', label: '제곱오차 ‖x − zb‖²', val: fmt(err, 4) },
      { id: 'dot', label: '잔차 내적 bᵀ(x−zb)', val: fmt(dotRes, 4) },
      { id: 'minErr', label: '최소 오차 ‖x_⊥‖²', val: fmt(minErr, 4) },
    ],
    formula:
      '\\begin{aligned}\\mathbf{x}-z\\mathbf{b}&=\\mathbf{x}_\\perp-(z-z_{\\mathrm{opt}})\\mathbf{b}\\;(\\mathbf{x}_\\perp\\perp\\mathbf{b})\\\\' +
      '\\|\\mathbf{x}-z\\mathbf{b}\\|^2&=\\underbrace{' + fmt(minErr, 4) + '}_{\\|\\mathbf{x}_\\perp\\|^2}+(\\underbrace{' + fmt(dz, 2) + '}_{z-\\mathbf{b}^\\top\\mathbf{x}})^2=' + fmt(err, 4) + '\\\\' +
      '\\mathbf{b}^\\top(\\mathbf{x}-z\\mathbf{b})&=' + fmt(dotRes, 4) + '\\end{aligned}',
    summary:
      'x_⊥ = x − z_opt·b는 직선에 수직인 최소 잔차 벡터예요. x_⊥⊥b와 ‖b‖=1 덕분에 제곱오차는 수직 성분 길이의 제곱 ‖x_⊥‖²=' + fmt(minErr, 4) + '에 (Δz)²=' + fmt(dz * dz, 4) + '가 더해지는 포물선이 돼요.',
    invariants: [
      { id: 'pythZ', label: '포물선 분해 ‖x−zb‖² = ‖x_⊥‖² + (Δz)²', ok: Math.abs(err - (minErr + dz * dz)) < 1e-9 },
      { id: 'perpConst', label: '직선까지의 수직 거리 제곱 ‖x_⊥‖² 불변', ok: minErr > 0 },
    ],
    targets: [
      { id: 'orthoZero', label: '직교 조건 bᵀ(x−zb) = 0 달성', achieved: isOrtho },
      { id: 'minHit', label: '포물선 꼭짓점 (최소 오차) 도달', achieved: isMin },
    ],
    stage: {
      plot2d: {
        title: '좌표 z에 따른 제곱오차 포물선 · 꼭짓점 z_opt = bᵀx',
        xLabel: '후보 좌표 z (빨강 점선: 직교투영 z_opt=' + fmt(zOpt, 3) + ')',
        yLabel: '제곱오차 ‖x − zb‖² · 파랑 점: 현재 후보, 회색 점: ±1.2',
        xDomain: [zOpt - 2.15, zOpt + 2.15],
        yDomain: [0, c.errMax],
        vline: { x: zOpt, cls: 'fig-danger' },
        hline: { y: minErr, cls: 'fig-muted' },
        curves: [{ points: curve, cls: 'fig-ink' }],
        points: [
          { x: zOpt - 1.2, y: minErr + 1.44, r: 4, cls: 'fig-muted' },
          { x: zOpt + 1.2, y: minErr + 1.44, r: 4, cls: 'fig-muted' },
          { x: zOpt, y: minErr, r: 5, cls: 'fig-danger' },
          { x: z, y: err, r: 6.5, cls: 'fig-accent' },
        ],
      },
      matrixView: {
        id: 'vec3',
        title: '좌표 비교 [원래 x, 후보 zb, 잔차]',
        data: [
          [Number(x[0].toFixed(3)), Number(cand[0].toFixed(3)), Number(res[0].toFixed(3))],
          [Number(x[1].toFixed(3)), Number(cand[1].toFixed(3)), Number(res[1].toFixed(3))],
        ],
      },
    },
  };
}

function evalBreaker(state, ml) {
  const c = getCase(state);
  const unit = state.conds.unit !== false;
  const ortho = state.conds.ortho !== false;

  const scale = unit ? 1 : 2;
  const b = [scale * P1[0], scale * P1[1]];
  const zOffset = ortho ? 0 : 1;

  // For each x_n, candidate code z_n = b^T x_n + zOffset, approx x_tilde = z_n * b
  const N = c.pts.length;
  let sumProjSq = 0;
  let sumResSq = 0;
  let sumCross = 0;
  for (let i = 0; i < N; i++) {
    const x = c.pts[i];
    const z = b[0] * x[0] + b[1] * x[1] + zOffset;
    const tx = z * b[0];
    const ty = z * b[1];
    const rx = x[0] - tx;
    const ry = x[1] - ty;
    sumProjSq += tx * tx + ty * ty;
    sumResSq += rx * rx + ry * ry;
    sumCross += 2 * (tx * rx + ty * ry);
  }
  const Vquad = quadForm(c.S, b, ml); // b^T S b = scale^2 * l1
  const projMean = sumProjSq / N;
  const J = sumResSq / N;
  const crossMean = sumCross / N;
  const sumVJ = projMean + J;

  const eqChain = [
    {
      lhs: '\\mathbf{b}^\\top\\mathbf{S}\\mathbf{b}\\,',
      rel: '=',
      rhs: '\\lambda_1=' + fmt(c.l1, 4),
      valid: unit,
      brokenRel: '\\neq',
      brokenReason: '방향벡터 길이를 2로 늘리면 bᵀSb = 4λ₁ = ' + fmt(Vquad, 4) + ' > λ₁(' + fmt(c.l1, 4) + ')로 상한을 4배 초과해요.',
    },
    {
      lhs: '\\frac{2}{N}\\sum \\tilde{\\mathbf{x}}_n^\\top(\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n)\\,',
      rel: '=',
      rhs: '0',
      valid: unit && ortho,
      brokenRel: '\\neq',
      brokenReason: (!unit && !ortho)
        ? '‖b‖=2와 z=bᵀx+1이 겹쳐 x̃_n=(4p₁ᵀx_n+2)p₁이 되므로 교차항 평균이 ' + fmt(crossMean, 2) + '로 크게 어긋나요.'
        : !unit
          ? '‖b‖=2이면 x̃_n=(bᵀx_n)b=4(p₁ᵀx_n)p₁로 지나치게 길어져 잔차가 뒤로 꺾여 교차항 평균이 ' + fmt(crossMean, 2) + '이 돼요.'
          : '비직교 좌표 z=bᵀx+1에서 2x̃_nᵀ(x_n−x̃_n)=−2bᵀx_n−2이고, 중심화 평균이 −2가 되어 교차항이 살아남아요.',
    },
    {
      lhs: 'V_{\\mathrm{proj}}+J\\,',
      rel: '=',
      rhs: '\\operatorname{tr}(\\mathbf{S})=' + fmt(c.tr),
      valid: unit && ortho,
      brokenRel: '\\neq',
      brokenReason: 'V_proj=(1/N)∑‖x̃_n‖²=' + fmt(projMean, 2) + ', J=' + fmt(J, 2) + '이고 tr(S)=V_proj+J+교차항(' + fmt(crossMean, 2) + ')이므로 이항하면 V_proj+J=' + fmt(sumVJ, 2) + ' ≠ tr(S)=' + fmt(c.tr) + '예요.',
    },
  ];

  const branchTree = [
    {
      label: '정상: 단위벡터 ‖b‖=1 + 직교좌표 z=bᵀx',
      detail: '교차항이 0이고 V_proj=(1/N)∑‖x̃_n‖²이 V=bᵀSb와 같아져 bᵀSb=λ₁과 V+J=tr(S)가 모두 성립해요.',
      active: unit && ortho,
    },
    {
      label: '실패 분기 1: 단위 길이 위반 (b = 2p₁)',
      detail: '상한(bᵀSb=4λ₁>λ₁)과 피타고라스(x̃=4(p₁ᵀx)p₁ 과도 투영)가 함께 깨져요.',
      active: !unit && ortho,
    },
    {
      label: '실패 분기 2: 직교좌표 위반 (z = bᵀx + 1)',
      detail: '‖b‖=1이라 bᵀSb=λ₁은 유지되지만 교차항 평균 −2가 남아 V_proj+J = tr(S)+2로 피타고라스가 깨져요.',
      active: unit && !ortho,
    },
    {
      label: '실패 분기 3: 두 전제 동시 위반',
      detail: '길이 2배 왜곡과 좌표 이동(+1)이 겹쳐 상한과 피타고라스 분해가 모두 깨져요.',
      active: !unit && !ortho,
    },
  ];

  let counterexample = null;
  if (!unit || !ortho) {
    if (!unit) {
      counterexample = {
        title: '최소 반례: 단위벡터를 2배 늘린 b = 2p₁',
        matrixTex: '\\mathbf{b}=2\\mathbf{p}_1\\;(\\|\\mathbf{b}\\|^2=4),\\quad \\lambda_1=' + fmt(c.l1, 4),
        checkTex: '\\begin{aligned}\\mathbf{b}^\\top\\mathbf{S}\\mathbf{b}&=4\\lambda_1=' + fmt(Vquad, 4) + '>\\lambda_1\\\\V_{\\mathrm{proj}}+J&=' + fmt(sumVJ, 2) + '\\neq' + fmt(c.tr) + '=\\operatorname{tr}(\\mathbf{S})\\end{aligned}',
        takeaway: '길이를 1로 묶지 않으면 방향을 바꾸지 않고도 이차형식을 4배로 키울 수 있고 bbᵀ도 직교투영이 아니게 돼요.',
      };
    } else {
      counterexample = {
        title: '최소 반례: 비직교 좌표 z = bᵀx + 1 (암산 4점의 x=(1, −1)ᵀ)',
        matrixTex: '\\mathbf{x}=(1,-1)^\\top,\\;\\mathbf{b}=\\mathbf{p}_1,\\;z_{\\mathrm{opt}}=0\\to z=1',
        checkTex: '\\begin{aligned}\\|\\tilde{\\mathbf{x}}\\|^2+\\|\\mathbf{x}-\\tilde{\\mathbf{x}}\\|^2&=1+3=4\\neq 2=\\|\\mathbf{x}\\|^2\\\\2\\tilde{\\mathbf{x}}^\\top(\\mathbf{x}-\\tilde{\\mathbf{x}})&=-2\\;(\\text{중심화 평균도 }-2)\\end{aligned}',
        takeaway: '이 점(z_opt=0)에서 피타고라스 합이 2만큼 틀어지고, 중심화 데이터 전체 평균에서도 tr(S)=V_proj+J−2 이항으로 V_proj+J=tr(S)+2가 돼요.',
      };
    }
  }

  // Plot focus point, line spanned by p1, candidate approx point, and residual segment
  const x = c.focus;
  const zFocus = b[0] * x[0] + b[1] * x[1] + zOffset;
  const tx = zFocus * b[0];
  const ty = zFocus * b[1];
  const lim = Math.max(2.6, Math.abs(tx) + 0.8, Math.abs(ty) + 0.8);

  return {
    tiles: [
      { id: 'vquad', label: '이차형식 bᵀSb', val: fmt(Vquad, 2) },
      { id: 'projMean', label: '투영 제곱평균 V_proj', val: fmt(projMean, 2) },
      { id: 'jMean', label: '잔차 오차 J', val: fmt(J, 2) },
      { id: 'cross', label: '교차항 평균', val: fmt(crossMean, 2) },
    ],
    formula:
      '\\begin{aligned}V_{\\mathrm{proj}}&=\\tfrac{1}{N}\\textstyle\\sum\\|\\tilde{\\mathbf{x}}_n\\|^2=' + fmt(projMean, 2) + '\\\\' +
      'V_{\\mathrm{proj}}+J+\\text{교차항}&=' + fmt(projMean, 2) + '+' + fmt(J, 2) + fmtSigned(crossMean, 2) + '=' + fmt(projMean + J + crossMean, 2) + '\\end{aligned}',
    summary: (unit && ortho)
      ? '단위길이(‖b‖=1)와 직교좌표(z=bᵀx)가 모두 켜져 V_proj=(1/N)∑‖x̃_n‖²가 V=bᵀSb와 같고 교차항이 0이라 V+J=tr(S)=' + fmt(c.tr) + '이 정확히 맞아요.'
      : '전제를 끄자 교차항 평균이 ' + fmt(crossMean, 2) + '로 살아나 V_proj+J=' + fmt(sumVJ, 2) + '이 tr(S)=' + fmt(c.tr) + '과 어긋났어요.',
    eqChain,
    branchTree,
    counterexample,
    stage: {
      plot2d: {
        title: '대표점 x(검정)와 현재 근사점 x̃(파랑) · 잔차(빨강 점선)',
        xLabel: 'x₁',
        yLabel: 'x₂ · 직선 p₁ 위 근사점과 직각 여부 확인',
        xDomain: [-lim, lim],
        yDomain: [-lim, lim],
        curves: [{ points: [[-lim * P1[0], -lim * P1[1]], [lim * P1[0], lim * P1[1]]], cls: 'fig-muted' }],
        dashedCurves: [{ points: [x, [tx, ty]], cls: unit && ortho ? 'fig-accent' : 'fig-danger' }],
        vectors: [{ x0: 0, y0: 0, x1: tx, y1: ty, cls: 'fig-accent' }],
        points: [
          ...c.pts.map(([a, d]) => ({ x: a, y: d, r: 3, cls: 'fig-muted' })),
          { x: x[0], y: x[1], r: 5.5, cls: 'fig-ink' },
          { x: tx, y: ty, r: 5.5, cls: unit && ortho ? 'fig-accent' : 'fig-danger' },
        ],
      },
      matrixView: {
        id: 'pyth_mat',
        title: '항별 분해 [투영, 잔차, 교차항]',
        data: [[Number(projMean.toFixed(2)), Number(J.toFixed(2)), Number(crossMean.toFixed(2))]],
      },
    },
  };
}

function evalDerive(state, ml) {
  const c = getCase(state);
  const x = c.focus;
  const zOpt = ml.dot(P1, x);
  const optPt = [zOpt * P1[0], zOpt * P1[1]];
  const lim = c.id === 'toy4' ? 2.5 : 2.3;

  return {
    tiles: [
      { id: 'l1', label: '최대 분산 λ₁', val: fmt(c.l1, 4) },
      { id: 'l2', label: '최소 잔차 λ₂', val: fmt(c.l2, 4) },
      { id: 'tr', label: '전체 분산 tr(S)', val: fmt(c.tr, 2) },
      { id: 'zopt', label: '대표점 z_opt', val: fmt(zOpt, 4) },
    ],
    formula:
      '\\begin{aligned}\\|\\mathbf{x}_n\\|^2&=\\|\\tilde{\\mathbf{x}}_n\\|^2+\\|\\mathbf{x}_n-\\tilde{\\mathbf{x}}_n\\|^2\\\\' +
      '\\operatorname{tr}(\\mathbf{S})&=V(\\mathbf{b})+J(\\mathbf{b})=' + fmt(c.tr) + '\\end{aligned}',
    summary:
      '대표점 x=(' + fmt(x[0], 2) + ', ' + fmt(x[1], 2) + ')ᵀ에서 p₁ 직선으로 수선을 내리면 직각삼각형이 만들어져요. 가운데 작업대에서 최적 좌표와 분산-잔차 등가를 유도해 보세요.',
    stage: {
      plot2d: {
        title: '직교투영 직각삼각형 · 원점–투영점(파랑)–데이터점(검정)',
        xLabel: 'x₁',
        yLabel: 'x₂ · 빨강 점선: 직교 잔차 x − (bᵀx)b',
        xDomain: [-lim, lim],
        yDomain: [-lim, lim],
        curves: [{ points: [[-lim * P1[0], -lim * P1[1]], [lim * P1[0], lim * P1[1]]], cls: 'fig-ink' }],
        dashedCurves: [{ points: [x, optPt], cls: 'fig-danger' }],
        vectors: [{ x0: 0, y0: 0, x1: optPt[0], y1: optPt[1], cls: 'fig-accent' }],
        points: [
          ...c.pts.map(([a, d]) => ({ x: a, y: d, r: 3, cls: 'fig-muted' })),
          { x: x[0], y: x[1], r: 5.5, cls: 'fig-ink' },
          { x: optPt[0], y: optPt[1], r: 5.5, cls: 'fig-danger' },
        ],
      },
      matrixView: {
        id: 'cov_proj',
        title: '공분산 행렬 S',
        data: [[Number(c.S[0][0].toFixed(4)), Number(c.S[0][1].toFixed(4))], [Number(c.S[1][0].toFixed(4)), Number(c.S[1][1].toFixed(4))]],
      },
    },
  };
}

module.exports = {
  id: 'ta1207-pca-proj-var-err',
  title: '투영 최적좌표와 분산-잔차 등가',
  archetype: 'tuner',
  cases: [
    { id: 'ta50', label: CASES.ta50.label },
    { id: 'toy4', label: CASES.toy4.label },
  ],
  modes: [
    {
      key: 'sweep',
      label: '각도 스윕 (p.10–11, 19)',
      archetype: 'tuner',
      predict: {
        prompt: '방향각 θ를 0°에서 첫 고유벡터 방향인 45°로 돌리면, 투영 분산 V와 합 V+J는 어떻게 될까요?',
        options: [
          { id: 'vup', label: 'V는 λ₁까지 커지고 J는 λ₂까지 줄지만, 합 V+J는 tr(S)로 일정해요', correct: true },
          { id: 'bothup', label: 'V와 J가 함께 커져 합 V+J도 커져요', correct: false },
          { id: 'const', label: '단위벡터이므로 모든 각도에서 V와 J가 일정해요', correct: false },
        ],
        answerId: 'vup',
        explain: '피타고라스 정리에 따라 V(θ)+J(θ)=tr(S)는 각도와 무관한 상수예요. θ=45°에서 V는 최댓값 λ₁, J는 최솟값 λ₂에 동시에 도달해요.',
        check: { before: { params: { theta: 0 } }, after: { params: { theta: 45 } }, tiles: ['V', 'J', 'sum'] },
      },
    },
    {
      key: 'coord',
      label: '최적 좌표 (p.18)',
      archetype: 'tuner',
      predict: {
        prompt: '직선 위 후보 좌표 z를 z_opt − 1.2에서 직교투영 z_opt = bᵀx로 옮기면 제곱오차 ‖x − zb‖²은 얼마나 줄까요?',
        options: [
          { id: 'drop', label: '(1.2)² = 1.44만큼 줄어 최소 수직오차 ‖x_⊥‖²에 도달해요', correct: true },
          { id: 'zero', label: '오차가 0까지 완전히 사라져요', correct: false },
          { id: 'same', label: '같은 직선 위의 점이므로 오차가 변하지 않아요', correct: false },
        ],
        answerId: 'drop',
        explain: '‖x − zb‖² = ‖x_⊥‖² + (z − z_opt)²이므로 Δz를 −1.2에서 0으로 옮기면 (Δz)² = 1.44가 정확히 사라져 최솟값에 도달해요.',
        check: { before: { params: { dz: -1.2 } }, after: { params: { dz: 0 } }, tiles: ['err', 'dot'] },
      },
    },
    {
      key: 'break',
      label: '전제 깨기',
      archetype: 'breaker',
      predict: {
        prompt: '단위벡터는 유지한 채 직교좌표 대신 z = bᵀx + 1을 쓰면 투영 제곱평균 V_proj=(1/N)∑‖x̃_n‖²과 잔차 J의 합은 어떻게 될까요?',
        options: [
          { id: 'broken', label: '교차항 평균이 −2가 되어 V_proj + J = tr(S) + 2로 등호가 깨져요', correct: true },
          { id: 'hold', label: '직선 위 점이므로 V_proj + J = tr(S)가 그대로 성립해요', correct: false },
        ],
        answerId: 'broken',
        explain: 'z = bᵀx + 1이면 2x̃_nᵀ(x_n−x̃_n) = −2bᵀx_n − 2이고, 중심화 데이터(평균 0)에서 전체 평균이 −2가 돼요. tr(S) = V_proj + J − 2를 이항하면 V_proj + J = tr(S) + 2로 어긋나요.',
        check: { before: { conds: { unit: true, ortho: true } }, after: { conds: { unit: true, ortho: false } }, tiles: ['projMean', 'jMean', 'cross'] },
      },
    },
    {
      key: 'derive',
      label: '등가 유도',
      archetype: 'workbench',
      workbench,
    },
  ],
  params: [
    { key: 'theta', mode: 'sweep', label: '방향각 θ [°]', min: 0, max: 180, step: 5, def: 0 },
    { key: 'dz', mode: 'coord', label: '최적좌표 이탈 Δz (= z − z_opt)', min: -2, max: 2, step: 0.2, def: -1.2 },
  ],
  conds: [
    { key: 'unit', mode: 'break', label: '단위벡터 ‖b‖=1 유지 (끄면: 2p₁ 사용)', def: true },
    { key: 'ortho', mode: 'break', label: '직교좌표 z=bᵀx 유지 (끄면: z=bᵀx+1 이동)', def: true },
  ],
  evaluate(state, ml) {
    if (state.mode === 'sweep') return evalSweep(state, ml);
    if (state.mode === 'coord') return evalCoord(state, ml);
    if (state.mode === 'break') return evalBreaker(state, ml);
    return evalDerive(state, ml);
  },
};
