const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  createLabController,
  renderPlot2dSvg,
  mountMLLab,
} = require('../assets/lab-runtime.js');

const TEMPLATE_PATH = path.join(__dirname, '..', 'assets', 'lab-template.html');

function makeFunctionalWorkbenchSpec() {
  return {
    id: 'wb-func-test',
    title: '기능형 작업대 테스트',
    archetype: 'workbench',
    modes: [
      { key: 'wb', label: '지휘', archetype: 'workbench' },
      { key: 'tr', label: '추적', archetype: 'trace' },
    ],
    cases: [
      { id: 'a', label: '3단계 사례', params: { k: 1 }, conds: { sym: true } },
      { id: 'b', label: '2단계 사례', params: { k: 2 }, conds: { sym: false } },
    ],
    params: [
      { key: 'k', label: 'k', min: 1, max: 5, step: 1, def: 1 },
    ],
    conds: [
      { key: 'sym', label: '대칭', def: true },
    ],
    traceSteps: [
      { id: 's0', label: '초기화' },
      { id: 's1', label: 'E1' },
      { id: 's2', label: 'M1' },
    ],
    workbench(state) {
      const isCaseB = state.caseId === 'b' || state.params.k === 2;
      if (isCaseB) {
        return {
          problemCue: '2단계 문제',
          setupSlots: {
            templateTex: '\\slot{0} = 0',
            readyNote: '준비 완료',
            slots: [
              {
                id: 's0',
                label: '슬롯 B',
                def: 'okB',
                options: [
                  { id: 'okB', label: '정상 B', tex: 'B', valid: true },
                  { id: 'badB', label: '오답 B', tex: 'B^{-1}', valid: false, conflictReason: '비가역이에요.' },
                ],
              },
            ],
          },
          decisionSteps: [
            {
              id: 'b1',
              goal: 'B-1단계',
              prompt: '첫 전술을 고르세요.',
              choices: [
                { id: 'goodB1', label: '정답 B1', valid: true, resultTex: 'x = 1', why: '성립해요.' },
                { id: 'badB1', label: '오답 B1', valid: false, conflictTex: 'x = 0', conflictReason: '모순이에요.' },
              ],
            },
            {
              id: 'b2',
              goal: 'B-2단계',
              prompt: '둘째 전술을 고르세요.',
              choices: [
                { id: 'goodB2', label: '정답 B2', valid: true, resultTex: 'y = 2', why: '완료예요.' },
                { id: 'badB2', label: '오답 B2', valid: false, conflictReason: '차원이 안 맞아요.' },
              ],
            },
          ],
          verifyNote: 'x + y = 3',
        };
      }
      return {
        problemCue: '3단계 문제',
        setupSlots: {
          templateTex: '\\slot{0} = 0',
          readyNote: '준비 완료',
          slots: [
            {
              id: 's0',
              label: '슬롯 A',
              def: 'okA',
              options: [
                { id: 'okA', label: '정상 A', tex: 'A', valid: true },
                { id: 'badA', label: '오답 A', tex: 'A^{-1}', valid: false, conflictReason: '정방행렬이 아니에요.' },
              ],
            },
          ],
        },
        decisionSteps: [
          {
            id: 'a1',
            goal: 'A-1단계',
            prompt: '1단계 선택',
            choices: [
              { id: 'goodChoice', label: '정답 1', valid: true, resultTex: 'r_1', why: '이유 1' },
              { id: 'badChoice', label: '오답 1', valid: false, conflictTex: 'c_1', conflictReason: '충돌 이유 1' },
            ],
          },
          {
            id: 'a2',
            goal: 'A-2단계',
            prompt: '2단계 선택',
            choices: [
              { id: 'goodChoice2', label: '정답 2', valid: true, resultTex: 'r_2', why: '이유 2' },
              { id: 'badChoice2', label: '오답 2', valid: false, conflictReason: '충돌 이유 2' },
            ],
          },
          {
            id: 'a3',
            goal: 'A-3단계',
            prompt: '3단계 선택',
            choices: [
              { id: 'goodChoice3', label: '정답 3', valid: true, resultTex: 'r_3', why: '이유 3' },
              { id: 'badChoice3', label: '오답 3', valid: false, conflictReason: '충돌 이유 3' },
            ],
          },
        ],
        verifyNote: 'r_3 = 0',
      };
    },
    predict: {
      prompt: 'k를 4로 올리면 값이 커질까요?',
      options: [
        { id: 'up', label: '커져요', correct: true },
        { id: 'down', label: '작아져요', correct: false },
      ],
      check: {
        before: { params: { k: 1 } },
        after: { params: { k: 4 } },
      },
      explain: 'k가 커지면 값이 4배가 돼요.',
    },
    mistakes: {
      wb: [{ title: '1', text: 'a' }, { title: '2', text: 'b' }, { title: '3', text: 'c' }],
      tr: [{ title: '1', text: 'a' }, { title: '2', text: 'b' }, { title: '3', text: 'c' }],
    },
    evaluate(state) {
      if (state.mode === 'tr') {
        return {
          tiles: [{ id: 'step', label: '단계', val: state.traceIndex }],
          changes: state.traceIndex === 0
            ? []
            : [
                { id: 'theta', label: 'θ', frozen: true, before: '0.5', after: '0.5' },
                { id: 'q', label: 'q', frozen: false, before: '0.5', after: '0.7' },
              ],
          summary: '추적 중',
        };
      }
      return {
        tiles: [{ id: 'val', label: '값', val: state.params.k * 10 }],
        summary: `k=${state.params.k}`,
      };
    },
  };
}

test('case selection falls back to __custom__ (직접 설정) when params/conds diverge and restores matching case', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  assert.equal(ctrl.getViewModel().selectedCaseId, 'a');

  ctrl.setParam('k', 3);
  const vmCustom = ctrl.getViewModel();
  assert.equal(vmCustom.selectedCaseId, '__custom__');
  assert.equal(vmCustom.selectedCaseLabel, '직접 설정');

  ctrl.setParam('k', 1);
  assert.equal(ctrl.getViewModel().selectedCaseId, 'a');

  ctrl.toggleCond('sym'); // false while k=1 -> diverges from both a and b
  assert.equal(ctrl.getViewModel().selectedCaseId, '__custom__');

  ctrl.setParam('k', 2); // now k=2, sym=false -> matches case 'b'
  assert.equal(ctrl.getViewModel().selectedCaseId, 'b');
});

test('switching case from 3-step functional workbench to 2-step resets workbenchStep, openConflict, and slotChoices safely', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  ctrl.pickChoice(0, 'goodChoice');
  ctrl.pickChoice(1, 'goodChoice2');
  assert.equal(ctrl.getState().workbenchStep, 2);

  // Trigger a conflict at step 2 before switching
  ctrl.pickChoice(2, 'badChoice3');
  assert.ok(ctrl.getState().openConflict !== null);

  // Switch to case 'b' which only has 2 decisionSteps
  assert.doesNotThrow(() => ctrl.selectCase('b'));
  const st = ctrl.getState();
  assert.equal(st.workbenchStep, 0);
  assert.equal(st.openConflict, null);
  assert.equal(st.slotChoices.s0, 'okB');

  // Verify setParam / toggleCond / setMode also reset workbenchStep & openConflict
  ctrl.pickChoice(0, 'goodB1');
  assert.equal(ctrl.getState().workbenchStep, 1);
  ctrl.setParam('k', 4);
  assert.equal(ctrl.getState().workbenchStep, 0);
  assert.equal(ctrl.getState().openConflict, null);

  ctrl.pickChoice(0, 'goodChoice');
  assert.equal(ctrl.getState().workbenchStep, 1);
  ctrl.toggleCond('sym');
  assert.equal(ctrl.getState().workbenchStep, 0);
  assert.equal(ctrl.getState().openConflict, null);
});

test('pickChoice sets openConflict on invalid choice without advancing, and advances on valid choice', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  assert.equal(ctrl.getState().workbenchStep, 0);

  ctrl.pickChoice(0, 'badChoice');
  let st = ctrl.getState();
  assert.equal(st.workbenchStep, 0);
  assert.ok(st.openConflict);
  assert.equal(st.openConflict.choiceId, 'badChoice');
  assert.equal(st.openConflict.reason, '충돌 이유 1');

  ctrl.pickChoice(0, 'goodChoice');
  st = ctrl.getState();
  assert.equal(st.workbenchStep, 1);
  assert.equal(st.openConflict, null);

  ctrl.resetWorkbench();
  assert.equal(ctrl.getState().workbenchStep, 0);
  assert.equal(ctrl.getState().openConflict, null);
});

test('answerPredict + verifyPredict applies predict.check.after with before/after tile comparison, and dismissPredict preserves state', () => {
  const ctrl1 = createLabController(makeFunctionalWorkbenchSpec());
  ctrl1.answerPredict('up');
  assert.equal(ctrl1.getState().predict.choice, 'up');
  assert.equal(ctrl1.getState().predict.verified, false);

  ctrl1.verifyPredict();
  const st1 = ctrl1.getState();
  assert.equal(st1.predict.verified, true);
  assert.equal(st1.params.k, 4);
  assert.ok(Array.isArray(st1.predict.comparison));
  assert.equal(st1.predict.comparison.length, 1);
  assert.equal(st1.predict.comparison[0].before, 10);
  assert.equal(st1.predict.comparison[0].after, 40);

  const ctrl2 = createLabController(makeFunctionalWorkbenchSpec());
  ctrl2.setParam('k', 3);
  ctrl2.dismissPredict();
  assert.equal(ctrl2.getState().predict.dismissed, true);
  assert.equal(ctrl2.getState().params.k, 3);
});

test('renderPlot2dSvg emits valid viewBox 560x380 SVG with only .fig-* classes, zero #hex, and tspan subscripts', () => {
  const svg = renderPlot2dSvg({
    xDomain: [0, 1],
    yDomain: [-2, 0],
    xLabel: 'pi_1',
    yLabel: 'L(theta)',
    band: {
      upper: [[0, -1.5], [0.5, -1.0], [1, -1.4]],
      lower: [[0, -1.8], [0.5, -1.2], [1, -1.7]],
      cls: 'fig-accent',
    },
    curve: { points: [[0, -1.5], [0.5, -1.0], [1, -1.4]], label: 'log p(x_1)' },
    dashedCurve: { points: [[0, -1.8], [0.5, -1.2], [1, -1.7]], label: 'ELBO_t' },
    points: [{ x: 0.5, y: -1.0, label: 'q_1', cls: 'fig-accent' }],
    vectors: [{ x0: 0.2, y0: -1.6, x1: 0.5, y1: -1.0, label: 'v_0' }],
    ellipse: { cx: 0.5, cy: -1.2, rx: 0.15, ry: 0.2, angleDeg: 20 },
    hline: [{ y: -1.0, label: 'max_y' }],
    vline: [{ x: 0.5, label: 'x_0' }],
    badges: [{ x: 0.8, y: -0.4, text: 'KL_0 >= 0' }],
    errBadge: { text: 'singular' },
  });

  assert.match(svg, /^<svg\b[^>]*viewBox="0 0 560 380"/);
  assert.ok(!/(?<!&)#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-fA-F])/.test(svg), 'SVG must contain zero #hex colors');
  assert.ok(svg.includes('class="fig-'), 'SVG must use .fig-* classes');
  assert.ok(svg.includes('<tspan baseline-shift="sub" font-size="78%">'), 'SVG subscripts must use tspan');
  // Ensure no raw underscore notation inside <text>...</text>
  const textRe = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
  let m;
  while ((m = textRe.exec(svg)) !== null) {
    const plain = m[1].replace(/<[^>]+>/g, '');
    assert.ok(!/[A-Za-z0-9]_[A-Za-z0-9]/.test(plain), `Raw subscript leaked in SVG text: ${plain}`);
  }
});

test('listProbeStates and applyProbeState round-trip every enumerated state cleanly', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  const probes = ctrl.listProbeStates();
  assert.ok(probes.length >= 10, `expected >= 10 probe states, got ${probes.length}`);
  assert.ok(probes.some((p) => p.label.includes('badChoice')));
  assert.ok(probes.some((p) => p.label.includes('trace:')));
  assert.ok(probes.some((p) => p.label.includes('predict:verified')));

  for (const probe of probes) {
    assert.doesNotThrow(() => {
      ctrl.applyProbeState(probe.state);
      const vm = ctrl.getViewModel();
      assert.ok(vm && typeof vm === 'object');
      assert.equal(vm.state.mode, probe.state.mode);
    }, `failed on probe ${probe.label}`);
  }
});

test('lab-template.html satisfies offline shell, token, 3-script, and responsive drawer constraints', () => {
  const html = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  assert.ok(html.includes('id="ml-lab-root"'));
  for (const ph of ['__TITLE__', '__SOURCE_COMMENT__', '__VENDOR_HREF__', '__INLINE_SCRIPT__']) {
    assert.ok(html.includes(ph), `missing placeholder ${ph}`);
  }
  const scripts = html.match(/<script\b/gi) || [];
  assert.equal(scripts.length, 3, `expected exactly 3 <script> tags, got ${scripts.length}`);
  assert.ok(!/https?:\/\//i.test(html), 'template must not contain external http(s):// URLs');
  for (const token of ['#ffffff', '#f7f8fa', '#1677ff', '#17171c', '#212128', '#3182f6', '--tap: 48px', 'data-drawer', '.fig-ink', '.fig-accent', '.fig-danger', '.fig-muted', '.fig-dot']) {
    assert.ok(html.includes(token), `template missing token ${token}`);
  }
  assert.equal(typeof mountMLLab, 'function');
});

test('scenario callback sees the new initial step and cleared aliases', () => {
  const spec = makeFunctionalWorkbenchSpec();
  const define = spec.workbench;
  spec.workbench = state => {
    const wb = define(state);
    if (state.caseId === 'b') {
      assert.equal(wb.decisionSteps[state.workbenchStep].id, 'b1');
      assert.equal(state.workbenchConflict, null);
      assert.notEqual(state.workbenchSlots.s0, 'okA');
    }
    return wb;
  };
  const ctrl = createLabController(spec);
  ctrl.pickChoice(0, 'goodChoice');
  ctrl.pickChoice(1, 'goodChoice2');
  ctrl.pickChoice(2, 'badChoice3');
  ctrl.selectCase('b');
  assert.equal(ctrl.getState().slotChoices.s0, 'okB');
});

test('only the current integer step or its id accepts a tactic', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  for (const step of [2, 'a3', 0.3, NaN]) {
    ctrl.pickChoice(step, 'goodChoice3');
    assert.equal(ctrl.getState().workbenchStep, 0);
  }
  ctrl.pickChoice('a1', 'goodChoice');
  ctrl.pickChoice(0, 'badChoice');
  assert.equal(ctrl.getState().openConflict, null);
});

test('verification waits for an offered prediction choice', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  const start = ctrl.getState();
  ctrl.verifyPredict();
  assert.deepEqual(ctrl.getState(), start);
  ctrl.answerPredict('unknown');
  ctrl.verifyPredict();
  assert.deepEqual(ctrl.getState(), start);
});

test('all machine and browser probes replay real controller transitions', () => {
  const spec = makeFunctionalWorkbenchSpec();
  spec.predict.options = [{value: 'down'}, {key: 'up', correct: true}];
  const ctrl = createLabController(spec);
  const probes = ctrl.listProbeStates();
  const live = createLabController(spec);
  function compare(label) {
    const probe = probes.find(p => p.label === 'mode:wb:' + label);
    assert.deepEqual(ctrl.applyProbeState(probe), live.getState(), label);
  }
  live.selectCase('b');
  compare('case:b');
  live.selectCase('a');
  live.pickChoice(0, 'goodChoice');
  live.pickChoice(1, 'badChoice2');
  compare('workbench:step:a2:conflict:badChoice2');
  live.resetWorkbench();
  live.answerPredict('down');
  compare('predict:answered');
  live.answerPredict('up');
  live.verifyPredict();
  compare('predict:verified');
  assert.deepEqual(require('../scripts/check.cjs').buildProbeStates(spec), probes);
});

test('Greek and braced SVG subscripts are rendered as subscripts', () => {
  const svg = renderPlot2dSvg({xLabel: 'q_θ', yLabel: 'r_{θ2}'});
  assert.match(svg, /q<tspan baseline-shift="sub" font-size="78%">θ<\/tspan>/);
  assert.match(svg, /r<tspan baseline-shift="sub" font-size="78%">θ2<\/tspan>/);
});

test('explicit case survives a mode switch and a trace-only prediction', () => {
  const spec = makeFunctionalWorkbenchSpec();
  spec.cases = [{key:'a'}, {key:'b'}];
  spec.predict.check = {after: {traceIndex:1}};
  const ctrl = createLabController(spec);
  ctrl.selectCase('b');
  ctrl.setMode('tr');
  assert.equal(ctrl.getState().caseKey, 'b');
  ctrl.answerPredict('up');
  ctrl.verifyPredict();
  assert.equal(ctrl.getState().caseKey, 'b');
});

test('prediction before tiles use the initial slots of the before scenario', () => {
  const spec = makeFunctionalWorkbenchSpec();
  spec.predict.check = {before: spec.cases[1], after: spec.cases[0]};
  spec.evaluate = state => ({tiles: [{id: 'slot', val: state.slotChoices.s0}]});
  const ctrl = createLabController(spec);
  ctrl.answerPredict('up');
  assert.deepEqual(ctrl.verifyPredict().predict.comparison.map(row => [row.before, row.after]), [['okB', 'okA']]);
});

for (const [description, traceSteps, expectedCase, expectedStep] of [
  ['without a trace list', [], 2, 4],
  ['with a two-position trace list', [{id: 'zero'}, {id: 'one'}], 1, 1],
]) {
  test('case, authored step and prediction replay agree ' + description, () => {
    const spec = {
      archetype: 'tuner', traceSteps,
      cases: [{key: 'a', traceIndex: 0}, {key: 'b', traceIndex: 2}],
      steps: [{id: 'foo', traceIndex: 4}],
      predict: {options: [{id:'ok'}], check: {after: {traceIndex: 4}}},
    };
    const ctrl = createLabController(spec);
    const probes = ctrl.listProbeStates();
    const selected = ctrl.selectCase('b');
    assert.equal(selected.traceIndex, expectedCase);
    const caseProbe = probes.find(p => p.label.endsWith(':case:b'));
    assert.deepEqual(caseProbe.state, selected);
    assert.deepEqual(ctrl.applyProbeState(caseProbe), selected);
    const step = probes.find(p => p.label.endsWith(':step:foo'));
    assert.equal(step.state.traceIndex, expectedStep);
    assert.equal(step.state.caseKey, traceSteps.length ? 'b' : '__custom__');
    assert.deepEqual(ctrl.applyProbeState(step), step.state);
    const prediction = probes.find(p => p.label.endsWith(':predict:verified'));
    assert.equal(prediction.state.traceIndex, expectedStep);
    assert.deepEqual(ctrl.applyProbeState(prediction), prediction.state);
  });
}

for (const [name, initialLength, readyLength, afterFirstLength] of [
  ['grows', 2, 3, 4],
  ['shrinks', 4, 3, 2],
]) {
  test('probe path ' + name + ' with the ready slot and the first accepted tactic', () => {
    const spec = {
      archetype: 'workbench',
      workbench(state) {
        const ready = state.slotsReady && state.slotChoices.s === 'right';
        const length = ready ? (state.workbenchChoices.d0 ? afterFirstLength : readyLength) : initialLength;
        return {
          setupSlots: {slots: [{id: 's', def:'wrong', options: [{id:'right', valid:true}, {id:'wrong', valid:false}]}]},
          decisionSteps: Array.from({length}, (_, i) => ({
            id: 'd' + i, choices: [{id:'ok',valid:true}, {id:'bad',valid:false}],
          })),
        };
      },
    };
    const ctrl = createLabController(spec);
    const probes = ctrl.listProbeStates();
    const live = createLabController(spec);
    live.setSlot('s', 'right');
    for (let i = 0; i < afterFirstLength; i++) {
      const probe = probes.find(p => p.label.endsWith('step:d' + i + ':conflict:bad'));
      assert.ok(probe, 'missing conflict at ' + i);
      assert.deepEqual(ctrl.applyProbeState(probe), live.pickChoice(i, 'bad'));
      live.pickChoice(i, 'ok');
    }
    const complete = probes.find(p => p.label.endsWith(':complete'));
    assert.ok(complete);
    assert.deepEqual(ctrl.applyProbeState(complete), live.getState());
    assert.equal(complete.state.workbenchStep, afterFirstLength);
  });
}

test('a progress-dependent workbench keeps its current index during replay', () => {
  const spec = {
    archetype: 'workbench',
    workbench(state) {
      const length = state.workbenchStep === 0 ? 2 : 4;
      return {decisionSteps: Array.from({length}, (_, i) => ({
        id: 'step' + i, choices: [{id: 'ok', valid: true}, {id: 'bad', valid: false}],
      }))};
    },
  };
  const ctrl = createLabController(spec);
  const probes = ctrl.listProbeStates();
  for (const p of probes) assert.deepEqual(ctrl.applyProbeState(p), p.state, p.label);
  assert.equal(probes.find(p => p.label.endsWith(':complete')).state.workbenchStep, 4);
});

test('completed probe preserves its accepted path when the completion view has fewer steps', () => {
  const spec = {
    archetype: 'workbench',
    workbench(state) {
      const count = state.workbenchCompleted ? 2 : 3;
      return {decisionSteps: Array.from({length: count}, (_, i) => ({
        id: 'step' + i, choices: [{id: 'ok', valid: true}, {id: 'bad', valid: false}],
      }))};
    },
  };
  const ctrl = createLabController(spec);
  for (let i = 0; i < 3; i++) ctrl.pickChoice(i, 'ok');
  const finished = ctrl.getState();
  assert.equal(finished.workbenchStep, 3);
  assert.equal(finished.workbenchCompleted, true);
  const complete = ctrl.listProbeStates().find(probe => probe.label.endsWith(':complete'));
  assert.deepEqual(complete.state, finished);
  ctrl.resetWorkbench();
  assert.deepEqual(ctrl.applyProbeState(complete), finished);
  assert.equal(ctrl.applyProbeState({workbenchCompleted: true, workbenchStep: 99}).workbenchStep, 2);
});

test('switching case clears the previous verified comparison', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  ctrl.answerPredict('up');
  assert.equal(ctrl.verifyPredict().predict.comparison[0].after, 40);
  const state = ctrl.selectCase('b');
  assert.equal(state.predict.comparison, null);
  assert.equal(state.predict.verified, false);
});

test('verified probe honors answerId before aliases and compares only requested tile IDs', () => {
  const spec = makeFunctionalWorkbenchSpec();
  spec.predict.answerId = 'down';
  spec.predict.answer = 'up';
  spec.predict.check.tiles = ['wanted'];
  spec.evaluate = state => ({tiles: [
    {id: 'other', val: 5}, {id: 'wanted', val: state.params.k},
  ]});
  const probes = createLabController(spec).listProbeStates();
  const prediction = probes.find(p => p.label === 'mode:wb:predict:verified').state.predict;
  assert.equal(prediction.choice, 'down');
  assert.deepEqual(prediction.comparison.map(t => [t.id, t.before, t.after]), [['wanted', 1, 4]]);
});

test('every declared workbench case exercises slot conflicts, tactics and completion', () => {
  const ctrl = createLabController(makeFunctionalWorkbenchSpec());
  const probes = ctrl.listProbeStates().filter(p => p.state.mode === 'wb' && p.state.caseId === 'b');
  const live = createLabController(makeFunctionalWorkbenchSpec());
  live.selectCase('b');
  function includes(state) {
    assert.ok(probes.some(p => JSON.stringify(p.state) === JSON.stringify(state)), JSON.stringify(state.openConflict || state.workbenchChoices));
  }
  includes(live.setSlot('s0','badB'));
  live.setSlot('s0','okB');
  includes(live.pickChoice(0,'badB1'));
  includes(live.pickChoice(0,'goodB1'));
  includes(live.pickChoice(1,'badB2'));
  includes(live.pickChoice(1,'goodB2'));
});

test('authored math includes each functional case and progress-dependent valid formula once', () => {
  const spec = makeFunctionalWorkbenchSpec();
  const get = spec.workbench;
  spec.workbench = state => {
    const wb = get(state);
    if (state.workbenchChoices.b1) wb.decisionSteps[1].choices[0].resultTex = 'y = 17';
    return wb;
  };
  const md = require('../scripts/steps.cjs').extractAuthoredMath(spec);
  for (const entry of ['$B$', '$x = 1$', '$y = 17$', '완료예요.', '$x + y = 3$', '$r_3 = 0$']) {
    assert.equal(md.split(entry).length - 1, 1, entry);
  }
  for (const trap of ['오답 B', 'B^{-1}', 'x = 0', '차원이 안 맞아요.']) assert.ok(!md.includes(trap), trap);
});

for (const [change, edit] of [
  ['parameter', ctrl => ctrl.setParam('k', 3)],
  ['condition', ctrl => ctrl.toggleCond('sym')],
  ['trace', ctrl => ctrl.setTraceIndex(1)],
  ['case', ctrl => ctrl.selectCase('b')],
  ['custom case', ctrl => ctrl.selectCase('__custom__')],
]) {
  test('dismissed prediction stays closed after a same-mode ' + change + ' change', () => {
    const ctrl = createLabController(makeFunctionalWorkbenchSpec());
    ctrl.answerPredict('up');
    ctrl.verifyPredict();
    // Verification changes k to 4, which already selects the custom case.
    if (change === 'custom case') ctrl.selectCase('a');
    ctrl.dismissPredict();
    const {predict} = edit(ctrl);
    assert.equal(predict.dismissed, true);
    assert.equal(predict.choice, null);
    assert.equal(predict.verified, false);
    assert.equal(predict.comparison, null);
  });
}
