// Validates a v2 lab.js specification (or delegates legacy .dc.html to legacy/check-dc.cjs).
// Usage: node check.cjs <lab.js | Main.dc.html> [--allow-template]
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { compileFunction } = require('node:vm');

const ml = require('../assets/ml-core.js');
const { createLabController, getPredictConfig, resolveWorkbench } = require('../assets/lab-runtime.js');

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

function loadLabSpec(srcPath, source) {
  ensureMLCoreGlobal();
  const abs = path.resolve(srcPath);
  let spec;
  if (source === undefined) {
    delete require.cache[abs];
    spec = require(abs);
  } else {
    // Use the supplied snapshot so the title and inline bundle come from the same bytes.
    const commonJS = { exports: {} };
    const load = compileFunction(source, ['exports', 'require', 'module', '__filename', '__dirname'], { filename: abs });
    load.call(commonJS.exports, commonJS.exports, createRequire(abs), commonJS, abs, path.dirname(abs));
    spec = commonJS.exports;
  }
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    throw new Error('lab.js must export a plain spec object');
  }
  return spec;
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

function getTraceSteps(spec, modeObj) {
  if (modeObj && Array.isArray(modeObj.traceSteps)) return modeObj.traceSteps;
  if (Array.isArray(spec.traceSteps)) return spec.traceSteps;
  if (spec.traceSteps && typeof spec.traceSteps === 'object' && modeObj && Array.isArray(spec.traceSteps[modeObj.key])) {
    return spec.traceSteps[modeObj.key];
  }
  return null;
}

function buildDefaultState(spec, modeKey) {
  return createLabController(spec, {mode: modeKey, ml}).getState();
}

function buildProbeStates(spec) {
  return createLabController(spec, {ml}).listProbeStates();
}

function hasText(value) {
  return typeof value === 'string' && !!value.trim();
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
    if (arch === 'tuner' || arch === 'trace') {
      const pred = getPredictConfig(spec, m);
      if (!pred || !Array.isArray(pred.options ?? pred.choices) || !(pred.options ?? pred.choices).length) {
        add('SCHEMA_INVALID', `${arch} mode ${m.key} requires a prediction with choices`);
      }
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

  // Older sources can include a separate misconception list for the authored-math audit.
  if (spec.mistakes !== undefined && (!spec.mistakes || typeof spec.mistakes !== 'object')) {
    add('MISTAKES_INVALID', 'invalid spec.mistakes');
  } else if (spec.mistakes) {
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

  function checkWorkbench(wb, location) {
    if (!wb || typeof wb !== 'object') {
      add('WORKBENCH_INVALID', location + ' missing workbench config');
      return;
    }
    const dSteps = wb.decisionSteps;
    if (!Array.isArray(dSteps) || dSteps.length < 2) {
      add('WORKBENCH_INVALID', `${location} decisionSteps must have >= 2 steps`);
    } else {
      dSteps.forEach((step, idx) => {
        const choices = Array.isArray(step && step.choices) ? step.choices : [];
        const nValid = choices.filter((c) => c && c.valid === true).length;
        const nInvalid = choices.filter((c) => c && c.valid === false).length;
        if (nValid !== 1 || nInvalid < 1 || nInvalid > 2) {
          add('WORKBENCH_INVALID', `${location} decisionSteps[${idx}] needs exactly 1 valid:true and 1–2 valid:false choice`);
        }
      });
    }
    if (typeof wb.verifyNote !== 'string' || !wb.verifyNote.trim()) {
      add('WORKBENCH_INVALID', `${location} missing workbench.verifyNote`);
    }
    if (wb.setupSlots && Array.isArray(wb.setupSlots.slots)) {
      for (const slot of wb.setupSlots.slots) {
        const opts = Array.isArray(slot && slot.options) ? slot.options : [];
        if (!opts.some((o) => o && o.valid === true)) {
          add('WORKBENCH_INVALID', `${location} setupSlot ${slot && slot.id} missing valid:true option`);
        }
      }
    }
  }

  // Evaluate all probe states without early return when evaluate is callable
  if (typeof spec.evaluate === 'function') {
    let probes = [];
    try {
      probes = buildProbeStates(spec);
    } catch (error) {
      add('EVAL_THROW', 'probe enumeration: ' + error.message);
    }
    const byMode = new Map();

    for (const probe of probes) {
      const mode = modes.find(m => m && m.key === probe.state.mode);
      if (modeArchetype(spec, mode) === 'workbench') {
        try {
          checkWorkbench(resolveWorkbench(spec, mode, probe.state, ml), probe.label);
        } catch (error) {
          add('WORKBENCH_INVALID', probe.label + ': ' + error.message);
        }
      }
      let res;
      try {
        res = spec.evaluate(probe.state, ml);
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
        for (const { probe, res } of entries) {
          if (!Array.isArray(res.eqChain) || !res.eqChain.length) {
            add('BREAKER_NO_BROKEN_EQ', probe.label + ': missing eqChain');
            continue;
          }
          if (res.eqChain.some(row => !row || typeof row.valid !== 'boolean')) {
            add('BREAKER_NO_BROKEN_EQ', probe.label + ': each relation requires a boolean valid flag');
          }
          const broken = res.eqChain.filter(row => row && row.valid === false);
          if (!broken.length) continue;
          sawBroken = true;
          for (const row of broken) {
            if (!['\\neq', '\\ne', '≠'].includes(row.brokenRel) || !hasText(row.brokenReason)) {
              add('BREAKER_NO_BROKEN_EQ', probe.label + ': broken relation needs inequality and brokenReason');
            }
          }
          const ce = res.counterexample;
          if (!ce || !['title', 'matrixTex', 'checkTex', 'takeaway'].every(key => hasText(ce[key]))) {
            add('BREAKER_NO_BROKEN_EQ', probe.label + ': incomplete counterexample');
          }
        }
        if (!sawBroken) add('BREAKER_NO_BROKEN_EQ', 'mode ' + m.key + ' never produced a broken relation');
      }

      if (arch === 'tuner') {
        const targetStates = new Map();
        for (const { probe, res } of entries) {
          if (!Array.isArray(res.invariants) || !res.invariants.length || res.invariants.some(inv => inv?.ok !== true)) {
            add('TUNER_INVARIANT_BROKEN', probe.label + ': requires nonempty invariants with ok:true');
          }
          if (!Array.isArray(res.targets) || !res.targets.length) {
            add('TUNER_TARGET_STATIC', probe.label + ': missing targets');
            continue;
          }
          for (const target of res.targets) {
            if (!target || target.id == null || typeof target.achieved !== 'boolean') {
              add('TUNER_TARGET_STATIC', probe.label + ': target requires id and boolean achieved');
              continue;
            }
            if (!targetStates.has(target.id)) targetStates.set(target.id, new Set());
            targetStates.get(target.id).add(target.achieved);
          }
        }
        for (const [id, states] of targetStates) {
          if (states.size !== 2) add('TUNER_TARGET_STATIC', 'mode ' + m.key + ': target ' + id + ' never changed');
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
            if (changes.some(c => !c || typeof c.frozen !== 'boolean' ||
                (c.frozen ? c.before == null && c.after == null : c.before == null || c.after == null))) {
              add('TRACE_NO_DIFF', probe.label + ': a frozen variable needs its value and an update needs before and after');
            }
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
