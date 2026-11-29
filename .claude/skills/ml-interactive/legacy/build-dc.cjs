// Builds a standalone page from a legacy .dc.html Design canvas.
const fs = require('node:fs');
const path = require('node:path');

const RUNTIME_PATH = path.join(__dirname, 'dc-runtime.js');
const FONT_CSS = 'assets/vendor/pretendard/pretendard.css';

function titleOf(src) {
  const m = src.match(/<title>([\s\S]*?)<\/title>/);
  return m ? m[1].trim() : '';
}

function build(srcFile, outFile, { vendorDir }) {
  const src = fs.readFileSync(srcFile, 'utf8');
  // Uploaded /_blob fonts only resolve inside the canvas; the page loads Pretendard from local vendor assets.
  const helmet = src.match(/<helmet>([\s\S]*?)<\/helmet>/)[1].replace(/@font-face\s*{[^}]*}\n?/g, '').trim();
  const markup = src.slice(src.indexOf('</helmet>') + '</helmet>'.length, src.indexOf('</x-dc>')).trim();
  const script = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1].trim();
  const runtime = fs.readFileSync(RUNTIME_PATH, 'utf8').trim();
  const vh=path.relative(path.dirname(outFile),vendorDir).split(path.sep).map(encodeURIComponent).join('/');
  const math=fs.readFileSync(path.join(__dirname,'ml-math.js'),'utf8');
  const rel = path.relative(path.dirname(outFile), srcFile).split(path.sep).join('/');
  return [
    '<!doctype html>',
    '<html lang="ko">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${titleOf(src)}</title>`,
    `<!-- 생성 파일: ${rel}을 고친 뒤 ml-interactive/scripts/build.cjs로 다시 만드세요. -->`,
    `<link rel="stylesheet" href="${vh}/pretendard/pretendard.css">`,
    `<link rel="stylesheet" href="${vh}/katex/katex.min.css">`,
    `<script src="${vh}/katex/katex.min.js"></script>`,
    helmet,
    '</head>',
    '<body>',
    '<div id="dc-root"></div>',
    '<template id="dc-template">',
    markup,
    '</template>',
    '<script>',
    math,
    runtime,
    script,
    'mountDC(Component);',
    '</script>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

// Manifest for publishing the source folder as a Design canvas later.
function canvasJson(title) {
  return JSON.stringify({
    v: 3,
    createdOnFiles: { v: 1, at: new Date().toISOString() },
    title,
    launch: { view: 'focused', file: 'Main.dc.html' },
    pages: [],
    boards: { 'Main.dc.html': { x: 0, y: 0, w: 1440, h: 900, title, expand: 'fill', is_interactive: true } },
    order: ['Main.dc.html'],
    notes: {},
    designSystems: [],
  });
}

function writeCanvasManifest(srcFile) {
  const manifest = path.join(path.dirname(srcFile), 'canvas.json');
  if (!fs.existsSync(manifest)) {
    fs.writeFileSync(manifest, canvasJson(titleOf(fs.readFileSync(srcFile, 'utf8'))));
  }
}

module.exports = { build, canvasJson, titleOf, writeCanvasManifest, FONT_CSS };
