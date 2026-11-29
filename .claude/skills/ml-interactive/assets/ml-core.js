(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    const api = factory();
    root.MLCore = api;
    root.MLMath = api;
  }
})(globalThis, function () {
  'use strict';

  const PIVOT_EPS = 1e-11;
  const SYM_EPS = 1e-10;
  const SIMPLEX_EPS = 1e-9;

  // --- Validation helpers ---

  const isFiniteVec = (a, n) =>
    Array.isArray(a) && (n === undefined || a.length === n) && a.every(Number.isFinite);

  function isFiniteMatrix(A, rows, cols) {
    if (!Array.isArray(A) || A.length === 0) return false;
    if (rows !== undefined && A.length !== rows) return false;
    const c = cols !== undefined ? cols : (Array.isArray(A[0]) ? A[0].length : -1);
    if (c <= 0) return false;
    return A.every((r) => isFiniteVec(r, c));
  }

  function requireSPD2x2(S) {
    if (
      !Array.isArray(S) ||
      S.length !== 2 ||
      !S.every((r) => isFiniteVec(r, 2)) ||
      Math.abs(S[0][1] - S[1][0]) > 1e-12 ||
      !(S[0][0] > 0) ||
      !(S[1][1] > 0) ||
      !(S[0][0] * S[1][1] - S[0][1] * S[1][0] > 0)
    ) {
      throw new RangeError('covariance must be finite symmetric SPD');
    }
    if (!Number.isFinite(S[0][0] * S[1][1] - S[0][1] * S[1][0])) {
      throw new RangeError('covariance overflow');
    }
  }

  function validateRegression({ xs, ys, n, m0, S0, sigma2 }) {
    if (
      !Array.isArray(xs) ||
      !xs.every(Number.isFinite) ||
      !isFiniteVec(ys, xs.length) ||
      !Number.isInteger(n) ||
      n < 0 ||
      n > xs.length ||
      !isFiniteVec(m0, 2) ||
      !Number.isFinite(sigma2) ||
      !(sigma2 > 0)
    ) {
      throw new RangeError('invalid regression input');
    }
    requireSPD2x2(S0);
  }

  function validatePosterior(p) {
    if (!p || !isFiniteVec(p.mean, 2)) throw new RangeError('invalid posterior mean');
    requireSPD2x2(p.cov);
  }

  function inverseSPD2x2(S) {
    const [[a, b], [c, d]] = S;
    const det = a * d - b * c;
    if (!(det > 0) || !Number.isFinite(det)) throw new RangeError('covariance must be SPD');
    return [
      [d / det, -b / det],
      [-c / det, a / det],
    ];
  }

  // --- Legacy K=2 Bayesian Linear Regression (100% compatible with ml-math.js) ---

  function posterior({ xs, ys, n, m0 = [0, 0], S0 = [[1, 0], [0, 1]], sigma2 } = {}) {
    if (n === undefined && Array.isArray(xs)) n = xs.length;
    validateRegression({ xs, ys, n, m0, S0, sigma2 });
    if (n === 0) return { mean: [...m0], cov: S0.map((r) => [...r]), n };
    const A = inverseSPD2x2(S0);
    const b = [
      A[0][0] * m0[0] + A[0][1] * m0[1],
      A[1][0] * m0[0] + A[1][1] * m0[1],
    ];
    const beta = 1 / sigma2;
    for (let i = 0; i < n; i++) {
      const x = xs[i];
      const y = ys[i];
      A[0][0] += beta;
      A[0][1] += beta * x;
      A[1][0] += beta * x;
      A[1][1] += beta * x * x;
      b[0] += beta * y;
      b[1] += beta * x * y;
    }
    const cov = inverseSPD2x2(A);
    const mean = [
      cov[0][0] * b[0] + cov[0][1] * b[1],
      cov[1][0] * b[0] + cov[1][1] * b[1],
    ];
    validatePosterior({ mean, cov });
    return { mean, cov, n };
  }

  function predict(p, x, sigma2) {
    validatePosterior(p);
    if (!Number.isFinite(x) || !(sigma2 > 0) || !Number.isFinite(sigma2)) {
      throw new RangeError('invalid prediction input');
    }
    const mean = p.mean[0] + x * p.mean[1];
    const raw = p.cov[0][0] + 2 * x * p.cov[0][1] + x * x * p.cov[1][1];
    if (!Number.isFinite(raw) || raw < -1e-12) throw new RangeError('invalid function variance');
    const functionVariance = Math.max(0, raw);
    const observationVariance = functionVariance + sigma2;
    if (![mean, functionVariance, observationVariance].every(Number.isFinite)) {
      throw new RangeError('prediction overflow');
    }
    return { mean, functionVariance, observationVariance };
  }

  function normalPdf(x, mu, variance) {
    if (![x, mu, variance].every(Number.isFinite) || !(variance > 0)) {
      throw new RangeError('normal density needs positive variance');
    }
    return Math.exp((-0.5 * (x - mu) ** 2) / variance) / Math.sqrt(2 * Math.PI * variance);
  }

  function sampleWeights(p, seed, count) {
    validatePosterior(p);
    if (!Number.isInteger(seed) || !Number.isInteger(count) || count < 0 || count > 1000) {
      throw new RangeError('invalid sampling input');
    }
    const L00 = Math.sqrt(p.cov[0][0]);
    const L10 = p.cov[1][0] / L00;
    const L11 = Math.sqrt(p.cov[1][1] - L10 * L10);
    let s = seed >>> 0;
    const u = () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return (s + 0.5) / 4294967296;
    };
    return Array.from({ length: count }, () => {
      const r = Math.sqrt(-2 * Math.log(u()));
      const a = 2 * Math.PI * u();
      const z0 = r * Math.cos(a);
      const z1 = r * Math.sin(a);
      return [p.mean[0] + L00 * z0, p.mean[1] + L10 * z0 + L11 * z1];
    });
  }

  // --- Linear Algebra Primitives ---

  function dot(a, b) {
    if (!isFiniteVec(a) || !isFiniteVec(b, a.length)) {
      throw new RangeError('dot requires equal-length finite vectors');
    }
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function norm(a) {
    if (!isFiniteVec(a)) throw new RangeError('norm requires a finite vector');
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * a[i];
    return Math.sqrt(s);
  }

  function transpose(A) {
    if (!Array.isArray(A)) throw new RangeError('transpose requires a matrix');
    if (A.length === 0) return [];
    if (!isFiniteMatrix(A)) throw new RangeError('transpose requires a finite rectangular matrix');
    const rows = A.length;
    const cols = A[0].length;
    const out = Array.from({ length: cols }, () => new Array(rows));
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        out[j][i] = A[i][j];
      }
    }
    return out;
  }

  function matMul(A, B) {
    if (!isFiniteMatrix(A) || !isFiniteMatrix(B)) {
      throw new RangeError('matMul requires finite matrices');
    }
    const m = A.length;
    const k = A[0].length;
    if (B.length !== k) throw new RangeError('matMul inner dimensions must match');
    const n = B[0].length;
    const out = Array.from({ length: m }, () => new Array(n).fill(0));
    for (let i = 0; i < m; i++) {
      for (let t = 0; t < k; t++) {
        const ait = A[i][t];
        for (let j = 0; j < n; j++) {
          out[i][j] += ait * B[t][j];
        }
      }
    }
    return out;
  }

  function inv2x2(A) {
    if (!isFiniteMatrix(A, 2, 2)) {
      throw new RangeError('inv2x2 requires a finite 2x2 matrix');
    }
    const [[a, b], [c, d]] = A;
    const det = a * d - b * c;
    if (!Number.isFinite(det) || Math.abs(det) <= PIVOT_EPS) {
      return {
        ok: false,
        singular: true,
        code: 'SINGULAR_MATRIX',
        reason: '2x2 matrix determinant magnitude <= 1e-11',
      };
    }
    return {
      ok: true,
      singular: false,
      matrix: [
        [d / det, -b / det],
        [-c / det, a / det],
      ],
    };
  }

  function solveLinear(A, b) {
    if (!isFiniteMatrix(A) || A.length !== A[0].length || !isFiniteVec(b, A.length)) {
      throw new RangeError('solveLinear requires a square finite matrix A and matching vector b');
    }
    const n = A.length;
    const M = A.map((row) => row.slice());
    const rhs = b.slice();

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        const val = Math.abs(M[r][col]);
        if (val > maxAbs) {
          maxAbs = val;
          pivotRow = r;
        }
      }
      if (!Number.isFinite(maxAbs) || maxAbs <= PIVOT_EPS) {
        return {
          ok: false,
          singular: true,
          code: 'SINGULAR_MATRIX',
          reason: `Singular matrix: |pivot| <= 1e-11 at column ${col}`,
        };
      }
      if (pivotRow !== col) {
        const tmpRow = M[col];
        M[col] = M[pivotRow];
        M[pivotRow] = tmpRow;
        const tmpRhs = rhs[col];
        rhs[col] = rhs[pivotRow];
        rhs[pivotRow] = tmpRhs;
      }
      const pivot = M[col][col];
      for (let r = col + 1; r < n; r++) {
        const factor = M[r][col] / pivot;
        M[r][col] = 0;
        for (let c = col + 1; c < n; c++) {
          M[r][c] -= factor * M[col][c];
        }
        rhs[r] -= factor * rhs[col];
      }
    }

    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let sum = rhs[i];
      for (let j = i + 1; j < n; j++) {
        sum -= M[i][j] * x[j];
      }
      const xi = sum / M[i][i];
      if (!Number.isFinite(xi)) {
        return {
          ok: false,
          singular: true,
          code: 'SINGULAR_MATRIX',
          reason: 'Non-finite value produced during back-substitution',
        };
      }
      x[i] = xi;
    }
    return { ok: true, singular: false, x };
  }

  function invSym(A) {
    if (!isFiniteMatrix(A) || A.length !== A[0].length) {
      throw new RangeError('invSym requires a square finite matrix');
    }
    const n = A.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j] - A[j][i]) > SYM_EPS) {
          return {
            ok: false,
            singular: true,
            code: 'NOT_SYMMETRIC',
            reason: `Matrix is not symmetric at (${i}, ${j})`,
          };
        }
      }
    }
    const cols = [];
    for (let j = 0; j < n; j++) {
      const e = new Array(n).fill(0);
      e[j] = 1;
      const sol = solveLinear(A, e);
      if (!sol.ok) {
        return {
          ok: false,
          singular: true,
          code: sol.code,
          reason: sol.reason,
        };
      }
      cols.push(sol.x);
    }
    const inv = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => 0.5 * (cols[j][i] + cols[i][j]))
    );
    return { ok: true, singular: false, matrix: inv };
  }

  // --- Eigendecomposition ---

  function normalize2(vx, vy) {
    const len = Math.hypot(vx, vy);
    if (len <= 1e-14) return [1, 0];
    return [vx / len, vy / len];
  }

  function eigSym2x2(A) {
    if (!isFiniteMatrix(A, 2, 2)) {
      throw new RangeError('eigSym2x2 requires a finite 2x2 matrix');
    }
    if (Math.abs(A[0][1] - A[1][0]) > SYM_EPS) {
      return {
        ok: false,
        code: 'NOT_SYMMETRIC',
        reason: '2x2 matrix is not symmetric',
      };
    }
    const a = A[0][0];
    const b = 0.5 * (A[0][1] + A[1][0]);
    const d = A[1][1];
    const tr = a + d;
    const disc = Math.hypot(a - d, 2 * b);
    const l1 = 0.5 * (tr + disc);
    const l2 = 0.5 * (tr - disc);

    let v1;
    let v2;
    if (Math.abs(b) <= 1e-14) {
      if (a >= d) {
        v1 = [1, 0];
        v2 = [0, 1];
      } else {
        v1 = [0, 1];
        v2 = [1, 0];
      }
    } else {
      const n1 = Math.hypot(b, l1 - a);
      const n2 = Math.hypot(l1 - d, b);
      v1 = n1 >= n2 ? normalize2(b, l1 - a) : normalize2(l1 - d, b);
      v2 = [-v1[1], v1[0]];
    }
    return { ok: true, values: [l1, l2], vectors: [v1, v2] };
  }

  function eigSym3x3(A) {
    if (!isFiniteMatrix(A, 3, 3)) {
      throw new RangeError('eigSym3x3 requires a finite 3x3 matrix');
    }
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) {
        if (Math.abs(A[i][j] - A[j][i]) > SYM_EPS) {
          return {
            ok: false,
            code: 'NOT_SYMMETRIC',
            reason: `3x3 matrix is not symmetric at (${i}, ${j})`,
          };
        }
      }
    }
    const D = [
      [A[0][0], 0.5 * (A[0][1] + A[1][0]), 0.5 * (A[0][2] + A[2][0])],
      [0.5 * (A[0][1] + A[1][0]), A[1][1], 0.5 * (A[1][2] + A[2][1])],
      [0.5 * (A[0][2] + A[2][0]), 0.5 * (A[1][2] + A[2][1]), A[2][2]],
    ];
    const V = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    const pairs = [
      [0, 1],
      [0, 2],
      [1, 2],
    ];

    for (let sweep = 0; sweep < 50; sweep++) {
      let maxOff = 0;
      for (const [p, q] of pairs) {
        const apq = D[p][q];
        const absApq = Math.abs(apq);
        if (absApq > maxOff) maxOff = absApq;
        if (absApq <= 1e-15) continue;
        const tau = (D[q][q] - D[p][p]) / (2 * apq);
        const t =
          tau >= 0
            ? 1 / (tau + Math.hypot(1, tau))
            : -1 / (-tau + Math.hypot(1, tau));
        const c = 1 / Math.hypot(1, t);
        const s = t * c;

        D[p][p] -= t * apq;
        D[q][q] += t * apq;
        D[p][q] = 0;
        D[q][p] = 0;

        const r = 3 - p - q;
        const arp = D[r][p];
        const arq = D[r][q];
        D[r][p] = D[p][r] = c * arp - s * arq;
        D[r][q] = D[q][r] = s * arp + c * arq;

        for (let k = 0; k < 3; k++) {
          const vkp = V[k][p];
          const vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
      if (maxOff <= 1e-14) break;
    }

    const vals = [D[0][0], D[1][1], D[2][2]];
    const vecs = [0, 1, 2].map((j) => {
      const col = [V[0][j], V[1][j], V[2][j]];
      const nrm = norm(col);
      return nrm > 0 ? col.map((x) => x / nrm) : col;
    });
    const order = [0, 1, 2].sort((i, j) => vals[j] - vals[i]);
    return {
      ok: true,
      values: [vals[order[0]], vals[order[1]], vals[order[2]]],
      vectors: order.map((i) => vecs[i]),
    };
  }

  function eig2x2(A) {
    if (!isFiniteMatrix(A, 2, 2)) {
      throw new RangeError('eig2x2 requires a finite 2x2 matrix');
    }
    // Center on the trace first: a large common diagonal does not change the
    // discriminant or the eigenvectors of the remaining traceless matrix.
    const [[a, b], [c, d]] = A;
    const midpoint = a / 2 + d / 2;
    const halfDiff = a / 2 - d / 2;
    // Form (halfDiff² + b*c)/scale without squaring a tiny or huge entry.
    const larger = Math.max(Math.abs(b), Math.abs(c));
    const smaller = Math.min(Math.abs(b), Math.abs(c));
    const scale = Math.max(Math.abs(halfDiff), larger);
    const signedSmaller = (b < 0) !== (c < 0) ? -smaller : smaller;
    const diagonalTerm = scale ? (halfDiff / scale) * halfDiff : 0;
    const crossTerm = scale ? (larger / scale) * signedSmaller : 0;
    const sum = diagonalTerm + crossTerm;
    // Opposing scaled products can round differently at an exact double root.
    const roundoff = 4 * Number.EPSILON * Math.max(diagonalTerm, Math.abs(crossTerm));
    const disc = crossTerm < 0 && Math.abs(sum) <= roundoff ? 0 : sum;
    const offset = Math.abs(disc) === scale ? scale : Math.sqrt(scale) * Math.sqrt(Math.abs(disc));
    if (disc < 0) return { real: false, values: [midpoint, offset] };
    const l1 = midpoint + offset;
    const l2 = midpoint - offset;

    const vecFor = (delta) => {
      const vx = [b, delta - halfDiff];
      const vy = [delta + halfDiff, c];
      const v = Math.hypot(...vx) >= Math.hypot(...vy) ? vx : vy;
      const largest = Math.max(Math.abs(v[0]), Math.abs(v[1]));
      return largest ? normalize2(v[0] / largest, v[1] / largest) : null;
    };

    const v1 = vecFor(offset);
    const v2 = vecFor(-offset);
    if (!v1 && !v2) {
      return {
        real: true,
        values: [l1, l2],
        vectors: [
          [1, 0],
          [0, 1],
        ],
      };
    }
    return {
      real: true,
      values: [l1, l2],
      vectors: [v1 || [1, 0], v2 || v1 || [0, 1]],
    };
  }

  // --- Orthogonality, Projection, and Ridge Regression ---

  function gramSchmidt(vectors) {
    if (!Array.isArray(vectors) || vectors.length === 0 || !isFiniteVec(vectors[0])) {
      throw new RangeError('gramSchmidt requires a non-empty list of finite vectors');
    }
    const dim = vectors[0].length;
    if (!vectors.every((v) => isFiniteVec(v, dim))) {
      throw new RangeError('gramSchmidt vectors must share the same finite dimension');
    }
    const orthogonal = [];
    const orthonormal = [];
    for (let k = 0; k < vectors.length; k++) {
      const u = vectors[k].slice();
      for (let j = 0; j < orthonormal.length; j++) {
        const q = orthonormal[j];
        const proj = dot(u, q);
        for (let i = 0; i < dim; i++) u[i] -= proj * q[i];
      }
      const nrm = norm(u);
      if (!Number.isFinite(nrm) || nrm <= PIVOT_EPS) {
        return {
          ok: false,
          singular: true,
          reason: `Vector at index ${k} is linearly dependent`,
        };
      }
      orthogonal.push(u);
      orthonormal.push(u.map((v) => v / nrm));
    }
    return { ok: true, singular: false, orthogonal, orthonormal };
  }

  function projectOnto(x, unitBasis) {
    if (!isFiniteVec(x)) throw new RangeError('projectOnto requires a finite vector x');
    if (!Array.isArray(unitBasis) || !unitBasis.every((q) => isFiniteVec(q, x.length))) {
      throw new RangeError('projectOnto unitBasis vectors must match dimension of x');
    }
    const coords = unitBasis.map((q) => dot(x, q));
    const proj = new Array(x.length).fill(0);
    for (let k = 0; k < unitBasis.length; k++) {
      const ck = coords[k];
      const q = unitBasis[k];
      for (let i = 0; i < x.length; i++) proj[i] += ck * q[i];
    }
    const residual = x.map((xi, i) => xi - proj[i]);
    return {
      coords,
      proj,
      residual,
      projNormSq: dot(proj, proj),
      resNormSq: dot(residual, residual),
    };
  }

  function ridgeFit(Phi, y, lambda) {
    if (!isFiniteMatrix(Phi)) throw new RangeError('ridgeFit requires a finite design matrix Phi');
    const N = Phi.length;
    const D = Phi[0].length;
    if (!isFiniteVec(y, N)) throw new RangeError('ridgeFit requires finite y matching Phi rows');
    if (!Number.isFinite(lambda) || lambda < 0) {
      throw new RangeError('ridgeFit requires finite lambda >= 0');
    }
    const PhiT = transpose(Phi);
    const A = matMul(PhiT, Phi);
    for (let d = 0; d < D; d++) A[d][d] += lambda;
    const b = new Array(D).fill(0);
    for (let d = 0; d < D; d++) {
      let s = 0;
      for (let i = 0; i < N; i++) s += PhiT[d][i] * y[i];
      b[d] = s;
    }
    const sol = solveLinear(A, b);
    if (!sol.ok) {
      return { ok: false, singular: true, reason: sol.reason };
    }
    return { ok: true, singular: false, weights: sol.x };
  }

  // --- Geometry & Probability ---

  function gaussianEllipse2D(mean, cov, radius, segments = 64) {
    if (!isFiniteVec(mean, 2)) throw new RangeError('gaussianEllipse2D requires 2D mean');
    if (!Number.isFinite(radius) || radius < 0) {
      throw new RangeError('gaussianEllipse2D requires finite radius >= 0');
    }
    if (!Number.isInteger(segments) || segments < 3) {
      throw new RangeError('gaussianEllipse2D requires integer segments >= 3');
    }
    const eig = eigSym2x2(cov);
    if (!eig.ok || eig.values[1] < -1e-12) {
      throw new RangeError('gaussianEllipse2D requires symmetric positive semi-definite 2x2 cov');
    }
    const s0 = radius * Math.sqrt(Math.max(0, eig.values[0]));
    const s1 = radius * Math.sqrt(Math.max(0, eig.values[1]));
    const [u0, u1] = eig.vectors;
    const pts = new Array(segments);
    for (let i = 0; i < segments; i++) {
      const theta = (2 * Math.PI * i) / segments;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      pts[i] = [
        mean[0] + s0 * c * u0[0] + s1 * s * u1[0],
        mean[1] + s0 * c * u0[1] + s1 * s * u1[1],
      ];
    }
    return pts;
  }

  function logSumExp(arr) {
    let m = -Infinity;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] > m) m = arr[i];
    }
    if (m === -Infinity) return -Infinity;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] !== -Infinity) sum += Math.exp(arr[i] - m);
    }
    return m + Math.log(sum);
  }

  function validateGmmParams(xs, pis, mus, vars) {
    if (!isFiniteVec(xs) || xs.length === 0) {
      throw new RangeError('GMM requires non-empty finite xs');
    }
    if (!isFiniteVec(pis) || pis.length === 0) {
      throw new RangeError('GMM requires non-empty finite mixing weights pis');
    }
    const K = pis.length;
    if (!isFiniteVec(mus, K) || !isFiniteVec(vars, K)) {
      throw new RangeError('GMM mus and vars must match length of pis');
    }
    let piSum = 0;
    for (let k = 0; k < K; k++) {
      if (pis[k] < 0 || pis[k] > 1) throw new RangeError('GMM mixing weights must be in [0, 1]');
      if (!(vars[k] > 0)) throw new RangeError('GMM variances must be positive');
      piSum += pis[k];
    }
    if (Math.abs(piSum - 1) > SIMPLEX_EPS) {
      throw new RangeError('GMM mixing weights must sum to 1');
    }
  }

  function gmm1dLogLik(xs, pis, mus, vars) {
    validateGmmParams(xs, pis, mus, vars);
    const K = pis.length;
    const logTerms = new Array(K);
    let total = 0;
    for (let n = 0; n < xs.length; n++) {
      const x = xs[n];
      for (let k = 0; k < K; k++) {
        if (pis[k] === 0) {
          logTerms[k] = -Infinity;
        } else {
          const diff = x - mus[k];
          logTerms[k] =
            Math.log(pis[k]) - 0.5 * (Math.log(2 * Math.PI * vars[k]) + (diff * diff) / vars[k]);
        }
      }
      total += logSumExp(logTerms);
    }
    return total;
  }

  function gmm1dEStep(xs, pis, mus, vars) {
    validateGmmParams(xs, pis, mus, vars);
    const N = xs.length;
    const K = pis.length;
    const resp = Array.from({ length: N }, () => new Array(K));
    const Nk = new Array(K).fill(0);
    const logTerms = new Array(K);
    let logLik = 0;

    for (let n = 0; n < N; n++) {
      const x = xs[n];
      for (let k = 0; k < K; k++) {
        if (pis[k] === 0) {
          logTerms[k] = -Infinity;
        } else {
          const diff = x - mus[k];
          logTerms[k] =
            Math.log(pis[k]) - 0.5 * (Math.log(2 * Math.PI * vars[k]) + (diff * diff) / vars[k]);
        }
      }
      const lse = logSumExp(logTerms);
      logLik += lse;
      for (let k = 0; k < K; k++) {
        const r = logTerms[k] === -Infinity ? 0 : Math.exp(logTerms[k] - lse);
        resp[n][k] = r;
        Nk[k] += r;
      }
    }
    return { resp, Nk, logLik };
  }

  function gmm1dMStep(xs, resp, opts = {}) {
    if (!isFiniteVec(xs) || xs.length === 0) {
      throw new RangeError('gmm1dMStep requires non-empty finite xs');
    }
    if (!isFiniteMatrix(resp, xs.length)) {
      throw new RangeError('gmm1dMStep requires resp matrix matching xs length');
    }
    const N = xs.length;
    const K = resp[0].length;
    const Nk = new Array(K).fill(0);
    for (let n = 0; n < N; n++) {
      for (let k = 0; k < K; k++) Nk[k] += resp[n][k];
    }

    const pis =
      opts.freezePi && isFiniteVec(opts.pis, K)
        ? opts.pis.slice()
        : Nk.map((nk) => nk / N);

    const mus =
      opts.freezeMu && isFiniteVec(opts.mus, K)
        ? opts.mus.slice()
        : Array.from({ length: K }, (_, k) => {
            if (Nk[k] <= 1e-12) return opts.mus ? opts.mus[k] : 0;
            let num = 0;
            for (let n = 0; n < N; n++) num += resp[n][k] * xs[n];
            return num / Nk[k];
          });

    const vars =
      opts.freezeVar && isFiniteVec(opts.vars, K)
        ? opts.vars.slice()
        : Array.from({ length: K }, (_, k) => {
            if (Nk[k] <= 1e-12) return opts.vars ? opts.vars[k] : 1e-6;
            const mu = mus[k];
            let num = 0;
            for (let n = 0; n < N; n++) {
              const d = xs[n] - mu;
              num += resp[n][k] * d * d;
            }
            return Math.max(num / Nk[k], 1e-9);
          });

    return { pis, mus, vars };
  }

  function elboDiscrete(jointProbs, qProbs) {
    if (!isFiniteVec(jointProbs) || jointProbs.length === 0) {
      throw new RangeError('elboDiscrete requires non-empty finite jointProbs');
    }
    const K = jointProbs.length;
    let evidence = 0;
    for (let k = 0; k < K; k++) {
      if (jointProbs[k] < 0) throw new RangeError('jointProbs must be non-negative');
      evidence += jointProbs[k];
    }
    if (!(evidence > 0) || !Number.isFinite(evidence)) {
      throw new RangeError('jointProbs must have positive evidence sum');
    }

    if (!isFiniteVec(qProbs, K)) {
      throw new RangeError('qProbs must be a finite vector matching jointProbs length');
    }
    let qSum = 0;
    for (let k = 0; k < K; k++) {
      if (qProbs[k] < 0 || qProbs[k] > 1) {
        throw new RangeError('qProbs entries must lie in [0, 1]');
      }
      qSum += qProbs[k];
    }
    if (Math.abs(qSum - 1) > SIMPLEX_EPS) {
      throw new RangeError('qProbs must form a valid probability simplex (sum to 1)');
    }

    const logEvidence = Math.log(evidence);
    const qPosterior = jointProbs.map((p) => p / evidence);
    let expectedCompleteLogLik = 0;
    let entropy = 0;
    let kl = 0;

    for (let k = 0; k < K; k++) {
      const q = qProbs[k];
      if (q === 0) continue; // 0 * log(0) = 0 convention
      const pJoint = jointProbs[k];
      const pPost = qPosterior[k];
      expectedCompleteLogLik += q * Math.log(pJoint);
      entropy -= q * Math.log(q);
      kl += q * Math.log(q / pPost);
    }

    const elbo = expectedCompleteLogLik + entropy;
    return {
      logEvidence,
      elbo,
      kl,
      qPosterior,
      expectedCompleteLogLik,
      entropy,
    };
  }

  return {
    posterior,
    predict,
    normalPdf,
    sampleWeights,
    dot,
    norm,
    transpose,
    matMul,
    inv2x2,
    invSym,
    solveLinear,
    eigSym2x2,
    eigSym3x3,
    eig2x2,
    gramSchmidt,
    projectOnto,
    ridgeFit,
    gaussianEllipse2D,
    gmm1dLogLik,
    gmm1dEStep,
    gmm1dMStep,
    elboDiscrete,
  };
});
