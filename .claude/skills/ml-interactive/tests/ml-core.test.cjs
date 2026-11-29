const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const MLCore = require('../assets/ml-core.js');
const golden = require('./fixtures/math-golden.json');

const parseRational = (s) => {
  const [a, b] = String(s).split('/').map(Number);
  return b === undefined ? a : a / b;
};

const near = (a, b, tol = 1e-12) => {
  assert.ok(Math.abs(a - b) < tol, `expected ${a} to be within ${tol} of ${b}`);
};

test('preserves legacy K=2 Bayesian regression golden cases', () => {
  for (const row of golden) {
    const tau2 = parseRational(row.tau2);
    const sigma2 = parseRational(row.sigma2);
    const p = MLCore.posterior({
      xs: [-1, 0, 1],
      ys: [0, 1, 2],
      n: row.n,
      S0: [[tau2, 0], [0, tau2]],
      sigma2,
    });
    near(p.mean[0], parseRational(row.mean[0]));
    near(p.mean[1], parseRational(row.mean[1]));
    near(p.cov[0][0], parseRational(row.cov[0][0]));
    near(p.cov[0][1], parseRational(row.cov[0][1]));
    near(p.cov[1][0], parseRational(row.cov[1][0]));
    near(p.cov[1][1], parseRational(row.cov[1][1]));
    const pr = MLCore.predict(p, parseRational(row.xstar), sigma2);
    near(pr.mean, parseRational(row.prediction.mean));
    near(pr.functionVariance, parseRational(row.prediction.functionVariance));
    near(pr.observationVariance, parseRational(row.prediction.observationVariance));
  }
});

test('solveLinear and inv2x2 return structured singular result instead of NaN', () => {
  const s = MLCore.solveLinear([[1, 2], [2, 4]], [3, 6]);
  assert.equal(s.ok, false);
  assert.equal(s.singular, true);
  assert.equal(s.code, 'SINGULAR_MATRIX');
  const inv = MLCore.inv2x2([[1, 1], [1, 1]]);
  assert.equal(inv.ok, false);
  assert.equal(inv.singular, true);
  assert.equal(inv.code, 'SINGULAR_MATRIX');

  const okSolve = MLCore.solveLinear([[2, 1], [1, 3]], [1, 2]);
  assert.equal(okSolve.ok, true);
  assert.equal(okSolve.singular, false);
  near(okSolve.x[0], 0.2);
  near(okSolve.x[1], 0.6);

  const okInv = MLCore.inv2x2([[2, 1], [1, 3]]);
  assert.equal(okInv.ok, true);
  assert.equal(okInv.singular, false);
  const prod = MLCore.matMul([[2, 1], [1, 3]], okInv.matrix);
  near(prod[0][0], 1);
  near(prod[0][1], 0);
  near(prod[1][0], 0);
  near(prod[1][1], 1);
});

test('eig2x2 vs eigSym2x2 distinguishes non-orthogonal asymmetric eigenvectors from symmetric ones', () => {
  const asym = MLCore.eig2x2([[5, 4], [1, 2]]);
  assert.equal(asym.real, true);
  near(asym.values[0], 6);
  near(asym.values[1], 1);
  assert.ok(Math.abs(MLCore.dot(asym.vectors[0], asym.vectors[1])) > 0.1);

  const complex = MLCore.eig2x2([[0, -1], [1, 0]]);
  assert.equal(complex.real, false);
  near(complex.values[0], 0);
  near(complex.values[1], 1);

  assert.equal(MLCore.eigSym2x2([[5, 4], [1, 2]]).ok, false);
  assert.equal(MLCore.eigSym2x2([[5, 4], [1, 2]]).code, 'NOT_SYMMETRIC');
  const sym = MLCore.eigSym2x2([[5, 2], [2, 2]]);
  assert.equal(sym.ok, true);
  assert.ok(sym.values[0] >= sym.values[1]);
  near(MLCore.dot(sym.vectors[0], sym.vectors[1]), 0);
  near(MLCore.norm(sym.vectors[0]), 1);
  near(MLCore.norm(sym.vectors[1]), 1);
});

test('eigSym3x3 computes sorted orthonormal eigenpairs and rejects asymmetric input', () => {
  const bad = MLCore.eigSym3x3([[1, 2, 0], [0, 1, 0], [0, 0, 1]]);
  assert.equal(bad.ok, false);
  assert.equal(bad.code, 'NOT_SYMMETRIC');

  const A = [
    [4, 1, -2],
    [1, 3, 0],
    [-2, 0, 2],
  ];
  const res = MLCore.eigSym3x3(A);
  assert.equal(res.ok, true);
  assert.equal(res.values.length, 3);
  assert.ok(res.values[0] >= res.values[1] && res.values[1] >= res.values[2]);
  // Check trace = sum of eigenvalues
  near(res.values[0] + res.values[1] + res.values[2], 9, 1e-10);
  // Check orthonormality and A v = lambda v
  for (let i = 0; i < 3; i++) {
    near(MLCore.norm(res.vectors[i]), 1, 1e-10);
    for (let j = i + 1; j < 3; j++) {
      near(MLCore.dot(res.vectors[i], res.vectors[j]), 0, 1e-10);
    }
    const v = res.vectors[i];
    const Av = A.map((row) => MLCore.dot(row, v));
    for (let r = 0; r < 3; r++) {
      near(Av[r], res.values[i] * v[r], 1e-10);
    }
  }
});

test('invSym inverts symmetric SPD matrices and flags singular or asymmetric inputs', () => {
  const A = [
    [4, 1, 0],
    [1, 3, 1],
    [0, 1, 2],
  ];
  const inv = MLCore.invSym(A);
  assert.equal(inv.ok, true);
  assert.equal(inv.singular, false);
  const prod = MLCore.matMul(A, inv.matrix);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      near(prod[i][j], i === j ? 1 : 0, 1e-11);
    }
  }
  const sing = MLCore.invSym([[1, 2], [2, 4]]);
  assert.equal(sing.ok, false);
  assert.equal(sing.singular, true);
  const asym = MLCore.invSym([[1, 2], [0, 1]]);
  assert.equal(asym.ok, false);
});

test('gramSchmidt and projectOnto preserve Pythagorean energy and detect dependence', () => {
  const gs = MLCore.gramSchmidt([[1, 0, 0], [1, 1, 0]]);
  assert.equal(gs.ok, true);
  assert.equal(gs.singular, false);
  near(MLCore.dot(gs.orthonormal[0], gs.orthonormal[1]), 0);
  const pr = MLCore.projectOnto([3, 4, 5], gs.orthonormal);
  near(pr.projNormSq + pr.resNormSq, 50);
  near(pr.projNormSq, 25);
  near(pr.resNormSq, 25);

  const dep = MLCore.gramSchmidt([[1, 2], [2, 4]]);
  assert.equal(dep.ok, false);
  assert.equal(dep.singular, true);
});

test('ridgeFit solves OLS and regularizes collinear design matrices', () => {
  const Phi = [[1, 1], [1, 2], [1, 3]];
  const y = [3, 5, 7];
  const ols = MLCore.ridgeFit(Phi, y, 0);
  assert.equal(ols.ok, true);
  assert.equal(ols.singular, false);
  near(ols.weights[0], 1, 1e-11);
  near(ols.weights[1], 2, 1e-11);

  const collinear = [[1, 2], [2, 4], [3, 6]];
  const sing = MLCore.ridgeFit(collinear, [1, 2, 3], 0);
  assert.equal(sing.ok, false);
  assert.equal(sing.singular, true);

  const reg = MLCore.ridgeFit(collinear, [1, 2, 3], 1.0);
  assert.equal(reg.ok, true);
  assert.equal(reg.singular, false);
  assert.equal(reg.weights.length, 2);
  assert.ok(reg.weights.every(Number.isFinite));
});

test('gaussianEllipse2D points lie on the Mahalanobis radius contour', () => {
  const mean = [1.5, -0.5];
  const cov = [[2, 0.6], [0.6, 1]];
  const radius = 2;
  const pts = MLCore.gaussianEllipse2D(mean, cov, radius, 48);
  assert.equal(pts.length, 48);
  const invCov = MLCore.inv2x2(cov).matrix;
  for (const [x, y] of pts) {
    const dx = x - mean[0];
    const dy = y - mean[1];
    const quad = dx * (invCov[0][0] * dx + invCov[0][1] * dy) + dy * (invCov[1][0] * dx + invCov[1][1] * dy);
    near(quad, radius * radius, 1e-10);
  }
});

test('elboDiscrete and 1125 two-point EM step match exact identity log(19/18)', () => {
  const c = Math.sqrt(2 * Math.PI);
  const dec = MLCore.elboDiscrete([0.5 / c, 0.25 / c], [0.5, 0.5]);
  near(dec.elbo + dec.kl, dec.logEvidence);
  near(dec.kl, 0.5 * Math.log(9 / 8));
  near(dec.expectedCompleteLogLik + dec.entropy, dec.elbo);

  const x2 = Math.sqrt((8 * Math.log(2)) / 3);
  const e0 = MLCore.gmm1dEStep([0, x2], [0.5, 0.5], [0, 0], [1, 4]);
  near(MLCore.gmm1dLogLik([0, x2], [0.5, 0.5], [0, 0], [1, 4]), e0.logLik);
  const m1 = MLCore.gmm1dMStep([0, x2], e0.resp, { freezeMu: true, freezeVar: true, mus: [0, 0], vars: [1, 4] });
  near(m1.pis[0], 7 / 12);
  const e1 = MLCore.gmm1dEStep([0, x2], m1.pis, [0, 0], [1, 4]);
  near(e1.logLik - e0.logLik, Math.log(19 / 18));
});

test('elboDiscrete handles boundary qProbs[k] === 0 and rejects non-simplex qProbs', () => {
  const dec = MLCore.elboDiscrete([0.3, 0.7], [1, 0]);
  assert.ok(Number.isFinite(dec.elbo));
  assert.ok(Number.isFinite(dec.kl));
  assert.ok(Number.isFinite(dec.entropy));
  near(dec.entropy, 0);
  near(dec.elbo + dec.kl, dec.logEvidence);

  assert.throws(() => MLCore.elboDiscrete([0.3, 0.7], [0.5, 0.6]), RangeError);
  assert.throws(() => MLCore.elboDiscrete([0.3, 0.7], [-0.1, 1.1]), RangeError);
  assert.throws(() => MLCore.elboDiscrete([0.3, 0.7], [1]), RangeError);
  assert.throws(() => MLCore.elboDiscrete([0.3, 0.7], [NaN, 1]), RangeError);
});

test('sampleWeights is deterministic by seed and UMD exposes MLCore & MLMath in browser global', () => {
  const p = MLCore.posterior({ xs: [-1, 0, 1], ys: [0, 1, 2], sigma2: 1 });
  const a = MLCore.sampleWeights(p, 42, 8);
  const b = MLCore.sampleWeights(p, 42, 8);
  const c = MLCore.sampleWeights(p, 43, 8);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);

  const src = fs.readFileSync(path.join(__dirname, '../assets/ml-core.js'), 'utf8');
  const sandbox = { globalThis: null };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox);
  assert.equal(typeof sandbox.MLCore.posterior, 'function');
  assert.equal(sandbox.MLMath, sandbox.MLCore);
});

test('small rotations retain their conjugate eigenvalues and scaled real matrices retain eigenvectors', () => {
  for (const scale of [1e-7, 1e-180, 1e160]) {
    const rotation = MLCore.eig2x2([[0, -scale], [scale, 0]]);
    assert.equal(rotation.real, false);
    assert.deepEqual(rotation.values, [0, scale]);
    const real = MLCore.eig2x2([[0, scale], [scale, 0]]);
    assert.equal(real.real, true);
    assert.deepEqual(real.values, [scale, -scale]);
    for (const [i,[x,y]] of real.vectors.entries()) {
      assert.ok(Math.abs(y - (i === 0 ? x : -x)) < 1e-14);
      assert.ok(Math.abs(Math.hypot(x,y) - 1) < 1e-14);
    }
  }
});

test('exact repeated eigenvalue remains real when off-diagonal magnitudes differ', () => {
  const result = MLCore.eig2x2([[0, 2], [-8, 8]]);
  assert.equal(result.real, true);
  assert.deepEqual(result.values, [4, 4]);
});

test('scaled cancellation preserves the zero pair of an exactly nilpotent matrix', () => {
  const result = MLCore.eig2x2([[49, 1], [-2401, -49]]);
  assert.equal(result.real, true);
  assert.deepEqual(result.values, [0, 0]);
  for (const [x, y] of result.vectors) assert.ok(Math.abs(49 * x + y) < 1e-14);
});
