// Archives a legacy .dc.html Design canvas and builds its standalone page.
const fs = require('node:fs');
const path = require('node:path');
const { build, canvasJson, titleOf } = require('./build-dc.cjs');
const { verifyVendor, findVendorDir } = require('../scripts/build.cjs');

function save({ src, dest, name, vendorDir = findVendorDir(dest) }, publish) {
  return publish(dest, name, ({ dir, html }) => {
    const copy = path.join(dir, 'Main.dc.html');
    fs.copyFileSync(src, copy, fs.constants.COPYFILE_EXCL);
    fs.writeFileSync(path.join(dir, 'canvas.json'), canvasJson(titleOf(fs.readFileSync(copy, 'utf8'))), { flag: 'wx' });
    return build(copy, html, { vendorDir: verifyVendor(vendorDir) });
  });
}

module.exports = { save };
