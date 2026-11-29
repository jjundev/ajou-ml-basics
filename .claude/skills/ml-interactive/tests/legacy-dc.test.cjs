const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { build } = require('../scripts/build.cjs');
const { check } = require('../scripts/check.cjs');
const { resolve } = require('../scripts/resolve.cjs');
const { save } = require('../scripts/save.cjs');

const REPO = path.resolve(__dirname, '../../../..');
const { folder } = resolve({ repo: REPO, arg: '1116' });
const pack = path.join(folder, '.pack');
const entry = fs.readdirSync(pack).find(name =>
  name.normalize('NFC') === '자료_인터렉티브_01_로그우도_지형과_EM_발자국');
const source = path.join(pack, entry, 'Main.dc.html');

test('a published v1 lab still passes check and rebuilds as a standalone Design canvas', t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-dc-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const result = check(source);
  assert.equal(result.ok, true, result.details.join('\n'));
  const out = path.join(temp, 'preview.html');
  const html = build(source, out);
  assert.match(html, /<title>로그우도 지형과 EM 발자국<\/title>/);
  assert.match(html, /<template id="dc-template">/);
  assert.match(html, /mountDC\(Component\);/);

  const copy = path.join(temp, 'Main.dc.html');
  fs.copyFileSync(source, copy);
  const cli = spawnSync(process.execPath, [path.join(__dirname, '../scripts/build.cjs'), copy, out], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(fs.readFileSync(out, 'utf8'), /mountDC\(Component\);/);
  const canvas = JSON.parse(fs.readFileSync(path.join(temp, 'canvas.json'), 'utf8'));
  assert.equal(canvas.boards['Main.dc.html'].title, '로그우도 지형과 EM 발자국');
});

test('legacy save still archives Main.dc.html and canvas.json without a validation file', t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-dc-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const saved = save({ src: source, dest: temp, name: '기존 실험' });
  assert.equal(saved.nn, '01');
  assert.deepEqual(fs.readdirSync(saved.dir).sort(), ['Main.dc.html', 'canvas.json']);
  assert.deepEqual(fs.readFileSync(path.join(saved.dir, 'Main.dc.html')), fs.readFileSync(source));
  assert.match(fs.readFileSync(saved.html, 'utf8'), /mountDC\(Component\);/);
});
