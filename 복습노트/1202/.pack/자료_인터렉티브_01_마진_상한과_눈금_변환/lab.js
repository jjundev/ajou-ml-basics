// 1202 Hard-Margin SVM: two-point upper bound, rescaling invariance, and bias scaling breaker.

const DATA_CASES = {
  note4: {
    label: '정리노트 4점 (상한 달성)',
    pos: [
      { name: 'x₁', pt: [1, 3] },
      { name: 'x₂', pt: [3, 3] },
    ],
    neg: [
      { name: 'x₃', pt: [-1, -1] },
      { name: 'x₄', pt: [-3, -1] },
    ],
  },
  intruder: {
    label: '띠 안 침범 4점 (검산 실패)',
    pos: [
      { name: 'x₁', pt: [1, 3] },
      { name: 'x₂', pt: [4, 1] },
    ],
    neg: [
      { name: 'x₃', pt: [-1, -1] },
      { name: 'x₄', pt: [-3, -1] },
    ],
  },
};

const MISTAKES = {
  bound: [
    { title: '먼 쌍으로 상한 잡기', text: 'x₂와 x₄를 고르면 상한이 √13이 되어 √5보다 느슨해요. 가장 가까운 쌍이 가장 작은 상한을 줘요.' },
    { title: '나머지 점 검산 생략', text: '두 점 상한에 닿는 경계라도 나머지 점이 띠 안으로 들어오면 최댓값으로 확정할 수 없어요.' },
    { title: '법선 방향과 경계 방향 혼동', text: '법선 w가 차벡터 x₁-x₃과 같을 때 경계선은 두 점을 잇는 선분에 수직이에요.' },
  ],
  rescale: [
    { title: '나눗셈과 마진 축소 혼동', text: 'w와 b를 같은 양수 c로 나누면 점수 눈금만 1/c배가 되고 실제 마진 거리는 그대로예요.' },
    { title: 'Formulation 1의 r과 혼동', text: 'F1에서 r을 키우는 것은 실제 거리를 넓히는 작업이고, r로 나누는 것은 눈금만 ±1로 맞추는 작업이에요.' },
    { title: '법선 길이 증가로 오해', text: '최소 부호 점수를 1로 고정하면 법선 길이 ‖w‖가 짧아질수록 마진 1/‖w‖이 커져요.' },
  ],
  break_b: [
    { title: 'w만 나누고 b 고정', text: '편향 b를 그대로 두면 경계 g(x)=0의 절편이 배율만큼 밀려나 원래 경계에서 벗어나요.' },
    { title: '음수로 양변 나누기', text: '음수로 나누면 부등호 방향이 뒤집혀 양성과 음성 반공간이 서로 바뀌어요.' },
    { title: '점수 부호 확인 누락', text: '경계가 밀려나면 양성 점 x₁의 점수가 음수가 되어 분류 제약 자체가 깨져요.' },
  ],
};

function fmt(v, digits = 3) {
  if (!Number.isFinite(v)) return '0';
  const rounded = Math.abs(v) < 1e-10 ? 0 : v;
  const s = rounded.toFixed(digits).replace(/\.?0+$/, '');
  return s === '-0' ? '0' : s;
}

function lineSegmentInBox(w, b, target, xMin, xMax, yMin, yMax) {
  const [wx, wy] = w;
  const rhs = target - b;
  const pts = [];
  const pushUnique = (x, y) => {
    if (x < xMin - 1e-7 || x > xMax + 1e-7 || y < yMin - 1e-7 || y > yMax + 1e-7) return;
    for (const p of pts) {
      if (Math.hypot(p[0] - x, p[1] - y) < 1e-5) return;
    }
    pts.push([x, y]);
  };
  if (Math.abs(wy) > 1e-9) {
    pushUnique(xMin, (rhs - wx * xMin) / wy);
    pushUnique(xMax, (rhs - wx * xMax) / wy);
  }
  if (Math.abs(wx) > 1e-9) {
    pushUnique((rhs - wy * yMin) / wx, yMin);
    pushUnique((rhs - wy * yMax) / wx, yMax);
  }
  if (pts.length < 2) return [];
  pts.sort((a, bPt) => (a[0] !== bPt[0] ? a[0] - bPt[0] : a[1] - bPt[1]));
  return [pts[0], pts[pts.length - 1]];
}

function makeBand(w, b, marginScore, xMin, xMax, yMin, yMax) {
  if (Math.abs(w[1]) < 1e-6) return null;
  const xs = [xMin, xMax];
  const yHi = xs.map((x) => [x, (marginScore - b - w[0] * x) / w[1]]);
  const yLo = xs.map((x) => [x, (-marginScore - b - w[0] * x) / w[1]]);
  const upper = yHi[0][1] >= yLo[0][1] ? yHi : yLo;
  const lower = yHi[0][1] >= yLo[0][1] ? yLo : yHi;
  return { upper, lower, cls: 'fig-accent' };
}

function prediction(prompt, options, explain, before, after, tiles) {
  return {
    prompt,
    options: options.map((label, i) => ({ id: String(i), label, correct: i === 0 })),
    answerId: '0',
    explain,
    check: { before, after, tiles },
  };
}

module.exports = {
  id: 'svm-1202-margin-scale',
  title: 'SVM 마진 상한과 눈금 변환',
  archetype: 'tuner',
  modes: [
    {
      key: 'bound',
      label: '두 점 상한',
      archetype: 'tuner',
      predict: prediction(
        '법선 기울기 비 k를 0에서 2로 바꾸면 4점 실제 마진은 어떻게 변할까요?',
        ['1에서 √5(≈2.236)로 커져 상한에 닿아요', '√13(≈3.606)까지 커져요'],
        'k=2일 때 단위 법선 w가 가장 가까운 쌍 x₁-x₃=(2,4)ᵀ 방향과 일치해 상한 √5에 닿아요.',
        { params: { k: 0 } },
        { params: { k: 2 } },
        ['actual_margin']
      ),
    },
    {
      key: 'rescale',
      label: '눈금 바꾸기',
      archetype: 'tuner',
      predict: prediction(
        'w와 b를 함께 5로 나누면(c: 1→5) 경계에서 가장 가까운 점까지의 실제 거리는 어떻게 될까요?',
        ['√5(≈2.236)로 그대로 유지돼요', '1/5배인 0.447로 줄어들어요'],
        '최소 부호 점수가 5→1로 줄어드는 만큼 ‖w‖도 √5→1/√5로 같이 줄어 실제 거리는 변하지 않아요.',
        { params: { c: 1 } },
        { params: { c: 5 } },
        ['phys_margin']
      ),
    },
    {
      key: 'break_b',
      label: 'b 누락 반례',
      archetype: 'breaker',
      predict: prediction(
        'b는 그대로 두고 w만 5로 나누면 양성 점 x₁=(1,3)ᵀ의 부호 점수는 어떻게 될까요?',
        ['-0.6으로 음수가 되어 오분류돼요', '1로 유지돼요'],
        'w만 5로 나누면 경계 절편이 2에서 10으로 밀려나 x₁이 음성 구역에 놓여요.',
        { conds: { scale_b: true } },
        { conds: { scale_b: false } },
        ['x1_signed']
      ),
    },
  ],
  cases: [
    { id: 'note4', label: '정리노트 4점 (출발 k=0)', mode: 'bound', params: { k: 0 } },
    { id: 'note4_opt', label: '정리노트 4점 (최적 k=2)', mode: 'bound', params: { k: 2 } },
    { id: 'intruder', label: '띠 안 침범 4점 (검산 실패)', mode: 'bound', params: { k: 2 } },
    { id: 'rescale_raw', label: '원래 식 g₀ (c=1)', mode: 'rescale', params: { c: 1 } },
    { id: 'rescale_f2', label: 'Formulation 2 표준형 (c=5)', mode: 'rescale', params: { c: 5 } },
  ],
  params: [
    { key: 'k', mode: 'bound', label: '법선 기울기 비 k = w₂/w₁', min: 0, max: 4, step: 0.5, def: 0 },
    { key: 'c', mode: 'rescale', label: '나눗셈 배율 c (w/c, b/c)', min: 1, max: 6, step: 0.5, def: 1 },
  ],
  conds: [
    { key: 'scale_b', mode: 'break_b', label: '편향 b도 함께 5로 나누기 (끄면: w만 5로 나눔)', def: true },
  ],
  mistakes: MISTAKES,

  evaluate(state, ml) {
    const xDomain = [-5, 6];
    const yDomain = [-3, 5];

    if (state.mode === 'bound') {
      const ds = state.caseId === 'intruder' ? DATA_CASES.intruder : DATA_CASES.note4;
      const k = state.params.k;
      const u = [1, k];
      const uNorm = ml.norm(u);
      const w = [u[0] / uNorm, u[1] / uNorm];

      const x1 = ds.pos[0].pt;
      const x3 = ds.neg[0].pt;
      const diff = [x1[0] - x3[0], x1[1] - x3[1]];
      const pairDist = ml.norm(diff);
      const pairUb = pairDist / 2;
      const projHalf = ml.dot(w, diff) / 2;

      const posDots = ds.pos.map((d) => ml.dot(w, d.pt));
      const negDots = ds.neg.map((d) => ml.dot(w, d.pt));
      const minPos = Math.min(...posDots);
      const maxNeg = Math.max(...negDots);
      const b = -(minPos + maxNeg) / 2;
      const actualMargin = (minPos - maxNeg) / 2;

      const wNorm = ml.norm(w);
      const hitUb = Math.abs(actualMargin - pairUb) < 1e-6;
      const allPassUb =
        ds.pos.every((d) => ml.dot(w, d.pt) + b >= pairUb - 1e-6) &&
        ds.neg.every((d) => -(ml.dot(w, d.pt) + b) >= pairUb - 1e-6);

      const bdLine = lineSegmentInBox(w, b, 0, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
      const posLine = lineSegmentInBox(w, b, actualMargin, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
      const negLine = lineSegmentInBox(w, b, -actualMargin, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
      const band = makeBand(w, b, actualMargin, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);

      const midX = (x1[0] + x3[0]) / 2;
      const midY = (x1[1] + x3[1]) / 2;
      const points = [
        ...ds.pos.map((d) => ({ x: d.pt[0], y: d.pt[1], cls: 'fig-accent', r: 6 })),
        ...ds.neg.map((d) => ({ x: d.pt[0], y: d.pt[1], cls: 'fig-danger', r: 6 })),
      ];

      return {
        tiles: [
          { id: 'actual_margin', label: '4점 실제 마진 r', val: Number(actualMargin.toFixed(3)) },
          { id: 'proj_half', label: '두 점 사영 반값', val: Number(projHalf.toFixed(3)) },
          { id: 'pair_ub', label: '두 점 상한 √5', val: Number(pairUb.toFixed(3)) },
          { id: 'w_norm', label: '단위 법선 길이', val: Number(wNorm.toFixed(3)) },
        ],
        formula:
          `2r = ${fmt(2 * actualMargin)} \\le \\mathbf w^\\top(\\mathbf x_1-\\mathbf x_3) = ` +
          `${fmt(w[0])}\\cdot 2 + ${fmt(w[1])}\\cdot 4 = ${fmt(2 * projHalf)} \\le 2\\sqrt{5} \\approx ${fmt(pairDist)}`,
        invariants: [
          { id: 'unit_norm', label: '단위 법선 길이 ‖w‖ = 1 유지', ok: Math.abs(wNorm - 1) < 1e-9 },
          { id: 'pair_bound', label: '4점 마진 r ≤ 두 점 상한 √5', ok: actualMargin <= pairUb + 1e-9 },
        ],
        targets: [
          {
            id: 'hit_ub',
            label: '두 점 상한 √5 달성 및 4점 검산 통과',
            achieved: hitUb && allPassUb,
          },
        ],
        stage: {
          plot2d: {
            title: ds.label,
            xLabel: 'x₁',
            yLabel: 'x₂',
            xDomain,
            yDomain,
            bands: band ? [band] : [],
            curves: [
              ...(bdLine.length === 2 ? [{ points: bdLine, cls: 'fig-ink' }] : []),
            ],
            dashedCurves: [
              ...(posLine.length === 2 ? [{ points: posLine, cls: 'fig-accent' }] : []),
              ...(negLine.length === 2 ? [{ points: negLine, cls: 'fig-danger' }] : []),
              { points: [x3, x1], cls: 'fig-muted' },
            ],
            vectors: [
              { x0: midX, y0: midY, x1: midX + w[0] * 1.4, y1: midY + w[1] * 1.4, cls: 'fig-ink' },
            ],
            points,
            badges: [
              {
                text: hitUb && allPassUb ? '상한 √5 달성' : (state.caseId === 'intruder' && k === 2 ? 'x₂가 띠 안 침범' : `r = ${fmt(actualMargin)}`),
                cls: hitUb && allPassUb ? 'fig-accent' : 'fig-muted',
              },
            ],
          },
        },
        summary:
          state.caseId === 'intruder'
            ? '가장 가까운 쌍은 여전히 x₁, x₃이지만 x₂=(4,1)ᵀ가 띠 안으로 들어와 k=2에서도 상한 √5에 닿지 못해요.'
            : 'k를 돌려 법선 w를 x₁-x₃=(2,4)ᵀ 방향(k=2)에 맞추면 4점 마진이 상한 √5에 정확히 닿아요.',
      };
    }

    if (state.mode === 'rescale') {
      const ds = DATA_CASES.note4;
      const c = state.params.c;
      const w0 = [1, 2];
      const b0 = -2;
      const w = [w0[0] / c, w0[1] / c];
      const b = b0 / c;
      const wNorm = ml.norm(w);

      const signedScores = [
        ...ds.pos.map((d) => ml.dot(w, d.pt) + b),
        ...ds.neg.map((d) => -(ml.dot(w, d.pt) + b)),
      ];
      const minSigned = Math.min(...signedScores);
      const physMargin = minSigned / wNorm;
      const objVal = 0.5 * wNorm * wNorm;
      const xIntercept = -b / w[0];

      const bdLine = lineSegmentInBox(w, b, 0, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
      const posLine = lineSegmentInBox(w, b, minSigned, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
      const negLine = lineSegmentInBox(w, b, -minSigned, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
      const band = makeBand(w, b, minSigned, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);

      const points = [
        ...ds.pos.map((d) => ({ x: d.pt[0], y: d.pt[1], cls: 'fig-accent', r: 6 })),
        ...ds.neg.map((d) => ({ x: d.pt[0], y: d.pt[1], cls: 'fig-danger', r: 6 })),
      ];

      return {
        tiles: [
          { id: 'min_signed', label: '최소 부호 점수', val: Number(minSigned.toFixed(3)) },
          { id: 'w_norm', label: '법선 길이 ‖w‖', val: Number(wNorm.toFixed(3)) },
          { id: 'phys_margin', label: '실제 한쪽 마진', val: Number(physMargin.toFixed(3)) },
          { id: 'obj_val', label: '목적값 ½‖w‖²', val: Number(objVal.toFixed(3)) },
        ],
        formula:
          `\\text{한쪽 마진} = \\frac{\\text{최소 부호 점수}}{\\|\\mathbf w\\|} = ` +
          `\\frac{${fmt(minSigned)}}{${fmt(wNorm)}} = \\sqrt{5} \\approx ${fmt(physMargin)}`,
        invariants: [
          { id: 'same_boundary', label: '결정 경계 x₁절편 = 2 위치 불변', ok: Math.abs(xIntercept - 2) < 1e-9 },
          { id: 'same_margin', label: '실제 마진 거리 = √5 불변', ok: Math.abs(physMargin - Math.sqrt(5)) < 1e-9 },
        ],
        targets: [
          { id: 'f2_std', label: '최소 부호 점수 = 1 (Formulation 2 표준형)', achieved: Math.abs(minSigned - 1) < 1e-6 },
        ],
        stage: {
          plot2d: {
            title: `배율 c = ${fmt(c, 1)}로 눈금 나누기`,
            xLabel: 'x₁',
            yLabel: 'x₂',
            xDomain,
            yDomain,
            bands: band ? [band] : [],
            curves: bdLine.length === 2 ? [{ points: bdLine, cls: 'fig-ink' }] : [],
            dashedCurves: [
              ...(posLine.length === 2 ? [{ points: posLine, cls: 'fig-accent' }] : []),
              ...(negLine.length === 2 ? [{ points: negLine, cls: 'fig-danger' }] : []),
            ],
            vectors: [
              { x0: 0, y0: 1, x1: w[0], y1: 1 + w[1], cls: 'fig-ink' },
            ],
            points,
            badges: [
              {
                text: Math.abs(minSigned - 1) < 1e-6 ? 'F2 표준형 (±1)' : `눈금 ±${fmt(minSigned, 2)}`,
                cls: Math.abs(minSigned - 1) < 1e-6 ? 'fig-accent' : 'fig-muted',
              },
            ],
          },
        },
        summary: 'c를 바꿔도 결정 경계와 물리적 마진 띠는 꼼짝하지 않고, 마진 면에 붙은 점수 이름표와 법선 길이만 함께 줄어들어요.',
      };
    }

    // mode === 'break_b'
    const ds = DATA_CASES.note4;
    const scaleB = Boolean(state.conds.scale_b);
    const w = [1 / 5, 2 / 5];
    const b = scaleB ? -2 / 5 : -2;
    const x1Score = ml.dot(w, ds.pos[0].pt) + b;
    const x3Signed = -(ml.dot(w, ds.neg[0].pt) + b);
    const xIntercept = -b / w[0];

    const bdLine = lineSegmentInBox(w, b, 0, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
    const origLine = lineSegmentInBox([1, 2], -2, 0, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
    const posLine = lineSegmentInBox(w, b, 1, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);
    const negLine = lineSegmentInBox(w, b, -1, xDomain[0], xDomain[1], yDomain[0], yDomain[1]);

    const points = [
      ...ds.pos.map((d) => ({ x: d.pt[0], y: d.pt[1], cls: 'fig-accent', r: 6 })),
      ...ds.neg.map((d) => ({ x: d.pt[0], y: d.pt[1], cls: 'fig-danger', r: 6 })),
    ];

    return {
      tiles: [
        { id: 'x1_signed', label: 'x₁ 부호 점수', val: Number(x1Score.toFixed(3)) },
        { id: 'x3_signed', label: 'x₃ 부호 점수', val: Number(x3Signed.toFixed(3)) },
        { id: 'x_intercept', label: '경계 x₁절편', val: Number(xIntercept.toFixed(3)) },
        { id: 'b_val', label: '현재 편향 b', val: Number(b.toFixed(3)) },
      ],
      formula: scaleB
        ? `g''(\\mathbf x_1) = 7/5 - 2/5 = 1,\\quad x_1\\text{절편} = 2`
        : `g(\\mathbf x_1) = 7/5 - 2 = -3/5 < 0`,
      eqChain: [
        {
          lhs: 'y_1 g(\\mathbf x_1)',
          rel: '=',
          rhs: '1',
          valid: scaleB,
          brokenRel: '\\ne',
          brokenReason: 'b를 5로 나누지 않아 상수항이 -2로 남고 g(x₁) = 7/5 - 2 = -3/5로 양성 점이 오분류돼요.',
        },
        {
          lhs: '(-b/w_1)',
          rel: '=',
          rhs: '2',
          valid: scaleB,
          brokenRel: '\\ne',
          brokenReason: 'w만 5로 나누면 x₁절편이 2/(1/5) = 10으로 5배 멀어져 원래 경계에서 이탈해요.',
        },
      ],
      counterexample: scaleB
        ? null
        : {
            title: 'b를 빼먹고 w만 5로 나눈 경우',
            matrixTex: 'w = (0.2, 0.4),\\; b = -2',
            checkTex: 'g(x_1) = 1.4 - 2 = -0.6',
            takeaway: '양성 점 x₁=(1,3)ᵀ이 경계 반대편에 놓여 분류 제약이 깨져요. w와 b는 반드시 같은 양수로 함께 나눠야 해요.',
          },
      stage: {
        plot2d: {
          title: scaleB ? 'w와 b를 함께 5로 나눔 (경계 유지)' : 'w만 5로 나눔 (경계 이탈)',
          xLabel: 'x₁',
          yLabel: 'x₂',
          xDomain,
          yDomain,
          curves: [
            ...(bdLine.length === 2 ? [{ points: bdLine, cls: scaleB ? 'fig-ink' : 'fig-danger' }] : []),
          ],
          dashedCurves: [
            ...(origLine.length === 2 && !scaleB ? [{ points: origLine, cls: 'fig-muted' }] : []),
            ...(scaleB && posLine.length === 2 ? [{ points: posLine, cls: 'fig-accent' }] : []),
            ...(scaleB && negLine.length === 2 ? [{ points: negLine, cls: 'fig-danger' }] : []),
          ],
          points,
          ...(scaleB ? {} : { errBadge: { text: '경계 이탈: x₁ 오분류' } }),
        },
      },
      summary: scaleB
        ? 'w와 b를 함께 5로 나누면 원래 경계 H₀와 마진 띠가 그대로 유지돼요.'
        : 'b를 그대로 두면 경계가 오른쪽 위로 크게 밀려나 x₁까지 음성 구역에 들어가요.',
    };
  },
};
