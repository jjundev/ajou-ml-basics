const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { build, verifyVendor, VENDOR_SOURCE } = require('../scripts/build.cjs');
const { save } = require('../scripts/save.cjs');

const SOURCE = `exports.id = 'sample';
const opener = '<!--<script >';
const closer = String.raw\`</ScRiPt>\`;
module.exports = {
  ...exports,
  title: '실험 <&> $&',
  archetype: 'tuner',
  modes: [{ key: 'm', label: '기본' }],
  params: [{ key: 'c', label: 'c', min: 0, max: 1, step: 1, def: 0 }],
  predict: {
    prompt: 'p', options: [{ id: 'a', label: '1' }, { id: 'b', label: '2' }],
    answerId: 'a', explain: 'e', check: { after: { params: { c: 1 } }, tiles: ['t'] },
  },
  mistakes: { m: [{ title: '1', text: closer }, { title: '2', text: '2' }, { title: '3', text: '3' }] },
  evaluate(st) {
    return {
      tiles: [{ id: 't', label: 't', val: MLCore.dot([st.params.c], [1]) }],
      invariants: [{ id: 'i', label: 'i', val: '1', ok: true }],
      targets: [{ id: 'g', label: '목표', achieved: st.params.c === 1, current: '0', goal: '1' }],
      formula: "a $& b $' __VENDOR_HREF__",
      summary: opener + ' ' + closer,
    };
  },
};
`;

function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-v2-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = path.join(root, 'run');
  fs.mkdirSync(run);
  const src = path.join(run, 'lab.js');
  fs.writeFileSync(src, SOURCE);
  return { root, run, src, dest: path.join(root, '복습노트', '1125'), name: '새 실험' };
}

function approval(src) {
  return {
    schema_version: 2,
    source_sha256: crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex'),
    gates: { machine: 'pass', math_audit: 'pass', probe: 'pass', browser: 'pass' },
  };
}

test('v2 bundle preserves replacement tokens and passes the decoded CommonJS source to mount', t => {
  const { root, run, src } = setup(t);
  const html = build(src, path.join(root, 'preview.html'), { vendorDir: VENDOR_SOURCE });
  assert.equal(html.match(/<title>([^<]*)<\/title>/)[1], '실험 &lt;&amp;&gt; $&amp;');
  assert.equal((html.match(/<\/script>/gi) || []).length, 3);
  assert.ok(html.includes('a $& b $\' __VENDOR_HREF__'));
  assert.ok(!html.includes('<!--<script >'), 'the source must not put the script tokenizer in double-escaped state');
  assert.equal(fs.existsSync(path.join(run, 'canvas.json')), false);

  const rootEl = {};
  let mounted;
  const browser = vm.createContext({
    document: { getElementById: id => id === 'ml-lab-root' ? rootEl : null },
    set MLLabRuntime(api) {
      this.runtime = {
        ...api,
        mountMLLab(spec, element) {
          mounted = { spec, element, controller: api.createLabController(spec) };
        },
      };
    },
    get MLLabRuntime() { return this.runtime; },
  });
  browser.window = browser;
  vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/i)[1], browser);
  assert.equal(mounted.element, rootEl);
  assert.equal(mounted.controller.getState().params.c, 0);
  assert.equal(mounted.spec.title, '실험 <&> $&');
  assert.equal(mounted.controller.getViewModel().result.summary, '<!--<script > </ScRiPt>');
});

test('v2 CLI links only encoded relative vendor paths and writes no canvas manifest', t => {
  const { root, run, src } = setup(t);
  const vendor = path.join(root, '리소스 #1', 'vendor');
  fs.cpSync(VENDOR_SOURCE, vendor, { recursive: true });
  const out = path.join(run, 'preview.html');
  const result = spawnSync(process.execPath, [
    path.join(__dirname, '../scripts/build.cjs'), src, out,
  ], { encoding: 'utf8', cwd: root });
  assert.equal(result.status, 0, result.stderr);
  const html = build(src, out, { vendorDir: vendor });
  const references = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(references.map(href => decodeURIComponent(href)), [
    '../리소스 #1/vendor/pretendard/pretendard.css',
    '../리소스 #1/vendor/katex/katex.min.css',
    '../리소스 #1/vendor/katex/katex.min.js',
    '../리소스 #1/vendor/katex/contrib/auto-render.min.js',
  ]);
  for (const href of references) {
    assert.match(href, /^\.\.\/%[\w%]+\/vendor\//);
    assert.ok(fs.existsSync(path.resolve(run, decodeURIComponent(href))), href);
  }
  assert.match(fs.readFileSync(out, 'utf8'), /<div id="ml-lab-root"><\/div>/);
  assert.equal(fs.existsSync(path.join(run, 'canvas.json')), false);
});

test('v2 build refuses corrupt vendor files and an unlisted browser dependency', t => {
  const { root, src } = setup(t);
  const vendorDir = path.join(root, 'vendor');
  fs.cpSync(VENDOR_SOURCE, vendorDir, { recursive: true });
  const out = path.join(root, 'preview.html');
  const artifact = 'katex/contrib/auto-render.min.js';
  assert.equal(verifyVendor(vendorDir), vendorDir);
  fs.appendFileSync(path.join(vendorDir, artifact), '!');
  assert.throws(() => build(src, out, { vendorDir }), /VENDOR_HASH_MISMATCH:katex\/contrib\/auto-render\.min\.js/);

  const manifest = path.join(vendorDir, 'provenance.json');
  const provenance = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  delete provenance.files[artifact];
  fs.writeFileSync(manifest, JSON.stringify(provenance));
  assert.throws(() => build(src, out, { vendorDir }), /VENDOR_HASH_MISMATCH:katex\/contrib\/auto-render\.min\.js/);
});

test('v2 preview and save use repository vendor assets by default', t => {
  const { root, run, src, dest, name } = setup(t);
  const shadow = path.join(root, 'assets', 'vendor');
  fs.mkdirSync(shadow, { recursive: true });
  fs.writeFileSync(path.join(shadow, 'provenance.json'), '{}');
  const out = path.join(run, 'preview.html');
  const vendorCss = path.join(VENDOR_SOURCE, 'pretendard/pretendard.css');
  function firstStylePath(html, file) {
    const href = html.match(/<link rel="stylesheet" href="([^"]+)"/)[1];
    return path.resolve(path.dirname(file), decodeURIComponent(href));
  }

  assert.equal(firstStylePath(build(src, out), out), vendorCss);
  const cli = spawnSync(process.execPath, [path.join(__dirname, '../scripts/build.cjs'), src, out], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  assert.equal(firstStylePath(fs.readFileSync(out, 'utf8'), out), vendorCss);

  fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify(approval(src)));
  const saved = save({ src, dest, name });
  assert.equal(firstStylePath(fs.readFileSync(saved.html, 'utf8'), saved.html), vendorCss);
});

test('save rejects missing, invalid, incomplete and stale validation before creating the target', t => {
  const { run, src, dest, name } = setup(t);
  const input = { src, dest, name };
  const validation = path.join(run, 'validation.json');
  assert.throws(() => save(input), { code: 'VALIDATION_MISSING' });
  fs.writeFileSync(validation, '{');
  assert.throws(() => save(input), { code: 'VALIDATION_INCOMPLETE' });
  const valid = approval(src);
  for (const variant of [
    { ...valid, schema_version: '2' },
    ...Object.keys(valid.gates).map(key => ({ ...valid, gates: { ...valid.gates, [key]: 'fail' } })),
  ]) {
    fs.writeFileSync(validation, JSON.stringify(variant));
    assert.throws(() => save(input), { code: 'VALIDATION_INCOMPLETE' });
  }
  fs.writeFileSync(validation, JSON.stringify(valid));
  fs.appendFileSync(src, ' ');
  assert.throws(() => save(input), { code: 'HASH_MISMATCH' });
  assert.equal(fs.existsSync(dest), false);
});

test('save archives and builds exactly the source and approval bytes read for validation', t => {
  const { run, src, dest, name } = setup(t);
  const validationPath = path.join(run, 'approved.json');
  const validation = Buffer.from(JSON.stringify(approval(src), null, 2) + '\n');
  fs.writeFileSync(validationPath, validation);
  fs.writeFileSync(path.join(run, 'brief.md'), '# 실험\n');
  const read = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', (file, ...args) => {
    const data = read(file, ...args);
    if (file === src) fs.writeFileSync(src, SOURCE.replace('실험 <&>', '변경됨'));
    if (file === validationPath) fs.writeFileSync(validationPath, '{}');
    return data;
  });
  const saved = save({ src, dest, name, validationPath });
  assert.equal(saved.nn, '01');
  assert.equal(saved.html, path.join(dest, '인터렉티브_01_새_실험.html'));
  assert.equal(saved.dir, path.join(dest, '.pack', '자료_인터렉티브_01_새_실험'));
  assert.deepEqual(fs.readdirSync(saved.dir).sort(), ['brief.md', 'lab.js', 'validation.json']);
  assert.deepEqual(read(path.join(saved.dir, 'lab.js')), Buffer.from(SOURCE));
  assert.deepEqual(read(path.join(saved.dir, 'validation.json')), validation);
  assert.equal(read(path.join(saved.dir, 'brief.md'), 'utf8'), '# 실험\n');
  assert.match(read(saved.html, 'utf8'), /<title>실험 &lt;&amp;&gt;/);
  assert.ok(!read(saved.html, 'utf8').includes('변경됨'));
});

test('save preserves an HTML collision that appears during publication', t => {
  const { run, src, dest, name } = setup(t);
  fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify(approval(src)));
  const html = path.join(dest, '인터렉티브_01_새_실험.html');
  const open = fs.openSync;
  t.mock.method(fs, 'openSync', (file, flags, ...args) => {
    if (file === html && flags === 'wx') fs.writeFileSync(html, 'keep');
    return open(file, flags, ...args);
  });
  assert.throws(() => save({ src, dest, name }), { code: 'EEXIST' });
  assert.equal(fs.readFileSync(html, 'utf8'), 'keep');
  assert.deepEqual(fs.readdirSync(dest), [path.basename(html)]);
});

test('save rolls back a write failure after opening its own page', t => {
  const { run, src, dest, name } = setup(t);
  fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify(approval(src)));
  fs.mkdirSync(path.join(dest, '.pack', '자료_인터렉티브_01_기존'), { recursive: true });
  const previous = path.join(dest, '인터렉티브_01_기존.html');
  fs.writeFileSync(previous, 'keep');
  const write = fs.writeFileSync;
  t.mock.method(fs, 'writeFileSync', (file, ...args) => {
    if (typeof file === 'number') {
      write(file, 'incomplete');
      throw new Error('injected write failure');
    }
    return write(file, ...args);
  });
  assert.throws(() => save({ src, dest, name }), /injected write failure/);
  assert.deepEqual(fs.readdirSync(dest).sort(), ['.pack', path.basename(previous)]);
  assert.deepEqual(fs.readdirSync(path.join(dest, '.pack')), ['자료_인터렉티브_01_기존']);
  assert.equal(fs.readFileSync(previous, 'utf8'), 'keep');
});

test('save rolls back its publication if releasing the reservation fails', t => {
  const { run, src, dest, name } = setup(t);
  fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify(approval(src)));
  fs.mkdirSync(dest, { recursive: true });
  const lock = path.join(dest, '.ml-interactive-01.lock');
  const rmdir = fs.rmdirSync;
  let fail = true;
  t.mock.method(fs, 'rmdirSync', (file, ...args) => {
    if (file === lock && fail) {
      fail = false;
      throw Object.assign(new Error('injected reservation release failure'), { code: 'EPERM' });
    }
    return rmdir(file, ...args);
  });

  assert.throws(() => save({ src, dest, name }), { code: 'EPERM' });
  assert.deepEqual(fs.readdirSync(dest), []);
  assert.equal(save({ src, dest, name }).nn, '01');
});

test('a reservation superseded during its initial rescan is cleaned up after a release error', t => {
  const { run, src, dest, name } = setup(t);
  fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify(approval(src)));
  const previous = path.join(dest, '인터렉티브_01_기존.html');
  const lock = path.join(dest, '.ml-interactive-01.lock');
  const mkdir = fs.mkdirSync;
  t.mock.method(fs, 'mkdirSync', (file, ...args) => {
    const result = mkdir(file, ...args);
    if (file === lock) fs.writeFileSync(previous, 'keep');
    return result;
  });
  const rmdir = fs.rmdirSync;
  let fail = true;
  t.mock.method(fs, 'rmdirSync', (file, ...args) => {
    if (file === lock && fail) {
      fail = false;
      throw Object.assign(new Error('injected reservation release failure'), { code: 'EPERM' });
    }
    return rmdir(file, ...args);
  });

  assert.throws(() => save({ src, dest, name }), { code: 'EPERM' });
  assert.deepEqual(fs.readdirSync(dest), [path.basename(previous)]);
  assert.equal(fs.readFileSync(previous, 'utf8'), 'keep');
  assert.equal(save({ src, dest, name }).nn, '02');
});

test('overlapping saves with different names reserve different numbers', t => {
  const { run, src, dest, name } = setup(t);
  fs.writeFileSync(path.join(run, 'validation.json'), JSON.stringify(approval(src)));
  const mkdir = fs.mkdirSync;
  let second;
  t.mock.method(fs, 'mkdirSync', (file, ...args) => {
    if (path.basename(file) === '자료_인터렉티브_01_새_실험') {
      second = save({ src, dest, name: '다른 실험' });
    }
    return mkdir(file, ...args);
  });
  const first = save({ src, dest, name });
  assert.equal(first.nn, '01');
  assert.equal(second.nn, '02');
  assert.ok(fs.existsSync(first.html));
  assert.ok(fs.existsSync(second.html));
});

test('Windows and LF checkouts bundle identical HTML while keeping authored CRLF bytes', t => {
  const {root, src} = setup(t);
  fs.writeFileSync(src, SOURCE.replaceAll('\n', '\r\n'));
  const copy = path.join(root, 'skill');
  for (const folder of ['scripts', 'assets', 'legacy']) {
    fs.cpSync(path.join(__dirname, '..', folder), path.join(copy, folder), {recursive:true});
  }
  const builder = require(path.join(copy, 'scripts/build.cjs'));
  const out = path.join(root, 'preview.html');
  function checkout(eol) {
    for (const name of ['ml-core.js', 'lab-runtime.js', 'lab-template.html']) {
      const target = path.join(copy, 'assets', name);
      fs.writeFileSync(target, fs.readFileSync(target,'utf8').replace(/\r?\n/g, eol));
    }
    return builder.build(src, out, {vendorDir: VENDOR_SOURCE});
  }
  const windows = checkout('\r\n');
  const lf = checkout('\n');
  assert.ok(windows.includes('\\r\\n'), 'authored bytes retain CRLF in serialized source');
  assert.equal(crypto.createHash('sha256').update(windows).digest('hex'),
    crypto.createHash('sha256').update(lf).digest('hex'));
});
