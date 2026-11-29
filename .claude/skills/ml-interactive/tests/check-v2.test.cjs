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
    workbench(state, ml) { return {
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
    }; },
    mistakes: {
      w: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }],
      b: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }]
    },
    evaluate(state, ml) {
      ml.dot([1], [1]);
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

test('flags BREAKER_NO_BROKEN_EQ when breaker never breaks or lacks counterexample', (t) => {
  const f1 = writeSpec(t, `module.exports = {
    id: 'brk-never', title: '반례 없음', archetype: 'breaker',
    modes: [{ key: 'b', label: '조건' }],
    conds: [{ key: 'sym', label: '대칭', def: true }],
    mistakes: { b: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
    evaluate() {
      return { eqChain: [{ step: 1, lhs: 'A', rel: '=', rhs: 'A^T', valid: true }], counterexample: null };
    }
  };`);
  const r1 = check(f1);
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.includes('BREAKER_NO_BROKEN_EQ'));

  const f2 = writeSpec(t, `module.exports = {
    id: 'brk-no-ce', title: '반례 카드 누락', archetype: 'breaker',
    modes: [{ key: 'b', label: '조건' }],
    conds: [{ key: 'sym', label: '대칭', def: true }],
    mistakes: { b: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
    evaluate(state) {
      return { eqChain: [{ step: 1, lhs: 'A', rel: '=', rhs: 'A^T', valid: !!state.conds.sym }], counterexample: null };
    }
  };`);
  const r2 = check(f2);
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.includes('BREAKER_NO_BROKEN_EQ'));
});

test('flags TUNER_INVARIANT_BROKEN and TUNER_TARGET_STATIC', (t) => {
  const f = writeSpec(t, `module.exports = {
    id: 'tuner-bad', title: '조율기 오류', archetype: 'tuner',
    modes: [{ key: 't', label: '조율' }],
    params: [{ key: 'lam', label: 'λ', min: 0, max: 10, def: 1 }],
    mistakes: { t: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
    evaluate(state) {
      return {
        invariants: [{ id: 'inv1', label: '합=1', ok: state.params.lam < 5 }],
        targets: [{ id: 'tgt1', label: '목표', achieved: false }]
      };
    }
  };`);
  const res = check(f);
  assert.equal(res.ok, false);
  assert.ok(res.errors.includes('TUNER_INVARIANT_BROKEN'));
  assert.ok(res.errors.includes('TUNER_TARGET_STATIC'));
});

test('flags TRACE_NO_DIFF when traceIndex > 0 lacks both frozen true and false', (t) => {
  const f = writeSpec(t, `module.exports = {
    id: 'trace-bad', title: '추적 오류', archetype: 'trace',
    modes: [{ key: 'tr', label: '추적' }],
    traceSteps: [{ id: 's0', label: '초기화' }, { id: 's1', label: 'E1' }, { id: 's2', label: 'M1' }],
    mistakes: { tr: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
    evaluate(state) {
      return {
        changes: state.traceIndex === 0 ? [] : [{ id: 'q', label: 'q', frozen: false, before: '0.5', after: '0.7' }]
      };
    }
  };`);
  const res = check(f);
  assert.equal(res.ok, false);
  assert.ok(res.errors.includes('TRACE_NO_DIFF'));
});

test('flags EVAL_NON_FINITE and MISTAKES_INVALID', (t) => {
  const f = writeSpec(t, `module.exports = {
    id: 'nan-bad', title: '수치 오류', archetype: 'tuner',
    modes: [{ key: 't', label: '조율' }],
    params: [{ key: 'x', label: 'x', min: 0, max: 2, def: 1 }],
    mistakes: { t: [{ title: 'only1', text: '부족' }] },
    evaluate(state) {
      return {
        tiles: [{ id: 'v', label: '값', val: state.params.x === 0 ? NaN : 1 / state.params.x }],
        invariants: [{ id: 'i', label: '불변', ok: true }],
        targets: [{ id: 'g', label: '목표', achieved: state.params.x >= 2 }]
      };
    }
  };`);
  const res = check(f);
  assert.equal(res.ok, false);
  assert.ok(res.errors.includes('EVAL_NON_FINITE'));
  assert.ok(res.errors.includes('MISTAKES_INVALID'));
});

test('accepts valid tuner + trace dual-mode spec and delegates .dc.html to legacy/check-dc.cjs', (t) => {
  const f = writeSpec(t, `module.exports = {
    predict: {options: [{id:'one'}, {id:'two'}]},
    id: 'tt-ok', title: '조율과 추적', archetype: 'tuner',
    modes: [
      { key: 't', label: '조율', archetype: 'tuner' },
      { key: 'tr', label: '추적', archetype: 'trace' }
    ],
    params: [{ key: 'lam', label: 'λ', min: 0, max: 10, def: 1, mode: 't' }],
    traceSteps: [{ id: 's0', label: '초기화' }, { id: 's1', label: 'E1' }, { id: 's2', label: 'M1' }],
    mistakes: {
      t: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }],
      tr: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }]
    },
    evaluate(state) {
      if (state.mode === 't') {
        return {
          invariants: [{ id: 'inv', label: '항상 성립', ok: true }],
          targets: [{ id: 'tgt', label: '목표', achieved: state.params.lam >= 5 }],
          stage: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><text class="fig-ink">x<tspan baseline-shift="sub">1</tspan></text></svg>' }
        };
      }
      return {
        changes: state.traceIndex === 0
          ? []
          : [
              { id: 'theta', label: 'θ', frozen: true, before: '0.5', after: '0.5' },
              { id: 'q', label: 'q', frozen: false, before: '0.5', after: '0.7' }
            ]
      };
    }
  };`);
  const res = check(f);
  assert.equal(res.ok, true, res.details.join('\n'));

  const legacyTemplate = path.resolve(__dirname, '../legacy/template.dc.html');
  const legacyRes = check(legacyTemplate, { allowTemplate: true });
  assert.equal(legacyRes.ok, true, legacyRes.details.join('\n'));
});

test('flags LOAD_ERROR, SCHEMA_INVALID, and EVAL_THROW', (t) => {
  const missing = check(path.join(os.tmpdir(), 'does-not-exist-lab.js'));
  assert.equal(missing.ok, false);
  assert.ok(missing.errors.includes('LOAD_ERROR'));

  const f = writeSpec(t, `module.exports = {
    id: '', title: '', archetype: 'unknown',
    modes: [{ key: 'm', label: 'M' }],
    mistakes: { m: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
    evaluate() { throw new Error('boom'); }
  };`);
  const res = check(f);
  assert.equal(res.ok, false);
  assert.ok(res.errors.includes('SCHEMA_INVALID'));
  assert.ok(res.errors.includes('EVAL_THROW'));
});

const examplePath = JSON.stringify(require.resolve('../references/example-lab.js'));
function alteredExample(t, edits) {
  return check(writeSpec(t, 'const spec = {...require(' + examplePath + ')};\n' +
    'spec.modes = spec.modes.map(m => ({...m}));\n' + edits + '\nmodule.exports = spec;'));
}

test('workbench validates the definition of the secondary case', t => {
  const result = alteredExample(t, "spec.cases = [{id:'secondary'}];\n" +
    "const mode = spec.modes[0], wb = mode.workbench;\n" +
    "spec.params = [...spec.params,{key:'k',def:0}]; spec.cases[0].params={k:1};\n" +
    "mode.workbench = s => s.caseId === 'secondary' ? {...wb, decisionSteps:[]} : wb;");
  assert.ok(result.errors.includes('WORKBENCH_INVALID'), result.details.join('\n'));
});
for (const key of ['tune', 'trace']) {
  test(key + ' requires its own applicable prediction', t => {
    const result = alteredExample(t, "delete spec.modes.find(m=>m.key===" + JSON.stringify(key) + ").predict;");
    assert.ok(result.errors.includes('SCHEMA_INVALID'), result.details.join('\n'));
  });
}
for (const [name, mode, patch, code] of [
  ['absent invariants','tune','delete res.invariants','TUNER_INVARIANT_BROKEN'],
  ['individually static targets','tune',"res.targets=[{id:'a',achieved:true},{id:'b',achieved:false}]",'TUNER_TARGET_STATIC'],
  ['partial counterexample','break',"if(res.counterexample) res.counterexample={title:'x'}",'BREAKER_NO_BROKEN_EQ'],
  ['incomplete trace update','trace',"for(const change of res.changes) if(!change.frozen) delete change.after",'TRACE_NO_DIFF'],
  ['unclassified relation','break',"res.eqChain.push({lhs:'A',rhs:'B',rel:'='})",'BREAKER_NO_BROKEN_EQ'],
  ['missing broken reason','break',"for(const row of res.eqChain) delete row.brokenReason",'BREAKER_NO_BROKEN_EQ'],
]) {
  test('rejects ' + name, t => {
    const result = alteredExample(t, 'const original=spec.evaluate; spec.evaluate=(s,ml)=>{const res=original(s,ml);' +
      'if(s.mode===' + JSON.stringify(mode) + '){' + patch + ';}return res;};');
    assert.ok(result.errors.includes(code), result.details.join('\n'));
  });
}
