// node sum_check.js <repo> <out_json> <shot_dir> <html...>  (repo root served on 127.0.0.1:8710)
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const [repo, outJson, shotDir, ...pages] = process.argv.slice(2);
fs.mkdirSync(shotDir, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const f = path.join(repo, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(repo) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(r => srv.listen(8710, '127.0.0.1', r));
  const br = await chromium.launch();
  const out = [];
  let bad = 0;
  for (const p of pages) for (const [w, h] of [[1280, 900], [375, 812]]) for (const scheme of ['light', 'dark']) {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e)));
    pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const external = [];
    pg.on('request', q => { if (!q.url().startsWith('http://127.0.0.1:8710')) external.push(q.url()); });
    const rel = path.relative(repo, p).split(path.sep).map(encodeURIComponent).join('/');
    await pg.goto('http://127.0.0.1:8710/' + rel, { waitUntil: 'networkidle' });
    await pg.waitForTimeout(600);
    const ids = await pg.evaluate(() => [...new Set([...document.querySelectorAll('[id]')].map(n => n.id))].filter(x => /^p\d+$/.test(x)));
    const res = { page: rel, viewport: `${w}x${h}`, scheme, problems: [], errors: errs, external };
    for (const id of ids) {
      await pg.evaluate(i => { location.hash = '#' + i; }, id);
      await pg.waitForTimeout(250);
      if (await pg.evaluate(() => document.getElementById('panel-right').getBoundingClientRect().width < 10
          || document.getElementById('toggle-right').getAttribute('aria-expanded') === 'false' && getComputedStyle(document.getElementById('panel-right')).transform !== 'none')) {
        await pg.click('#toggle-right').catch(() => {});
        await pg.waitForTimeout(500);
      }
      const r = await pg.evaluate(() => {
        const vis = n => { const s = getComputedStyle(n); const b = n.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
        const groups = [...document.querySelectorAll('.summary-group')].filter(g => g.querySelector('h4') && vis(g));
        const title = g => g.querySelector('h4').textContent.trim();
        const fa = groups.filter(g => title(g) === '최종 답');
        const old = [...document.querySelectorAll('.summary-group h4')].filter(h => h.textContent.trim() === '핵심 답').length;
        if (fa.length !== 1) return { fa: fa.length, old };
        const ps = [...fa[0].querySelectorAll(':scope > p')];
        const lefts = ps.map(q => { const rg = document.createRange(); rg.selectNodeContents(q); const c = rg.getClientRects()[0]; return c ? Math.round(c.left) : -1; });
        const tops = ps.map(q => Math.round(q.getBoundingClientRect().top));
        return {
          fa: 1, old, n: ps.length, starts: ps.map(q => q.textContent.trim().slice(0, 3)),
          sameLeft: new Set(lefts).size === 1, increasing: tops.every((t, i) => i === 0 || t > tops[i - 1]),
          katexErr: fa[0].querySelectorAll('.katex-error').length, rawDollar: /\$/.test(fa[0].innerText),
          overflow: fa[0].scrollWidth > fa[0].clientWidth + 1,
          gaps: ps.slice(1).map((q, i) => Math.round(q.getBoundingClientRect().top - ps[i].getBoundingClientRect().bottom)),
        };
      });
      r.id = id;
      res.problems.push(r);
      const ok = r.fa === 1 && r.old === 0 && r.sameLeft && r.increasing && !r.katexErr && !r.rawDollar && !r.overflow
        && (r.n === 1 || r.starts.every(s => /^\([a-h]\)/.test(s))) && r.gaps.every(g => g >= 8);
      if (!ok) { bad++; console.log('BAD', rel, w, scheme, JSON.stringify(r)); }
      if (w === 1280 && scheme === 'dark') {
        for (const e of await pg.$$('.summary-group')) {
          const hit = await e.evaluate(n => n.querySelector('h4') && n.querySelector('h4').textContent.trim() === '최종 답' && n.getBoundingClientRect().width > 0);
          if (hit) { await e.screenshot({ path: path.join(shotDir, rel.split('/').slice(-4, -3)[0].replace(/^review-/, '') + '-' + id + '.png') }).catch(() => {}); break; }
        }
      }
    }
    if (!ids.length || errs.length || external.length) { bad++; console.log('BAD page', rel, w, scheme, ids.length, errs, external); }
    out.push(res);
    await ctx.close();
  }
  fs.writeFileSync(outJson, JSON.stringify({ all_passed: bad === 0, bad, runs: out }, null, 1));
  console.log('pages', pages.length, 'bad', bad);
  await br.close();
  srv.close();
  process.exit(bad ? 1 : 0);
})();
