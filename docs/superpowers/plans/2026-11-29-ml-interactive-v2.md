# ml-interactive v2 Skill Overhaul & 1125 Pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul `.claude/skills/ml-interactive` from the legacy 3D canvas `.dc.html` template into a declarative `lab.js` v2 decision-simulator system (`workbench`, `breaker`, `tuner`, `trace`) with offline 4-gate verification, then ship and link the first v2 interactive for `1125` (`정리노트_1125_EM_ELBO.html#s2-monotone`).

**Architecture:** Authors write a single pure CommonJS spec (`lab.js`) evaluated against a shared deterministic math engine (`assets/ml-core.js`) and rendered by a zero-network 3-column shell (`assets/lab-template.html` + `assets/lab-runtime.js` exposing `window.__ML_LAB__`). Legacy `.dc.html` tooling is isolated under `legacy/` so the 18 existing published interactives remain rebuildable while all new material passes a 4-gate pipeline (`check.cjs`/`steps.cjs` → independent Python math + derivative/note audit → offline Playwright `probe_interactive.py` → SHA-256 locked `save.cjs` + `link-notes.cjs`).

**Tech Stack:** Node.js >= 20 (`node:test`, built-in `fs`/`path`/`crypto`/`vm` only, zero npm deps), Vanilla JS/SVG/CSS, local vendored Pretendard 1.3.9 + KaTeX 0.16.11 (`assets/vendor/`), Python 3.14 via `uv run` (`playwright==1.63.0`, `pytest==9.1.1`, `fractions.Fraction`).

**Spec:** `docs/superpowers/specs/2026-11-29-ml-interactive-v2-design.md`

## Global Constraints

- Node.js >= 20 with zero external npm packages; Python `==3.14.*` invoked via `uv run python` / `uv run pytest`.
- Zero external `http(s)://` requests in built HTML; reference only repo-root `assets/vendor/` (`pretendard/pretendard.css`, `katex/katex.min.css`, `katex/katex.min.js`, `katex/contrib/auto-render.min.js`) verified against `assets/vendor/provenance.json` SHA-256 hashes.
- Output paths stay `복습노트/<range>/인터렉티브_NN_<이름>.html` and `복습노트/<range>/.pack/자료_인터렉티브_NN_<이름>/`; temporary runs use gitignored `tmp/ml-interactive/<runId>/`; never reassemble macOS NFD / Windows NFC paths manually.
- Preserve all 18 existing v1 `인터렉티브_*.html` files, existing note `.widget` blocks, note prose, Markdown, and PDFs; note linking touches only `<p class="interactive-note" data-ml-interactive="...">` with `target="_self"`.
- Row-vector scalar derivative convention (`check_vector_derivatives.py`) applies to all valid authored math; learner-facing Korean copy uses 해요체 and marks out-of-lecture additions with `(교과서 보충)`.
- All commands must run cleanly on Windows PowerShell as well as POSIX shells; commit only when the active execution workflow calls for commits, and never push to remotes.

## Review Focus

- **Functional `workbench` definition across `cases` with different step counts:** Switching from a 4-step case at step index 3 to a 2-step case (or mutating `params`/`conds`) must reset `workbenchStep`, `slotChoices`, and `openConflict` instead of throwing an out-of-bounds error (tested in Task 3 `runtime-v2.test.cjs`).
- **False-positive derivative lint on intentional wrong-tactic traps:** `workbench` distractor choices (`valid: false`) that show a wrong column-gradient formula must be excluded from `steps.cjs --authored-math` so `check_vector_derivatives.py` inspects only `valid: true` authored math (tested in Task 2 `steps-v2.test.cjs`).
- **Inline `<script>` termination or special replacement sequences during bundling:** `lab.js` containing `</script>` inside a string or `$'` / `$&` regex replacement tokens in formulas must not corrupt HTML output in `build.cjs` (tested in Task 4 `build-save-v2.test.cjs`).
- **375×812 mobile horizontal overflow on wide matrices or long tactic labels:** Multi-column `plot2d` + `matrixView` layouts and KaTeX display formulas must stack below `520px` stage width and wrap button labels so `horizontal_scroll_px <= 1` across every probe state (tested in Task 5 `test_probe_interactive.py`).
- **Post-validation 1-byte `lab.js` edit or NFD folder path during `save.cjs` / `relink.cjs`:** `save.cjs` must reject `validation.json` when `source_sha256` differs by 1 byte or any gate is not `'pass'` without leaving a numbered `.pack/자료_인터렉티브_NN_*` directory behind, and NFD folder names must round-trip cleanly (tested in Task 4 `build-save-v2.test.cjs` and Task 7 pilot verification).

---

## File Structure

All paths below are relative to `.claude/skills/ml-interactive/` unless prefixed with repo-root `/`:

- **Move to `legacy/` (preserve v1 `.dc.html` rebuild capability):**
  - `legacy/template.dc.html` (moved from `assets/template.dc.html`)
  - `legacy/dc-runtime.js` (moved from `assets/dc-runtime.js`)
  - `legacy/ml-math.js` (moved from `assets/ml-math.js`)
  - `legacy/harness.cjs` (moved from `scripts/harness.cjs`)
  - `legacy/check-dc.cjs` (moved from `scripts/check.cjs`)
  - `legacy/steps-dc.cjs` (moved from `scripts/steps.cjs`)
  - `legacy/build-dc.cjs` (extracted v1 `.dc.html` builder from `scripts/build.cjs`)
  - `legacy/save-dc.cjs` (extracted v1 `.dc.html` saver from `scripts/save.cjs`)
- **Create / Replace for v2 Engine & Tooling:**
  - `assets/ml-core.js` — deterministic linear algebra, regression, Bayesian, GMM/EM, and discrete ELBO engine (`window.MLCore` + `window.MLMath` alias).
  - `assets/lab-template.html` — 3-column responsive shell, header case selector, theme tokens, `.fig-*` SVG rules, workbench/breaker/tuner/trace styles.
  - `assets/lab-runtime.js` — pure DOM/SVG runtime mounting `lab.js` and exposing `window.__ML_LAB__`.
  - `scripts/resolve.cjs` — date/range/topic/`--brief` resolver returning `stt` + `stts`.
  - `scripts/check.cjs` — v2 `lab.js` schema, archetype invariant, SVG notation, external URL, and multi-state finiteness checker (delegates `.dc.html` to `legacy/check-dc.cjs`).
  - `scripts/steps.cjs` — `buildProbeStates` snapshot dumper (`--out`) + valid-only math extractor (`--authored-math`; delegates `.dc.html` to `legacy/steps-dc.cjs`).
  - `scripts/build.cjs` — offline single-HTML bundler with `verifyVendor()` SHA-256 check (delegates `.dc.html` to `legacy/build-dc.cjs`).
  - `scripts/save.cjs` — 4-gate + `source_sha256` locked atomic publisher into `.pack/자료_인터렉티브_NN_<이름>/` (delegates `.dc.html` to `legacy/save-dc.cjs`).
  - `scripts/probe_interactive.py` — offline `file://` Playwright Chromium multi-state layout, KaTeX, SVG label-gap (`0.6em`), tap-size (`44px`), and mobile drawer verifier.
  - `references/lab-api.md`, `references/example-lab.js`, `references/topic-selection.md`, `references/design.md`, `references/math-validation.md`, `SKILL.md` — v2 authoring contract and skill docs.
- **Keep unchanged:**
  - `scripts/link-notes.cjs`, `scripts/relink.cjs`, `references/note-links.md`, `assets/source-provenance.json`.
- **Tests (`tests/` — discovered automatically by `/scripts/run_tests.py`):**
  - Consolidate obsolete v1 `.dc.html`-only unit tests into `tests/legacy-dc.test.cjs` so `/scripts/run_tests.py ml-interactive` stays fast and green while still pinning v1 rebuild compatibility.
  - Keep `tests/link-notes.test.cjs`, `tests/ml-relink.test.cjs`, `tests/ml-resolve.test.cjs`, `tests/fixtures/math-golden.json`, `tests/independent_math.py`.
  - Create `tests/ml-core.test.cjs`, `tests/check-v2.test.cjs`, `tests/steps-v2.test.cjs`, `tests/runtime-v2.test.cjs`, `tests/build-save-v2.test.cjs`, `tests/skill-v2.test.cjs`, `tests/test_probe_interactive.py`.
- **Pilot Deliverable (`/복습노트/1125/`):**
  - `/복습노트/1125/인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html`
  - `/복습노트/1125/.pack/자료_인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴/{lab.js,brief.md,validation.json,note-links.json,evidence/verify_1125.py,evidence/audit.md,evidence/probe.json}`
  - `/복습노트/1125/정리노트_1125_EM_ELBO.html` (contextual `target="_self"` link inserted in `#s2-monotone`).

---

### Task 1: Isolate Legacy `.dc.html` Assets and Build `assets/ml-core.js`

**Files:**
- Move: `.claude/skills/ml-interactive/assets/{template.dc.html,dc-runtime.js,ml-math.js}` → `.claude/skills/ml-interactive/legacy/`
- Move: `.claude/skills/ml-interactive/scripts/harness.cjs` → `.claude/skills/ml-interactive/legacy/harness.cjs`
- Create: `.claude/skills/ml-interactive/assets/ml-core.js`
- Create: `.claude/skills/ml-interactive/tests/ml-core.test.cjs`

**Interfaces:**
- Consumes: `tests/fixtures/math-golden.json`
- Produces (`assets/ml-core.js` UMD export `MLCore` + browser `window.MLCore` & `window.MLMath`):
  - `posterior({ xs, ys, n?, m0?, S0?, sigma2 }) -> { mean: [number, number], cov: [[number, number], [number, number]], n: number }` (100% compatible with legacy `ml-math.js`)
  - `predict(post, x, sigma2) -> { mean: number, functionVariance: number, observationVariance: number }`
  - `normalPdf(x, mu, variance) -> number`
  - `sampleWeights(post, seed, count) -> Array<[number, number]>`
  - `dot(a, b) -> number`, `norm(a) -> number`, `transpose(A) -> number[][]`, `matMul(A, B) -> number[][]`
  - `inv2x2(A) -> { ok: true, singular: false, matrix: number[][] } | { ok: false, singular: true, code: string, reason: string }`
  - `invSym(A) -> { ok: true, singular: false, matrix: number[][] } | { ok: false, singular: true, code: string, reason: string }`
  - `solveLinear(A, b) -> { ok: true, singular: false, x: number[] } | { ok: false, singular: true, code: string, reason: string }` (Gaussian elimination with partial pivoting; `|pivot| <= 1e-11` returns `{ ok: false, singular: true, code: 'SINGULAR_MATRIX', reason }`)
  - `eigSym2x2(A) -> { ok: true, values: [number, number], vectors: [[number, number], [number, number]] } | { ok: false, code: 'NOT_SYMMETRIC', reason: string }` (`values[0] >= values[1]`, unit eigenvectors)
  - `eigSym3x3(A) -> { ok: true, values: [number, number, number], vectors: number[][] } | { ok: false, code: 'NOT_SYMMETRIC', reason: string }` (cyclic Jacobi rotations, sorted descending, unit eigenvectors)
  - `eig2x2(A) -> { real: boolean, values: [number, number], vectors?: [[number, number], [number, number]] }`
  - `gramSchmidt(vectors) -> { ok: boolean, singular: boolean, orthogonal?: number[][], orthonormal?: number[][], reason?: string }`
  - `projectOnto(x, unitBasis) -> { coords: number[], proj: number[], residual: number[], projNormSq: number, resNormSq: number }`
  - `ridgeFit(Phi, y, lambda) -> { ok: boolean, singular: boolean, weights?: number[], reason?: string }`
  - `gaussianEllipse2D(mean, cov, radius, segments?) -> Array<[number, number]>`
  - `gmm1dLogLik(xs, pis, mus, vars) -> number`
  - `gmm1dEStep(xs, pis, mus, vars) -> { resp: number[][], Nk: number[], logLik: number }`
  - `gmm1dMStep(xs, resp, opts?) -> { pis: number[], mus: number[], vars: number[] }` (`opts` supports `{ freezePi?, freezeMu?, freezeVar?, pis?, mus?, vars? }`)
  - `elboDiscrete(jointProbs, qProbs) -> { logEvidence: number, elbo: number, kl: number, qPosterior: number[], expectedCompleteLogLik: number, entropy: number }`

- [ ] **Step 1: Write failing unit tests in `tests/ml-core.test.cjs`**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const MLCore = require('../assets/ml-core.js');
const golden = require('./fixtures/math-golden.json');

test('preserves legacy K=2 Bayesian regression golden cases', () => {
  for (const c of golden.cases) {
    const p = MLCore.posterior(c.input);
    assert.ok(Math.abs(p.mean[0] - c.posterior.mean[0]) < 1e-12);
    assert.ok(Math.abs(p.mean[1] - c.posterior.mean[1]) < 1e-12);
    const pr = MLCore.predict(p, c.xStar, c.input.sigma2);
    assert.ok(Math.abs(pr.mean - c.predict.mean) < 1e-12);
    assert.ok(Math.abs(pr.observationVariance - c.predict.observationVariance) < 1e-12);
  }
});

test('solveLinear and inv2x2 return structured singular result instead of NaN', () => {
  const s = MLCore.solveLinear([[1, 2], [2, 4]], [3, 6]);
  assert.equal(s.ok, false);
  assert.equal(s.singular, true);
  assert.equal(MLCore.inv2x2([[1, 1], [1, 1]]).singular, true);
});

test('eig2x2 vs eigSym2x2 distinguishes non-orthogonal asymmetric eigenvectors from symmetric ones', () => {
  const asym = MLCore.eig2x2([[5, 4], [1, 2]]);
  assert.equal(asym.real, true);
  assert.ok(Math.abs(asym.values[0] - 6) < 1e-12 && Math.abs(asym.values[1] - 1) < 1e-12);
  assert.ok(Math.abs(MLCore.dot(asym.vectors[0], asym.vectors[1])) > 0.1);
  assert.equal(MLCore.eigSym2x2([[5, 4], [1, 2]]).ok, false);
  const sym = MLCore.eigSym2x2([[5, 2], [2, 2]]);
  assert.equal(sym.ok, true);
  assert.ok(Math.abs(MLCore.dot(sym.vectors[0], sym.vectors[1])) < 1e-12);
});

test('gramSchmidt and projectOnto preserve Pythagorean energy', () => {
  const gs = MLCore.gramSchmidt([[1, 0, 0], [1, 1, 0]]);
  assert.equal(gs.ok, true);
  assert.ok(Math.abs(MLCore.dot(gs.orthonormal[0], gs.orthonormal[1])) < 1e-12);
  const pr = MLCore.projectOnto([3, 4, 5], gs.orthonormal);
  assert.ok(Math.abs(pr.projNormSq + pr.resNormSq - 50) < 1e-12);
});

test('elboDiscrete and 1125 two-point EM step match exact identity log(19/18)', () => {
  const c = Math.sqrt(2 * Math.PI);
  const dec = MLCore.elboDiscrete([0.5 / c, 0.25 / c], [0.5, 0.5]);
  assert.ok(Math.abs(dec.elbo + dec.kl - dec.logEvidence) < 1e-12);
  assert.ok(Math.abs(dec.kl - 0.5 * Math.log(9 / 8)) < 1e-12);
  const x2 = Math.sqrt((8 * Math.log(2)) / 3);
  const e0 = MLCore.gmm1dEStep([0, x2], [0.5, 0.5], [0, 0], [1, 4]);
  const m1 = MLCore.gmm1dMStep([0, x2], e0.resp, { freezeMu: true, freezeVar: true, mus: [0, 0], vars: [1, 4] });
  assert.ok(Math.abs(m1.pis[0] - 7 / 12) < 1e-12);
  const e1 = MLCore.gmm1dEStep([0, x2], m1.pis, [0, 0], [1, 4]);
  assert.ok(Math.abs((e1.logLik - e0.logLik) - Math.log(19 / 18)) < 1e-12);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test .claude/skills/ml-interactive/tests/ml-core.test.cjs`
Expected: FAIL with `Cannot find module '../assets/ml-core.js'`

- [ ] **Step 3: Move legacy `.dc.html` assets into `legacy/` and implement `assets/ml-core.js`**

Move `assets/template.dc.html`, `assets/dc-runtime.js`, `assets/ml-math.js`, and `scripts/harness.cjs` into `.claude/skills/ml-interactive/legacy/` (updating `legacy/harness.cjs` internal paths to `./template.dc.html`, `./dc-runtime.js`, `./ml-math.js`). Implement `assets/ml-core.js` with the UMD wrapper setting both `root.MLCore` and `root.MLMath` in browsers, covering all functions in the Interfaces block. Handle boundary probabilities `qProbs[k] === 0` in `elboDiscrete` using convention `0 * log(0) = 0`, and reject non-simplex `qProbs` with `RangeError`.

- [ ] **Step 4: Run `ml-core` tests to verify they pass**

Run: `node --test .claude/skills/ml-interactive/tests/ml-core.test.cjs`
Expected: PASS (5/5 tests)

- [ ] **Step 5: Commit**

```powershell
git add .claude/skills/ml-interactive/legacy .claude/skills/ml-interactive/assets .claude/skills/ml-interactive/scripts .claude/skills/ml-interactive/tests/ml-core.test.cjs
git commit -m "feat(ml-interactive): add ml-core engine and isolate legacy dc assets"
```

---

### Task 2: Implement v2 `resolve.cjs`, `check.cjs`, and `steps.cjs`

**Files:**
- Move: `.claude/skills/ml-interactive/scripts/check.cjs` → `.claude/skills/ml-interactive/legacy/check-dc.cjs`
- Move: `.claude/skills/ml-interactive/scripts/steps.cjs` → `.claude/skills/ml-interactive/legacy/steps-dc.cjs`
- Modify: `.claude/skills/ml-interactive/scripts/resolve.cjs`
- Create: `.claude/skills/ml-interactive/scripts/check.cjs`
- Create: `.claude/skills/ml-interactive/scripts/steps.cjs`
- Modify: `.claude/skills/ml-interactive/tests/ml-resolve.test.cjs`
- Create: `.claude/skills/ml-interactive/tests/check-v2.test.cjs`
- Create: `.claude/skills/ml-interactive/tests/steps-v2.test.cjs`

**Interfaces:**
- Consumes: `assets/ml-core.js`, `legacy/check-dc.cjs`, `legacy/steps-dc.cjs`
- Produces:
  - `resolve({ repo, arg, briefPath? })` in `scripts/resolve.cjs`: keeps all existing return fields plus `stts: string[]` (all STT files within a `MMDD-MMDD` range folder, or `[stt]` when single date) and optional `brief` object when `--brief <file.json>` is passed (`{ dest, name, archetype, bottleneck, forbidExactValues? }`).
  - `scripts/check.cjs`:
    - `loadLabSpec(srcPath) -> object`
    - `buildDefaultState(spec, modeKey?) -> object`
    - `buildProbeStates(spec) -> Array<{ label: string, state: object }>` — deterministically enumerates: per-mode default, every entry in `cases`, every entry in `steps`, each `params` `min` and `max`, each `conds` single-flip, `traceSteps` indices (`0`, mid, `length - 1`), `predict` answered/verified states, and for `workbench` modes: initial slot state, a single invalid slot option per slot, slot-ready state, each `decisionSteps[i]` with each `valid: false` choice conflict open, and full valid completion.
    - `check(srcPath, opts?) -> { ok: boolean, errors: string[], details: string[] }` — delegates `.dc.html` to `legacy/check-dc.cjs`; for `.js` validates error codes: `LOAD_ERROR`, `EXTERNAL_URL`, `SCHEMA_INVALID`, `MISTAKES_INVALID`, `HEX_IN_SVG`, `SVG_TEXT_NOTATION`, `WORKBENCH_INVALID` (<2 `decisionSteps`, or any step missing exactly 1 `valid: true` and >=1 `valid: false` choice, or missing `verifyNote`), `BREAKER_NO_BROKEN_EQ` (`breaker` mode never produces `valid: false` in `eqChain` or lacks `counterexample` when broken), `TUNER_INVARIANT_BROKEN` (`invariants` item has `ok !== true`), `TUNER_TARGET_STATIC` (`targets` never flips between `achieved: false` and `achieved: true` across probe states), `TRACE_NO_DIFF` (`traceIndex > 0` lacks both `frozen: true` and `frozen: false` items in `changes`), `EVAL_THROW`, `EVAL_NON_FINITE`.
  - `scripts/steps.cjs`:
    - `collectSteps(srcPath) -> Array<object>`
    - `extractAuthoredMath(spec) -> string` — collects `title`, `predict.prompt`/`explain`, `mistakes`, `problemCue`, `readyNote`, `verifyNote`, only `valid: true` slot options & `decisionSteps` choices (`label`, `resultTex`, `why`), and `valid: true` `eqChain` rows + default `formula`/`summary`, deliberately excluding `valid: false` trap choices (`conflictTex`, `conflictReason`) so `check_vector_derivatives.py` never flags intentional distractor formulas.
    - CLI: `node scripts/steps.cjs <lab.js> [--out <trace.json>] [--authored-math <authored-math.md>]` (prints JSON to stdout when `--out` omitted).

- [ ] **Step 1: Write failing tests in `tests/check-v2.test.cjs`, `tests/steps-v2.test.cjs`, and `tests/ml-resolve.test.cjs`**

```js
// tests/check-v2.test.cjs (key assertions)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { check, buildProbeStates } = require('../scripts/check.cjs');

function writeSpec(t, body) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-chk-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const f = path.join(d, 'lab.js');
  fs.writeFileSync(f, body, 'utf8');
  return f;
}

test('accepts valid workbench + breaker dual-mode spec and enumerates trap probe states', (t) => {
  const f = writeSpec(t, `module.exports = {
    id: 'wb-ok', title: '테스트 지휘대', archetype: 'workbench',
    modes: [
      { key: 'w', label: '지휘', archetype: 'workbench' },
      { key: 'b', label: '조건', archetype: 'breaker' }
    ],
    conds: [{ key: 'sym', label: '대칭 유지', def: true, mode: 'b' }],
    workbench: {
      problemCue: '행렬 미분 점검',
      setupSlots: {
        templateTex: String.raw\`\\slot{0} = 0\`,
        readyNote: '차원 일치',
        slots: [{ id: 's0', label: '미분 꼴', def: 'row', options: [
          { id: 'row', label: '행벡터', tex: '1\\times D', dimLabel: '1×D', valid: true },
          { id: 'col', label: '열벡터', tex: 'D\\times 1', dimLabel: 'D×1', valid: false, conflictReason: '스칼라를 열벡터로 미분하면 행벡터예요.' }
        ]}]
      },
      decisionSteps: [
        { id: 'd1', goal: '1단계', prompt: '전치 적용', choices: [
          { id: 'ok1', label: '양변 전치', valid: true, resultTex: 'A\\theta = q', why: '열 방정식 전환' },
          { id: 'bad1', label: '직사각 역행렬', valid: false, conflictTex: '\\Phi^{-1}', conflictReason: '비정방행렬' }
        ]},
        { id: 'd2', goal: '2단계', prompt: '해 구하기', choices: [
          { id: 'ok2', label: '역행렬 곱', valid: true, resultTex: '\\theta = A^{-1}q', why: 'SPD 가역' },
          { id: 'bad2', label: '스칼라 나눗셈', valid: false, conflictReason: '행렬 나눗셈 불가' }
        ]}
      ],
      verifyNote: String.raw\`A(A^{-1}q)=q\`
    },
    mistakes: {
      w: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }],
      b: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }]
    },
    evaluate(state) {
      if (state.mode === 'b') {
        const ok = !!state.conds.sym;
        return {
          tiles: [{ id: 'dot', label: '내적', val: ok ? 0 : 3 }],
          eqChain: [{ step: 1, lhs: 'P^{-1}', rel: '=', brokenRel: '\\\\neq', rhs: 'P^T', valid: ok, brokenReason: '비대칭' }],
          counterexample: ok ? null : { title: '2×2 반례', matrixTex: '[[5,4],[1,2]]', checkTex: '3\\\\neq 0', takeaway: '비직교' },
          summary: '점검'
        };
      }
      return { tiles: [{ id: 'st', label: '단계', val: state.workbenchStep }], summary: '지휘' };
    }
  };`);
  const res = check(f);
  assert.equal(res.ok, true, res.details.join('\n'));
  const probes = buildProbeStates(require(f));
  assert.ok(probes.some((p) => p.label.includes('bad1')));
});

test('flags EXTERNAL_URL, HEX_IN_SVG, SVG_TEXT_NOTATION, and WORKBENCH_INVALID', (t) => {
  const f = writeSpec(t, `module.exports = {
    id: 'bad', title: 'https://evil.example/x.js', archetype: 'workbench',
    modes: [{ key: 'w', label: '지휘' }],
    workbench: { problemCue: 'x', decisionSteps: [{ id: 'only1', goal: 'g', prompt: 'p', choices: [{ id: 'c', label: 'l', valid: true }] }] },
    mistakes: { w: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
    evaluate() { return { stage: { svg: '<svg viewBox="0 0 10 10"><text fill="#ff0000">V_out</text></svg>' }, tiles: [] }; }
  };`);
  const res = check(f);
  assert.equal(res.ok, false);
  for (const code of ['EXTERNAL_URL', 'HEX_IN_SVG', 'SVG_TEXT_NOTATION', 'WORKBENCH_INVALID']) {
    assert.ok(res.errors.includes(code), 'missing ' + code);
  }
});
```

Also add `tests/steps-v2.test.cjs` asserting that a `workbench` distractor containing `\nabla_\theta L = \Phi^\top(\Phi\theta - y)` (`valid: false`) is omitted by `extractAuthoredMath(spec)` so `uv run python .claude/skills/ml-review-pack/scripts/check_vector_derivatives.py` returns `status === 'pass'`, while a `valid: true` step with a column gradient fails it. Add range `stts` and `--brief` resolution tests to `tests/ml-resolve.test.cjs`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test .claude/skills/ml-interactive/tests/check-v2.test.cjs .claude/skills/ml-interactive/tests/steps-v2.test.cjs .claude/skills/ml-interactive/tests/ml-resolve.test.cjs`
Expected: FAIL (`buildProbeStates` / v2 `check` / `extractAuthoredMath` not yet implemented)

- [ ] **Step 3: Move `check-dc.cjs`/`steps-dc.cjs` and implement `resolve.cjs`, `check.cjs`, and `steps.cjs`**

Move existing `scripts/check.cjs` and `scripts/steps.cjs` into `legacy/check-dc.cjs` and `legacy/steps-dc.cjs` (updating their `require('./harness.cjs')` path). Extend `scripts/resolve.cjs` with `stts` and `--brief`. Implement v2 `scripts/check.cjs` and `scripts/steps.cjs` matching the Interfaces block and delegating `.dc.html` inputs to `legacy/`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test .claude/skills/ml-interactive/tests/check-v2.test.cjs .claude/skills/ml-interactive/tests/steps-v2.test.cjs .claude/skills/ml-interactive/tests/ml-resolve.test.cjs`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add .claude/skills/ml-interactive/legacy .claude/skills/ml-interactive/scripts/resolve.cjs .claude/skills/ml-interactive/scripts/check.cjs .claude/skills/ml-interactive/scripts/steps.cjs .claude/skills/ml-interactive/tests/check-v2.test.cjs .claude/skills/ml-interactive/tests/steps-v2.test.cjs .claude/skills/ml-interactive/tests/ml-resolve.test.cjs
git commit -m "feat(ml-interactive): add v2 lab.js checker, probe state builder, and math extractor"
```

---

### Task 3: Implement `assets/lab-template.html` and `assets/lab-runtime.js` (`window.__ML_LAB__`)

**Files:**
- Create: `.claude/skills/ml-interactive/assets/lab-template.html`
- Create: `.claude/skills/ml-interactive/assets/lab-runtime.js`
- Create: `.claude/skills/ml-interactive/tests/runtime-v2.test.cjs`

**Interfaces:**
- Consumes: `assets/ml-core.js` (`window.MLCore`), KaTeX (`window.katex`, `window.renderMathInElement`), `lab.js` spec object
- Produces:
  - `assets/lab-template.html`: HTML skeleton containing `#ml-lab-root`, CSS tokens (`light`: `#ffffff` bg, `#f7f8fa` surface, `#1677ff` accent; `dark`: `#17171c` bg, `#212128` surface, `#3182f6` accent), `.fig-ink`/`.fig-accent`/`.fig-danger`/`.fig-muted`/`.fig-dot` SVG classes, 44px `--tap` minimum controls, `<= 1023.98px` single mobile drawer (`data-drawer="left"|"right"|"none"`), `< 520px` stage single-column stack, and placeholders `__TITLE__`, `__SOURCE_COMMENT__`, `__VENDOR_HREF__`, `__INLINE_SCRIPT__`.
  - `assets/lab-runtime.js` (UMD export `{ createLabController, renderPlot2dSvg, mountMLLab }` + browser `window.MLLabRuntime`):
    - `createLabController(spec, opts?)`: pure headless state machine usable in Node and browsers, exposing `{ getState, getViewModel, setMode, selectCase, setParam, toggleCond, setTraceIndex, setSlot, pickChoice, resetWorkbench, answerPredict, verifyPredict, dismissPredict, focusMatrixCell, setTheme, togglePanel, closeDrawer, listProbeStates, applyProbeState }`.
    - `mountMLLab(spec, rootEl, opts?)`: binds `createLabController` to DOM inside `rootEl`, renders header with single case `<select aria-label="사례">` (automatically switching to synthetic option `'__custom__'` labeled `'직접 설정'` whenever `params`/`conds` diverge from all `cases`), mode segment buttons, theme toggle synced with `localStorage['od-theme']` + `prefers-color-scheme`, and drawer toggles.
    - Renders `predict` card (top of right panel on `>= 1024px` when right panel open; top of `.stage` otherwise), `workbench` slot chips & tactic choice cards (with inline red conflict box on `valid: false` and cumulative derivation + `verifyNote` on `valid: true`), `breaker` `eqChain` (`=` vs red `≠` + `brokenReason`), `counterexample` card, and `branchTree`, `tuner` `invariants` / `targets` split boxes, `trace` bottom discrete step bar (`초기화`, step pills, prev/next) + right-panel `changes` (`고정` vs `변경 전 → 후`), and shared `stage.plot2d` (`renderPlot2dSvg(plot2d)` producing `<svg viewBox="0 0 560 380">` with `curve`, `dashedCurve`, `band`, `points`, `vectors`, `ellipse`, `hline`, `vline`, static-offset `badges`, `errBadge`) + `stage.matrixView` (`tabular-nums` cells, `r × c` dimension chip when `toggles.dimBadge` is on, click-to-focus `focusCell`).
    - Resets `workbenchStep = 0`, `openConflict = null`, and re-initializes `slotChoices` whenever `selectCase`, `setMode`, `setParam`, or `toggleCond` changes scenario inputs (preventing out-of-range crashes on functional `workbench(state, ml)` definitions).
    - Exposes `window.__ML_LAB__` with `{ getState, setMode, selectCase, setParam, toggleCond, setTraceIndex, setSlot, pickChoice, resetWorkbench, answerPredict, verifyPredict, dismissPredict, focusMatrixCell, setTheme, togglePanel, closeDrawer, listProbeStates, applyProbeState, destroy }`.

- [ ] **Step 1: Write failing runtime tests in `tests/runtime-v2.test.cjs`**

Require `{ createLabController, renderPlot2dSvg } = require('../assets/lab-runtime.js')` in `node:test` and assert:
1. Selecting a parameter outside `cases` switches `getViewModel().selectedCaseId` to `'__custom__'` (`직접 설정`), and matching a case restores its `id`.
2. In a functional `workbench(state)` whose case `'a'` has 3 `decisionSteps` and case `'b'` has 2 `decisionSteps`, advancing to step index 2 in `'a'` and calling `selectCase('b')` resets `workbenchStep` to `0` and `openConflict` to `null` without throwing.
3. Calling `pickChoice(0, 'badChoice')` sets `openConflict` without advancing `workbenchStep`, while `pickChoice(0, 'goodChoice')` advances `workbenchStep` to `1` and clears `openConflict`.
4. `answerPredict` + `verifyPredict` applies `predict.check.after` and records before/after tile comparisons; `dismissPredict` preserves current state.
5. `renderPlot2dSvg` emits valid `<svg viewBox="0 0 560 380">` using only `.fig-*` classes with zero `#hex` strings, and `listProbeStates()` / `applyProbeState(s)` round-trip every state cleanly.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test .claude/skills/ml-interactive/tests/runtime-v2.test.cjs`
Expected: FAIL (`Cannot find module '../assets/lab-runtime.js'`)

- [ ] **Step 3: Implement `assets/lab-template.html` and `assets/lab-runtime.js`**

Implement the responsive CSS/HTML template in `assets/lab-template.html` and the pure JS state/render controller in `assets/lab-runtime.js` conforming to the Interfaces block. Ensure every SVG text subscript uses `<tspan baseline-shift="sub" font-size="78%">` and zero hardcoded `#rrggbb` colors appear in generated SVG markup.

- [ ] **Step 4: Run runtime tests to verify they pass**

Run: `node --test .claude/skills/ml-interactive/tests/runtime-v2.test.cjs`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add .claude/skills/ml-interactive/assets/lab-template.html .claude/skills/ml-interactive/assets/lab-runtime.js .claude/skills/ml-interactive/tests/runtime-v2.test.cjs
git commit -m "feat(ml-interactive): implement v2 lab template and runtime controller"
```

---

### Task 4: Implement v2 `build.cjs`, 4-Gate Locked `save.cjs`, and Consolidate Legacy Tests

**Files:**
- Create: `.claude/skills/ml-interactive/legacy/build-dc.cjs`
- Create: `.claude/skills/ml-interactive/legacy/save-dc.cjs`
- Modify: `.claude/skills/ml-interactive/scripts/build.cjs`
- Modify: `.claude/skills/ml-interactive/scripts/save.cjs`
- Remove: obsolete v1-only unit test files (`tests/{build,check,input-check,lesson-inputs,math,ml-save,plot,resolve,save,steps,template,ui}.test.cjs` and `tests/ui.browser.cjs`) after preserving essential v1 `.dc.html` rebuild/check coverage in `tests/legacy-dc.test.cjs`
- Create: `.claude/skills/ml-interactive/tests/legacy-dc.test.cjs`
- Create: `.claude/skills/ml-interactive/tests/build-save-v2.test.cjs`

**Interfaces:**
- Consumes: `assets/ml-core.js`, `assets/lab-template.html`, `assets/lab-runtime.js`, `scripts/check.cjs`, `/assets/vendor/provenance.json`
- Produces:
  - `scripts/build.cjs`:
    - `build(srcFile, outFile, { vendorDir? }?) -> string`: if `srcFile.endsWith('.dc.html')`, delegates to `legacy/build-dc.cjs`. If `.js`, runs `verifyVendor(vendorDir)`, loads `lab.js` title via `loadLabSpec(srcFile)`, escapes `</script` as `<\/script` inside the inline bundle, and replaces template tokens using a function replacer (so `$'` / `$&` inside KaTeX strings are never mangled by `String.prototype.replace`). Links `pretendard/pretendard.css`, `katex/katex.min.css`, `katex/katex.min.js`, and `katex/contrib/auto-render.min.js` via URL-encoded relative paths from `path.dirname(outFile)` to `vendorDir`. Writes no `canvas.json` for `.js` sources.
  - `scripts/save.cjs`:
    - `save({ src, dest, name, validationPath?, vendorDir? }) -> { nn: string, html: string, dir: string }`: if `src.endsWith('.dc.html')`, delegates to `legacy/save-dc.cjs`. For `.js`, reads `validationPath || path.join(path.dirname(src), 'validation.json')` and throws structured errors (`VALIDATION_MISSING`, `VALIDATION_INCOMPLETE`, `HASH_MISMATCH`) unless `schema_version === 2`, `source_sha256 === sha256(src)`, and all four `gates` (`machine`, `math_audit`, `probe`, `browser`) equal `'pass'`. Atomically creates `dest/.pack/자료_인터렉티브_${nn}_${cleanName}/`, copies `lab.js`, `validation.json`, and optional `brief.md`, builds standalone HTML with `wx` flag, and rolls back directory creation on any error.

- [ ] **Step 1: Write failing tests in `tests/build-save-v2.test.cjs` and `tests/legacy-dc.test.cjs`**

```js
// tests/build-save-v2.test.cjs (key assertions)
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { build, verifyVendor, VENDOR_SOURCE } = require('../scripts/build.cjs');
const { save } = require('../scripts/save.cjs');

test('build escapes </script> and preserves $& replacement tokens in KaTeX strings', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-b2-'));
  try {
    const src = path.join(d, 'lab.js');
    fs.writeFileSync(src, `module.exports = {
      id: 'esc', title: '이스케이프 점검', archetype: 'tuner',
      modes: [{ key: 'm', label: '기본' }],
      params: [{ key: 'c', label: 'c', min: 0, max: 1, step: 0.5, def: 0 }],
      predict: { prompt: 'p', options: [{ id: 'a', label: '1' }, { id: 'b', label: '2' }], answerId: 'a', explain: 'e', check: { after: { params: { c: 1 } }, tiles: ['t1'] } },
      mistakes: { m: [{ title: '1', text: '</script>' }, { title: '2', text: '$&' }, { title: '3', text: 'ok' }] },
      evaluate(st) { return { tiles: [{ id: 't1', label: 'v', val: st.params.c }], invariants: [{ id: 'i', label: 'inv', val: '1', ok: true }], targets: [{ id: 'g', label: 'goal', achieved: st.params.c === 1, current: String(st.params.c), goal: '1' }], formula: 'a $& b', summary: 's' }; }
    };`);
    const out = path.join(d, 'preview.html');
    const html = build(src, out, { vendorDir: VENDOR_SOURCE });
    assert.equal((html.match(/<\/script>/gi) || []).length, 3); // katex.min.js, auto-render.min.js, main bundle
    assert.ok(html.includes('a $& b'));
    assert.equal(fs.existsSync(path.join(d, 'canvas.json')), false);
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});

test('save enforces 4-gate validation.json + SHA-256 match and cleans up on 1-byte tamper', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-s2-'));
  try {
    const run = path.join(d, 'run');
    const dest = path.join(d, '복습노트', '1125');
    fs.mkdirSync(run, { recursive: true });
    const src = path.join(run, 'lab.js');
    const code = `module.exports = { id:'s', title:'저장', archetype:'tuner', modes:[{key:'m',label:'기본'}], params:[{key:'c',label:'c',min:0,max:1,step:1,def:0}], predict:{prompt:'p',options:[{id:'a',label:'1'},{id:'b',label:'2'}],answerId:'a',explain:'e',check:{after:{params:{c:1}},tiles:['t']}}, mistakes:{m:[{title:'1',text:'1'},{title:'2',text:'2'},{title:'3',text:'3'}]}, evaluate:(st)=>({tiles:[{id:'t',label:'t',val:st.params.c}],invariants:[{id:'i',label:'i',val:'1',ok:true}],targets:[{id:'g',label:'g',achieved:st.params.c===1,current:'0',goal:'1'}],summary:'s'}) };`;
    fs.writeFileSync(src, code);
    assert.throws(() => save({ src, dest, name: '실험', vendorDir: VENDOR_SOURCE }), /VALIDATION_MISSING/);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex');
    fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify({
      schema_version: 2, source_sha256: sha,
      gates: { machine: 'pass', math_audit: 'pass', probe: 'pass', browser: 'pass' }
    }));
    fs.appendFileSync(src, '\n// 1-byte tamper');
    assert.throws(() => save({ src, dest, name: '실험', vendorDir: VENDOR_SOURCE }), /HASH_MISMATCH/);
    assert.equal(fs.existsSync(dest), false);
    fs.writeFileSync(src, code);
    const saved = save({ src, dest, name: '실험', vendorDir: VENDOR_SOURCE });
    assert.equal(saved.nn, '01');
    assert.ok(fs.existsSync(path.join(saved.dir, 'lab.js')));
    assert.ok(fs.existsSync(path.join(saved.dir, 'validation.json')));
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});
```

Also write `tests/legacy-dc.test.cjs` verifying that an existing published `.pack/자료_인터렉티브_01_로그우도_지형과_EM_발자국/Main.dc.html` still passes `check()` and `build()` via the `.dc.html` delegation path.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test .claude/skills/ml-interactive/tests/build-save-v2.test.cjs .claude/skills/ml-interactive/tests/legacy-dc.test.cjs`
Expected: FAIL (`VALIDATION_MISSING` / v2 bundler not yet implemented)

- [ ] **Step 3: Extract `legacy/{build-dc,save-dc}.cjs`, implement v2 `build.cjs` & `save.cjs`, and clean up obsolete v1 tests**

Extract v1 `.dc.html` logic into `legacy/build-dc.cjs` and `legacy/save-dc.cjs`. Implement v2 `scripts/build.cjs` (using function replacement `template.replace(/__TOKEN__/g, () => val)` and `<\/script` escaping) and `scripts/save.cjs` (enforcing `validation.json` schema + SHA-256 + 4 gates `'pass'`, atomic `wx` open, full rollback on failure). Remove superseded v1 `.dc.html`-only test files replaced by `legacy-dc.test.cjs`.

- [ ] **Step 4: Run all Node tests in `ml-interactive` to verify they pass**

Run: `node --test .claude/skills/ml-interactive/tests/*.test.cjs`
Expected: PASS (0 failures across all `.test.cjs` files)

- [ ] **Step 5: Commit**

```powershell
git add -A .claude/skills/ml-interactive
git commit -m "feat(ml-interactive): add v2 offline bundler, hash-locked save, and legacy test consolidation"
```

---

### Task 5: Implement Offline Playwright Probe (`scripts/probe_interactive.py`) and `references/example-lab.js`

**Files:**
- Create: `.claude/skills/ml-interactive/references/example-lab.js`
- Create: `.claude/skills/ml-interactive/scripts/probe_interactive.py`
- Create: `.claude/skills/ml-interactive/tests/test_probe_interactive.py`

**Interfaces:**
- Consumes: built HTML from `scripts/build.cjs`, `window.__ML_LAB__` (`listProbeStates`, `applyProbeState`, `setTheme`, `togglePanel`, `closeDrawer`), `playwright.sync_api` via `uv run python`
- Produces:
  - `references/example-lab.js`: canonical multi-mode reference spec exercising `workbench` (`setupSlots` + `decisionSteps`), `breaker` (`conds` + `eqChain` + `counterexample`), `tuner` (`invariants` + `targets` + `predict`), and `trace` (`traceSteps` + `changes` + `plot2d` + `matrixView`).
  - `scripts/probe_interactive.py`:
    - CLI: `uv run python .claude/skills/ml-interactive/scripts/probe_interactive.py <preview.html> [--widths 1440,375] [--themes light,dark] [--out probe.json] [--shots <dir>]`
    - Opens `preview.html.resolve().as_uri()` under offline routing (only `file:`, `data:`, `blob:` allowed; any `http(s):` aborted and recorded in `blocked_requests`).
    - Verifies `window.katex` and `window.__ML_LAB__` loaded, then iterates every `(width, theme)` (`1440×900`, `375×812` × `light`, `dark`) and every state in `listProbeStates()`:
      - `pageerror` / `console.error` / `requestfailed` count === 0
      - `.katex-error` count === 0 and zero unrendered raw `$...$` tokens in visible panels/cards
      - `horizontal_scroll_px <= 1` and zero visible container overflows (`> 1px`) outside intentional `.katex-display` / `.matrix-scroll` wrappers
      - SVG `<text>` to non-`.sym` line/path gap `>= 0.6em`
      - Interactive buttons/chips/selects visible height `>= 44px` (with `1px` subpixel tolerance: `>= 43.5`)
      - At `width < 1024`, opening left drawer then right drawer keeps at most one drawer open, and pressing `Escape` closes it (`data-drawer === "none"`).
    - Writes JSON report `{ html, sha256, defect_count, defects, states_checked, blocked_requests }` and exits `0` iff `defect_count === 0`, `1` on defects, `2` on usage/launch failure.

- [ ] **Step 1: Write failing pytest suite in `tests/test_probe_interactive.py`**

```python
import json
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
REPO = SKILL.parents[2]


def build_html(lab_js: Path, out_html: Path) -> None:
    subprocess.run(["node", str(SKILL / "scripts/build.cjs"), str(lab_js), str(out_html)], check=True, cwd=REPO)


def run_probe(html_path: Path, out_json: Path) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SKILL / "scripts/probe_interactive.py"), str(html_path), "--out", str(out_json)],
        capture_output=True, text=True, cwd=REPO,
    )


def test_example_lab_passes_all_viewports_and_themes(tmp_path):
    stage = REPO / "tmp" / "ml-interactive-test-example"
    stage.mkdir(parents=True, exist_ok=True)
    html = stage / "preview.html"
    out = tmp_path / "probe.json"
    build_html(SKILL / "references/example-lab.js", html)
    res = run_probe(html, out)
    report = json.loads(out.read_text(encoding="utf-8"))
    assert res.returncode == 0, json.dumps(report, ensure_ascii=False, indent=2)
    assert report["defect_count"] == 0
    assert report["blocked_requests"] == []
    assert report["states_checked"] >= 10


def test_probe_catches_mobile_overflow_and_unrendered_math(tmp_path):
    stage = REPO / "tmp" / "ml-interactive-test-bad"
    stage.mkdir(parents=True, exist_ok=True)
    bad_js = stage / "bad-lab.js"
    bad_js.write_text(
        """module.exports = {
          id: 'bad-ui', title: '오버플로 검출', archetype: 'tuner',
          modes: [{ key: 'm', label: '기본' }],
          params: [{ key: 'c', label: 'c', min: 0, max: 1, step: 1, def: 0 }],
          predict: { prompt: '$\\\\badcommandxyz$', options: [{ id: 'a', label: '1' }, { id: 'b', label: '2' }], answerId: 'a', explain: 'e', check: { after: { params: { c: 1 } }, tiles: ['t'] } },
          mistakes: { m: [{ title: '1', text: '1' }, { title: '2', text: '2' }, { title: '3', text: '3' }] },
          evaluate: (st) => ({
            stage: { svg: '<svg viewBox="0 0 900 200" style="min-width:900px"><line x1="0" y1="50" x2="900" y2="50" class="fig-ink"/><text x="100" y="50" class="fig-text">겹침</text></svg>' },
            tiles: [{ id: 't', label: 't', val: st.params.c }],
            invariants: [{ id: 'i', label: 'i', val: '1', ok: true }],
            targets: [{ id: 'g', label: 'g', achieved: st.params.c === 1, current: '0', goal: '1' }],
            summary: '오류 유도'
          })
        };""",
        encoding="utf-8",
    )
    html = stage / "bad.html"
    out = tmp_path / "bad-probe.json"
    build_html(bad_js, html)
    res = run_probe(html, out)
    report = json.loads(out.read_text(encoding="utf-8"))
    assert res.returncode == 1
    assert report["defect_count"] >= 2
```

- [ ] **Step 2: Run pytest to verify it fails**

Run: `uv run pytest .claude/skills/ml-interactive/tests/test_probe_interactive.py -q`
Expected: FAIL (`example-lab.js` and `probe_interactive.py` do not exist)

- [ ] **Step 3: Author `references/example-lab.js` and implement `scripts/probe_interactive.py`**

Create `references/example-lab.js` demonstrating clean 4-archetype usage (`workbench`, `breaker`, `tuner`, `trace`) using `MLCore`. Implement `scripts/probe_interactive.py` using `playwright.sync_api` offline `file://` routing, checking every condition in the Interfaces block, and clean up temporary `REPO / "tmp" / "ml-interactive-test-*"` directories inside fixtures after assertions.

- [ ] **Step 4: Run pytest and tune CSS/runtime layout if any metric fails**

Run: `uv run pytest .claude/skills/ml-interactive/tests/test_probe_interactive.py -q`
Expected: PASS (`2 passed`)

- [ ] **Step 5: Commit**

```powershell
git add .claude/skills/ml-interactive/references/example-lab.js .claude/skills/ml-interactive/scripts/probe_interactive.py .claude/skills/ml-interactive/tests/test_probe_interactive.py .claude/skills/ml-interactive/assets
git commit -m "feat(ml-interactive): add offline Playwright multi-state probe and v2 example lab"
```

---

### Task 6: Rewrite `SKILL.md` and `references/*.md` for v2 and Verify Repo Test Runner

**Files:**
- Create: `.claude/skills/ml-interactive/references/lab-api.md`
- Modify: `.claude/skills/ml-interactive/SKILL.md`
- Modify: `.claude/skills/ml-interactive/references/topic-selection.md`
- Modify: `.claude/skills/ml-interactive/references/design.md`
- Modify: `.claude/skills/ml-interactive/references/math-validation.md`
- Remove: `.claude/skills/ml-interactive/references/scene-api.md` (superseded by `references/lab-api.md`)
- Create: `.claude/skills/ml-interactive/tests/skill-v2.test.cjs`

**Interfaces:**
- Consumes: all scripts and assets from Tasks 1–5
- Produces: complete v2 skill documentation and passing `/scripts/run_tests.py ml-interactive` suite

- [ ] **Step 1: Write failing documentation & contract test in `tests/skill-v2.test.cjs`**

Assert that:
1. `SKILL.md` exists, stays concise (`<= 140` lines), links to `references/topic-selection.md`, `references/lab-api.md`, `references/design.md`, `references/math-validation.md`, `references/note-links.md`, and `../ml-note-audit/SKILL.md`, and documents all 4 archetypes (`workbench`, `breaker`, `tuner`, `trace`), the 4 gates, `tmp/ml-interactive/<runId>` workspace convention, and `--brief` single-problem entry point.
2. Every relative file link inside `SKILL.md` and `references/*.md` resolves to an existing file on disk.
3. `references/example-lab.js` passes `check()` with `ok: true`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test .claude/skills/ml-interactive/tests/skill-v2.test.cjs`
Expected: FAIL (`references/lab-api.md` missing, `SKILL.md` still references `scene-api.md` / `Main.dc.html`)

- [ ] **Step 3: Write `references/lab-api.md` and update `SKILL.md`, `topic-selection.md`, `design.md`, `math-validation.md`**

Document the exact `lab.js` contract, error codes, `MLCore` API, decision-bottleneck topic scoring rubric (`.widget` non-duplication, ban on answer calculators), responsive/accessibility rules, and the 4-gate verification workflow. Remove `references/scene-api.md`.

- [ ] **Step 4: Run full repo test runner for `ml-interactive`**

Run: `uv run python scripts/run_tests.py ml-interactive`
Expected: PASS for both `ml-interactive` (pytest) and `ml-interactive (node)` with `실패 0`

- [ ] **Step 5: Commit**

```powershell
git add -A .claude/skills/ml-interactive
git commit -m "docs(ml-interactive): rewrite SKILL.md and reference docs for v2 architecture"
```

---

### Task 7: Author, Verify, Publish, and Link the `1125` Pilot Interactive (`인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html`)

**Files:**
- Create (in staging `tmp/ml-interactive/1125-pilot/1/`): `brief.md`, `lab.js`, `evidence/verify_1125.py`, `evidence/audit.md`, `probe.json`, `validation.json`
- Create (via `save.cjs`): `복습노트/1125/인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html`
- Create (via `save.cjs` + copy): `복습노트/1125/.pack/자료_인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴/{lab.js,brief.md,validation.json,note-links.json,evidence/verify_1125.py,evidence/audit.md,evidence/probe.json}`
- Modify (via `link-notes.cjs`): `복습노트/1125/정리노트_1125_EM_ELBO.html` (`#s2-monotone` contextual `target="_self"` link)

**Interfaces:**
- Consumes: full `ml-interactive` v2 skill pipeline, `/복습노트/1125/.pack/정리노트_1125_EM_ELBO.md`, `/STT/1125 머러기.md`, `/강의노트/Lecture08_Density_Estimation_Part2_rev.pdf` (s7–14)
- Produces: published `복습노트/1125/인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html` and idempotent note link in `정리노트_1125_EM_ELBO.html#s2-monotone`

- [ ] **Step 1: Resolve `1125`, inspect sources, and write `brief.md` + independent verification script `evidence/verify_1125.py`**

Run `node .claude/skills/ml-interactive/scripts/resolve.cjs . 1125` and back up `복습노트/1125/정리노트_1125_EM_ELBO.html` into `tmp/ml-interactive/1125-pilot/backup/`. Write `tmp/ml-interactive/1125-pilot/1/brief.md` confirming non-duplication against `#widget-elbo-gap` (`s2-kl-gap` varies $q(z_1=1)$ at fixed $\boldsymbol{\theta}^{(t)}$, whereas `#s2-monotone` varies $\pi_1$ along the EM update and proves the 4-link inequality chain). Write `evidence/verify_1125.py` using `fractions.Fraction` and `math.log` to independently compute:
- At $x_1 = 0$, $x_2 = \sqrt{\frac{8}{3}\log 2}$, $\mathcal{N}(0,1)$ & $\mathcal{N}(0,4)$, $\pi^{(0)} = (1/2, 1/2)$: responsibilities $r_1^{(0)} = (2/3, 1/3)$, $r_2^{(0)} = (1/2, 1/2)$, $N_1 = 7/6$, $N_2 = 5/6$, $\pi^{(1)} = (7/12, 5/12)$.
- Exact likelihood ratio $\frac{p(x_1\mid 7/12)p(x_2\mid 7/12)}{p(x_1\mid 1/2)p(x_2\mid 1/2)} = \frac{19/12}{3/2} \cdot 1 = \frac{19}{18}$, so $\Delta \mathcal{L} = \log(19/18) \approx 0.05406722$, decomposed into M-step ELBO gain $\frac{7}{6}\log\frac{7}{6} + \frac{5}{6}\log\frac{5}{6} \approx 0.02790979$ plus new KL gap $\approx 0.02615743$.
- Contrast case (`cases[1]`): symmetric start or already-stationary $\pi^{(0)} = (2/3, 1/3)$ on single point $x_1 = 0$ vs two-point stationary fixed point.

- [ ] **Step 2: Author `tmp/ml-interactive/1125-pilot/1/lab.js` and run Gate 1 (`check.cjs` & `steps.cjs`)**

Author `lab.js` with two modes:
- Mode `chain` (`archetype: 'workbench'`): 0-step `setupSlots` assembling $\log p(x\mid\boldsymbol{\theta}) = \mathrm{ELBO}(q,\boldsymbol{\theta}) + D_{\mathrm{KL}}(q \,\|\, p(z\mid x,\boldsymbol{\theta}))$ + 3 `decisionSteps` building $\log p(x\mid\boldsymbol{\theta}^{(t)}) = \mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t)}) \le \mathrm{ELBO}(q^{(t)},\boldsymbol{\theta}^{(t+1)}) \le \log p(x\mid\boldsymbol{\theta}^{(t+1)})$ with trap choices (omitting entropy $-\mathbb{E}_q[\log q]$ `-1.8431 ≠ -1.2066`, mutating $q$ mid-M-step, flipping $D_{\mathrm{KL}} \ge 0$ direction) and `verifyNote` checking $0.0279 + 0.0262 = 0.0541 = \log(19/18)$.
- Mode `step` (`archetype: 'trace'`): 1-second `predict` card (*“M-step에서 $q^{(t)}$를 고정한 채 $\pi_1$을 $7/12$로 옮기면 새 로그우도 $\log p(x\mid\boldsymbol{\theta}^{(t+1)})$는 $\mathrm{ELBO}(q^{(t)}, \boldsymbol{\theta}^{(t+1)})$와 비교해 어디에 위치할까요?”*), 5 discrete `traceSteps` (`출발` → `E₁: 하한 밀착` → `M₁: 고정 q 위 최대화` → `새 로그우도 확인` → `E₂: 다음 밀착`), `plot2d` showing ceiling $\log p(x\mid\pi_1)$ vs lower bound $\mathrm{ELBO}(q^{(t)}, \pi_1)$ over $\pi_1 \in [0.1, 0.9]$, and `changes` diff table (`고정` vs `변경 전 → 후`).

Run:
```powershell
node .claude/skills/ml-interactive/scripts/check.cjs tmp/ml-interactive/1125-pilot/1/lab.js
node .claude/skills/ml-interactive/scripts/steps.cjs tmp/ml-interactive/1125-pilot/1/lab.js --out tmp/ml-interactive/1125-pilot/1/trace.json --authored-math tmp/ml-interactive/1125-pilot/1/authored-math.md
```
Expected: `ok` (exit 0) and generated `trace.json` + `authored-math.md`.

- [ ] **Step 3: Run Gate 2 (`verify_1125.py` against `trace.json` + `ml-note-audit`) and Gate 3 (`probe_interactive.py`)**

Run:
```powershell
uv run python tmp/ml-interactive/1125-pilot/1/evidence/verify_1125.py tmp/ml-interactive/1125-pilot/1/trace.json
node .claude/skills/ml-interactive/scripts/build.cjs tmp/ml-interactive/1125-pilot/1/lab.js tmp/ml-interactive/1125-pilot/1/preview.html
uv run python .claude/skills/ml-interactive/scripts/probe_interactive.py tmp/ml-interactive/1125-pilot/1/preview.html --widths 1440,375 --themes light,dark --out tmp/ml-interactive/1125-pilot/1/evidence/probe.json --shots tmp/ml-interactive/1125-pilot/1/shots
```
Perform `ml-note-audit` check against `복습노트/1125/.pack/정리노트_1125_EM_ELBO.md`, record `evidence/audit.md` with 0 Critical/Important defects, and confirm `probe.json` has `defect_count === 0` and `blocked_requests === []`.

- [ ] **Step 4: Run Gate 4 visual/interaction inspection, write `validation.json`, publish via `save.cjs`, and link `#s2-monotone`**

Inspect generated screenshots in `tmp/ml-interactive/1125-pilot/1/shots/` (`1440×900` & `375×812` light/dark) via `read_file` to verify alignment, readability, curve tangency at $\pi_1 = 1/2$, and mobile drawer cleanliness. Write `tmp/ml-interactive/1125-pilot/1/validation.json` with `source_sha256` and all 4 gates `'pass'`.

Run:
```powershell
node .claude/skills/ml-interactive/scripts/save.cjs tmp/ml-interactive/1125-pilot/1/lab.js "복습노트/1125" "ELBO_부등식_사슬과_EM_한바퀴"
```
Copy `brief.md`, `evidence/`, and portable `note-links.json` (`v: 1`, targeting `복습노트/1125/정리노트_1125_EM_ELBO.html` `#s2-monotone`) into `복습노트/1125/.pack/자료_인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴/`. Run `link-notes.cjs --dry-run`, apply `link-notes.cjs`, re-run `link-notes.cjs` to confirm `changed: false`, run `relink.cjs . 1125 --dry-run` to confirm `unchanged`, verify byte preservation of `정리노트_1125_EM_ELBO.html` outside the inserted `<p class="interactive-note" ...>` block, and verify offline Playwright click round-trip (`정리노트_1125_EM_ELBO.html#s2-monotone` → `인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html` → browser back).

- [ ] **Step 5: Run full repository checks on modified note and `ml-interactive` suite, then commit**

Run:
```powershell
uv run python scripts/check_notes_html.py "복습노트/1125/정리노트_1125_EM_ELBO.html"
uv run python scripts/run_tests.py ml-interactive
```
Expected: PASS with 0 errors.

```powershell
git add "복습노트/1125/인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴.html" "복습노트/1125/.pack/자료_인터렉티브_01_ELBO_부등식_사슬과_EM_한바퀴" "복습노트/1125/정리노트_1125_EM_ELBO.html" docs/superpowers/specs/2026-11-29-ml-interactive-v2-design.md docs/superpowers/plans/2026-11-29-ml-interactive-v2.md
git commit -m "docs(1125): add ELBO inequality chain and EM step v2 interactive"
```
