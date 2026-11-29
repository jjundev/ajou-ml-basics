const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { collectSteps, extractAuthoredMath } = require('../scripts/steps.cjs');

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const CHECK_VEC_DERIV = path.join(
  REPO_ROOT,
  '.claude/skills/ml-review-pack/scripts/check_vector_derivatives.py'
);

function runVectorDerivCheck(t, mdContent) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-steps-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const mdPath = path.join(d, 'authored-math.md');
  fs.writeFileSync(mdPath, mdContent, 'utf8');
  let stdout = '';
  try {
    stdout = execFileSync('uv', ['run', 'python', CHECK_VEC_DERIV, mdPath], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
  } catch (err) {
    stdout = err.stdout || '';
  }
  return JSON.parse(stdout);
}

test('extractAuthoredMath omits valid:false trap formulas so check_vector_derivatives passes', (t) => {
  const spec = {
    id: 'wb-deriv-ok',
    title: '정규방정식 행벡터 미분',
    archetype: 'workbench',
    modes: [{ key: 'w', label: '지휘', archetype: 'workbench' }],
    workbench: {
      problemCue: '스칼라 손실을 열벡터로 미분하면 행벡터가 나와요.',
      decisionSteps: [
        {
          id: 'd1',
          goal: '1단계',
          prompt: '기울기 계산',
          choices: [
            {
              id: 'ok1',
              label: '행벡터 미분 적용',
              valid: true,
              resultTex: String.raw`\nabla_\theta L = (\Phi\theta - y)^\top \Phi`,
              why: '스칼라를 열벡터로 미분하면 행벡터예요.',
            },
            {
              id: 'trap1',
              label: '열벡터 미분 함정',
              valid: false,
              conflictTex: String.raw`\nabla_\theta L = \Phi^\top(\Phi\theta - y)`,
              conflictReason: '열 gradient는 강의 관례에 맞지 않아요.',
            },
          ],
        },
        {
          id: 'd2',
          goal: '2단계',
          prompt: '양변 전치',
          choices: [
            {
              id: 'ok2',
              label: '양변 전치로 열 방정식 전환',
              valid: true,
              resultTex: String.raw`\Phi^\top \Phi \theta = \Phi^\top y`,
              why: '양변을 전치해야 익숙한 열 정규방정식이 돼요.',
            },
            {
              id: 'trap2',
              label: '전치 생략',
              valid: false,
              conflictReason: '차원이 맞지 않아요.',
            },
          ],
        },
      ],
      verifyNote: String.raw`\Phi^\top(\Phi\hat{\theta} - y) = 0`,
    },
    mistakes: {
      w: [
        { title: '오해 1', text: '행벡터로 미분한 뒤 전치해야 해요.' },
        { title: '오해 2', text: '차원을 먼저 확인해요.' },
        { title: '오해 3', text: '직사각 행렬은 역행렬이 없어요.' },
      ],
    },
    evaluate(state) {
      return {
        tiles: [{ id: 'st', label: '단계', val: state.workbenchStep }],
        summary: '정규방정식 유도',
      };
    },
  };

  const md = extractAuthoredMath(spec);
  assert.ok(!md.includes('trap1'));
  assert.ok(!md.includes(String.raw`\Phi^\top(\Phi\theta - y)`));
  assert.ok(md.includes(String.raw`$\nabla_\theta L = (\Phi\theta - y)^\top \Phi$`));

  const pyRes = runVectorDerivCheck(t, md);
  assert.equal(pyRes.status, 'pass', JSON.stringify(pyRes));
});

test('extractAuthoredMath includes valid:true column gradient so check_vector_derivatives fails', (t) => {
  const spec = {
    id: 'wb-deriv-bad',
    title: '잘못된 열벡터 미분',
    archetype: 'workbench',
    modes: [{ key: 'w', label: '지휘', archetype: 'workbench' }],
    workbench: {
      problemCue: '미분 테스트',
      decisionSteps: [
        {
          id: 'd1',
          goal: '1단계',
          prompt: '기울기 계산',
          choices: [
            {
              id: 'ok1',
              label: '잘못된 정답',
              valid: true,
              resultTex: String.raw`\nabla_\theta L = \Phi^\top(\Phi\theta - y)`,
              why: '열벡터 형태를 잘못 정답으로 넣음',
            },
            {
              id: 'bad1',
              label: '함정',
              valid: false,
              conflictReason: '오답',
            },
          ],
        },
        {
          id: 'd2',
          goal: '2단계',
          prompt: '마무리',
          choices: [
            { id: 'ok2', label: '완료', valid: true, resultTex: '0 = 0', why: '끝' },
            { id: 'bad2', label: '함정', valid: false, conflictReason: '오답' },
          ],
        },
      ],
      verifyNote: '0 = 0',
    },
    mistakes: {
      w: [
        { title: 'a', text: '1' },
        { title: 'b', text: '2' },
        { title: 'c', text: '3' },
      ],
    },
    evaluate() {
      return { tiles: [], summary: '테스트' };
    },
  };

  const md = extractAuthoredMath(spec);
  assert.ok(md.includes(String.raw`$\nabla_\theta L = \Phi^\top(\Phi\theta - y)$`));

  const pyRes = runVectorDerivCheck(t, md);
  assert.equal(pyRes.status, 'fail', JSON.stringify(pyRes));
});

test('collectSteps and CLI --out / --authored-math produce valid artifacts', (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-steps-cli-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const labPath = path.join(d, 'lab.js');
  fs.writeFileSync(
    labPath,
    `module.exports = {
      id: 'cli-test', title: 'CLI 테스트', archetype: 'breaker',
      modes: [{ key: 'b', label: '조건' }],
      conds: [{ key: 'ok', label: '유지', def: true }],
      mistakes: { b: [{ title: 'a', text: '1' }, { title: 'b', text: '2' }, { title: 'c', text: '3' }] },
      evaluate(state) {
        return {
          eqChain: [{ step: 1, lhs: 'x', rel: '=', rhs: 'y', valid: !!state.conds.ok }],
          counterexample: state.conds.ok ? null : { title: '반례', matrixTex: '1', checkTex: '1\\neq 2', takeaway: '실패' },
          summary: '요약'
        };
      }
    };`,
    'utf8'
  );

  const steps = collectSteps(labPath);
  assert.ok(Array.isArray(steps) && steps.length >= 2);
  assert.ok(steps.some((s) => s.label.includes('cond:ok:flip')));

  const outJson = path.join(d, 'trace.json');
  const outMd = path.join(d, 'authored-math.md');
  const scriptPath = path.resolve(__dirname, '../scripts/steps.cjs');
  execFileSync(process.execPath, [scriptPath, labPath, '--out', outJson, '--authored-math', outMd], {
    encoding: 'utf8',
  });
  const parsed = JSON.parse(fs.readFileSync(outJson, 'utf8'));
  assert.equal(parsed.length, steps.length);
  const md = fs.readFileSync(outMd, 'utf8');
  assert.ok(md.includes('$x = y$'));
});

test('trace and authored formulas receive the shared math core', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-core-steps-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const file = path.join(dir, 'lab.js');
  fs.writeFileSync(file, "module.exports = { evaluate(state, ml) { return {formula: 'd=' + ml.dot([2], [3])}; } };");
  assert.equal(collectSteps(file)[0].result.formula, 'd=6');
  assert.match(extractAuthoredMath(require(file)), /d=6/);
});

test('math lint checks functional case-only gradients and excludes unvalidated equality rows', t => {
  const wrong = String.raw`\nabla_\theta L = \Phi^\top(\Phi\theta - y)`;
  const spec = {
    archetype: 'workbench',
    params: [{key:'k',def:0}], cases: [{id:'alt',params:{k:1}}],
    workbench: state => ({
      decisionSteps: [0,1].map(i => ({id:'s'+i, choices:[
        {id:'good', valid:true, resultTex: i && state.caseId==='alt' ? wrong : 'y=0'},
        {id:'bad', valid:false, conflictTex: 'TRAP'},
      ]})),
      verifyNote: 'y=0',
    }),
    evaluate: () => ({eqChain:[{lhs:'unclassified', rel:'=', rhs:'0'}]}),
  };
  const math = extractAuthoredMath(spec);
  assert.ok(!math.includes('unclassified'));
  assert.ok(!math.includes('TRAP'));
  assert.equal(runVectorDerivCheck(t, math).status, 'fail');
});
