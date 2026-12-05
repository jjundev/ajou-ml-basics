const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 375, height: 812 } });
 await pg.goto('http://127.0.0.1:8703/' + process.argv[2] + '#p10', { waitUntil: 'networkidle' }); await pg.waitForTimeout(400);
 const ol = (await pg.$$('#p10 ol.deriv'))[0]; await ol.screenshot({ path: 'evidence/redo1205_shots/p10a-deriv-375.png' });
 const r = await pg.evaluate(() => [...document.querySelectorAll('#p10 ol.deriv .katex-display')].map(e => [e.scrollWidth, e.clientWidth]));
 console.log(JSON.stringify(r)); await br.close(); })();
