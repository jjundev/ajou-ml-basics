// redo1205 browser review: node redo1205_browser_check.js <bucket> ; serves bucket on 127.0.0.1:8702
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const bucket=path.resolve(process.argv[2]); const PORT=8702;
const stage=JSON.parse(fs.readFileSync(path.join(bucket,'stage.json'),'utf8'));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0].split('#')[0]);const f=path.join(bucket,p);
 if(!f.startsWith(bucket)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
 r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const IDS=[...Array(10)].map((_,i)=>'p'+(i+1));
const PROBE=(id)=>{const d=document,sec=d.getElementById(id);
 const ov=d.documentElement.scrollWidth-d.documentElement.clientWidth;
 const disp=[...sec.querySelectorAll('.katex-display')];
 const visScrollbar=disp.filter(e=>e.offsetHeight-e.clientHeight>1).length;
 const tableOv=[...sec.querySelectorAll('.table-wrap')].filter(tw=>{const r=tw.getBoundingClientRect(),c=sec.getBoundingClientRect();return r.right>c.right+2||r.left<c.left-2}).length;
 const rows=[...sec.querySelectorAll('ol.deriv > li')];
 const derivBad=rows.filter(li=>{const e=li.querySelectorAll(':scope > .deriv-eq'),w=li.querySelectorAll(':scope > .deriv-why'),wp=li.querySelector(':scope > .deriv-why > p');
   const wide=li.classList.contains('is-wide');const er=e[0]?.getBoundingClientRect(),wr=w[0]?.getBoundingClientRect();
   const overlap=er&&wr&&!wide&&er.right>wr.left+2&&er.bottom>wr.top+2&&wr.bottom>er.top+2;
   const eqOv=e[0]?(e[0].scrollWidth-e[0].clientWidth>1&&!e[0].querySelector('.katex-display')):false;
   return e.length!==1||w.length!==1||!wp||!wp.textContent.trim()||overlap}).length;
 const derivOverflow=rows.filter(li=>{const r=li.getBoundingClientRect(),c=sec.getBoundingClientRect();const bleed=li.classList.contains('deriv-gen')?18:2;return r.right>c.right+bleed||r.right>d.documentElement.clientWidth}).length;
 const layers=[...sec.querySelectorAll(':scope > [data-explanation]')].map(e=>e.dataset.explanation);
 const solve=sec.querySelector(':scope > [data-explanation="solve"]');
 const finalOk=!!(solve&&solve.lastElementChild&&solve.lastElementChild.matches('section.final-answer'));
 const sums=[...d.querySelectorAll('#sum-for .sum:not([hidden])')];const sum=sums[0];
 const tocCur=[...d.querySelectorAll('.toc [aria-current="true"]')].map(a=>a.getAttribute('href'));
 const marks=[...d.querySelectorAll('.toc .toc-mark')].map(m=>Math.round(m.getBoundingClientRect().right)).filter(x=>x>0);
 return {id,katexErr:d.querySelectorAll('.katex-error').length,rawDollar:(sec.innerText.match(/\$\S/g)||[]).length,overflowX:ov,visScrollbar,tableOv,derivRows:rows.length,derivBad,derivOverflow,layers,finalOk,
  details:sec.querySelectorAll(':scope > [data-explanation] details').length,retry:sec.querySelectorAll('[data-explanation="retry"]').length,
  visibleSums:sums.length,sumLastTerms:!!(sum&&sum.lastElementChild&&sum.lastElementChild.hasAttribute('data-summary-terms')),sumFirstTerm:sum?(sum.querySelector('[data-summary-terms] dt')||{}).textContent:'',
  rightTitleDup:d.querySelectorAll('#sum-for h3').length,tocCur,tocMarkRights:[...new Set(marks)].length,footer:(d.querySelector('footer')||{textContent:''}).textContent.trim().slice(0,80)};};
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const base=`http://127.0.0.1:${PORT}`;
 const url=`${base}/${stage.stage}/${encodeURIComponent(stage.html)}`;const out=[];const browser=await chromium.launch();
 try{for(const [w,h] of [[1280,900],[1024,900],[1023,900],[375,812]])for(const scheme of ['light','dark']){
  const ctx=await browser.newContext({viewport:{width:w,height:h},colorScheme:scheme});const pg=await ctx.newPage();
  const cons=[],failed=[],external=[];
  pg.on('console',m=>{if(['error','warning'].includes(m.type()))cons.push(m.type()+': '+m.text())});pg.on('pageerror',e=>cons.push('pageerror '+e));
  pg.on('requestfailed',r=>failed.push(r.url()));pg.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url())});
  pg.on('request',r=>{const u=r.url();if(!u.startsWith(base)&&!u.startsWith('data:'))external.push(u)});
  await pg.goto(url);await pg.waitForTimeout(900);
  const cfg={viewport:`${w}x${h}`,scheme,problems:[]};
  cfg.initial=await pg.evaluate(()=>({left:document.body.className,probOpen:!!document.querySelector('#panel-prob')&&getComputedStyle(document.querySelector('#panel-prob')).display!=='none'&&document.querySelector('#panel-prob').getBoundingClientRect().width>0,
     leftOpen:!!document.querySelector('#panel-left')&&document.querySelector('#panel-left').getBoundingClientRect().width>0&&getComputedStyle(document.querySelector('#panel-left')).visibility!=='hidden'}));
  for(const id of IDS){await pg.goto(`${url}#${id}`);await pg.waitForTimeout(350);cfg.problems.push(await pg.evaluate(PROBE,id));
    if(w===375||w===1280){await pg.screenshot({path:`/tmp/claude-0/s/049465672482/scratchpad/shots/${w}-${scheme}-${id}.png`,fullPage:false});}}
  await pg.goto(`${url}#p3`);await pg.waitForTimeout(300);
  cfg.origTab=await pg.evaluate(()=>{const t=document.querySelector('#tab-original');return t?{hidden:t.hidden,disp:getComputedStyle(t).display}:null});
  await pg.goto(`${url}#p1`);await pg.waitForTimeout(200);
  try{await pg.click('#pager-next');await pg.waitForTimeout(250);cfg.next=await pg.evaluate(()=>location.hash);await pg.click('#pager-prev');await pg.waitForTimeout(250);cfg.prev=await pg.evaluate(()=>location.hash);}catch(e){cfg.pagerErr=String(e).slice(0,200)}
  cfg.console=cons;cfg.failed=failed;cfg.external=external;out.push(cfg);await ctx.close();}}
 finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(bucket,'evidence','redo1205_browser_results.json'),JSON.stringify(out,null,1));
 const issues=[];for(const c of out){const t=c.viewport+'-'+c.scheme;
  if(c.console.length||c.failed.length||c.external.length)issues.push(t+' net/console '+JSON.stringify([c.console,c.failed,c.external]));
  if(c.next!=='#p2'||c.prev!=='#p1')issues.push(t+' pager '+c.next+' '+c.prev+' '+(c.pagerErr||''));
  if(new Set(c.problems.map(p=>p.sumFirstTerm)).size<2)issues.push(t+' terms not switching');
  for(const p of c.problems){if(p.katexErr||p.rawDollar||p.overflowX>0||p.visScrollbar||p.tableOv||p.derivBad||p.derivOverflow)issues.push(t+' '+p.id+' layout '+JSON.stringify(p));
   if(p.layers.join()!=='understand,recall,start,solve,verify,pitfall'||!p.finalOk||p.details||p.retry)issues.push(t+' '+p.id+' structure');
   if(p.visibleSums!==1||!p.sumLastTerms||p.rightTitleDup)issues.push(t+' '+p.id+' panel');
   if(!(p.tocCur.length===1&&p.tocCur[0].endsWith('#'+p.id)))issues.push(t+' '+p.id+' toc aria-current '+JSON.stringify(p.tocCur));
   if(p.tocMarkRights>1)issues.push(t+' '+p.id+' toc-mark not single column '+p.tocMarkRights);}}
 console.log(JSON.stringify({configs:out.length,initial:out.map(c=>[c.viewport,c.scheme,c.initial,c.origTab]),issues},null,1));process.exit(issues.length?1:0);})();
