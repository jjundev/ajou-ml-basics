const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {resolve,nextNumber}=require('../scripts/resolve.cjs');
test('reads legacy 1014 MD and returns actual NFD paths', t => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-resolve-'));
  t.after(() => fs.rmSync(repo, {recursive:true, force:true}));
  const folder = path.join(repo, '복습노트', '1014');
  fs.mkdirSync(folder, {recursive:true});
  const md = path.join(folder, '정리노트_1014_A.md'.normalize('NFD'));
  const html = path.join(folder, '정리노트_1014_A.html'.normalize('NFD'));
  fs.writeFileSync(md, '## 사후분포\n데이터를 본 뒤의 분포');
  fs.writeFileSync(html, '<article id="posterior">사후분포</article>');
  const got = resolve({repo,arg:'1014'});
  assert.deepEqual(got.notes,[md]);
  assert.deepEqual(got.noteHtml,[html]);
  assert.equal(resolve({repo,arg:'사후분포'}).folder,folder);
});
test('canonical MD wins over the same legacy name', t => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-resolve-'));
  t.after(() => fs.rmSync(repo, {recursive:true, force:true}));
  const folder = path.join(repo,'복습노트','1012');
  fs.mkdirSync(path.join(folder,'.pack'),{recursive:true});
  fs.writeFileSync(path.join(folder,'정리노트_1012_A.md'),'old');
  const canonical = path.join(folder,'.pack','정리노트_1012_A.md');
  fs.writeFileSync(canonical,'## 가우시안 곱');
  assert.deepEqual(resolve({repo,arg:'1012'}).notes,[canonical]);
});

test('returns all STT files in range folder as stts[] and single [stt] for single date', t => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-resolve-'));
  t.after(() => fs.rmSync(repo, {recursive:true, force:true}));
  fs.mkdirSync(path.join(repo, '복습노트', '0921-0923'), {recursive:true});
  fs.mkdirSync(path.join(repo, '복습노트', '1014'), {recursive:true});
  const sttDir = path.join(repo, 'STT');
  fs.mkdirSync(sttDir, {recursive:true});
  const s0921 = path.join(sttDir, '0921 머러기.md');
  const s0922 = path.join(sttDir, '0922_머러기.md');
  const s0923 = path.join(sttDir, '0923 머러기.md');
  const s1014 = path.join(sttDir, '1014 머러기.md');
  for (const p of [s0921, s0922, s0923, s1014]) fs.writeFileSync(p, '# stt');

  const rangeRes = resolve({repo, arg: '0921-0923'});
  assert.deepEqual(rangeRes.stts, [s0921, s0922, s0923]);
  assert.equal(rangeRes.stt, s0921);

  const singleRes = resolve({repo, arg: '1014'});
  assert.deepEqual(singleRes.stts, [s1014]);
  assert.equal(singleRes.stt, s1014);
});

test('loads optional --brief JSON file via API and CLI', t => {
  const { execFileSync } = require('node:child_process');
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-resolve-'));
  t.after(() => fs.rmSync(repo, {recursive:true, force:true}));
  fs.mkdirSync(path.join(repo, '복습노트', '1125'), {recursive:true});
  const briefPath = path.join(repo, 'brief.json');
  const briefObj = {
    dest: '1125',
    name: 'ELBO_부등식_사슬',
    archetype: 'workbench',
    bottleneck: '부등식 전개 방향',
    forbidExactValues: ['19/18']
  };
  fs.writeFileSync(briefPath, JSON.stringify(briefObj), 'utf8');

  const apiRes = resolve({repo, arg: '1125', briefPath});
  assert.deepEqual(apiRes.brief, briefObj);

  const scriptPath = path.resolve(__dirname, '../scripts/resolve.cjs');
  const out = execFileSync(process.execPath, [scriptPath, repo, '--brief', briefPath], {encoding: 'utf8'});
  const cliRes = JSON.parse(out);
  assert.equal(cliRes.date, '1125');
  assert.deepEqual(cliRes.brief, briefObj);
});