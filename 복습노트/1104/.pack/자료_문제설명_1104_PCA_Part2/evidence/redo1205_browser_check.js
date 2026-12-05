// redo1205 browser check: node redo1205_browser_check.js <stage-rel-url> <shots-dir>; server on 127.0.0.1:8703 serving the work folder.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8703';
const PAGE = BASE + '/' + process.argv[2];
const SHOTS = process.argv[3]; fs.mkdirSync(SHOTS, { recursive: true });
const IDS = Array.from({ length: 10 }, (_, i) => 'p' + (i + 1));
const PROBE = (id) => {
  const d = document, sec = d.getElementById(id);
  const ov = d.documentElement.scrollWidth - d.documentElement.clientWidth;
  const disp = [...sec.querySelectorAll('.katex-display')];
  const visScrollbar = disp.filter(e => e.offsetHeight - e.clientHeight > 1 && getComputedStyle(e).overflowX !== 'visible').length;
  const dispOver = disp.filter(e => e.scrollWidth > e.clientWidth + 1).length;
  const katexErr = sec.querySelectorAll('.katex-error').length;
  const rawDollar = [...sec.querySelectorAll('[data-explanation] p')].filter(p => /\$[^$]+\$/.test(p.innerText)).length;
  const blocks = [...sec.querySelectorAll(':scope > [data-explanation]')].map(b => b.getAttribute('data-explanation'));
  const solve = sec.querySelector(':scope > [data-explanation="solve"]');
  const fa = solve && solve.querySelector(':scope > section.final-answer');
  const finalOk = !!(fa && solve.lastElementChild === fa && solve.nextElementSibling && solve.nextElementSibling.getAttribute('data-explanation') === 'verify');
  const rows = [...sec.querySelectorAll('ol.deriv > li')];
  const derivBad = rows.filter(li => li.querySelectorAll('.deriv-eq .katex-display').length !== 1 || !(li.querySelector('.deriv-why p') || {}).innerText?.trim()).length;
  const derivOver = rows.filter(li => li.getBoundingClientRect().right > d.documentElement.clientWidth + 1 || li.scrollWidth > li.clientWidth + 1).length;
  const tw = [...sec.querySelectorAll('.table-wrap')];
  const twOver = tw.filter(t => t.getBoundingClientRect().right > d.documentElement.clientWidth + 1).length;
  const details = sec.querySelectorAll('[data-explanation] details').length;
  const vis = [...d.querySelectorAll('#sum-for .sum:not([hidden])')];
  const sumOk = vis.length === 1;
  const terms = vis[0] && vis[0].querySelector('[data-summary-terms]');
  const termsLast = !!(terms && vis[0].lastElementChild === terms);
  const cur = [...d.querySelectorAll('[aria-current="true"]')].map(a => a.getAttribute('href') || a.textContent.trim()).join('|');
  const marks = [...d.querySelectorAll('.toc-mark')].map(m => Math.round(m.getBoundingClientRect().right)).filter(x => x > 0);
  const markCols = new Set(marks).size;
  return { id, ov, dispOver, visScrollbar, katexErr, rawDollar, blocks: blocks.join(','), finalOk, derivRows: rows.length, derivBad, derivOver, twOver, details, sumOk, termsLast, cur, markCols };
};
(async () => {
  const br = await chromium.launch();
  const out = [];
  for (const [w, h] of [[1280, 900], [375, 812]]) for (const scheme of ['light', 'dark']) {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    await ctx.addInitScript(t => { try { localStorage.setItem('od-theme', t); } catch (e) {} }, scheme);
    const pg = await ctx.newPage();
    const cons = [], failed = [], external = [];
    pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') cons.push(m.type() + ': ' + m.text()); });
    pg.on('pageerror', e => cons.push('pageerror: ' + e.message));
    pg.on('requestfailed', r => failed.push(r.url()));
    pg.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
    pg.on('request', r => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:')) external.push(u); });
    await pg.goto(PAGE, { waitUntil: 'networkidle' });
    const cfg = { viewport: `${w}x${h}`, scheme, theme: await pg.evaluate(() => document.documentElement.dataset.theme || ''), problems: [] };
    for (const id of IDS) {
      await pg.goto(PAGE + '#' + id, { waitUntil: 'networkidle' }); await pg.waitForTimeout(250);
      cfg.problems.push(await pg.evaluate(PROBE, id));
      if (['p4', 'p7', 'p10'].includes(id)) await pg.screenshot({ path: `${SHOTS}/${id}-${w}-${scheme}.png`, fullPage: false });
    }
    // prev/next navigation from p5
    await pg.goto(PAGE + '#p5', { waitUntil: 'networkidle' });
    const nav = await pg.evaluate(() => [...document.querySelectorAll('a')].filter(a => /다음|이전/.test(a.textContent)).map(a => a.getAttribute('href')).slice(0, 6));
    cfg.prevnext = nav;
    if (w === 375) { await pg.goto(PAGE + '#p10', { waitUntil: 'networkidle' }); await pg.waitForTimeout(300);
      const el = await pg.$('#p10 [data-explanation="solve"]'); if (el) await el.screenshot({ path: `${SHOTS}/p10-solve-375-${scheme}.png` }); }
    cfg.console = cons; cfg.failed = failed; cfg.external = external;
    out.push(cfg); await ctx.close();
  }
  await br.close();
  fs.writeFileSync(SHOTS + '/../redo1205_browser_results.json', JSON.stringify(out, null, 1));
  let bad = 0;
  for (const c of out) { if (c.console.length || c.failed.length || c.external.length) bad++;
    for (const p of c.problems) if (p.ov > 0 || p.dispOver || p.visScrollbar || p.katexErr || p.rawDollar || !p.finalOk || p.derivBad || p.derivOver || p.twOver || p.details || !p.sumOk || !p.termsLast || p.blocks !== 'understand,recall,start,solve,verify,pitfall') { bad++; console.log('ISSUE', c.viewport, c.scheme, JSON.stringify(p)); } }
  for (const c of out) console.log(c.viewport, c.scheme, 'theme=' + c.theme, 'console', c.console.length, 'failed', c.failed.length, 'external', c.external.length, 'nav', JSON.stringify(c.prevnext), 'cur', c.problems.map(p => p.cur).join(' ; ').slice(0, 200), 'markCols', [...new Set(c.problems.map(p => p.markCols))]);
  console.log(bad ? 'ISSUES ' + bad : 'ALL OK');
})();
