const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 375, height: 812 } });
 await pg.goto('http://127.0.0.1:8703/' + process.argv[2] + '#' + process.argv[3], { waitUntil: 'networkidle' }); await pg.waitForTimeout(400);
 const r = await pg.evaluate(id => [...document.querySelectorAll('#' + id + ' .katex-display')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => [e.scrollWidth, e.clientWidth, (e.querySelector('annotation')||{}).textContent?.slice(0,120), e.closest('[data-explanation]')?.getAttribute('data-explanation')]), process.argv[3]);
 console.log(JSON.stringify(r)); await br.close(); })();
