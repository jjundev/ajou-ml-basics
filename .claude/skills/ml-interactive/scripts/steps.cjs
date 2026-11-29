// Evaluates probe states and extracts authored math from a v2 lab.js spec
// (or delegates legacy .dc.html inputs to legacy/steps-dc.cjs).
// Usage: node scripts/steps.cjs <lab.js> [--out <trace.json>] [--authored-math <authored-math.md>]
const fs = require('node:fs');
const path = require('node:path');
const ml = require('../assets/ml-core.js');
const { loadLabSpec, buildDefaultState, buildProbeStates } = require('./check.cjs');

function wrapTex(s) {
  if (typeof s !== 'string') return '';
  const t = s.trim();
  if (!t) return '';
  if (t.includes('$')) return t;
  return `$${t}$`;
}

function pushLine(lines, text) {
  if (typeof text !== 'string') return;
  const t = text.trim();
  if (t) lines.push(t);
}

function collectSteps(srcPath) {
  if (String(srcPath).toLowerCase().endsWith('.dc.html')) {
    return require('../legacy/steps-dc.cjs').stepsReport(srcPath);
  }
  const spec = loadLabSpec(srcPath);
  const probes = buildProbeStates(spec);
  return probes.map(({ label, state }) => ({
    label,
    state,
    result: spec.evaluate(state, ml),
  }));
}

function extractAuthoredMath(spec) {
  const lines = [];
  if (!spec || typeof spec !== 'object') return '';

  pushLine(lines, spec.title ? `# ${spec.title}` : '');

  const modes = Array.isArray(spec.modes) && spec.modes.length > 0
    ? spec.modes
    : [{ key: 'default', label: 'default', archetype: spec.archetype }];

  // Predict (spec-level and mode-level, deduplicated by reference)
  const seenPredict = new Set();
  const predicts = [];
  if (spec.predict) predicts.push(spec.predict);
  for (const m of modes) {
    if (m && m.predict) predicts.push(m.predict);
  }
  for (const p of predicts) {
    if (!p || seenPredict.has(p)) continue;
    seenPredict.add(p);
    pushLine(lines, p.prompt);
    pushLine(lines, p.explain);
  }

  // Mistakes
  if (spec.mistakes && typeof spec.mistakes === 'object') {
    for (const key of Object.keys(spec.mistakes)) {
      const arr = spec.mistakes[key];
      if (!Array.isArray(arr)) continue;
      for (const item of arr) {
        if (!item) continue;
        pushLine(lines, item.title);
        pushLine(lines, item.text);
      }
    }
  }

  // Workbenches (spec-level and mode-level, deduplicated by reference)
  const seenWb = new Set();
  const workbenches = [];
  if (spec.workbench) workbenches.push(spec.workbench);
  for (const m of modes) {
    if (m && m.workbench) workbenches.push(m.workbench);
  }
  for (const wb of workbenches) {
    if (!wb || seenWb.has(wb)) continue;
    seenWb.add(wb);
    pushLine(lines, wb.problemCue);

    if (wb.setupSlots) {
      pushLine(lines, wb.setupSlots.readyNote);
      const slots = Array.isArray(wb.setupSlots.slots) ? wb.setupSlots.slots : [];
      for (const slot of slots) {
        const opts = Array.isArray(slot && slot.options) ? slot.options : [];
        for (const opt of opts) {
          if (!opt || opt.valid !== true) continue;
          pushLine(lines, opt.label);
          pushLine(lines, wrapTex(opt.tex));
        }
      }
    }

    const dSteps = Array.isArray(wb.decisionSteps) ? wb.decisionSteps : [];
    for (const step of dSteps) {
      if (!step) continue;
      pushLine(lines, step.goal);
      pushLine(lines, step.prompt);
      const choices = Array.isArray(step.choices) ? step.choices : [];
      for (const ch of choices) {
        if (!ch || ch.valid !== true) continue;
        pushLine(lines, ch.label);
        pushLine(lines, wrapTex(ch.resultTex));
        pushLine(lines, ch.why);
      }
    }

    pushLine(lines, wrapTex(wb.verifyNote));
  }

  // Default evaluation per mode: valid:true eqChain rows + default formula/summary (+ counterexample if present)
  if (typeof spec.evaluate === 'function') {
    for (const m of modes) {
      if (!m || !m.key) continue;
      let res;
      try {
        res = spec.evaluate(buildDefaultState(spec, m.key), ml);
      } catch (_) {
        continue;
      }
      if (!res || typeof res !== 'object') continue;
      pushLine(lines, wrapTex(res.formula));
      pushLine(lines, res.summary);

      if (Array.isArray(res.eqChain)) {
        for (const row of res.eqChain) {
          if (!row || row.valid === false) continue;
          const eq = [row.lhs, row.rel || '=', row.rhs].filter((x) => typeof x === 'string' && x.trim()).join(' ');
          pushLine(lines, wrapTex(eq));
        }
      }

      if (res.counterexample && typeof res.counterexample === 'object') {
        pushLine(lines, res.counterexample.title);
        pushLine(lines, wrapTex(res.counterexample.matrixTex));
        pushLine(lines, wrapTex(res.counterexample.checkTex));
        pushLine(lines, res.counterexample.takeaway);
      }
    }
  }

  return lines.join('\n\n') + (lines.length ? '\n' : '');
}

function stepsReport(srcPath) {
  return collectSteps(srcPath);
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  let outPath = null;
  let authoredMathPath = null;
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out' && i + 1 < argv.length) {
      outPath = argv[++i];
    } else if (argv[i].startsWith('--out=')) {
      outPath = argv[i].slice('--out='.length);
    } else if (argv[i] === '--authored-math' && i + 1 < argv.length) {
      authoredMathPath = argv[++i];
    } else if (argv[i].startsWith('--authored-math=')) {
      authoredMathPath = argv[i].slice('--authored-math='.length);
    } else {
      positional.push(argv[i]);
    }
  }

  const file = positional[0];
  if (!file || !fs.existsSync(file)) {
    console.error('usage: node scripts/steps.cjs <lab.js> [--out <trace.json>] [--authored-math <authored-math.md>]');
    process.exit(2);
  }

  if (String(file).toLowerCase().endsWith('.dc.html')) {
    const legacy = require('../legacy/steps-dc.cjs').stepsReport(file);
    const json = JSON.stringify(legacy, null, 2);
    if (outPath) {
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      fs.writeFileSync(outPath, json, 'utf8');
    } else {
      console.log(json);
    }
    process.exit(0);
  }

  const steps = collectSteps(file);
  if (authoredMathPath) {
    const md = extractAuthoredMath(loadLabSpec(file));
    fs.mkdirSync(path.dirname(path.resolve(authoredMathPath)), { recursive: true });
    fs.writeFileSync(authoredMathPath, md, 'utf8');
  }
  const json = JSON.stringify(steps, null, 2);
  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, json, 'utf8');
  } else {
    console.log(json);
  }
}

module.exports = { collectSteps, extractAuthoredMath, stepsReport };
