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

  function getPredictConfig(spec, modeObj) {
    if (modeObj && modeObj.predict) return modeObj.predict;
    if (spec.predict && (!spec.predict.mode || (modeObj && spec.predict.mode === modeObj.key))) {
      return spec.predict;
    }
    return null;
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
      if (match && c.traceIndex !== undefined && state.traceIndex !== c.traceIndex) {
        match = false;
      }
      if (match) return caseKeyOf(c, i);
    }
    return CUSTOM_CASE_ID;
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
      predict: {
        choice: null,
        submitted: false,
        verified: false,
        dismissed: false,
        comparison: null,
      },
      focusCell: null,
      toggles: toggles,
      theme: 'light',
      panels: { left: true, right: true },
      drawer: 'none',
    };

    state.caseId = matchCaseId(spec, activeMode, state);
    syncLegacyAliases(state);

    var wb = resolveWorkbench(spec, modeObj, state, ml);
    var slotInit = computeSlotsInit(wb);
    state.slotChoices = slotInit.slotChoices;
    state.slotsReady = slotInit.slotsReady;
    syncLegacyAliases(state);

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
          var m = str.slice(i + 1).match(/^[A-Za-z0-9+-]+/);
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
    var pad = { left: 56, right: 32, top: 32, bottom: 48 };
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
      parts.push('<text class="fig-muted" x="' + gx + '" y="' + (H - pad.bottom + 20) + '" text-anchor="middle">' + escapeHtml(fmtTick(xv)) + '</text>');
    }
    for (var gj = 0; gj <= yTicks; gj++) {
      var yv = yMin + (gj / yTicks) * (yMax - yMin);
      var gy = n(sy(yv));
      parts.push('<line class="fig-grid sym" x1="' + pad.left + '" y1="' + gy + '" x2="' + (W - pad.right) + '" y2="' + gy + '" />');
      parts.push('<line class="fig-axis sym" x1="' + (pad.left - 4) + '" y1="' + gy + '" x2="' + pad.left + '" y2="' + gy + '" />');
      parts.push('<text class="fig-muted" x="' + (pad.left - 12) + '" y="' + n(gy + 4) + '" text-anchor="end">' + escapeHtml(fmtTick(yv)) + '</text>');
    }

    // Axes frame
    parts.push('<line class="fig-axis" x1="' + pad.left + '" y1="' + (H - pad.bottom) + '" x2="' + (W - pad.right) + '" y2="' + (H - pad.bottom) + '" />');
    parts.push('<line class="fig-axis" x1="' + pad.left + '" y1="' + pad.top + '" x2="' + pad.left + '" y2="' + (H - pad.bottom) + '" />');

    // Axis labels (kept well away from axis lines)
    if (plot2d.xLabel) {
      parts.push('<text class="fig-ink" x="' + n(pad.left + innerW / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + formatSvgText(plot2d.xLabel) + '</text>');
    }
    if (plot2d.yLabel) {
      parts.push('<text class="fig-ink" x="' + pad.left + '" y="16" text-anchor="start">' + formatSvgText(plot2d.yLabel) + '</text>');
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

    function resetWorkbenchInternal() {
      var modeObj = getModeObj(spec, state.mode);
      var wb = resolveWorkbench(spec, modeObj, state, ml);
      var init = computeSlotsInit(wb);
      state.slotChoices = init.slotChoices;
      state.slotsReady = init.slotsReady;
      state.workbenchStep = 0;
      state.workbenchChoices = {};
      state.openConflict = null;
      state.workbenchCompleted = false;
      syncLegacyAliases(state);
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
      state.predict = { choice: null, submitted: false, verified: false, dismissed: false, comparison: null };
      refreshCaseMatch();
      resetWorkbenchInternal();
      notify();
      return getState();
    }

    function selectCase(caseId) {
      if (caseId === CUSTOM_CASE_ID) {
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
      applyPatchToState(state, found);
      state.caseId = String(caseId);
      syncLegacyAliases(state);
      resetWorkbenchInternal();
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
      state.params[key] = num;
      refreshCaseMatch();
      resetWorkbenchInternal();
      notify();
      return getState();
    }

    function toggleCond(key, value) {
      if (typeof value === 'boolean') {
        state.conds[key] = value;
      } else {
        state.conds[key] = !state.conds[key];
      }
      refreshCaseMatch();
      resetWorkbenchInternal();
      notify();
      return getState();
    }

    function setTraceIndex(idx) {
      var modeObj = getModeObj(spec, state.mode);
      var steps = getTraceSteps(spec, modeObj);
      var maxIdx = Math.max(0, steps.length - 1);
      var next = Math.max(0, Math.min(maxIdx, Math.floor(Number(idx) || 0)));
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
      if (stepIdx < 0 || stepIdx >= dSteps.length) return getState();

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
      resetWorkbenchInternal();
      notify();
      return getState();
    }

    function answerPredict(choiceId) {
      state.predict.choice = choiceId;
      state.predict.submitted = true;
      state.predict.verified = false;
      state.predict.dismissed = false;
      notify();
      return getState();
    }

    function verifyPredict() {
      var modeObj = getModeObj(spec, state.mode);
      var pred = getPredictConfig(spec, modeObj);
      if (!pred) return getState();

      var beforeState = cloneVal(state);
      if (pred.check && pred.check.before) {
        applyPatchToState(beforeState, pred.check.before);
        beforeState.caseId = matchCaseId(spec, beforeState.mode, beforeState);
        syncLegacyAliases(beforeState);
      }
      var beforeRes = safeEvaluate(beforeState);
      var beforeTiles = Array.isArray(beforeRes.tiles) ? beforeRes.tiles : [];

      if (pred.check && pred.check.after) {
        applyPatchToState(state, pred.check.after);
        refreshCaseMatch();
        resetWorkbenchInternal();
      }
      var afterRes = safeEvaluate(state);
      var afterTiles = Array.isArray(afterRes.tiles) ? afterRes.tiles : [];

      var comparison = [];
      for (var i = 0; i < afterTiles.length; i++) {
        var at = afterTiles[i];
        var bt = null;
        for (var j = 0; j < beforeTiles.length; j++) {
          if (beforeTiles[j] && at && beforeTiles[j].id === at.id) {
            bt = beforeTiles[j];
            break;
          }
        }
        if (!bt && beforeTiles[i]) bt = beforeTiles[i];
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
      var next = typeof open === 'boolean' ? open : !state.panels[side];
      state.panels[side] = next;
      // Single mobile drawer invariant
      if (next) {
        state.drawer = side;
      } else if (state.drawer === side) {
        state.drawer = 'none';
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
      var modes = getModes(spec);

      for (var mi = 0; mi < modes.length; mi++) {
        var m = modes[mi];
        var base = function () {
          return cloneVal(createInitialState(spec, m.key, ml));
        };

        // 1. Default
        probes.push({ label: 'mode:' + m.key + ':default', state: base() });

        // 2. Cases
        var cases = (Array.isArray(spec.cases) ? spec.cases : []).filter(function (c) {
          return appliesToMode(c, m.key);
        });
        for (var ci = 0; ci < cases.length; ci++) {
          var cs = base();
          applyPatchToState(cs, cases[ci]);
          cs.caseId = caseKeyOf(cases[ci], ci);
          syncLegacyAliases(cs);
          probes.push({ label: 'mode:' + m.key + ':case:' + cs.caseId, state: cs });
        }

        // 3. Steps
        var steps = (Array.isArray(spec.steps) ? spec.steps : []).filter(function (st) {
          return appliesToMode(st, m.key);
        });
        for (var si = 0; si < steps.length; si++) {
          var ss = base();
          ss.stepIndex = si;
          applyPatchToState(ss, steps[si]);
          syncLegacyAliases(ss);
          probes.push({ label: 'mode:' + m.key + ':step:' + (steps[si].id || steps[si].key || si), state: ss });
        }

        // 4. Params min & max
        var params = (Array.isArray(spec.params) ? spec.params : []).filter(function (p) {
          return appliesToMode(p, m.key);
        });
        for (var pi = 0; pi < params.length; pi++) {
          var p = params[pi];
          if (p.min !== undefined) {
            var sMin = base();
            sMin.params[p.key] = p.min;
            sMin.caseId = matchCaseId(spec, m.key, sMin);
            syncLegacyAliases(sMin);
            probes.push({ label: 'mode:' + m.key + ':param:' + p.key + ':min', state: sMin });
          }
          if (p.max !== undefined) {
            var sMax = base();
            sMax.params[p.key] = p.max;
            sMax.caseId = matchCaseId(spec, m.key, sMax);
            syncLegacyAliases(sMax);
            probes.push({ label: 'mode:' + m.key + ':param:' + p.key + ':max', state: sMax });
          }
        }

        // 5. Conds flip
        var conds = (Array.isArray(spec.conds) ? spec.conds : []).filter(function (c) {
          return appliesToMode(c, m.key);
        });
        for (var coi = 0; coi < conds.length; coi++) {
          var sc = base();
          sc.conds[conds[coi].key] = !sc.conds[conds[coi].key];
          sc.caseId = matchCaseId(spec, m.key, sc);
          syncLegacyAliases(sc);
          probes.push({ label: 'mode:' + m.key + ':cond:' + conds[coi].key + ':flip', state: sc });
        }

        // 6. Trace indices (0, mid, last)
        var traceArr = getTraceSteps(spec, m);
        if (traceArr.length > 0) {
          var rawIdx = [0, Math.floor((traceArr.length - 1) / 2), traceArr.length - 1];
          var uniq = [];
          for (var ti = 0; ti < rawIdx.length; ti++) {
            if (uniq.indexOf(rawIdx[ti]) === -1) uniq.push(rawIdx[ti]);
          }
          uniq.sort(function (a, b) { return a - b; });
          for (var tu = 0; tu < uniq.length; tu++) {
            var stTr = base();
            stTr.traceIndex = uniq[tu];
            syncLegacyAliases(stTr);
            probes.push({ label: 'mode:' + m.key + ':trace:' + uniq[tu], state: stTr });
          }
        }

        // 7. Predict answered / verified
        var pred = getPredictConfig(spec, m);
        if (pred) {
          var pOpts = Array.isArray(pred.options) ? pred.options : (Array.isArray(pred.choices) ? pred.choices : []);
          var firstChoice = pOpts[0] ? (pOpts[0].id != null ? pOpts[0].id : (pOpts[0].key != null ? pOpts[0].key : 0)) : 0;
          var correctOpt = null;
          for (var po = 0; po < pOpts.length; po++) {
            if (pOpts[po] && (pOpts[po].correct === true || pOpts[po].valid === true)) {
              correctOpt = pOpts[po];
              break;
            }
          }
          var verChoice = pred.answer !== undefined
            ? pred.answer
            : (correctOpt ? (correctOpt.id != null ? correctOpt.id : firstChoice) : firstChoice);

          var sAns = base();
          sAns.predict = { choice: firstChoice, submitted: true, verified: false, dismissed: false, comparison: null };
          probes.push({ label: 'mode:' + m.key + ':predict:answered', state: sAns });

          var sVer = base();
          sVer.predict = { choice: verChoice, submitted: true, verified: true, dismissed: false, comparison: null };
          if (pred.check && pred.check.after) applyPatchToState(sVer, pred.check.after);
          sVer.caseId = matchCaseId(spec, m.key, sVer);
          syncLegacyAliases(sVer);
          probes.push({ label: 'mode:' + m.key + ':predict:verified', state: sVer });
        }

        // 8. Workbench states
        if (getModeArchetype(spec, m) === 'workbench') {
          var baseSt = base();
          var wb = resolveWorkbench(spec, m, baseSt, ml);
          if (wb) {
            var validSlots = validSlotsMap(wb);
            var slots = (wb.setupSlots && Array.isArray(wb.setupSlots.slots)) ? wb.setupSlots.slots : [];

            probes.push({ label: 'mode:' + m.key + ':workbench:slots:init', state: baseSt });

            for (var sli = 0; sli < slots.length; sli++) {
              var slot = slots[sli];
              var sOpts = Array.isArray(slot.options) ? slot.options : [];
              var badOpt = null;
              for (var so = 0; so < sOpts.length; so++) {
                if (sOpts[so] && sOpts[so].valid === false) {
                  badOpt = sOpts[so];
                  break;
                }
              }
              if (badOpt) {
                var sBadSlot = base();
                sBadSlot.slotChoices = cloneVal(validSlots);
                sBadSlot.slotChoices[slot.id] = badOpt.id;
                sBadSlot.slotsReady = false;
                sBadSlot.openConflict = { slotId: slot.id, optionId: badOpt.id, reason: badOpt.conflictReason || '' };
                syncLegacyAliases(sBadSlot);
                probes.push({ label: 'mode:' + m.key + ':workbench:slot:' + slot.id + ':invalid:' + badOpt.id, state: sBadSlot });
              }
            }

            var makeReady = function () {
              var sr = base();
              sr.slotChoices = cloneVal(validSlots);
              sr.slotsReady = true;
              sr.workbenchStep = 0;
              sr.workbenchChoices = {};
              sr.openConflict = null;
              sr.workbenchCompleted = false;
              syncLegacyAliases(sr);
              return sr;
            };
            probes.push({ label: 'mode:' + m.key + ':workbench:slots:ready', state: makeReady() });

            var dSteps = Array.isArray(wb.decisionSteps) ? wb.decisionSteps : [];
            var accChoices = {};
            for (var di = 0; di < dSteps.length; di++) {
              var dStep = dSteps[di];
              var dChoices = Array.isArray(dStep && dStep.choices) ? dStep.choices : [];
              var okCh = null;
              for (var dci = 0; dci < dChoices.length; dci++) {
                var dch = dChoices[dci];
                if (dch && dch.valid === false) {
                  var sConf = makeReady();
                  sConf.workbenchStep = di;
                  sConf.workbenchChoices = cloneVal(accChoices);
                  sConf.workbenchChoices[dStep.id != null ? dStep.id : String(di)] = dch.id;
                  sConf.openConflict = {
                    stepIndex: di,
                    stepId: dStep.id != null ? dStep.id : String(di),
                    choiceId: dch.id,
                    conflictTex: dch.conflictTex || null,
                    reason: dch.conflictReason || '',
                  };
                  syncLegacyAliases(sConf);
                  probes.push({
                    label: 'mode:' + m.key + ':workbench:step:' + (dStep.id != null ? dStep.id : di) + ':conflict:' + dch.id,
                    state: sConf,
                  });
                } else if (dch && dch.valid === true && !okCh) {
                  okCh = dch;
                }
              }
              if (okCh) {
                accChoices[dStep.id != null ? dStep.id : String(di)] = okCh.id;
              }
            }

            var sDone = makeReady();
            sDone.workbenchStep = dSteps.length;
            sDone.workbenchChoices = cloneVal(accChoices);
            sDone.openConflict = null;
            sDone.workbenchCompleted = true;
            syncLegacyAliases(sDone);
            probes.push({ label: 'mode:' + m.key + ':workbench:complete', state: sDone });
          }
        }
      }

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
      if (patch.caseId !== undefined) fresh.caseId = patch.caseId;
      else if (patch.caseKey !== undefined) fresh.caseId = patch.caseKey;
      else fresh.caseId = matchCaseId(spec, fresh.mode, fresh);

      if (patch.stepIndex !== undefined) fresh.stepIndex = patch.stepIndex;
      if (patch.traceIndex !== undefined) {
        var tr = getTraceSteps(spec, getModeObj(spec, fresh.mode));
        fresh.traceIndex = Math.max(0, Math.min(Math.max(0, tr.length - 1), patch.traceIndex));
      }

      var wb = resolveWorkbench(spec, getModeObj(spec, fresh.mode), fresh, ml);
      var slotSrc = patch.slotChoices || patch.workbenchSlots;
      if (slotSrc && typeof slotSrc === 'object') {
        fresh.slotChoices = cloneVal(slotSrc);
      }
      fresh.slotsReady = patch.slotsReady !== undefined ? Boolean(patch.slotsReady) : computeSlotsReady(wb, fresh.slotChoices);

      var maxSteps = (wb && Array.isArray(wb.decisionSteps)) ? wb.decisionSteps.length : 0;
      if (patch.workbenchStep !== undefined) {
        fresh.workbenchStep = Math.max(0, Math.min(maxSteps, patch.workbenchStep));
      }
      if (patch.workbenchChoices && typeof patch.workbenchChoices === 'object') {
        fresh.workbenchChoices = cloneVal(patch.workbenchChoices);
      }
      var conflictSrc = patch.openConflict !== undefined ? patch.openConflict : patch.workbenchConflict;
      fresh.openConflict = conflictSrc ? cloneVal(conflictSrc) : null;
      fresh.workbenchCompleted = patch.workbenchCompleted !== undefined
        ? Boolean(patch.workbenchCompleted)
        : (maxSteps > 0 && fresh.workbenchStep >= maxSteps);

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
    var opts = Array.isArray(pred.options) ? pred.options : (Array.isArray(pred.choices) ? pred.choices : []);
    var html = ['<section class="card predict-card" aria-label="예측하기">'];
    html.push('<h2 class="card-title">먼저 예측해 보세요</h2>');
    html.push('<p class="predict-prompt">' + escapeHtml(pred.prompt || '') + '</p>');
    html.push('<div class="predict-options">');
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      var oid = o.id != null ? String(o.id) : String(i);
      var sel = pst.choice != null && String(pst.choice) === oid;
      html.push(
        '<button type="button" class="predict-opt' + (sel ? ' is-selected' : '') +
        '" data-action="answer-predict" data-choice="' + escapeHtml(oid) + '">' +
        escapeHtml(o.label || oid) + '</button>'
      );
    }
    html.push('</div>');
    html.push('<div class="predict-actions">');
    html.push('<button type="button" class="btn-primary" data-action="verify-predict">실험에서 확인</button>');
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
    var html = ['<section class="card" aria-label="연산 지휘 작업대">'];
    html.push('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">');
    html.push('<h2 class="card-title" style="margin:0;">연산 지휘 작업대</h2>');
    html.push('<button type="button" class="btn-ghost" data-action="reset-wb">처음부터 다시</button>');
    html.push('</div>');

    if (wb.problemCue) {
      html.push('<p style="margin:0 0 10px 0;">' + escapeHtml(wb.problemCue) + '</p>');
    }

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
        var opts = Array.isArray(sl.options) ? sl.options : [];
        html.push('<div class="wb-slot-row">');
        html.push('<span style="font-size:13px;font-weight:600;color:var(--muted);">' + escapeHtml(sl.label || sl.id) + '</span>');
        for (var ok = 0; ok < opts.length; ok++) {
          var op = opts[ok];
          var isSel = st.slotChoices[sl.id] === op.id;
          var isBad = isSel && op.valid === false;
          html.push(
            '<button type="button" class="chip' + (isSel ? ' is-selected' : '') + (isBad ? ' is-invalid' : '') +
            '" data-action="set-slot" data-slot="' + escapeHtml(sl.id) + '" data-opt="' + escapeHtml(op.id) + '">' +
            escapeHtml(op.label || op.id) + (op.dimLabel ? ' (' + escapeHtml(op.dimLabel) + ')' : '') +
            '</button>'
          );
        }
        html.push('</div>');
      }

      if (st.slotsReady && wb.setupSlots.readyNote) {
        html.push('<div style="font-size:13px;color:var(--ok);font-weight:600;">' + escapeHtml(wb.setupSlots.readyNote) + '</div>');
      }
      if (st.openConflict && st.openConflict.slotId) {
        html.push('<div class="conflict-box"><div class="conflict-title">출발식 슬롯 충돌</div>');
        if (st.openConflict.conflictTex) html.push('<div>' + texSpan(st.openConflict.conflictTex, true) + '</div>');
        html.push('<div>' + escapeHtml(st.openConflict.reason || '') + '</div></div>');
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
        html.push('<div class="conflict-box"><div class="conflict-title">이 전술은 막혀요</div>');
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
        html.push('<div>' + texSpan(expr, true) + '</div>');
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
    html.push('<div class="card"><h2 class="card-title">항상 유지되는 불변량</h2>');
    for (var i = 0; i < invs.length; i++) {
      var inv = invs[i];
      var ok = inv && inv.ok !== false;
      html.push(
        '<div class="status-item"><span>' + escapeHtml(inv.label || inv.id || '') +
        '</span><span class="status-pill ' + (ok ? 'is-ok' : 'is-bad') + '">' +
        (ok ? '유지됨' : '깨짐') + '</span></div>'
      );
    }
    html.push('</div>');

    html.push('<div class="card"><h2 class="card-title">조율 목표</h2>');
    for (var j = 0; j < tgts.length; j++) {
      var tgt = tgts[j];
      var ach = tgt && tgt.achieved === true;
      html.push(
        '<div class="status-item"><span>' + escapeHtml(tgt.label || tgt.id || '') +
        '</span><span class="status-pill ' + (ach ? 'is-ok' : 'is-pending') + '">' +
        (ach ? '달성' : '미달성') + '</span></div>'
      );
    }
    html.push('</div></section>');
    return html.join('');
  }

  function renderTraceBarHtml(vm) {
    var steps = vm.traceSteps || [];
    if (steps.length === 0) return '';
    var idx = vm.state.traceIndex;
    var html = ['<nav class="trace-bar" aria-label="반복 단계 이동">'];
    html.push('<button type="button" class="trace-pill" data-action="trace-step" data-idx="0">초기화</button>');
    html.push('<button type="button" class="trace-pill" data-action="trace-prev"' + (idx <= 0 ? ' disabled' : '') + '>이전</button>');
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i];
      html.push(
        '<button type="button" class="trace-pill' + (i === idx ? ' is-active' : '') +
        '" data-action="trace-step" data-idx="' + i + '">' + escapeHtml(s.label || ('Step ' + i)) + '</button>'
      );
    }
    html.push('<button type="button" class="trace-pill" data-action="trace-next"' + (idx >= steps.length - 1 ? ' disabled' : '') + '>다음</button>');
    html.push('</nav>');
    return html.join('');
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
    html.push('<h2 class="card-title">고정 vs 갱신</h2>');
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
        html.push('<div class="change-val">' + escapeHtml(ch.after != null ? ch.after : ch.before) + ' (유지)</div>');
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
    var ctrl = createLabController(spec, Object.assign({}, opts || {}, { theme: initialTheme }));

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

    function render() {
      var vm = ctrl.getViewModel();
      var st = vm.state;
      var res = vm.result || {};
      applyThemeDom(st.theme);

      var desktop = isDesktopViewport();
      var predictInRight = desktop && st.panels.right;

      var appClasses = ['lab-app'];
      if (!st.panels.left) appClasses.push('is-left-closed');
      if (!st.panels.right) appClasses.push('is-right-closed');

      var out = [];
      out.push('<div class="' + appClasses.join(' ') + '" data-drawer="' + escapeHtml(st.drawer) + '">');

      // Header
      out.push('<header class="lab-header">');
      out.push('<div class="lab-header-left">');
      out.push('<button type="button" class="drawer-toggle" data-action="toggle-panel" data-side="left" aria-label="설정 패널">설정</button>');
      out.push('<h1 class="lab-title">' + escapeHtml(spec.title || '') + '</h1>');

      if (vm.modes.length > 1) {
        out.push('<div class="mode-seg" role="tablist" aria-label="모드 선택">');
        for (var mi = 0; mi < vm.modes.length; mi++) {
          var m = vm.modes[mi];
          var active = m.key === st.mode;
          out.push(
            '<button type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') +
            '" class="seg-btn' + (active ? ' is-active' : '') +
            '" data-action="set-mode" data-mode="' + escapeHtml(m.key) + '">' + escapeHtml(m.label) + '</button>'
          );
        }
        out.push('</div>');
      }

      if (vm.cases.length > 0) {
        out.push('<select class="case-select" aria-label="사례" data-action="select-case">');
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
        out.push('</select>');
      }
      out.push('</div>');

      out.push('<div class="lab-header-right">');
      out.push(
        '<button type="button" data-action="toggle-theme" aria-label="테마 전환">' +
        (st.theme === 'dark' ? '라이트' : '다크') + '</button>'
      );
      out.push('<button type="button" class="drawer-toggle" data-action="toggle-panel" data-side="right" aria-label="해설 패널">해설</button>');
      out.push('</div>');
      out.push('</header>');

      // Shell
      out.push('<div class="lab-shell">');

      // Left Panel
      out.push('<aside class="panel-left" aria-label="설정 및 조건">');
      out.push('<div class="drawer-close-row"><strong>설정</strong><button type="button" data-action="close-drawer">닫기</button></div>');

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

      if (vm.mistakes.length > 0) {
        out.push('<section class="card"><h2 class="card-title">자주 하는 실수</h2>');
        for (var mki = 0; mki < vm.mistakes.length; mki++) {
          var mk = vm.mistakes[mki];
          out.push('<div class="mistake-item"><div class="mistake-title">' + escapeHtml(mk.title) + '</div><div class="mistake-text">' + escapeHtml(mk.text) + '</div></div>');
        }
        out.push('</section>');
      }
      out.push('</aside>');

      // Center Stage
      out.push('<main class="stage">');
      if (!predictInRight) {
        out.push(renderPredictHtml(vm));
      }

      if (Array.isArray(res.tiles) && res.tiles.length > 0) {
        out.push('<div class="tiles-grid">');
        for (var ti = 0; ti < res.tiles.length; ti++) {
          var tile = res.tiles[ti];
          var tVal = typeof tile.val === 'number' && Number.isFinite(tile.val) ? fmtTick(tile.val) : String(tile.val == null ? '' : tile.val);
          out.push('<div class="tile"><div class="tile-label">' + escapeHtml(tile.label || tile.id || '') + '</div><div class="tile-val">' + escapeHtml(tVal) + '</div></div>');
        }
        out.push('</div>');
      }

      if (vm.archetype === 'workbench') out.push(renderWorkbenchHtml(vm));
      if (vm.archetype === 'breaker') out.push(renderBreakerHtml(vm));
      if (vm.archetype === 'tuner') out.push(renderTunerHtml(vm));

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

      if (vm.archetype === 'trace') {
        out.push(renderTraceBarHtml(vm));
      }
      out.push('</main>');

      // Right Panel
      out.push('<aside class="panel-right" aria-label="해설 및 변화">');
      out.push('<div class="drawer-close-row"><strong>해설</strong><button type="button" data-action="close-drawer">닫기</button></div>');
      if (predictInRight) {
        out.push(renderPredictHtml(vm));
      }
      out.push(renderChangesHtml(vm));
      if (res.formula) {
        out.push('<section class="card"><h2 class="card-title">핵심 식</h2><div>' + texSpan(res.formula, true) + '</div></section>');
      }
      if (res.summary) {
        out.push('<section class="card"><h2 class="card-title">현재 상태 요약</h2><p style="margin:0;font-size:14px;">' + escapeHtml(res.summary) + '</p></section>');
      }
      out.push('</aside>');

      out.push('</div>'); // .lab-shell
      out.push('<div class="drawer-backdrop" data-action="close-drawer" aria-hidden="true"></div>');
      out.push('</div>'); // .lab-app

      container.innerHTML = out.join('');
      renderMath(container);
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
        var side = target.getAttribute('data-side');
        if (isDesktopViewport()) {
          ctrl.togglePanel(side);
        } else {
          var curDrawer = ctrl.getState().drawer;
          if (curDrawer === side) ctrl.closeDrawer();
          else ctrl.togglePanel(side, true);
        }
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
      } else if (action === 'set-param') {
        ctrl.setParam(target.getAttribute('data-key'), Number(target.value));
      }
    }

    function onInput(ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-action') === 'set-param') {
        ctrl.setParam(target.getAttribute('data-key'), Number(target.value));
      }
    }

    function onKeyDown(ev) {
      if (ev.key === 'Escape') {
        ctrl.closeDrawer();
      }
    }

    function onResize() {
      render();
    }

    var unsub = ctrl.subscribe(render);
    container.addEventListener('click', onClick);
    container.addEventListener('change', onChange);
    container.addEventListener('input', onInput);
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
    renderPlot2dSvg: renderPlot2dSvg,
    mountMLLab: mountMLLab,
  };
});
