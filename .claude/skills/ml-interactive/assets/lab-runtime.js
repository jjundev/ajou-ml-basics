(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var api = factory();
    root.MLLabRuntime = api;
  }
})(globalThis, function () {
  'use strict';

  var CUSTOM_CASE_ID = '__custom__';
  var CUSTOM_CASE_LABEL = '직접 설정';

  function cloneVal(v) {
    if (v === null || v === undefined || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(cloneVal);
    var out = {};
    var keys = Object.keys(v);
    for (var i = 0; i < keys.length; i++) {
      out[keys[i]] = cloneVal(v[keys[i]]);
    }
    return out;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getModes(spec) {
    if (Array.isArray(spec.modes) && spec.modes.length > 0) return spec.modes;
    return [{ key: 'default', label: '기본', archetype: spec.archetype || 'tuner' }];
  }

  function getModeObj(spec, modeKey) {
    var modes = getModes(spec);
    if (modeKey) {
      for (var i = 0; i < modes.length; i++) {
        if (modes[i] && modes[i].key === modeKey) return modes[i];
      }
    }
    return modes[0];
  }

  function getModeArchetype(spec, modeObj) {
    return (modeObj && modeObj.archetype) || spec.archetype || 'tuner';
  }

  function appliesToMode(item, modeKey) {
    if (!item || typeof item !== 'object') return false;
    if (item.mode != null) return item.mode === modeKey;
    if (Array.isArray(item.modes)) return item.modes.indexOf(modeKey) !== -1;
    return true;
  }

  function getTraceSteps(spec, modeObj) {
    if (modeObj && Array.isArray(modeObj.traceSteps)) return modeObj.traceSteps;
    if (Array.isArray(spec.traceSteps)) return spec.traceSteps;
    if (spec.traceSteps && typeof spec.traceSteps === 'object' && modeObj && Array.isArray(spec.traceSteps[modeObj.key])) {
      return spec.traceSteps[modeObj.key];
    }
    return [];
  }

  function normalizeTraceIndex(spec, modeKey, value) {
    var steps = getTraceSteps(spec, getModeObj(spec, modeKey));
    var number = Number(value);
    var index = Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0;
    return steps.length ? Math.min(index, steps.length - 1) : index;
  }

  function initialPrediction(dismissed = false) {
    return { choice: null, submitted: false, verified: false, dismissed: dismissed, comparison: null };
  }

  function getPredictConfig(spec, modeObj) {
    if (modeObj && modeObj.predict) return modeObj.predict;
    if (spec.predict && (!spec.predict.mode || (modeObj && spec.predict.mode === modeObj.key))) {
      return spec.predict;
    }
    return null;
  }

  function predictionOptions(pred) {
    if (!pred) return [];
    return Array.isArray(pred.options) ? pred.options : (pred.choices || []);
  }

  function predictionId(option, index) {
    return option.id ?? option.key ?? option.value ?? index;
  }

  function resolveWorkbench(spec, modeObj, state, ml) {
    var raw = (modeObj && modeObj.workbench) || spec.workbench || null;
    if (!raw) return null;
    if (typeof raw === 'function') {
      return raw(state, ml) || null;
    }
    return raw;
  }

  function caseKeyOf(c, idx) {
    if (!c) return String(idx);
    if (c.id !== undefined) return String(c.id);
    if (c.key !== undefined) return String(c.key);
    return String(idx);
  }

  function numEq(a, b) {
    if (typeof a === 'number' && typeof b === 'number') {
      return Math.abs(a - b) <= 1e-9;
    }
    return a === b;
  }

  function applyPatchToState(state, patch) {
    if (!patch || typeof patch !== 'object') return;
    if (patch.params && typeof patch.params === 'object') {
      var pKeys = Object.keys(patch.params);
      for (var i = 0; i < pKeys.length; i++) {
        state.params[pKeys[i]] = patch.params[pKeys[i]];
      }
    }
    if (patch.conds && typeof patch.conds === 'object') {
      var cKeys = Object.keys(patch.conds);
      for (var j = 0; j < cKeys.length; j++) {
        state.conds[cKeys[j]] = Boolean(patch.conds[cKeys[j]]);
      }
    }
    if (patch.preset && typeof patch.preset === 'object') {
      applyPatchToState(state, patch.preset);
    }
    if (patch.state && typeof patch.state === 'object') {
      var sKeys = Object.keys(patch.state);
      for (var k = 0; k < sKeys.length; k++) {
        state[sKeys[k]] = cloneVal(patch.state[sKeys[k]]);
      }
    }
    if (patch.traceIndex !== undefined) {
      state.traceIndex = patch.traceIndex;
    }
  }

  function matchCaseId(spec, modeKey, state) {
    var cases = (Array.isArray(spec.cases) ? spec.cases : []).filter(function (c) {
      return appliesToMode(c, modeKey);
    });
    if (cases.length === 0) return null;
    var firstMatch = CUSTOM_CASE_ID;

    for (var i = 0; i < cases.length; i++) {
      var c = cases[i];
      var match = true;
      var cParams = (c.params && typeof c.params === 'object') ? c.params : (c.preset && c.preset.params ? c.preset.params : null);
      var cConds = (c.conds && typeof c.conds === 'object') ? c.conds : (c.preset && c.preset.conds ? c.preset.conds : null);

      if (cParams) {
        var pKeys = Object.keys(cParams);
        for (var p = 0; p < pKeys.length; p++) {
          if (!numEq(state.params[pKeys[p]], cParams[pKeys[p]])) {
            match = false;
            break;
          }
        }
      }
      if (match && cConds) {
        var cKeys = Object.keys(cConds);
        for (var q = 0; q < cKeys.length; q++) {
          if (Boolean(state.conds[cKeys[q]]) !== Boolean(cConds[cKeys[q]])) {
            match = false;
            break;
          }
        }
      }
      if (match && c.traceIndex !== undefined && state.traceIndex !== normalizeTraceIndex(spec, modeKey, c.traceIndex)) {
        match = false;
      }
      if (match) {
        var id = caseKeyOf(c, i);
        if (id === state.caseId) return id;
        if (firstMatch === CUSTOM_CASE_ID) firstMatch = id;
      }
    }
    return firstMatch;
  }

  function computeSlotsInit(wb) {
    var slotChoices = {};
    var slotsReady = true;
    var slots = (wb && wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var opts = Array.isArray(slot.options) ? slot.options : [];
      var chosenId = slot.def !== undefined ? slot.def : (opts[0] ? opts[0].id : null);
      slotChoices[slot.id] = chosenId;
      var chosenOpt = null;
      for (var j = 0; j < opts.length; j++) {
        if (opts[j] && opts[j].id === chosenId) {
          chosenOpt = opts[j];
          break;
        }
      }
      if (!chosenOpt || chosenOpt.valid !== true) {
        slotsReady = false;
      }
    }
    return { slotChoices: slotChoices, slotsReady: slotsReady };
  }

  function computeSlotsReady(wb, slotChoices) {
    var slots = (wb && wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var opts = Array.isArray(slot.options) ? slot.options : [];
      var chosenId = slotChoices ? slotChoices[slot.id] : null;
      var chosenOpt = null;
      for (var j = 0; j < opts.length; j++) {
        if (opts[j] && opts[j].id === chosenId) {
          chosenOpt = opts[j];
          break;
        }
      }
      if (!chosenOpt || chosenOpt.valid !== true) return false;
    }
    return true;
  }

  function validSlotsMap(wb) {
    var out = {};
    var slots = (wb && wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var opts = Array.isArray(slot.options) ? slot.options : [];
      var okOpt = null;
      for (var j = 0; j < opts.length; j++) {
        if (opts[j] && opts[j].valid === true) {
          okOpt = opts[j];
          break;
        }
      }
      if (!okOpt && opts[0]) okOpt = opts[0];
      out[slot.id] = okOpt ? okOpt.id : (slot.def !== undefined ? slot.def : null);
    }
    return out;
  }

  function syncLegacyAliases(state) {
    state.caseKey = state.caseId;
    state.workbenchSlots = state.slotChoices;
    state.workbenchConflict = state.openConflict;
    return state;
  }

  function resetScenarioWorkbench(spec, state, ml) {
    state.workbenchStep = 0;
    state.workbenchChoices = {};
    state.openConflict = null;
    state.workbenchCompleted = false;
    state.slotChoices = {};
    state.slotsReady = true;
    syncLegacyAliases(state);
    var wb = resolveWorkbench(spec, getModeObj(spec, state.mode), state, ml);
    Object.assign(state, computeSlotsInit(wb));
    syncLegacyAliases(state);
    return wb;
  }

  function createInitialState(spec, modeKey, ml) {
    var modeObj = getModeObj(spec, modeKey);
    var activeMode = modeObj ? modeObj.key : 'default';

    var params = {};
    var pList = Array.isArray(spec.params) ? spec.params : [];
    for (var i = 0; i < pList.length; i++) {
      var p = pList[i];
      if (!p || !p.key) continue;
      params[p.key] = p.def !== undefined ? p.def : (p.min !== undefined ? p.min : 0);
    }

    var conds = {};
    var cList = Array.isArray(spec.conds) ? spec.conds : [];
    for (var j = 0; j < cList.length; j++) {
      var c = cList[j];
      if (!c || !c.key) continue;
      conds[c.key] = c.def !== undefined ? Boolean(c.def) : true;
    }

    var toggles = { dimBadge: true };
    if (Array.isArray(spec.toggles)) {
      for (var t = 0; t < spec.toggles.length; t++) {
        var tg = spec.toggles[t];
        if (tg && tg.key) toggles[tg.key] = tg.def !== undefined ? Boolean(tg.def) : true;
      }
    }

    var state = {
      mode: activeMode,
      caseId: null,
      caseKey: null,
      params: params,
      conds: conds,
      stepIndex: 0,
      traceIndex: 0,
      slotChoices: {},
      workbenchSlots: {},
      slotsReady: true,
      workbenchStep: 0,
      workbenchChoices: {},
      openConflict: null,
      workbenchConflict: null,
      workbenchCompleted: false,
      predict: initialPrediction(),
      focusCell: null,
      toggles: toggles,
      theme: 'light',
      panels: { left: true, right: true },
      drawer: 'none',
    };

    state.caseId = matchCaseId(spec, activeMode, state);
    syncLegacyAliases(state);

    resetScenarioWorkbench(spec, state, ml);
    return state;
  }

  // --- SVG Plot2D Renderer ---

  function formatSvgText(raw) {
    var str = String(raw == null ? '' : raw).trim();
    // Strip wrapping $...$ if passed
    if (str.length >= 2 && str[0] === '$' && str[str.length - 1] === '$') {
      str = str.slice(1, -1);
    }
    // Replace common LaTeX greek/math tokens to clean Unicode for SVG text
    var tokenMap = {
      '\\pi': 'π',
      '\\theta': 'θ',
      '\\lambda': 'λ',
      '\\mu': 'μ',
      '\\sigma': 'σ',
      '\\Sigma': 'Σ',
      '\\Phi': 'Φ',
      '\\Delta': 'Δ',
      '\\alpha': 'α',
      '\\beta': 'β',
      '\\gamma': 'γ',
      '\\le': '≤',
      '\\ge': '≥',
      '\\neq': '≠',
      '\\cdot': '·',
      '\\times': '×',
      '\\infty': '∞',
    };
    var tKeys = Object.keys(tokenMap);
    for (var k = 0; k < tKeys.length; k++) {
      str = str.split(tKeys[k]).join(tokenMap[tKeys[k]]);
    }
    // Strip any remaining bare $ or backslash commands
    str = str.replace(/\$/g, '').replace(/\\([A-Za-z]+)/g, '$1');

    // Tokenize subscripts and superscripts cleanly
    var out = '';
    var i = 0;
    while (i < str.length) {
      var ch = str[i];
      if ((ch === '_' || ch === '^') && i + 1 < str.length) {
        var shift = ch === '_' ? 'sub' : 'super';
        var inner = '';
        if (str[i + 1] === '{') {
          var close = str.indexOf('}', i + 2);
          if (close !== -1) {
            inner = str.slice(i + 2, close);
            i = close + 1;
          } else {
            inner = str.slice(i + 2);
            i = str.length;
          }
        } else {
          var m = str.slice(i + 1).match(/^[\p{L}\p{M}\p{N}+-]+/u);
          if (m) {
            inner = m[0];
            i += 1 + inner.length;
          } else {
            out += escapeHtml(ch);
            i += 1;
            continue;
          }
        }
        out += '<tspan baseline-shift="' + shift + '" font-size="78%">' + escapeHtml(inner) + '</tspan>';
      } else {
        out += escapeHtml(ch);
        i += 1;
      }
    }
    return out;
  }

  function sanitizeFigClass(cls, fallback) {
    var c = String(cls || fallback || 'fig-ink').trim();
    var parts = c.split(/\s+/).filter(function (p) {
      return /^fig-[a-z0-9-]+$/.test(p) || p === 'sym';
    });
    return parts.length > 0 ? parts.join(' ') : (fallback || 'fig-ink');
  }

  function fmtTick(v) {
    if (!Number.isFinite(v)) return '0';
    if (Math.abs(v) < 1e-10) return '0';
    if (Math.abs(v) >= 100 || Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
    return String(Number(v.toFixed(2)));
  }

  function renderPlot2dSvg(plot2d) {
    var W = 560;
    var H = 380;
    var pad = { left: 56, right: 32, top: 44, bottom: 62 };
    var innerW = W - pad.left - pad.right;
    var innerH = H - pad.top - pad.bottom;

    if (!plot2d || typeof plot2d !== 'object') {
      return '<svg xmlns="http://www.w3.org/2000/svg" class="plot2d-svg" viewBox="0 0 560 380"></svg>';
    }

    var xDom = Array.isArray(plot2d.xDomain) && plot2d.xDomain.length === 2 ? plot2d.xDomain : [0, 1];
    var yDom = Array.isArray(plot2d.yDomain) && plot2d.yDomain.length === 2 ? plot2d.yDomain : [0, 1];
    var xMin = Number.isFinite(xDom[0]) ? xDom[0] : 0;
    var xMax = Number.isFinite(xDom[1]) && xDom[1] !== xMin ? xDom[1] : xMin + 1;
    var yMin = Number.isFinite(yDom[0]) ? yDom[0] : 0;
    var yMax = Number.isFinite(yDom[1]) && yDom[1] !== yMin ? yDom[1] : yMin + 1;

    function sx(x) {
      return pad.left + ((x - xMin) / (xMax - xMin)) * innerW;
    }
    function sy(y) {
      return pad.top + (1 - (y - yMin) / (yMax - yMin)) * innerH;
    }
    function n(v) {
      return Number(v.toFixed(2));
    }

    var parts = [];
    var ariaLabel = escapeHtml(plot2d.title || plot2d.ariaLabel || '2D 그래프');
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" class="plot2d-svg" viewBox="0 0 560 380" role="img" aria-label="' + ariaLabel + '">');

    // Grid & ticks
    var xTicks = 4;
    var yTicks = 4;
    for (var gi = 0; gi <= xTicks; gi++) {
      var xv = xMin + (gi / xTicks) * (xMax - xMin);
      var gx = n(sx(xv));
      parts.push('<line class="fig-grid sym" x1="' + gx + '" y1="' + pad.top + '" x2="' + gx + '" y2="' + (H - pad.bottom) + '" />');
      parts.push('<line class="fig-axis sym" x1="' + gx + '" y1="' + (H - pad.bottom) + '" x2="' + gx + '" y2="' + (H - pad.bottom + 4) + '" />');
      parts.push('<text class="fig-muted plot-tick" x="' + gx + '" y="' + (H - pad.bottom + 28) + '" text-anchor="middle">' + escapeHtml(fmtTick(xv)) + '</text>');
    }
    for (var gj = 0; gj <= yTicks; gj++) {
      var yv = yMin + (gj / yTicks) * (yMax - yMin);
      var gy = n(sy(yv));
      parts.push('<line class="fig-grid sym" x1="' + pad.left + '" y1="' + gy + '" x2="' + (W - pad.right) + '" y2="' + gy + '" />');
      parts.push('<line class="fig-axis sym" x1="' + (pad.left - 4) + '" y1="' + gy + '" x2="' + pad.left + '" y2="' + gy + '" />');
      parts.push('<text class="fig-muted plot-tick" x="' + (pad.left - 12) + '" y="' + n(gy + 4) + '" text-anchor="end">' + escapeHtml(fmtTick(yv)) + '</text>');
    }

    // Axes frame
    parts.push('<line class="fig-axis" x1="' + pad.left + '" y1="' + (H - pad.bottom) + '" x2="' + (W - pad.right) + '" y2="' + (H - pad.bottom) + '" />');
    parts.push('<line class="fig-axis" x1="' + pad.left + '" y1="' + pad.top + '" x2="' + pad.left + '" y2="' + (H - pad.bottom) + '" />');

    // Axis labels (kept well away from axis lines)
    if (plot2d.xLabel) {
      parts.push('<text class="fig-ink plot-axis-label" x="' + n(pad.left + innerW / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + formatSvgText(plot2d.xLabel) + '</text>');
    }
    if (plot2d.yLabel) {
      parts.push('<text class="fig-ink plot-axis-label" x="' + pad.left + '" y="20" text-anchor="start">' + formatSvgText(plot2d.yLabel) + '</text>');
    }

    // Band(s)
    var bands = [];
    if (Array.isArray(plot2d.bands)) bands = plot2d.bands;
    else if (plot2d.band && typeof plot2d.band === 'object') bands = [plot2d.band];
    for (var bi = 0; bi < bands.length; bi++) {
      var band = bands[bi];
      if (!band || !Array.isArray(band.upper) || !Array.isArray(band.lower) || band.upper.length < 2 || band.lower.length < 2) continue;
      var poly = [];
      for (var bu = 0; bu < band.upper.length; bu++) {
        var pu = band.upper[bu];
        if (Array.isArray(pu) && Number.isFinite(pu[0]) && Number.isFinite(pu[1])) {
          poly.push(n(sx(pu[0])) + ',' + n(sy(pu[1])));
        }
      }
      for (var bl = band.lower.length - 1; bl >= 0; bl--) {
        var pl = band.lower[bl];
        if (Array.isArray(pl) && Number.isFinite(pl[0]) && Number.isFinite(pl[1])) {
          poly.push(n(sx(pl[0])) + ',' + n(sy(pl[1])));
        }
      }
      if (poly.length >= 3) {
        var bCls = 'fig-band ' + sanitizeFigClass(band.cls, 'fig-accent');
        parts.push('<polygon class="' + bCls.trim() + '" points="' + poly.join(' ') + '" />');
      }
    }

    // Reference lines: hline & vline
    var hlines = Array.isArray(plot2d.hline) ? plot2d.hline : (plot2d.hline ? [plot2d.hline] : []);
    for (var hi = 0; hi < hlines.length; hi++) {
      var hl = typeof hlines[hi] === 'number' ? { y: hlines[hi] } : hlines[hi];
      if (!hl || !Number.isFinite(hl.y)) continue;
      var hy = n(sy(hl.y));
      var hCls = sanitizeFigClass(hl.cls, 'fig-muted') + ' fig-dashed';
      parts.push('<line class="' + hCls + '" x1="' + pad.left + '" y1="' + hy + '" x2="' + (W - pad.right) + '" y2="' + hy + '" />');
      if (hl.label) {
        var hlY = hy - 12 < pad.top + 10 ? hy + 18 : hy - 12;
        parts.push('<text class="' + sanitizeFigClass(hl.cls, 'fig-muted') + '" x="' + (W - pad.right - 4) + '" y="' + n(hlY) + '" text-anchor="end">' + formatSvgText(hl.label) + '</text>');
      }
    }

    var vlines = Array.isArray(plot2d.vline) ? plot2d.vline : (plot2d.vline ? [plot2d.vline] : []);
    for (var vi = 0; vi < vlines.length; vi++) {
      var vl = typeof vlines[vi] === 'number' ? { x: vlines[vi] } : vlines[vi];
      if (!vl || !Number.isFinite(vl.x)) continue;
      var vx = n(sx(vl.x));
      var vCls = sanitizeFigClass(vl.cls, 'fig-muted') + ' fig-dashed';
      parts.push('<line class="' + vCls + '" x1="' + vx + '" y1="' + pad.top + '" x2="' + vx + '" y2="' + (H - pad.bottom) + '" />');
      if (vl.label) {
        var vlX = vx + 12 > W - pad.right - 40 ? vx - 12 : vx + 12;
        var vlAnchor = vx + 12 > W - pad.right - 40 ? 'end' : 'start';
        parts.push('<text class="' + sanitizeFigClass(vl.cls, 'fig-muted') + '" x="' + n(vlX) + '" y="' + (pad.top + 16) + '" text-anchor="' + vlAnchor + '">' + formatSvgText(vl.label) + '</text>');
      }
    }

    // Ellipse(s)
    var ellipses = Array.isArray(plot2d.ellipses) ? plot2d.ellipses : (plot2d.ellipse ? [plot2d.ellipse] : []);
    for (var ei = 0; ei < ellipses.length; ei++) {
      var el = ellipses[ei];
      if (!el || !Number.isFinite(el.cx) || !Number.isFinite(el.cy)) continue;
      var ecx = n(sx(el.cx));
      var ecy = n(sy(el.cy));
      var erx = n(Math.abs((el.rx || 0.1) / (xMax - xMin)) * innerW);
      var ery = n(Math.abs((el.ry || 0.1) / (yMax - yMin)) * innerH);
      var rot = Number.isFinite(el.angleDeg) ? -el.angleDeg : 0;
      var eCls = sanitizeFigClass(el.cls, 'fig-accent');
      parts.push('<ellipse class="' + eCls + '" cx="' + ecx + '" cy="' + ecy + '" rx="' + erx + '" ry="' + ery + '" transform="rotate(' + n(rot) + ' ' + ecx + ' ' + ecy + ')" />');
    }

    // Curves & DashedCurves
    function drawCurves(list, isDashed, defaultCls) {
      for (var ci = 0; ci < list.length; ci++) {
        var c = list[ci];
        if (!c) continue;
        var pts = Array.isArray(c) ? c : (Array.isArray(c.points) ? c.points : []);
        var dParts = [];
        var lastSvgPt = null;
        for (var pi = 0; pi < pts.length; pi++) {
          var pt = pts[pi];
          var px = Array.isArray(pt) ? pt[0] : pt.x;
          var py = Array.isArray(pt) ? pt[1] : pt.y;
          if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
          var xSvg = n(sx(px));
          var ySvg = n(sy(py));
          dParts.push((dParts.length === 0 ? 'M' : 'L') + xSvg + ' ' + ySvg);
          lastSvgPt = { x: xSvg, y: ySvg };
        }
        if (dParts.length >= 2) {
          var cCls = sanitizeFigClass(c.cls, defaultCls) + (isDashed ? ' fig-dashed' : '');
          parts.push('<path class="' + cCls + '" d="' + dParts.join(' ') + '" />');
          if (c.label && lastSvgPt) {
            var lx = Math.min(W - pad.right - 4, lastSvgPt.x - 4);
            var ly = isDashed ? Math.min(H - pad.bottom - 12, lastSvgPt.y + 20) : Math.max(pad.top + 14, lastSvgPt.y - 14);
            parts.push('<text class="' + sanitizeFigClass(c.cls, defaultCls) + '" x="' + n(lx) + '" y="' + n(ly) + '" text-anchor="end">' + formatSvgText(c.label) + '</text>');
          }
        }
      }
    }

    var curves = Array.isArray(plot2d.curves) ? plot2d.curves : (plot2d.curve ? [plot2d.curve] : []);
    drawCurves(curves, false, 'fig-ink');

    var dashedCurves = Array.isArray(plot2d.dashedCurves) ? plot2d.dashedCurves : (plot2d.dashedCurve ? [plot2d.dashedCurve] : []);
    drawCurves(dashedCurves, true, 'fig-accent');

    // Vectors
    var vectors = Array.isArray(plot2d.vectors) ? plot2d.vectors : [];
    for (var veci = 0; veci < vectors.length; veci++) {
      var v = vectors[veci];
      if (!v || !Number.isFinite(v.x0) || !Number.isFinite(v.y0) || !Number.isFinite(v.x1) || !Number.isFinite(v.y1)) continue;
      var vx0 = n(sx(v.x0));
      var vy0 = n(sy(v.y0));
      var vx1 = n(sx(v.x1));
      var vy1 = n(sy(v.y1));
      var vCls2 = sanitizeFigClass(v.cls, 'fig-accent');
      parts.push('<line class="' + vCls2 + '" x1="' + vx0 + '" y1="' + vy0 + '" x2="' + vx1 + '" y2="' + vy1 + '" />');
      var ang = Math.atan2(vy1 - vy0, vx1 - vx0);
      var ah = 8;
      var ax1 = n(vx1 - ah * Math.cos(ang - 0.45));
      var ay1 = n(vy1 - ah * Math.sin(ang - 0.45));
      var ax2 = n(vx1 - ah * Math.cos(ang + 0.45));
      var ay2 = n(vy1 - ah * Math.sin(ang + 0.45));
      parts.push('<polygon class="fig-dot sym ' + vCls2 + '" points="' + vx1 + ',' + vy1 + ' ' + ax1 + ',' + ay1 + ' ' + ax2 + ',' + ay2 + '" />');
      if (v.label) {
        var vlx = n(vx1 + 12);
        var vly = n(vy1 - 12);
        if (vlx > W - pad.right - 24) vlx = n(vx1 - 14);
        if (vly < pad.top + 14) vly = n(vy1 + 18);
        parts.push('<text class="' + vCls2 + '" x="' + vlx + '" y="' + vly + '" text-anchor="start">' + formatSvgText(v.label) + '</text>');
      }
    }

    // Points
    var points = Array.isArray(plot2d.points) ? plot2d.points : [];
    for (var pti = 0; pti < points.length; pti++) {
      var ptObj = points[pti];
      if (!ptObj || !Number.isFinite(ptObj.x) || !Number.isFinite(ptObj.y)) continue;
      var ptx = n(sx(ptObj.x));
      var pty = n(sy(ptObj.y));
      var ptCls = sanitizeFigClass(ptObj.cls, 'fig-accent');
      parts.push('<circle class="fig-dot sym ' + ptCls + '" cx="' + ptx + '" cy="' + pty + '" r="' + (ptObj.r || 4.5) + '" />');
      if (ptObj.label) {
        var plx = ptx + 12;
        var ply = pty - 12;
        var anchor = 'start';
        if (plx > W - pad.right - 36) {
          plx = ptx - 12;
          anchor = 'end';
        }
        if (ply < pad.top + 14) ply = pty + 20;
        parts.push('<text class="' + ptCls + '" x="' + n(plx) + '" y="' + n(ply) + '" text-anchor="' + anchor + '">' + formatSvgText(ptObj.label) + '</text>');
      }
    }

    // Static-offset badges
    var badges = Array.isArray(plot2d.badges) ? plot2d.badges : [];
    for (var bdi = 0; bdi < badges.length; bdi++) {
      var bd = badges[bdi];
      if (!bd || !bd.text) continue;
      var bx = Number.isFinite(bd.x) ? sx(bd.x) : (pad.left + innerW - 70);
      var by = Number.isFinite(bd.y) ? sy(bd.y) : (pad.top + 18 + bdi * 28);
      var bw = Math.max(64, Math.min(180, String(bd.text).length * 8 + 20));
      var bh = 24;
      var rx = Math.max(pad.left + 6, Math.min(W - pad.right - bw - 6, bx - bw / 2));
      var ry = Math.max(pad.top + 4, Math.min(H - pad.bottom - bh - 4, by - bh / 2));
      parts.push('<rect class="fig-badge-bg sym" x="' + n(rx) + '" y="' + n(ry) + '" width="' + n(bw) + '" height="' + bh + '" rx="6" />');
      parts.push('<text class="' + sanitizeFigClass(bd.cls, 'fig-ink') + '" x="' + n(rx + bw / 2) + '" y="' + n(ry + 16) + '" text-anchor="middle">' + formatSvgText(bd.text) + '</text>');
    }

    // Error badge
    if (plot2d.errBadge && plot2d.errBadge.text) {
      var ebText = String(plot2d.errBadge.text);
      var ebw = Math.max(96, Math.min(240, ebText.length * 8 + 24));
      var ebh = 26;
      var erx = W - pad.right - ebw - 4;
      var ery = pad.top + 4;
      parts.push('<rect class="fig-err-bg sym" x="' + n(erx) + '" y="' + n(ery) + '" width="' + n(ebw) + '" height="' + ebh + '" rx="6" />');
      parts.push('<text class="fig-danger" x="' + n(erx + ebw / 2) + '" y="' + n(ery + 17) + '" text-anchor="middle">' + formatSvgText(ebText) + '</text>');
    }

    parts.push('</svg>');
    return parts.join('');
  }

  // --- Headless State Controller ---

  function createLabController(spec, opts) {
    if (!spec || typeof spec !== 'object') {
      throw new TypeError('spec must be an object');
    }
    var options = opts || {};
    var ml = options.ml || globalThis.MLCore || globalThis.MLMath || null;
    var listeners = [];

    var state = createInitialState(spec, options.mode || null, ml);
    if (options.theme === 'dark' || options.theme === 'light') {
      state.theme = options.theme;
    }

    function notify() {
      for (var i = 0; i < listeners.length; i++) {
        listeners[i](getViewModel());
      }
    }

    function refreshCaseMatch() {
      state.caseId = matchCaseId(spec, state.mode, state);
      syncLegacyAliases(state);
    }

    function safeEvaluate(st) {
      if (typeof spec.evaluate !== 'function') return {};
      return spec.evaluate(st, ml) || {};
    }

    function getState() {
      return cloneVal(state);
    }

    function getViewModel() {
      var modeObj = getModeObj(spec, state.mode);
      var archetype = getModeArchetype(spec, modeObj);
      var wb = resolveWorkbench(spec, modeObj, state, ml);
      var evalRes = safeEvaluate(state);
      var cases = (Array.isArray(spec.cases) ? spec.cases : []).filter(function (c) {
        return appliesToMode(c, state.mode);
      });
      var selectedCaseId = state.caseId;
      var selectedCaseLabel = '';
      if (selectedCaseId === CUSTOM_CASE_ID) {
        selectedCaseLabel = CUSTOM_CASE_LABEL;
      } else {
        for (var i = 0; i < cases.length; i++) {
          if (caseKeyOf(cases[i], i) === selectedCaseId) {
            selectedCaseLabel = cases[i].label || selectedCaseId;
            break;
          }
        }
      }

      return {
        spec: spec,
        state: cloneVal(state),
        modeObj: modeObj,
        archetype: archetype,
        modes: getModes(spec),
        cases: cases,
        selectedCaseId: selectedCaseId,
        selectedCaseLabel: selectedCaseLabel,
        params: (Array.isArray(spec.params) ? spec.params : []).filter(function (p) { return appliesToMode(p, state.mode); }),
        conds: (Array.isArray(spec.conds) ? spec.conds : []).filter(function (c) { return appliesToMode(c, state.mode); }),
        traceSteps: getTraceSteps(spec, modeObj),
        predictConfig: getPredictConfig(spec, modeObj),
        workbench: wb,
        mistakes: (spec.mistakes && Array.isArray(spec.mistakes[state.mode])) ? spec.mistakes[state.mode] : [],
        result: evalRes,
      };
    }

    function setMode(modeKey) {
      var modeObj = getModeObj(spec, modeKey);
      if (!modeObj) return getState();
      state.mode = modeObj.key;
      state.traceIndex = 0;
      state.focusCell = null;
      state.predict = initialPrediction();
      refreshCaseMatch();
      resetScenarioWorkbench(spec, state, ml);
      notify();
      return getState();
    }

    function selectCase(caseId) {
      if (caseId === CUSTOM_CASE_ID) {
        if (state.caseId !== CUSTOM_CASE_ID) state.predict = initialPrediction(state.predict.dismissed);
        state.caseId = CUSTOM_CASE_ID;
        syncLegacyAliases(state);
        notify();
        return getState();
      }
      var cases = (Array.isArray(spec.cases) ? spec.cases : []).filter(function (c) {
        return appliesToMode(c, state.mode);
      });
      var found = null;
      for (var i = 0; i < cases.length; i++) {
        if (caseKeyOf(cases[i], i) === String(caseId)) {
          found = cases[i];
          break;
        }
      }
      if (!found) return getState();
      state.predict = initialPrediction(state.predict.dismissed);
      applyPatchToState(state, found);
      state.traceIndex = normalizeTraceIndex(spec, state.mode, state.traceIndex);
      state.caseId = String(caseId);
      syncLegacyAliases(state);
      resetScenarioWorkbench(spec, state, ml);
      notify();
      return getState();
    }

    function setParam(key, value) {
      var num = Number(value);
      if (!Number.isFinite(num)) return getState();
      var pList = Array.isArray(spec.params) ? spec.params : [];
      for (var i = 0; i < pList.length; i++) {
        if (pList[i] && pList[i].key === key) {
          if (pList[i].min !== undefined) num = Math.max(pList[i].min, num);
          if (pList[i].max !== undefined) num = Math.min(pList[i].max, num);
          break;
        }
      }
      if (state.params[key] !== num) state.predict = initialPrediction(state.predict.dismissed);
      state.params[key] = num;
      refreshCaseMatch();
      resetScenarioWorkbench(spec, state, ml);
      notify();
      return getState();
    }

    function toggleCond(key, value) {
      var next = typeof value === 'boolean' ? value : !state.conds[key];
      if (state.conds[key] !== next) state.predict = initialPrediction(state.predict.dismissed);
      state.conds[key] = next;
      refreshCaseMatch();
      resetScenarioWorkbench(spec, state, ml);
      notify();
      return getState();
    }

    function setTraceIndex(idx) {
      var next = normalizeTraceIndex(spec, state.mode, idx);
      if (state.traceIndex !== next) state.predict = initialPrediction(state.predict.dismissed);
      state.traceIndex = next;
      refreshCaseMatch();
      notify();
      return getState();
    }

    function setSlot(slotId, optionId) {
      var modeObj = getModeObj(spec, state.mode);
      var wb = resolveWorkbench(spec, modeObj, state, ml);
      state.slotChoices[slotId] = optionId;
      state.slotsReady = computeSlotsReady(wb, state.slotChoices);

      var slots = (wb && wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];
      var badOpt = null;
      for (var i = 0; i < slots.length; i++) {
        if (slots[i] && slots[i].id === slotId) {
          var opts = Array.isArray(slots[i].options) ? slots[i].options : [];
          for (var j = 0; j < opts.length; j++) {
            if (opts[j] && opts[j].id === optionId && opts[j].valid === false) {
              badOpt = opts[j];
            }
          }
          break;
        }
      }

      if (badOpt) {
        state.openConflict = {
          slotId: slotId,
          optionId: optionId,
          conflictTex: badOpt.conflictTex || null,
          reason: badOpt.conflictReason || badOpt.reason || '슬롯 조합이 맞지 않아요.',
        };
      } else if (state.openConflict && state.openConflict.slotId === slotId) {
        state.openConflict = null;
      }
      syncLegacyAliases(state);
      notify();
      return getState();
    }

    function pickChoice(stepRef, choiceId) {
      var modeObj = getModeObj(spec, state.mode);
      var wb = resolveWorkbench(spec, modeObj, state, ml);
      if (!wb || !Array.isArray(wb.decisionSteps)) return getState();
      if (!state.slotsReady) return getState();

      var dSteps = wb.decisionSteps;
      var stepIdx = -1;
      if (typeof stepRef === 'number') {
        stepIdx = stepRef;
      } else {
        for (var i = 0; i < dSteps.length; i++) {
          if (dSteps[i] && dSteps[i].id === stepRef) {
            stepIdx = i;
            break;
          }
        }
      }
      if (!Number.isInteger(stepIdx) || stepIdx !== state.workbenchStep || stepIdx >= dSteps.length) return getState();

      var step = dSteps[stepIdx];
      var choices = Array.isArray(step.choices) ? step.choices : [];
      var ch = null;
      for (var j = 0; j < choices.length; j++) {
        if (choices[j] && choices[j].id === choiceId) {
          ch = choices[j];
          break;
        }
      }
      if (!ch) return getState();

      if (ch.valid === false) {
        state.openConflict = {
          stepIndex: stepIdx,
          stepId: step.id != null ? step.id : String(stepIdx),
          choiceId: ch.id,
          conflictTex: ch.conflictTex || null,
          reason: ch.conflictReason || ch.reason || '이 전술은 현재 단계에서 성립하지 않아요.',
        };
      } else {
        state.openConflict = null;
        state.workbenchChoices[step.id != null ? step.id : String(stepIdx)] = ch.id;
        state.workbenchStep = Math.min(dSteps.length, Math.max(state.workbenchStep, stepIdx + 1));
        state.workbenchCompleted = state.workbenchStep >= dSteps.length;
      }
      syncLegacyAliases(state);
      notify();
      return getState();
    }

    function resetWorkbench() {
      resetScenarioWorkbench(spec, state, ml);
      notify();
      return getState();
    }

    function answerPredict(choiceId) {
      var opts = predictionOptions(getPredictConfig(spec, getModeObj(spec, state.mode)));
      var index = opts.findIndex(function (opt, i) {
        return String(predictionId(opt, i)) === String(choiceId);
      });
      if (index < 0) return getState();
      state.predict.comparison = null;
      state.predict.choice = predictionId(opts[index], index);
      state.predict.submitted = true;
      state.predict.verified = false;
      state.predict.dismissed = false;
      notify();
      return getState();
    }

    function verifyPredict() {
      var modeObj = getModeObj(spec, state.mode);
      var pred = getPredictConfig(spec, modeObj);
      if (!pred || !state.predict.submitted || state.predict.choice == null) return getState();

      var beforeState = cloneVal(state);
      if (pred.check && pred.check.before) {
        applyPatchToState(beforeState, pred.check.before);
        beforeState.traceIndex = normalizeTraceIndex(spec, beforeState.mode, beforeState.traceIndex);
        beforeState.caseId = matchCaseId(spec, beforeState.mode, beforeState);
        resetScenarioWorkbench(spec, beforeState, ml);
      }
      var beforeRes = safeEvaluate(beforeState);
      var beforeTiles = Array.isArray(beforeRes.tiles) ? beforeRes.tiles : [];

      if (pred.check && pred.check.after) {
        applyPatchToState(state, pred.check.after);
        state.traceIndex = normalizeTraceIndex(spec, state.mode, state.traceIndex);
        refreshCaseMatch();
        resetScenarioWorkbench(spec, state, ml);
      }
      var afterRes = safeEvaluate(state);
      var afterTiles = Array.isArray(afterRes.tiles) ? afterRes.tiles : [];

      var comparison = [];
      for (var i = 0; i < afterTiles.length; i++) {
        var at = afterTiles[i];
        if (pred.check && Array.isArray(pred.check.tiles) && !pred.check.tiles.includes(at && at.id)) continue;
        var bt = null;
        for (var j = 0; j < beforeTiles.length; j++) {
          if (beforeTiles[j] && at && beforeTiles[j].id === at.id) {
            bt = beforeTiles[j];
            break;
          }
        }
        if (!bt && at && at.id == null && beforeTiles[i]) bt = beforeTiles[i];
        comparison.push({
          id: at && at.id != null ? at.id : String(i),
          label: (at && at.label) || (bt && bt.label) || String(i),
          before: bt ? bt.val : null,
          after: at ? at.val : null,
        });
      }

      state.predict.submitted = true;
      state.predict.verified = true;
      state.predict.dismissed = false;
      state.predict.comparison = comparison;
      notify();
      return getState();
    }

    function dismissPredict() {
      state.predict.dismissed = true;
      notify();
      return getState();
    }

    function focusMatrixCell(row, col, matrixId) {
      if (row === null || row === undefined || col === null || col === undefined) {
        state.focusCell = null;
      } else if (
        state.focusCell &&
        state.focusCell.row === row &&
        state.focusCell.col === col &&
        (matrixId === undefined || state.focusCell.matrixId === matrixId)
      ) {
        state.focusCell = null;
      } else {
        state.focusCell = { row: row, col: col, matrixId: matrixId || 'main' };
      }
      notify();
      return getState();
    }

    function setTheme(theme) {
      if (theme !== 'light' && theme !== 'dark') return getState();
      state.theme = theme;
      notify();
      return getState();
    }

    function togglePanel(side, open) {
      if (side !== 'left' && side !== 'right') return getState();
      if (options.isDesktop && !options.isDesktop()) {
        var showDrawer = typeof open === 'boolean' ? open : state.drawer !== side;
        if (showDrawer) state.drawer = side;
        else if (state.drawer === side) state.drawer = 'none';
      } else {
        state.panels[side] = typeof open === 'boolean' ? open : !state.panels[side];
        // Keep the standalone controller usable for headless drawer probes.
        if (!options.isDesktop) {
          if (state.panels[side]) state.drawer = side;
          else if (state.drawer === side) state.drawer = 'none';
        }
      }
      notify();
      return getState();
    }

    function closeDrawer() {
      state.drawer = 'none';
      notify();
      return getState();
    }

    function setToggle(key, value) {
      state.toggles[key] = typeof value === 'boolean' ? value : !state.toggles[key];
      notify();
      return getState();
    }

    function listProbeStates() {
      var probes = [];
      getModes(spec).forEach(function (mode) {
        function start() { return createLabController(spec, { mode: mode.key, ml: ml }); }
        function add(label, snapshot) {
          probes.push({ label: 'mode:' + mode.key + ':' + label, state: snapshot });
        }
        function active(items) {
          return (items || []).filter(function (item) { return appliesToMode(item, mode.key); });
        }

        add('default', start().getState());
        active(spec.cases).forEach(function (item, index) {
          var id = caseKeyOf(item, index);
          add('case:' + id, start().selectCase(id));
        });
        active(spec.steps).forEach(function (step, index) {
          var patch = { stepIndex: index, params: {}, conds: {} };
          applyPatchToState(patch, step);
          add('step:' + (step.id ?? step.key ?? index), start().applyProbeState(patch));
        });
        active(spec.params).forEach(function (param) {
          ['min', 'max'].forEach(function (limit) {
            if (param[limit] !== undefined) {
              add('param:' + param.key + ':' + limit, start().setParam(param.key, param[limit]));
            }
          });
        });
        active(spec.conds).forEach(function (cond) {
          add('cond:' + cond.key + ':flip', start().toggleCond(cond.key));
        });
        var last = getTraceSteps(spec, mode).length - 1;
        if (last >= 0) {
          new Set([0, Math.floor(last / 2), last]).forEach(function (index) {
            add('trace:' + index, start().setTraceIndex(index));
          });
        }

        var pred = getPredictConfig(spec, mode);
        var options = predictionOptions(pred);
        if (options.length) {
          var index = options.findIndex(function (o) { return o.correct === true || o.valid === true; });
          var correct = Math.max(0, index);
          var prediction = start();
          add('predict:answered', prediction.answerPredict(predictionId(options[0], 0)));
          prediction.answerPredict(pred.answerId ?? pred.answer ?? predictionId(options[correct], correct));
          add('predict:verified', prediction.verifyPredict());
        }

        if (getModeArchetype(spec, mode) !== 'workbench') return;
        function probeWorkbench(work, prefix) {
          var wb = resolveWorkbench(spec, mode, work.getState(), ml);
          if (!wb) return;
          add(prefix + 'workbench:slots:init', work.getState());
          var ready = validSlotsMap(wb);
          Object.keys(ready).forEach(function (id) { work.setSlot(id, ready[id]); });
          add(prefix + 'workbench:slots:ready', work.getState());
          var slots = (wb.setupSlots && wb.setupSlots.slots) || [];
          slots.forEach(function (slot) {
            (slot.options || []).forEach(function (option) {
              var kind = option.valid === false ? 'invalid' : 'valid';
              add(prefix + 'workbench:slot:' + slot.id + ':' + kind + ':' + option.id, work.setSlot(slot.id, option.id));
            });
            work.setSlot(slot.id, ready[slot.id]);
          });

          var progress = work.getState();
          while (!progress.workbenchCompleted) {
            var i = progress.workbenchStep;
            var current = resolveWorkbench(spec, mode, progress, ml);
            var step = current && current.decisionSteps && current.decisionSteps[i];
            if (!step) break;
            var choices = step.choices || [];
            choices.forEach(function (choice) {
              if (choice.valid === false) {
                add(prefix + 'workbench:step:' + (step.id ?? i) + ':conflict:' + choice.id, work.pickChoice(i, choice.id));
              }
            });
            var good = choices.find(function (choice) { return choice.valid === true; });
            if (!good) break;
            progress = work.pickChoice(i, good.id);
            if (progress.workbenchStep <= i) break;
            add(prefix + 'workbench:step:' + (step.id ?? i) + ':accepted:' + good.id, progress);
          }
          if (work.getState().workbenchCompleted) add(prefix + 'workbench:complete', work.getState());
        }

        var initial = start();
        var initialCase = initial.getState();
        probeWorkbench(initial, '');
        active(spec.cases).forEach(function (item, index) {
          var id = caseKeyOf(item, index);
          var work = start();
          var selected = work.selectCase(id);
          // A declared case can already be the initial state.
          if (id !== initialCase.caseId || JSON.stringify(selected) !== JSON.stringify(initialCase)) {
            probeWorkbench(work, 'case:' + id + ':');
          }
        });
      });
      return probes;
    }

    function applyProbeState(input) {
      var patch = (input && input.state && typeof input.state === 'object') ? input.state : input;
      if (!patch || typeof patch !== 'object') return getState();

      var targetMode = patch.mode || state.mode;
      var fresh = createInitialState(spec, targetMode, ml);

      if (patch.params && typeof patch.params === 'object') {
        Object.assign(fresh.params, cloneVal(patch.params));
      }
      if (patch.conds && typeof patch.conds === 'object') {
        Object.assign(fresh.conds, cloneVal(patch.conds));
      }
      if (patch.toggles && typeof patch.toggles === 'object') {
        Object.assign(fresh.toggles, cloneVal(patch.toggles));
      }
      if (patch.stepIndex !== undefined) fresh.stepIndex = patch.stepIndex;
      if (patch.traceIndex !== undefined) {
        fresh.traceIndex = normalizeTraceIndex(spec, fresh.mode, patch.traceIndex);
      }
      if (patch.caseId !== undefined) fresh.caseId = patch.caseId;
      else if (patch.caseKey !== undefined) fresh.caseId = patch.caseKey;
      else fresh.caseId = matchCaseId(spec, fresh.mode, fresh);

      var wb = resetScenarioWorkbench(spec, fresh, ml);
      var slotSrc = patch.slotChoices || patch.workbenchSlots;
      if (slotSrc && typeof slotSrc === 'object') {
        fresh.slotChoices = cloneVal(slotSrc);
      }
      if (patch.workbenchChoices && typeof patch.workbenchChoices === 'object') {
        fresh.workbenchChoices = cloneVal(patch.workbenchChoices);
      }
      fresh.slotsReady = computeSlotsReady(wb, fresh.slotChoices);
      var requestedStep = Number.isInteger(patch.workbenchStep) ? Math.max(0, patch.workbenchStep) : 0;
      var initialCount = (wb && wb.decisionSteps || []).length;
      var acceptedCount = Object.keys(fresh.workbenchChoices).length;
      fresh.workbenchStep = Math.min(requestedStep, Math.max(initialCount, acceptedCount));
      var conflictSrc = patch.openConflict !== undefined ? patch.openConflict : patch.workbenchConflict;
      fresh.openConflict = conflictSrc ? cloneVal(conflictSrc) : null;
      fresh.workbenchCompleted = Boolean(patch.workbenchCompleted);
      syncLegacyAliases(fresh);
      wb = resolveWorkbench(spec, getModeObj(spec, fresh.mode), fresh, ml);
      fresh.slotsReady = computeSlotsReady(wb, fresh.slotChoices);
      var maxSteps = (wb && Array.isArray(wb.decisionSteps)) ? wb.decisionSteps.length : 0;
      // A completed view may hide decisions that the learner already accepted.
      var replayLimit = fresh.workbenchCompleted ? Math.max(maxSteps, acceptedCount) : maxSteps;
      fresh.workbenchStep = Math.min(requestedStep, replayLimit);
      if (patch.workbenchCompleted === undefined) {
        fresh.workbenchCompleted = maxSteps > 0 && fresh.workbenchStep >= maxSteps;
      }

      if (patch.predict && typeof patch.predict === 'object') {
        fresh.predict = Object.assign({}, fresh.predict, cloneVal(patch.predict));
      }
      if (patch.focusCell !== undefined) {
        fresh.focusCell = cloneVal(patch.focusCell);
      }
      if (patch.theme === 'dark' || patch.theme === 'light') {
        fresh.theme = patch.theme;
      } else {
        fresh.theme = state.theme;
      }
      fresh.panels = cloneVal(state.panels);
      fresh.drawer = state.drawer;

      syncLegacyAliases(fresh);
      state = fresh;
      notify();
      return getState();
    }

    function subscribe(fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function () {
        var idx = listeners.indexOf(fn);
        if (idx !== -1) listeners.splice(idx, 1);
      };
    }

    return {
      getState: getState,
      getViewModel: getViewModel,
      setMode: setMode,
      selectCase: selectCase,
      setParam: setParam,
      toggleCond: toggleCond,
      setTraceIndex: setTraceIndex,
      setSlot: setSlot,
      pickChoice: pickChoice,
      resetWorkbench: resetWorkbench,
      answerPredict: answerPredict,
      verifyPredict: verifyPredict,
      dismissPredict: dismissPredict,
      focusMatrixCell: focusMatrixCell,
      setTheme: setTheme,
      togglePanel: togglePanel,
      closeDrawer: closeDrawer,
      setToggle: setToggle,
      listProbeStates: listProbeStates,
      applyProbeState: applyProbeState,
      subscribe: subscribe,
    };
  }

  // --- Browser DOM Mounting ---

  function safeStorageGet(key) {
    try {
      return globalThis.localStorage ? globalThis.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      if (globalThis.localStorage) globalThis.localStorage.setItem(key, val);
    } catch (_) {
      // Ignore blocked storage
    }
  }

  function detectInitialTheme() {
    var saved = safeStorageGet('od-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    try {
      if (globalThis.matchMedia && globalThis.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch (_) {
      // Ignore
    }
    return 'light';
  }

  function texSpan(tex, display) {
    if (!tex) return '';
    return '<span class="tex-slot" data-tex="' + escapeHtml(tex) + '"' + (display ? ' data-display="1"' : '') + '></span>';
  }

  function renderPredictHtml(vm) {
    var pred = vm.predictConfig;
    var pst = vm.state.predict;
    if (!pred || pst.dismissed) return '';
    var opts = predictionOptions(pred);
    var html = ['<section class="card predict-card" aria-label="예측하기">'];
    html.push('<h2 class="card-title predict-prompt">' + escapeHtml(pred.prompt || '예측') + '</h2>');
    html.push('<div class="predict-options">');
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      var oid = String(predictionId(o, i));
      var sel = pst.choice != null && String(pst.choice) === oid;
      html.push(
        '<button type="button" class="predict-opt' + (sel ? ' is-selected' : '') +
        '" aria-pressed="' + sel + '" data-action="answer-predict" data-choice="' + escapeHtml(oid) + '">' +
        escapeHtml(o.label || oid) + '</button>'
      );
    }
    html.push('</div>');
    html.push('<div class="predict-actions">');
    html.push('<button type="button" class="btn-primary" data-action="verify-predict"' + (pst.choice == null ? ' disabled' : '') + '>실험에서 확인</button>');
    html.push('<button type="button" class="btn-ghost" data-action="dismiss-predict">바로 실험하기</button>');
    html.push('</div>');

    if (pst.verified) {
      if (Array.isArray(pst.comparison) && pst.comparison.length > 0) {
        html.push('<div class="predict-compare">');
        for (var j = 0; j < pst.comparison.length; j++) {
          var row = pst.comparison[j];
          html.push(
            '<div class="predict-compare-row"><span>' + escapeHtml(row.label) +
            '</span><span>' + escapeHtml(row.before) + ' → ' + escapeHtml(row.after) + '</span></div>'
          );
        }
        html.push('</div>');
      }
      if (pred.explain) {
        html.push('<p style="margin:10px 0 0 0;font-size:14px;">' + escapeHtml(pred.explain) + '</p>');
      }
    }
    html.push('</section>');
    return html.join('');
  }

  function renderWorkbenchHtml(vm) {
    var wb = vm.workbench;
    if (!wb) return '';
    var st = vm.state;
    var html = ['<section class="card workbench-card" aria-label="수식 유도">'];
    html.push('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">');
    html.push('<h2 class="card-title" style="margin:0;">' + (wb.setupSlots && wb.setupSlots.slots && wb.setupSlots.slots.length ? '출발식' : '수식 유도') + '</h2>');
    html.push('<button type="button" class="btn-ghost" data-action="reset-wb">처음부터 다시</button>');
    html.push('</div>');

    // 0단계 setupSlots
    if (wb.setupSlots && Array.isArray(wb.setupSlots.slots) && wb.setupSlots.slots.length > 0) {
      html.push('<div class="wb-slots">');
      if (wb.setupSlots.templateTex) {
        var filledTex = wb.setupSlots.templateTex;
        for (var si = 0; si < wb.setupSlots.slots.length; si++) {
          var slotObj = wb.setupSlots.slots[si];
          var chosenId = st.slotChoices[slotObj.id];
          var chosenOpt = null;
          var sOpts = Array.isArray(slotObj.options) ? slotObj.options : [];
          for (var soi = 0; soi < sOpts.length; soi++) {
            if (sOpts[soi] && sOpts[soi].id === chosenId) {
              chosenOpt = sOpts[soi];
              break;
            }
          }
          var rep = chosenOpt && chosenOpt.tex ? chosenOpt.tex : '\\square';
          filledTex = filledTex.split('\\slot{' + si + '}').join(rep);
        }
        html.push('<div class="katex-display">' + texSpan(filledTex, true) + '</div>');
      }

      for (var sj = 0; sj < wb.setupSlots.slots.length; sj++) {
        var sl = wb.setupSlots.slots[sj];
        var conflict = st.openConflict && st.openConflict.slotId === sl.id ? st.openConflict : null;
        var opts = Array.isArray(sl.options) ? sl.options : [];
        html.push('<div class="wb-slot-row">');
        html.push('<span style="font-size:13px;font-weight:600;color:var(--muted);">' + escapeHtml(sl.label || sl.id) + '</span>');
        for (var ok = 0; ok < opts.length; ok++) {
          var op = opts[ok];
          var isSel = st.slotChoices[sl.id] === op.id;
          var isBad = isSel && op.valid === false;
          html.push(
            '<button type="button" class="chip' + (isSel ? ' is-selected' : '') + (isBad ? ' is-invalid' : '') +
            '" aria-pressed="' + isSel + '"' + (isBad && conflict ? ' aria-describedby="ml-slot-feedback"' : '') +
            ' data-action="set-slot" data-slot="' + escapeHtml(sl.id) + '" data-opt="' + escapeHtml(op.id) + '">' +
            escapeHtml(op.label || op.id) + (op.dimLabel ? ' (' + escapeHtml(op.dimLabel) + ')' : '') +
            '</button>'
          );
        }
        html.push('</div>');
        if (conflict) {
          html.push('<div class="conflict-box" id="ml-slot-feedback" role="status">');
          if (conflict.conflictTex) html.push('<div>' + texSpan(conflict.conflictTex, true) + '</div>');
          html.push('<div>' + escapeHtml(conflict.reason || '') + '</div></div>');
        }
      }

      if (st.slotsReady && wb.setupSlots.readyNote) {
        html.push('<div style="font-size:13px;color:var(--ok);font-weight:600;">' + escapeHtml(wb.setupSlots.readyNote) + '</div>');
      }
      html.push('</div>');
    }

    // Cumulative derivation for completed steps
    var dSteps = Array.isArray(wb.decisionSteps) ? wb.decisionSteps : [];
    if (st.workbenchStep > 0) {
      html.push('<div class="derivation-list">');
      for (var di = 0; di < Math.min(st.workbenchStep, dSteps.length); di++) {
        var prevStep = dSteps[di];
        var chosenChoiceId = st.workbenchChoices[prevStep.id != null ? prevStep.id : String(di)];
        var chosenChoice = null;
        var pChoices = Array.isArray(prevStep.choices) ? prevStep.choices : [];
        for (var pci = 0; pci < pChoices.length; pci++) {
          if (pChoices[pci] && (pChoices[pci].id === chosenChoiceId || pChoices[pci].valid === true)) {
            chosenChoice = pChoices[pci];
            if (pChoices[pci].id === chosenChoiceId) break;
          }
        }
        html.push('<div class="derivation-item">');
        html.push('<div style="font-size:12px;font-weight:700;color:var(--ok);">' + escapeHtml(prevStep.goal || ('단계 ' + (di + 1))) + '</div>');
        if (chosenChoice && chosenChoice.resultTex) {
          html.push('<div>' + texSpan(chosenChoice.resultTex, true) + '</div>');
        }
        if (chosenChoice && chosenChoice.why) {
          html.push('<div style="font-size:13px;color:var(--muted);">' + escapeHtml(chosenChoice.why) + '</div>');
        }
        html.push('</div>');
      }
      html.push('</div>');
    }

    // Active decision step
    if (st.slotsReady && st.workbenchStep < dSteps.length) {
      var curStep = dSteps[st.workbenchStep];
      html.push('<div style="margin-top:8px;">');
      html.push('<div style="font-size:13px;font-weight:700;color:var(--accent);">' + escapeHtml(curStep.goal || ('단계 ' + (st.workbenchStep + 1))) + '</div>');
      if (curStep.prompt) html.push('<p style="margin:4px 0 8px 0;">' + escapeHtml(curStep.prompt) + '</p>');
      html.push('<div class="wb-choices">');
      var curChoices = Array.isArray(curStep.choices) ? curStep.choices : [];
      for (var ci = 0; ci < curChoices.length; ci++) {
        var ch = curChoices[ci];
        html.push(
          '<button type="button" class="choice-card" data-action="pick-choice" data-step="' + st.workbenchStep +
          '" data-choice="' + escapeHtml(ch.id) + '">' + escapeHtml(ch.label || ch.id) + '</button>'
        );
      }
      html.push('</div>');
      if (st.openConflict && !st.openConflict.slotId) {
        html.push('<div class="conflict-box" role="status">');
        if (st.openConflict.conflictTex) html.push('<div>' + texSpan(st.openConflict.conflictTex, true) + '</div>');
        html.push('<div>' + escapeHtml(st.openConflict.reason || '') + '</div></div>');
      }
      html.push('</div>');
    } else if (st.slotsReady && st.workbenchStep >= dSteps.length && wb.verifyNote) {
      html.push('<div class="verify-box"><div style="font-size:13px;font-weight:700;color:var(--ok);margin-bottom:4px;">검산 완료</div>');
      html.push('<div>' + texSpan(wb.verifyNote, true) + '</div></div>');
    }

    html.push('</section>');
    return html.join('');
  }

  function renderBreakerHtml(vm) {
    var res = vm.result || {};
    var html = [];
    if (Array.isArray(res.eqChain) && res.eqChain.length > 0) {
      html.push('<section class="card" aria-label="조건 연동 등호 체인">');
      html.push('<h2 class="card-title">등호 사슬 점검</h2>');
      html.push('<div class="eq-chain">');
      for (var i = 0; i < res.eqChain.length; i++) {
        var row = res.eqChain[i];
        var broken = row && row.valid === false;
        var rel = broken ? (row.brokenRel || '\\neq') : (row.rel || '=');
        var expr = (row.lhs || '') + ' ' + rel + ' ' + (row.rhs || '');
        html.push('<div class="eq-row' + (broken ? ' is-broken' : '') + '">');
        if (broken) {
          html.push('<div class="broken-equation">' + texSpan(row.lhs) + '<span class="broken-relation">' +
            texSpan(rel) + '</span>' + texSpan(row.rhs) + '</div>');
        } else {
          html.push('<div>' + texSpan(expr, true) + '</div>');
        }
        if (broken && row.brokenReason) {
          html.push('<div class="eq-broken-reason">' + escapeHtml(row.brokenReason) + '</div>');
        }
        html.push('</div>');
      }
      html.push('</div></section>');
    }

    if (res.counterexample && typeof res.counterexample === 'object') {
      var ce = res.counterexample;
      html.push('<section class="card counterexample-card" aria-label="최소 반례">');
      html.push('<h2 class="card-title" style="color:var(--danger);">' + escapeHtml(ce.title || '최소 반례') + '</h2>');
      if (ce.matrixTex) html.push('<div>' + texSpan(ce.matrixTex, true) + '</div>');
      if (ce.checkTex) html.push('<div>' + texSpan(ce.checkTex, true) + '</div>');
      if (ce.takeaway) html.push('<p style="margin:6px 0 0 0;font-size:14px;">' + escapeHtml(ce.takeaway) + '</p>');
      html.push('</section>');
    }

    if (Array.isArray(res.branchTree) && res.branchTree.length > 0) {
      html.push('<section class="card" aria-label="판정 분기">');
      html.push('<h2 class="card-title">판정 분기</h2>');
      html.push('<div class="branch-tree">');
      for (var b = 0; b < res.branchTree.length; b++) {
        var node = res.branchTree[b];
        html.push(
          '<div class="branch-node' + (node.active ? ' is-active' : '') + '">' +
          '<strong>' + escapeHtml(node.label || '') + '</strong>' +
          (node.detail ? '<div style="font-size:13px;color:var(--muted);">' + escapeHtml(node.detail) + '</div>' : '') +
          '</div>'
        );
      }
      html.push('</div></section>');
    }
    return html.join('');
  }

  function renderTunerHtml(vm) {
    var res = vm.result || {};
    var invs = Array.isArray(res.invariants) ? res.invariants : [];
    var tgts = Array.isArray(res.targets) ? res.targets : [];
    if (invs.length === 0 && tgts.length === 0) return '';

    var html = ['<section class="tuner-split" aria-label="불변량과 목표">'];
    if (invs.length) html.push('<div class="card"><h2 class="card-title">불변량</h2>');
    for (var i = 0; i < invs.length; i++) {
      var inv = invs[i];
      var ok = inv && inv.ok !== false;
      html.push(
        '<div class="status-item"><span>' + escapeHtml(inv.label || inv.id || '') +
        '</span><span class="status-pill ' + (ok ? 'is-ok' : 'is-bad') + '">' +
        (ok ? '유지됨' : '깨짐') + '</span></div>'
      );
    }
    if (invs.length) html.push('</div>');

    if (tgts.length) html.push('<div class="card"><h2 class="card-title">조율 목표</h2>');
    for (var j = 0; j < tgts.length; j++) {
      var tgt = tgts[j];
      var ach = tgt && tgt.achieved === true;
      html.push(
        '<div class="status-item"><span>' + escapeHtml(tgt.label || tgt.id || '') +
        '</span><span class="status-pill ' + (ach ? 'is-ok' : 'is-pending') + '">' +
        (ach ? '달성' : '미달성') + '</span></div>'
      );
    }
    if (tgts.length) html.push('</div>');
    html.push('</section>');
    return html.join('');
  }

  function renderTraceStepsHtml(vm) {
    var steps = vm.traceSteps || [];
    if (steps.length === 0) return '';
    var idx = vm.state.traceIndex;
    var html = ['<section class="card"><h2 class="card-title">단계</h2><div class="trace-steps">'];
    for (var i = 0; i < steps.length; i++) {
      html.push(
        '<button type="button" class="trace-step' + (i === idx ? ' is-active' : '') +
        '" aria-current="' + (i === idx ? 'step' : 'false') + '" data-action="trace-step" data-idx="' + i +
        '"><span class="step-number">' + (i + 1) + '</span><span class="step-label">' + escapeHtml(steps[i].label || '단계 ' + (i + 1)) + '</span></button>'
      );
    }
    html.push('</div></section>');
    return html.join('');
  }

  function renderTraceBarHtml(vm) {
    var steps = vm.traceSteps || [];
    if (!steps.length) return '';
    var idx = vm.state.traceIndex;
    return '<nav class="trace-bar" aria-label="반복 단계 이동">' +
      '<button type="button" class="trace-prev" data-action="trace-prev" aria-label="이전 단계"' + (idx === 0 ? ' disabled' : '') +
      '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>' +
      '<span class="trace-position" aria-live="polite">' + (idx + 1) + '/' + steps.length + ' · ' + escapeHtml(steps[idx].label || '단계 ' + (idx + 1)) + '</span>' +
      '<button type="button" class="trace-next" data-action="trace-next" aria-label="다음 단계"' + (idx === steps.length - 1 ? ' disabled' : '') +
      '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></nav>';
  }

  function renderMatrixViewHtml(matrixView, state) {
    if (!matrixView || !Array.isArray(matrixView.data) || matrixView.data.length === 0) return '';
    var rows = matrixView.data.length;
    var cols = Array.isArray(matrixView.data[0]) ? matrixView.data[0].length : 0;
    var mid = matrixView.id || 'main';
    var showDim = state.toggles && state.toggles.dimBadge !== false;
    var focus = state.focusCell;

    var html = ['<section class="card matrix-card" aria-label="행렬 보기">'];
    html.push('<div class="matrix-head">');
    html.push('<h2 class="card-title" style="margin:0;">' + escapeHtml(matrixView.title || '행렬') + '</h2>');
    if (showDim) {
      html.push('<span class="dim-chip">' + rows + ' × ' + cols + '</span>');
    }
    html.push('</div>');
    html.push('<div class="matrix-scroll"><table class="matrix-table"><tbody>');
    for (var r = 0; r < rows; r++) {
      html.push('<tr>');
      var rowArr = matrixView.data[r] || [];
      for (var c = 0; c < rowArr.length; c++) {
        var val = rowArr[c];
        var text = typeof val === 'number' && Number.isFinite(val) ? fmtTick(val) : String(val == null ? '' : val);
        var isFocus = focus && focus.row === r && focus.col === c && focus.matrixId === mid;
        html.push(
          '<td><button type="button" class="matrix-cell' + (isFocus ? ' is-focus' : '') +
          '" data-action="focus-cell" data-row="' + r + '" data-col="' + c + '" data-mid="' + escapeHtml(mid) + '">' +
          escapeHtml(text) + '</button></td>'
        );
      }
      html.push('</tr>');
    }
    html.push('</tbody></table></div></section>');
    return html.join('');
  }

  function renderChangesHtml(vm) {
    var changes = vm.result && Array.isArray(vm.result.changes) ? vm.result.changes : [];
    if (changes.length === 0) return '';
    var html = ['<section class="card" aria-label="변수 변화">'];
    html.push('<h2 class="card-title">변수 변화</h2>');
    for (var i = 0; i < changes.length; i++) {
      var ch = changes[i];
      var isFrozen = ch && ch.frozen === true;
      html.push('<div class="change-row' + (isFrozen ? '' : ' is-updated') + '">');
      html.push(
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
        '<strong>' + escapeHtml(ch.label || ch.id || '') + '</strong>' +
        '<span class="status-pill ' + (isFrozen ? 'is-pending' : 'is-ok') + '">' + (isFrozen ? '고정' : '갱신') + '</span></div>'
      );
      if (isFrozen) {
        html.push('<div class="change-val">' + escapeHtml(ch.after != null ? ch.after : ch.before) + '</div>');
      } else {
        html.push('<div class="change-val">' + escapeHtml(ch.before) + ' → ' + escapeHtml(ch.after) + '</div>');
      }
      html.push('</div>');
    }
    html.push('</section>');
    return html.join('');
  }

  function mountMLLab(spec, rootEl, opts) {
    var container = rootEl || (typeof document !== 'undefined' ? document.getElementById('ml-lab-root') : null);
    if (!container) throw new Error('mountMLLab requires a valid rootEl');

    var initialTheme = (opts && opts.theme) || detectInitialTheme();
    var ctrl = createLabController(spec, Object.assign({}, opts || {}, { theme: initialTheme, isDesktop: isDesktopViewport }));

    function applyThemeDom(theme) {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.setAttribute('data-theme', theme);
      }
      safeStorageSet('od-theme', theme);
    }

    applyThemeDom(initialTheme);

    function isDesktopViewport() {
      try {
        return typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
      } catch (_) {
        return true;
      }
    }

    function renderMath(el) {
      if (typeof globalThis.katex !== 'undefined' && globalThis.katex && typeof globalThis.katex.render === 'function') {
        var slots = el.querySelectorAll('[data-tex]');
        for (var i = 0; i < slots.length; i++) {
          var node = slots[i];
          var tex = node.getAttribute('data-tex') || '';
          var display = node.getAttribute('data-display') === '1';
          try {
            globalThis.katex.render(tex, node, { displayMode: display, throwOnError: false });
          } catch (_) {
            node.textContent = tex;
          }
        }
      }
      if (typeof globalThis.renderMathInElement === 'function') {
        try {
          globalThis.renderMathInElement(el, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false },
            ],
            throwOnError: false,
          });
        } catch (_) {
          // Ignore
        }
      }
    }

    var liveSlider = null;
    var app, header, stage, panels = {}, handles = {};
    var sides = ['left', 'right'];
    var previousMarkup = {};
    var desktop = isDesktopViewport();
    var activeDrawer = 'none';
    var limits = {left: [220, 480], right: [280, 720]};
    var widthKey = 'ml-interactive-panel-widths';
    var widths = {};
    var drag = null;
    try {
      var saved = JSON.parse(safeStorageGet(widthKey));
      sides.forEach(function (side) {
        var width = saved && saved[side];
        if (Number.isFinite(width) && width >= limits[side][0] && width <= limits[side][1]) widths[side] = width;
      });
    } catch (_) { /* Storage can contain older or incomplete preferences. */ }

    function panelMarkup(side) {
      var label = side === 'left' ? '조작' : '설명';
      return '<aside class="panel-' + side + '" id="ml-panel-' + side + '" aria-label="' + label + '">' +
        '<div class="panel-resize" data-side="' + side + '" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="ml-panel-' + side +
        '" aria-label="' + label + ' 패널 너비 조절" title="좌우 화살표로 조절 · Home 또는 두 번 클릭으로 기본 너비"></div>' +
        '<div class="panel-inner"><div class="drawer-close-row"><strong>' + label + '</strong>' +
        '<button type="button" data-action="close-drawer" data-side="' + side + '">닫기</button></div>' +
        '<div class="panel-content"></div></div></aside>';
    }

    container.innerHTML = '<div class="lab-app"><header class="lab-header"></header><div class="lab-shell">' +
      panelMarkup('left') + '<main class="stage" id="ml-stage" tabindex="-1"></main>' + panelMarkup('right') +
      '</div><div class="drawer-backdrop" data-action="close-drawer" aria-hidden="true"></div></div>';
    app = container.querySelector('.lab-app');
    header = app.querySelector('.lab-header');
    stage = app.querySelector('.stage');
    sides.forEach(function (side) {
      panels[side] = app.querySelector('.panel-' + side);
      handles[side] = panels[side].querySelector('.panel-resize');
    });

    function panelButton(side, st) {
      var left = side === 'left', label = left ? '조작' : '설명';
      var open = desktop ? st.panels[side] : st.drawer === side;
      var x = left ? 3 : 15, edge = left ? 9 : 15;
      return '<button type="button" class="drawer-toggle" data-action="toggle-panel" data-side="' + side +
        '" aria-label="' + label + ' 패널" aria-controls="ml-panel-' + side + '" aria-expanded="' + open + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="strip" x="' + x + '" y="4" width="6" height="16" rx="1"/>' +
        '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M' + edge + ' 4v16"/></svg><span>' + label + '</span></button>';
    }

    function sizePanels(changingSide) {
      if (!desktop) return;
      var available = app.clientWidth;
      var preferred = {
        left: widths.left ?? Math.min(320, Math.max(260, window.innerWidth * .2)),
        right: widths.right ?? Math.min(400, Math.max(320, window.innerWidth * .24)),
      };
      var open = ctrl.getState().panels;
      var fitted = Object.assign({}, preferred);
      // Shrink the changed side first. On a narrow desktop both defaults can fit.
      var first = changingSide || (widths.left == null ? 'right' : 'left');
      var other = first === 'left' ? 'right' : 'left';
      [first, other].forEach(function (side) {
        var opposite = side === 'left' ? 'right' : 'left';
        var remaining = available - 400 - (open[opposite] ? fitted[opposite] : 0);
        fitted[side] = Math.round(Math.max(limits[side][0], Math.min(fitted[side], remaining)));
      });
      sides.forEach(function (side) {
        var opposite = side === 'left' ? 'right' : 'left';
        var max = Math.min(limits[side][1], available - 400 - (open[opposite] ? fitted[opposite] : 0));
        var property = side === 'left' ? '--pl-user' : '--pr-user';
        if (widths[side] != null || fitted[side] !== Math.round(preferred[side])) app.style.setProperty(property, fitted[side] + 'px');
        else app.style.removeProperty(property);
        var handle = handles[side];
        handle.setAttribute('aria-valuemin', limits[side][0]);
        handle.setAttribute('aria-valuemax', Math.max(limits[side][0], Math.floor(max)));
        handle.setAttribute('aria-valuenow', fitted[side]);
      });
    }

    function changeWidth(side, value, save) {
      if (value == null) delete widths[side];
      else widths[side] = Math.round(Math.max(limits[side][0], Math.min(value, Number(handles[side].getAttribute('aria-valuemax')))));
      sizePanels(side);
      if (save) safeStorageSet(widthKey, JSON.stringify(widths));
    }

    function writeRegion(name, el, html) {
      if (previousMarkup[name] === html) return;
      previousMarkup[name] = html;
      if (name === 'left' && liveSlider && el.contains(liveSlider)) {
        // A range must stay connected while the pointer is captured. Its case can still change.
        var next = document.createElement('template');
        next.innerHTML = html;
        var select = el.querySelector('.case-select');
        if (select) select.replaceWith(next.content.querySelector('.case-select'));
        liveSlider.parentElement.querySelector('.param-val').textContent = fmtTick(liveSlider.valueAsNumber);
        return;
      }
      var scroller = el.closest('.panel-inner') || el;
      var top = scroller.scrollTop, left = scroller.scrollLeft;
      el.innerHTML = html;
      renderMath(el);
      scroller.scrollTop = top;
      scroller.scrollLeft = left;
    }

    function render() {
      var vm = ctrl.getViewModel();
      var st = vm.state;
      var res = vm.result || {};
      applyThemeDom(st.theme);

      var previous = document.activeElement;
      var focused = previous && container.contains(previous) && previous.matches('[data-action]');
      var wasDrawer = activeDrawer;
      activeDrawer = desktop ? 'none' : st.drawer;
      app.dataset.drawer = activeDrawer;
      header.inert = stage.inert = activeDrawer !== 'none';
      sides.forEach(function (side) {
        app.classList.toggle('is-' + side + '-closed', !st.panels[side]);
        panels[side].inert = desktop ? !st.panels[side] : activeDrawer !== side;
        if (activeDrawer === side) {
          panels[side].setAttribute('role', 'dialog');
          panels[side].setAttribute('aria-modal', 'true');
        } else {
          panels[side].removeAttribute('role');
          panels[side].removeAttribute('aria-modal');
        }
      });
      var out = [];
      out.push(panelButton('left', st));
      out.push('<h1 class="lab-title">' + escapeHtml(spec.title || '') + '</h1>');

      if (vm.modes.length > 1) {
        out.push('<div class="mode-seg" role="tablist" aria-label="모드 선택">');
        for (var mi = 0; mi < vm.modes.length; mi++) {
          var m = vm.modes[mi];
          var active = m.key === st.mode;
          out.push(
            '<button type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') +
            '" class="seg-btn' + (active ? ' is-active' : '') +
            '" tabindex="' + (active ? '0' : '-1') + '" aria-controls="ml-stage" data-action="set-mode" data-mode="' + escapeHtml(m.key) + '">' + escapeHtml(m.label) + '</button>'
          );
        }
        out.push('</div>');
      }

      var themeLabel = st.theme === 'dark' ? '밝은 테마로 전환' : '어두운 테마로 전환';
      var themeIcon = st.theme === 'dark'
        ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
        : '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
      out.push('<button type="button" class="theme-toggle" data-action="toggle-theme" aria-label="' + themeLabel +
        '" title="' + themeLabel + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + themeIcon + '</svg></button>');
      out.push(panelButton('right', st));
      writeRegion('header', header, out.join(''));
      out = [];

      if (vm.cases.length > 0) {
        out.push('<section class="card"><h2 class="card-title"><label for="ml-lab-case">사례</label></h2>');
        out.push('<select id="ml-lab-case" class="case-select" data-action="select-case">');
        for (var ci = 0; ci < vm.cases.length; ci++) {
          var c = vm.cases[ci];
          var cid = caseKeyOf(c, ci);
          out.push(
            '<option value="' + escapeHtml(cid) + '"' + (vm.selectedCaseId === cid ? ' selected' : '') + '>' +
            escapeHtml(c.label || cid) + '</option>'
          );
        }
        if (vm.selectedCaseId === CUSTOM_CASE_ID) {
          out.push('<option value="' + CUSTOM_CASE_ID + '" selected>' + CUSTOM_CASE_LABEL + '</option>');
        }
        out.push('</select></section>');
      }

      if (vm.params.length > 0) {
        out.push('<section class="card"><h2 class="card-title">파라미터</h2>');
        for (var pi = 0; pi < vm.params.length; pi++) {
          var p = vm.params[pi];
          var val = st.params[p.key];
          out.push('<div class="param-row">');
          out.push('<div class="param-head"><label for="param-' + escapeHtml(p.key) + '">' + escapeHtml(p.label || p.key) + '</label><span class="param-val">' + escapeHtml(fmtTick(val)) + '</span></div>');
          out.push(
            '<input id="param-' + escapeHtml(p.key) + '" class="param-slider" type="range" data-action="set-param" data-key="' +
            escapeHtml(p.key) + '" min="' + escapeHtml(p.min != null ? p.min : 0) +
            '" max="' + escapeHtml(p.max != null ? p.max : 10) +
            '" step="' + escapeHtml(p.step != null ? p.step : 0.1) +
            '" value="' + escapeHtml(val) + '">'
          );
          out.push('</div>');
        }
        out.push('</section>');
      }

      if (vm.conds.length > 0) {
        out.push('<section class="card"><h2 class="card-title">전제 조건</h2><div style="display:flex;flex-direction:column;gap:8px;">');
        for (var coi = 0; coi < vm.conds.length; coi++) {
          var cond = vm.conds[coi];
          var on = Boolean(st.conds[cond.key]);
          out.push(
            '<button type="button" class="cond-toggle" aria-pressed="' + (on ? 'true' : 'false') +
            '" data-action="toggle-cond" data-key="' + escapeHtml(cond.key) + '">' +
            '<span>' + escapeHtml(cond.label || cond.key) + '</span>' +
            '<span class="cond-badge ' + (on ? 'is-on' : 'is-off') + '">' + (on ? '유지' : '깨짐') + '</span></button>'
          );
        }
        out.push('</div></section>');
      }

      if (vm.archetype === 'trace') out.push(renderTraceStepsHtml(vm));
      writeRegion('left', panels.left.querySelector('.panel-content'), out.join(''));
      out = [];

      if (vm.archetype === 'workbench') out.push(renderWorkbenchHtml(vm));
      if (vm.archetype === 'breaker') out.push(renderBreakerHtml(vm));

      // Shared stage visuals (plot2d + matrixView)
      var stageObj = res.stage || {};
      var hasPlot = Boolean(stageObj.plot2d || stageObj.svg);
      var hasMatrix = Boolean(stageObj.matrixView && Array.isArray(stageObj.matrixView.data) && stageObj.matrixView.data.length > 0);
      if (hasPlot || hasMatrix) {
        out.push('<div class="stage-visuals' + (hasPlot && hasMatrix ? ' has-both' : '') + '">');
        if (hasPlot) {
          out.push('<section class="card plot2d-wrap" aria-label="시각화">');
          out.push(stageObj.plot2d ? renderPlot2dSvg(stageObj.plot2d) : stageObj.svg);
          out.push('</section>');
        }
        if (hasMatrix) {
          out.push(renderMatrixViewHtml(stageObj.matrixView, st));
        }
        out.push('</div>');
      }

      if (vm.archetype === 'tuner') out.push(renderTunerHtml(vm));
      if (vm.archetype === 'trace') out.push(renderTraceBarHtml(vm));
      writeRegion('stage', stage, out.join(''));
      out = [];
      if (Array.isArray(res.tiles) && res.tiles.length > 0) {
        out.push('<div class="tiles-grid" aria-label="결과">');
        for (var ti = 0; ti < res.tiles.length; ti++) {
          var tile = res.tiles[ti];
          var tVal = typeof tile.val === 'number' && Number.isFinite(tile.val) ? fmtTick(tile.val) : String(tile.val == null ? '' : tile.val);
          out.push('<div class="tile"><div class="tile-val">' + escapeHtml(tVal) + '</div><div class="tile-label">' + escapeHtml(tile.label || tile.id || '') + '</div></div>');
        }
        out.push('</div>');
      }
      if (res.formula) {
        out.push('<section class="card lab-formula" aria-label="현재 단계의 식">' + texSpan(res.formula, true) + '</section>');
      }
      if (vm.archetype === 'workbench' && vm.workbench && vm.workbench.problemCue) {
        out.push('<p class="card lab-explanation">' + escapeHtml(vm.workbench.problemCue) + '</p>');
      }
      if (res.summary) out.push('<p class="card lab-explanation">' + escapeHtml(res.summary) + '</p>');
      out.push(renderChangesHtml(vm));
      out.push(renderPredictHtml(vm));
      writeRegion('right', panels.right.querySelector('.panel-content'), out.join(''));
      sizePanels();
      if (activeDrawer !== wasDrawer) {
        var destination = activeDrawer === 'none'
          ? header.querySelector('[data-action="toggle-panel"][data-side="' + wasDrawer + '"]')
          : panels[activeDrawer].querySelector('[data-action="close-drawer"]');
        destination.focus({preventScroll: true});
      } else if (focused && !previous.isConnected) {
        var selector = Array.from(previous.attributes)
          .filter(function (attr) { return attr.name.startsWith('data-'); })
          .map(function (attr) { return '[' + attr.name + '=' + CSS.escape(attr.value) + ']'; })
          .join('');
        var replacement = container.querySelector(selector);
        if (!replacement && previous.dataset.action === 'pick-choice') {
          replacement = container.querySelector('[data-action="pick-choice"]') || container.querySelector('[data-action="reset-wb"]');
        }
        if ((!replacement || replacement.disabled) && previous.closest('.trace-bar')) replacement = stage.querySelector('.trace-bar button:not(:disabled)');
        if (!replacement && previous.dataset.action === 'dismiss-predict') replacement = activeDrawer === 'right' ? panels.right.querySelector('[data-action="close-drawer"]') : header.querySelector('[data-side="right"]');
        if (replacement && !replacement.disabled && !replacement.closest('[inert]')) replacement.focus({ preventScroll: true });
      }
    }

    function onClick(ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
      if (!target) return;
      var action = target.getAttribute('data-action');
      if (action === 'set-mode') {
        ctrl.setMode(target.getAttribute('data-mode'));
      } else if (action === 'toggle-cond') {
        ctrl.toggleCond(target.getAttribute('data-key'));
      } else if (action === 'set-slot') {
        ctrl.setSlot(target.getAttribute('data-slot'), target.getAttribute('data-opt'));
      } else if (action === 'pick-choice') {
        ctrl.pickChoice(Number(target.getAttribute('data-step')), target.getAttribute('data-choice'));
      } else if (action === 'reset-wb') {
        ctrl.resetWorkbench();
      } else if (action === 'answer-predict') {
        ctrl.answerPredict(target.getAttribute('data-choice'));
      } else if (action === 'verify-predict') {
        ctrl.verifyPredict();
      } else if (action === 'dismiss-predict') {
        ctrl.dismissPredict();
      } else if (action === 'trace-step') {
        ctrl.setTraceIndex(Number(target.getAttribute('data-idx')));
      } else if (action === 'trace-prev') {
        ctrl.setTraceIndex(ctrl.getState().traceIndex - 1);
      } else if (action === 'trace-next') {
        ctrl.setTraceIndex(ctrl.getState().traceIndex + 1);
      } else if (action === 'focus-cell') {
        ctrl.focusMatrixCell(
          Number(target.getAttribute('data-row')),
          Number(target.getAttribute('data-col')),
          target.getAttribute('data-mid')
        );
      } else if (action === 'toggle-theme') {
        ctrl.setTheme(ctrl.getState().theme === 'dark' ? 'light' : 'dark');
      } else if (action === 'toggle-panel') {
        ctrl.togglePanel(target.getAttribute('data-side'));
      } else if (action === 'close-drawer') {
        ctrl.closeDrawer();
      }
    }

    function onChange(ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;
      var action = target.getAttribute('data-action');
      if (action === 'select-case') {
        ctrl.selectCase(target.value);
      }
    }

    function onInput(ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-action') === 'set-param') {
        liveSlider = target;
        try {
          ctrl.setParam(target.getAttribute('data-key'), Number(target.value));
        } finally {
          liveSlider = null;
        }
      }
    }

    function onPointerDown(ev) {
      var handle = ev.target.closest('.panel-resize');
      if (!desktop || !handle || ev.button !== 0 || drag) return;
      var side = handle.dataset.side;
      ev.preventDefault();
      handle.focus({preventScroll: true});
      drag = {side: side, x: ev.clientX, width: panels[side].getBoundingClientRect().width, pointer: ev.pointerId};
      app.classList.add('is-resizing');
      handle.setPointerCapture(ev.pointerId);
    }

    function onPointerMove(ev) {
      if (!drag || drag.pointer !== ev.pointerId) return;
      var delta = (ev.clientX - drag.x) * (drag.side === 'left' ? 1 : -1);
      changeWidth(drag.side, drag.width + delta, false);
    }

    function endDrag(ev) {
      if (!drag || (ev && ev.pointerId !== drag.pointer)) return;
      var handle = handles[drag.side], pointer = drag.pointer;
      drag = null;
      app.classList.remove('is-resizing');
      if (handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer);
      safeStorageSet(widthKey, JSON.stringify(widths));
    }

    function onDoubleClick(ev) {
      var handle = ev.target.closest('.panel-resize');
      if (desktop && handle) changeWidth(handle.dataset.side, null, true);
    }

    function onKeyDown(ev) {
      if (activeDrawer !== 'none') {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          ctrl.closeDrawer();
        } else if (ev.key === 'Tab') {
          var stops = Array.from(panels[activeDrawer].querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]'))
            .filter(function (el) { return el.getClientRects().length && el.tabIndex >= 0; });
          var first = stops[0], last = stops[stops.length - 1];
          if (first && ((ev.shiftKey && document.activeElement === first) || (!ev.shiftKey && document.activeElement === last))) {
            ev.preventDefault();
            (ev.shiftKey ? last : first).focus();
          }
        }
      }
      if (!ev.target.closest || !container.contains(ev.target)) return;
      var tab = ev.target.closest('[role="tab"]');
      if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) {
        var tabs = Array.from(tab.parentElement.querySelectorAll('[role="tab"]'));
        var index = tabs.indexOf(tab);
        if (ev.key === 'Home') index = 0;
        else if (ev.key === 'End') index = tabs.length - 1;
        else index = (index + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        ev.preventDefault();
        ctrl.setMode(tabs[index].dataset.mode);
        header.querySelector('[aria-selected="true"]').focus();
        return;
      }
      var handle = ev.target.closest('.panel-resize');
      if (!desktop || !handle) return;
      var side = handle.dataset.side;
      if (ev.key === 'Home') {
        ev.preventDefault();
        changeWidth(side, null, true);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        var step = ev.shiftKey ? 64 : 16;
        var direction = (ev.key === 'ArrowRight' ? 1 : -1) * (side === 'left' ? 1 : -1);
        changeWidth(side, Number(handle.getAttribute('aria-valuenow')) + step * direction, true);
      }
    }

    function onResize() {
      var next = isDesktopViewport();
      if (desktop === next) { sizePanels(); return; }
      endDrag();
      desktop = next;
      ctrl.closeDrawer();
    }

    var unsub = ctrl.subscribe(render);
    container.addEventListener('click', onClick);
    container.addEventListener('change', onChange);
    container.addEventListener('input', onInput);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', endDrag);
    container.addEventListener('pointercancel', endDrag);
    container.addEventListener('lostpointercapture', endDrag);
    container.addEventListener('dblclick', onDoubleClick);
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('resize', onResize);
    }

    render();

    function destroy() {
      unsub();
      container.removeEventListener('click', onClick);
      container.removeEventListener('change', onChange);
      container.removeEventListener('input', onInput);
      endDrag();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', endDrag);
      container.removeEventListener('pointercancel', endDrag);
      container.removeEventListener('lostpointercapture', endDrag);
      container.removeEventListener('dblclick', onDoubleClick);
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', onResize);
        if (window.__ML_LAB__ === api) {
          delete window.__ML_LAB__;
        }
      }
      container.innerHTML = '';
    }

    var api = {
      getState: ctrl.getState,
      setMode: ctrl.setMode,
      selectCase: ctrl.selectCase,
      setParam: ctrl.setParam,
      toggleCond: ctrl.toggleCond,
      setTraceIndex: ctrl.setTraceIndex,
      setSlot: ctrl.setSlot,
      pickChoice: ctrl.pickChoice,
      resetWorkbench: ctrl.resetWorkbench,
      answerPredict: ctrl.answerPredict,
      verifyPredict: ctrl.verifyPredict,
      dismissPredict: ctrl.dismissPredict,
      focusMatrixCell: ctrl.focusMatrixCell,
      setTheme: ctrl.setTheme,
      togglePanel: ctrl.togglePanel,
      closeDrawer: ctrl.closeDrawer,
      listProbeStates: ctrl.listProbeStates,
      applyProbeState: ctrl.applyProbeState,
      destroy: destroy,
    };

    if (typeof window !== 'undefined') {
      window.__ML_LAB__ = api;
    }

    return api;
  }

  return {
    createLabController: createLabController,
    resolveWorkbench: resolveWorkbench,
    getPredictConfig: getPredictConfig,
    renderPlot2dSvg: renderPlot2dSvg,
    mountMLLab: mountMLLab,
  };
});
