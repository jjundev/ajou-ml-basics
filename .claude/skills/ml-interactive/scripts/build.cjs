// Bundles a lab.js or a legacy Main.dc.html for opening directly in a browser.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { loadLabSpec } = require('./check.cjs');
const legacy = require('../legacy/build-dc.cjs');

const ASSETS = path.join(__dirname, '../assets');
const VENDOR_SOURCE = path.resolve(__dirname, '../../../../assets/vendor');
const VENDOR_ASSETS = [
  'pretendard/pretendard.css',
  'katex/katex.min.css',
  'katex/katex.min.js',
  'katex/contrib/auto-render.min.js',
];

function findVendorDir(fromDir) {
  let cur = path.resolve(fromDir);
  while (true) {
    const candidate = path.join(cur, 'assets', 'vendor');
    if (fs.existsSync(path.join(candidate, 'provenance.json'))) return candidate;
    const parent = path.dirname(cur);
    if (parent === cur) return VENDOR_SOURCE;
    cur = parent;
  }
}

function verifyVendor(vendorDir = VENDOR_SOURCE) {
  const root = path.resolve(vendorDir);
  let files;
  try {
    files = JSON.parse(fs.readFileSync(path.join(root, 'provenance.json'), 'utf8')).files;
  } catch (error) {
    throw new Error('VENDOR_HASH_MISMATCH:provenance', { cause: error });
  }
  if (!files || typeof files !== 'object' || Array.isArray(files)) {
    throw new Error('VENDOR_HASH_MISMATCH:provenance');
  }
  for (const rel of VENDOR_ASSETS) {
    if (!Object.hasOwn(files, rel)) throw new Error('VENDOR_HASH_MISMATCH:' + rel);
  }
  for (const [rel, expected] of Object.entries(files)) {
    let actual;
    try {
      actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex');
    } catch (error) {
      throw new Error('VENDOR_HASH_MISMATCH:' + rel, { cause: error });
    }
    if (actual !== expected) throw new Error('VENDOR_HASH_MISMATCH:' + rel);
  }
  return root;
}

const isLegacy = file => file.toLowerCase().endsWith('.dc.html');

function readBundleAsset(name) {
  return fs.readFileSync(path.join(ASSETS, name), 'utf8').replace(/\r\n?/g, '\n');
}

function buildLab(srcFile, outFile, sourceBytes, {
  vendorDir = VENDOR_SOURCE, archivePath = srcFile,
} = {}) {
  const outDir = path.dirname(outFile);
  const vendorPath = path.relative(outDir, verifyVendor(vendorDir));
  if (path.isAbsolute(vendorPath)) throw new Error('Vendor and output must share a filesystem root');
  const vendorHref = vendorPath.split(path.sep).map(encodeURIComponent).join('/') || '.';
  const source = sourceBytes.toString('utf8').replace(/^\uFEFF/, '').replace(/^#![^\r\n]*/, '');
  const { title } = loadLabSpec(srcFile, source);
  const titleText = String(title ?? '').replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]);
  const sourceRel = path.relative(outDir, archivePath).split(path.sep).join('/');
  const safeSourceRel = sourceRel.replaceAll('--', '%2D%2D').replaceAll('<', '%3C').replaceAll('>', '%3E');
  // Keep authored markup out of the HTML script tokenizer without changing the JavaScript source.
  const serializedSource = JSON.stringify(source).replaceAll('<', '\\u003c');
  const bundle = [
    readBundleAsset('ml-core.js'),
    readBundleAsset('lab-runtime.js'),
    '(function () {',
    '  const lab = { exports: {} };',
    '  const load = new Function("exports", "module", ' + serializedSource + ');',
    '  load.call(lab.exports, lab.exports, lab);',
    '  MLLabRuntime.mountMLLab(lab.exports, document.getElementById("ml-lab-root"));',
    '})();',
  ].join('\n');

  const tokens = {
    __TITLE__: titleText,
    __SOURCE_COMMENT__: '생성 파일: ' + safeSourceRel + '을 고친 뒤 ml-interactive/scripts/build.cjs로 다시 만드세요.',
    __VENDOR_HREF__: vendorHref,
    __INLINE_SCRIPT__: bundle,
  };
  const template = readBundleAsset('lab-template.html');
  return template.replace(/__(?:TITLE|SOURCE_COMMENT|VENDOR_HREF|INLINE_SCRIPT)__/g, token => tokens[token]);
}

function build(srcFile, outFile, { vendorDir } = {}) {
  if (isLegacy(srcFile)) {
    return legacy.build(srcFile, outFile, { vendorDir: vendorDir ?? findVendorDir(path.dirname(outFile)) });
  }
  return buildLab(srcFile, outFile, fs.readFileSync(srcFile), { vendorDir });
}

if (require.main === module) {
  const [src, out] = process.argv.slice(2);
  if (!src || !out) {
    console.error('usage: node build.cjs <lab.js | Main.dc.html> <out.html>');
    process.exit(2);
  }
  const srcFile = path.resolve(src);
  const outFile = path.resolve(out);
  const legacySource = isLegacy(srcFile);
  const vendorDir = legacySource ? verifyVendor(findVendorDir(path.dirname(outFile))) : undefined;
  fs.writeFileSync(outFile, build(srcFile, outFile, { vendorDir }));
  if (legacySource) legacy.writeCanvasManifest(srcFile);
  console.log('wrote ' + outFile);
}

module.exports = {
  build, buildLab, verifyVendor, findVendorDir, VENDOR_SOURCE,
  canvasJson: legacy.canvasJson, titleOf: legacy.titleOf, FONT_CSS: legacy.FONT_CSS,
};
