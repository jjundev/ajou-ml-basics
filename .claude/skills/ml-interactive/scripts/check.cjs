// Validates a v2 lab.js specification (or delegates legacy .dc.html to legacy/check-dc.cjs).
// Usage: node check.cjs <lab.js | Main.dc.html> [--allow-template]
const fs = require('node:fs');
const path = require('node:path');

const VALID_ARCHETYPES = new Set(['workbench', 'breaker', 'tuner', 'trace']);
const ALLOWED_XML_URLS = /https?:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink)\b/gi;
const EXTERNAL_URL_RE = /https?:\/\/[^\s"'<>)]+/i;
const HEX_COLOR_RE = /(?<!&)#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-fA-F])/;
const SVG_TEXT_RE = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
const SVG_NOTATION_RE = /(?:[A-Za-z0-9]_[A-Za-z0-9]|[A-Za-z0-9]\^[A-Za-z0-9+-]|\$|\\[A-Za-z]+)/;

function ensureMLCoreGlobal() {
  if (!globalThis.MLCore) {
    const core = require('../assets/ml-core.js');
    globalThis.MLCore = core;
    if (!globalThis.MLMath) globalThis.MLMath = core;
  }
}

function loadLabSpec(srcPath) {
  ensureMLCoreGlobal();
  const abs = path.resolve(srcPath);
  delete require.cache[abs];
  const spec = require(abs);
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    throw new Error('lab.js must export a plain spec object');
  }
  return spec;
}

function getModes(spec) {
  if (Array.isArray(spec.modes) && spec.modes.length > 0) return spec.modes;
  return [{ key: 'default', label: 'default', archetype: spec.archetype }];
}

function modeArchetype(spec, modeObj) {
  return (modeObj && modeObj.archetype) || spec.archetype || null;
}

function appliesToMode(item, modeKey) {
  if (!item || typeof item !== 'object') return false;
  if (item.mode != null) return item.mode === modeKey;
  if (Array.isArray(item.modes)) return item.modes.includes(modeKey);
  return true;
}

function getWorkbench(spec, modeObj) {
  return (modeObj && modeObj.workbench) || spec.workbench || null;
}

function getTraceSteps(spec, modeObj) {
  if (modeObj && Array.isArray(modeObj.traceSteps)) return modeObj.traceSteps;
  if (Array.isArray(spec.traceSteps)) return spec.traceSteps;
  if (spec.traceSteps && typeof spec.traceSteps === 'object' && modeObj && Array.isArray(spec.traceSteps[modeObj.key])) {
    return spec.traceSteps[modeObj.key];
  }
  return null;
}

function getPredict(spec, modeObj) {
  if (modeObj && modeObj.predict) return modeObj.predict;
  if (spec.predict && (!spec.predict.mode || (modeObj && spec.predict.mode === modeObj.key))) {
    return spec.predict;
  }
  return null;
}

function validSlotsMap(wb) {
  const out = {};
  const slots = (wb && wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];
  for (const slot of slots) {
    const opts = Array.isArray(slot.options) ? slot.options : [];
    const okOpt = opts.find((o) => o && o.valid === true) || opts[0];
    out[slot.id] = okOpt ? okOpt.id : (slot.def ?? null);
  }
  return out;
}

function buildDefaultState(spec, modeKey) {
  const modes = getModes(spec);
  const modeObj = (modeKey ? modes.find((m) => m.key === modeKey) : null) || modes[0];
  const activeMode = modeObj ? modeObj.key : 'default';

  const params = {};
  for (const p of (Array.isArray(spec.params) ? spec.params : [])) {
    if (!p || !p.key) continue;
    params[p.key] = p.def !== undefined ? p.def : (p.min !== undefined ? p.min : 0);
  }

  const conds = {};
  for (const c of (Array.isArray(spec.conds) ? spec.conds : [])) {
    if (!c || !c.key) continue;
    conds[c.key] = c.def !== undefined ? Boolean(c.def) : true;
  }

  const cases = (Array.isArray(spec.cases) ? spec.cases : []).filter((c) => appliesToMode(c, activeMode));
  const caseKey = cases.length > 0 ? (cases[0].key ?? cases[0].id ?? '0') : null;

  const wb = getWorkbench(spec, modeObj);
  const workbenchSlots = {};
  let slotsReady = true;
  const slots = (wb && wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];
  for (const slot of slots) {
    const opts = Array.isArray(slot.options) ? slot.options : [];
    const chosenId = slot.def !== undefined ? slot.def : (opts[0] ? opts[0].id : null);
    workbenchSlots[slot.id] = chosenId;
    const chosenOpt = opts.find((o) => o && o.id === chosenId);
    if (!chosenOpt || chosenOpt.valid !== true) slotsReady = false;
  }

  return {
    mode: activeMode,
    params,
    conds,
    caseKey,
    stepIndex: 0,
    traceIndex: 0,
    predict: { choice: null, submitted: false, verified: false },
    workbenchSlots,
    slotsReady,
    workbenchStep: 0,
    workbenchChoices: {},
    workbenchConflict: null,
    workbenchCompleted: false,
    theme: 'light',
  };
}

function applyPatch(state, patch) {
  if (!patch || typeof patch !== 'object') return;
  if (patch.params && typeof patch.params === 'object') Object.assign(state.params, patch.params);
  if (patch.conds && typeof patch.conds === 'object') Object.assign(state.conds, patch.conds);
  if (patch.preset && typeof patch.preset === 'object') applyPatch(state, patch.preset);
  if (patch.state && typeof patch.state === 'object') Object.assign(state, patch.state);
  if (patch.traceIndex !== undefined) state.traceIndex = patch.traceIndex;
}

function buildProbeStates(spec) {
  const probes = [];
  const modes = getModes(spec);

  for (const m of modes) {
    const base = () => structuredClone(buildDefaultState(spec, m.key));

    // 1. Per-mode default
    probes.push({ label: `mode:${m.key}:default`, state: base() });

    // 2. Cases
    const cases = (Array.isArray(spec.cases) ? spec.cases : []).filter((c) => appliesToMode(c, m.key));
    cases.forEach((c, idx) => {
      const s = base();
      applyPatch(s, c);
      s.caseKey = c.key ?? c.id ?? String(idx);
      probes.push({ label: `mode:${m.key}:case:${s.caseKey}`, state: s });
    });

    // 3. Steps
    const steps = (Array.isArray(spec.steps) ? spec.steps : []).filter((st) => appliesToMode(st, m.key));
    steps.forEach((st, idx) => {
      const s = base();
      s.stepIndex = idx;
      applyPatch(s, st);
      probes.push({ label: `mode:${m.key}:step:${st.id ?? st.key ?? idx}`, state: s });
    });

    // 4. Params min & max
    const params = (Array.isArray(spec.params) ? spec.params : []).filter((p) => appliesToMode(p, m.key));
    for (const p of params) {
      if (p.min !== undefined) {
        const s = base();
        s.params[p.key] = p.min;
        probes.push({ label: `mode:${m.key}:param:${p.key}:min`, state: s });
      }
      if (p.max !== undefined) {
        const s = base();
        s.params[p.key] = p.max;
        probes.push({ label: `mode:${m.key}:param:${p.key}:max`, state: s });
      }
    }

    // 5. Conds single-flip
    const conds = (Array.isArray(spec.conds) ? spec.conds : []).filter((c) => appliesToMode(c, m.key));
    for (const c of conds) {
      const s = base();
      s.conds[c.key] = !s.conds[c.key];
      probes.push({ label: `mode:${m.key}:cond:${c.key}:flip`, state: s });
    }

    // 6. traceSteps indices (0, mid, length - 1)
    const traceArr = getTraceSteps(spec, m);
    if (traceArr && traceArr.length > 0) {
      const rawIndices = [0, Math.floor((traceArr.length - 1) / 2), traceArr.length - 1];
      const uniqueIndices = [...new Set(rawIndices)].sort((a, b) => a - b);
      for (const idx of uniqueIndices) {
        const s = base();
        s.traceIndex = idx;
        probes.push({ label: `mode:${m.key}:trace:${idx}`, state: s });
      }
    }

    // 7. predict answered / verified states
    const pred = getPredict(spec, m);
    if (pred) {
      const opts = Array.isArray(pred.options) ? pred.options : (Array.isArray(pred.choices) ? pred.choices : []);
      const firstChoice = opts[0] ? (opts[0].id ?? opts[0].key ?? opts[0].value ?? 0) : 0;
      const correctOpt = opts.find((o) => o && (o.correct === true || o.valid === true));
      const verifiedChoice = pred.answer !== undefined
        ? pred.answer
        : (correctOpt ? (correctOpt.id ?? correctOpt.key ?? correctOpt.value ?? firstChoice) : firstChoice);

      const sAns = base();
      sAns.predict = { choice: firstChoice, submitted: true, verified: false };
      probes.push({ label: `mode:${m.key}:predict:answered`, state: sAns });

      const sVer = base();
      sVer.predict = { choice: verifiedChoice, submitted: true, verified: true };
      if (pred.check && pred.check.after) applyPatch(sVer, pred.check.after);
      probes.push({ label: `mode:${m.key}:predict:verified`, state: sVer });
    }

    // 8. workbench states
    if (modeArchetype(spec, m) === 'workbench') {
      const wb = getWorkbench(spec, m);
      if (wb) {
        const validSlots = validSlotsMap(wb);
        const slots = (wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];

        // Initial slot state
        probes.push({ label: `mode:${m.key}:workbench:slots:init`, state: base() });

        // Single invalid slot option per slot
        for (const slot of slots) {
          const opts = Array.isArray(slot.options) ? slot.options : [];
          const badOpt = opts.find((o) => o && o.valid === false);
          if (badOpt) {
            const s = base();
            s.workbenchSlots = { ...validSlots, [slot.id]: badOpt.id };
            s.slotsReady = false;
            s.workbenchConflict = { slotId: slot.id, optionId: badOpt.id };
            probes.push({ label: `mode:${m.key}:workbench:slot:${slot.id}:invalid:${badOpt.id}`, state: s });
          }
        }

        // Slot-ready state
        const makeReady = () => {
          const s = base();
          s.workbenchSlots = { ...validSlots };
          s.slotsReady = true;
          s.workbenchStep = 0;
          s.workbenchChoices = {};
          s.workbenchConflict = null;
          s.workbenchCompleted = false;
          return s;
        };
        probes.push({ label: `mode:${m.key}:workbench:slots:ready`, state: makeReady() });

        // Each decisionSteps[i] with each valid: false choice conflict open
        const dSteps = Array.isArray(wb.decisionSteps) ? wb.decisionSteps : [];
        const accChoices = {};
        for (let i = 0; i < dSteps.length; i++) {
          const step = dSteps[i];
          const choices = Array.isArray(step && step.choices) ? step.choices : [];
          for (const ch of choices) {
            if (ch && ch.valid === false) {
              const s = makeReady();
              s.workbenchStep = i;
              s.workbenchChoices = { ...accChoices, [step.id]: ch.id };
              s.workbenchConflict = { stepId: step.id, choiceId: ch.id };
              probes.push({
                label: `mode:${m.key}:workbench:step:${step.id ?? i}:conflict:${ch.id}`,
                state: s,
              });
            }
          }
          const okChoice = choices.find((ch) => ch && ch.valid === true);
          if (okChoice && step && step.id != null) {
            accChoices[step.id] = okChoice.id;
          }
        }

        // Full valid completion
        const sDone = makeReady();
        sDone.workbenchStep = dSteps.length;
        sDone.workbenchChoices = { ...accChoices };
        sDone.workbenchConflict = null;
        sDone.workbenchCompleted = true;
        probes.push({ label: `mode:${m.key}:workbench:complete`, state: sDone });
      }
    }
  }

  return probes;
}

function hasExternalUrl(str) {
  if (typeof str !== 'string' || !str) return false;
  const cleaned = str.replace(ALLOWED_XML_URLS, '');
  return EXTERNAL_URL_RE.test(cleaned);
}

function findNonFinite(val, pathPrefix = '') {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? null : (pathPrefix || 'number');
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) {
      const hit = findNonFinite(val[i], `${pathPrefix}[${i}]`);
      if (hit) return hit;
    }
    return null;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      const hit = findNonFinite(v, pathPrefix ? `${pathPrefix}.${k}` : k);
      if (hit) return hit;
    }
  }
  return null;
}

function collectStringsAndSvgs(val, svgs, strings) {
  if (typeof val === 'string') {
    strings.push(val);
    if (val.includes('<svg')) svgs.push(val);
    return;
  }
  if (Array.isArray(val)) {
    for (const item of val) collectStringsAndSvgs(item, svgs, strings);
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (k === 'svg' && typeof v === 'string') {
        svgs.push(v);
        strings.push(v);
      } else {
        collectStringsAndSvgs(v, svgs, strings);
      }
    }
  }
}

function inspectSvg(svg, label, add) {
  if (HEX_COLOR_RE.test(svg)) {
    const m = svg.match(HEX_COLOR_RE);
    add('HEX_IN_SVG', `${label}: ${m[0]}`);
  }
  let m;
  SVG_TEXT_RE.lastIndex = 0;
  while ((m = SVG_TEXT_RE.exec(svg)) !== null) {
    const plain = m[1].replace(/<[^>]+>/g, '');
    if (SVG_NOTATION_RE.test(plain)) {
      add('SVG_TEXT_NOTATION', `${label}: ${plain.trim()}`);
    }
  }
}

function check(srcPath, opts = {}) {
  if (String(srcPath).toLowerCase().endsWith('.dc.html')) {
    return require('../legacy/check-dc.cjs').check(srcPath, opts);
  }

  const errors = [];
  const details = [];
  const add = (code, detail) => {
    if (!errors.includes(code)) errors.push(code);
    details.push(detail ? `${code} — ${detail}` : code);
  };

  let rawSrc;
  try {
    rawSrc = fs.readFileSync(srcPath, 'utf8');
  } catch (e) {
    add('LOAD_ERROR', e.message);
    return { ok: false, errors, details };
  }

  if (hasExternalUrl(rawSrc)) {
    add('EXTERNAL_URL', 'source contains external http(s) URL');
  }

  let spec;
  try {
    spec = loadLabSpec(srcPath);
  } catch (e) {
    add('LOAD_ERROR', e.message);
    return { ok: false, errors, details };
  }

  // Schema checks
  if (typeof spec.id !== 'string' || !spec.id.trim()) add('SCHEMA_INVALID', 'missing spec.id');
  if (typeof spec.title !== 'string' || !spec.title.trim()) add('SCHEMA_INVALID', 'missing spec.title');
  if (typeof spec.evaluate !== 'function') add('SCHEMA_INVALID', 'missing spec.evaluate()');
  if (!Array.isArray(spec.modes) || spec.modes.length === 0) {
    add('SCHEMA_INVALID', 'spec.modes must be a non-empty array');
  }
  if (spec.archetype !== undefined && !VALID_ARCHETYPES.has(spec.archetype)) {
    add('SCHEMA_INVALID', `unknown archetype: ${spec.archetype}`);
  }

  const modes = Array.isArray(spec.modes) ? spec.modes : [];
  const seenModeKeys = new Set();
  for (const m of modes) {
    if (!m || typeof m.key !== 'string' || !m.key.trim() || typeof m.label !== 'string' || !m.label.trim()) {
      add('SCHEMA_INVALID', 'mode must have non-empty key and label');
      continue;
    }
    if (seenModeKeys.has(m.key)) add('SCHEMA_INVALID', `duplicate mode key: ${m.key}`);
    seenModeKeys.add(m.key);

    const arch = modeArchetype(spec, m);
    if (!arch || !VALID_ARCHETYPES.has(arch)) {
      add('SCHEMA_INVALID', `mode ${m.key} has invalid archetype: ${arch}`);
    }
    if (arch === 'breaker') {
      const modeConds = (Array.isArray(spec.conds) ? spec.conds : []).filter((c) => appliesToMode(c, m.key));
      if (modeConds.length === 0) add('SCHEMA_INVALID', `breaker mode ${m.key} requires >= 1 cond`);
    }
    if (arch === 'tuner') {
      const modeParams = (Array.isArray(spec.params) ? spec.params : []).filter((p) => appliesToMode(p, m.key));
      if (modeParams.length === 0) add('SCHEMA_INVALID', `tuner mode ${m.key} requires >= 1 param`);
    }
    if (arch === 'trace') {
      const tr = getTraceSteps(spec, m);
      if (!Array.isArray(tr) || tr.length < 2) {
        add('SCHEMA_INVALID', `trace mode ${m.key} requires traceSteps with length >= 2`);
      }
    }
  }

  // Mistakes check
  if (!spec.mistakes || typeof spec.mistakes !== 'object') {
    add('MISTAKES_INVALID', 'missing spec.mistakes');
  } else {
    for (const m of modes) {
      if (!m || !m.key) continue;
      const list = spec.mistakes[m.key];
      const validList = Array.isArray(list) && list.length >= 3 && list.every(
        (it) => it && typeof it.title === 'string' && it.title.trim() && typeof it.text === 'string' && it.text.trim()
      );
      if (!validList) {
        add('MISTAKES_INVALID', `mistakes.${m.key} must have >= 3 valid {title, text} items`);
      }
    }
  }

  // Workbench static checks
  for (const m of modes) {
    if (modeArchetype(spec, m) !== 'workbench') continue;
    const wb = getWorkbench(spec, m);
    if (!wb || typeof wb !== 'object') {
      add('WORKBENCH_INVALID', `mode ${m.key} missing workbench config`);
      continue;
    }
    const dSteps = wb.decisionSteps;
    if (!Array.isArray(dSteps) || dSteps.length < 2) {
      add('WORKBENCH_INVALID', `mode ${m.key} decisionSteps must have >= 2 steps`);
    } else {
      dSteps.forEach((step, idx) => {
        const choices = Array.isArray(step && step.choices) ? step.choices : [];
        const nValid = choices.filter((c) => c && c.valid === true).length;
        const nInvalid = choices.filter((c) => c && c.valid === false).length;
        if (nValid !== 1 || nInvalid < 1) {
          add('WORKBENCH_INVALID', `mode ${m.key} decisionSteps[${idx}] needs exactly 1 valid:true and >=1 valid:false choice`);
        }
      });
    }
    if (typeof wb.verifyNote !== 'string' || !wb.verifyNote.trim()) {
      add('WORKBENCH_INVALID', `mode ${m.key} missing workbench.verifyNote`);
    }
    if (wb.setupSlots && Array.isArray(wb.setupSlots.slots)) {
      for (const slot of wb.setupSlots.slots) {
        const opts = Array.isArray(slot && slot.options) ? slot.options : [];
        if (!opts.some((o) => o && o.valid === true)) {
          add('WORKBENCH_INVALID', `mode ${m.key} setupSlot ${slot && slot.id} missing valid:true option`);
        }
      }
    }
  }

  // Evaluate all probe states without early return when evaluate is callable
  if (typeof spec.evaluate === 'function') {
    const probes = buildProbeStates(spec);
    const byMode = new Map();

    for (const probe of probes) {
      let res;
      try {
        res = spec.evaluate(probe.state);
      } catch (e) {
        add('EVAL_THROW', `${probe.label}: ${e.message}`);
        continue;
      }
      if (!res || typeof res !== 'object') {
        add('EVAL_THROW', `${probe.label}: evaluate() must return an object`);
        continue;
      }

      const badNum = findNonFinite(res);
      if (badNum) {
        add('EVAL_NON_FINITE', `${probe.label}: non-finite number at ${badNum}`);
      }

      const svgs = [];
      const strings = [];
      collectStringsAndSvgs(res, svgs, strings);
      for (const svg of svgs) inspectSvg(svg, probe.label, add);
      for (const s of strings) {
        if (hasExternalUrl(s)) add('EXTERNAL_URL', `${probe.label}: evaluate output contains external URL`);
      }

      const modeKey = probe.state.mode;
      if (!byMode.has(modeKey)) byMode.set(modeKey, []);
      byMode.get(modeKey).push({ probe, res });
    }

    // Archetype runtime checks
    for (const m of modes) {
      if (!m || !m.key) continue;
      const arch = modeArchetype(spec, m);
      const entries = byMode.get(m.key) || [];

      if (arch === 'breaker') {
        let sawBroken = false;
        let brokenMissingCe = false;
        for (const { res } of entries) {
          const broken = Array.isArray(res.eqChain) && res.eqChain.some((row) => row && row.valid === false);
          if (broken) {
            sawBroken = true;
            const ce = res.counterexample;
            if (!ce || typeof ce !== 'object' || !ce.title) {
              brokenMissingCe = true;
            }
          }
        }
        if (!sawBroken) {
          add('BREAKER_NO_BROKEN_EQ', `mode ${m.key} never produced valid:false in eqChain`);
        } else if (brokenMissingCe) {
          add('BREAKER_NO_BROKEN_EQ', `mode ${m.key} produced valid:false in eqChain without counterexample`);
        }
      }

      if (arch === 'tuner') {
        let sawTrue = false;
        let sawFalse = false;
        for (const { probe, res } of entries) {
          if (Array.isArray(res.invariants)) {
            for (const inv of res.invariants) {
              if (!inv || inv.ok !== true) {
                add('TUNER_INVARIANT_BROKEN', `${probe.label}: invariant ${inv && (inv.id || inv.label)} ok !== true`);
              }
            }
          }
          if (Array.isArray(res.targets)) {
            for (const tgt of res.targets) {
              if (tgt && tgt.achieved === true) sawTrue = true;
              if (tgt && tgt.achieved === false) sawFalse = true;
            }
          }
        }
        if (!(sawTrue && sawFalse)) {
          add('TUNER_TARGET_STATIC', `mode ${m.key} targets never flipped between achieved:false and achieved:true`);
        }
      }

      if (arch === 'trace') {
        const positiveEntries = entries.filter(({ probe }) => probe.state.traceIndex > 0);
        if (positiveEntries.length === 0) {
          add('TRACE_NO_DIFF', `mode ${m.key} has no traceIndex > 0 probes`);
        } else {
          for (const { probe, res } of positiveEntries) {
            const changes = Array.isArray(res.changes) ? res.changes : [];
            const hasFrozen = changes.some((c) => c && c.frozen === true);
            const hasUpdated = changes.some((c) => c && c.frozen === false);
            if (!hasFrozen || !hasUpdated) {
              add('TRACE_NO_DIFF', `${probe.label}: changes must include both frozen:true and frozen:false items`);
            }
          }
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, details };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  if (!file || !fs.existsSync(file)) {
    console.error('usage: node check.cjs <lab.js | Main.dc.html> [--allow-template]');
    process.exit(2);
  }
  const r = check(file, { allowTemplate: args.includes('--allow-template') });
  console.log(r.ok ? 'ok' : r.details.join('\n'));
  process.exit(r.ok ? 0 : 1);
}

module.exports = { loadLabSpec, buildDefaultState, buildProbeStates, check };
