// Publishes one checked lab under the next free review-note number.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { buildLab } = require('./build.cjs');
const { nextNumber } = require('./resolve.cjs');
const legacy = require('../legacy/save-dc.cjs');

const GATES = ['machine', 'math_audit', 'probe', 'browser'];

function cleanName(name) {
  const n = String(name ?? '').trim().replace(/\s+/g, '_');
  if (!n || /[\\/:*?"<>|]/.test(n) || n.startsWith('.')) throw new Error('bad name: ' + JSON.stringify(name));
  return n;
}

function validationError(code, cause) {
  return Object.assign(new Error(code, { cause }), { code });
}

function validatedBytes(src, validationPath) {
  let receipt;
  try {
    receipt = fs.readFileSync(validationPath);
  } catch (error) {
    if (error.code === 'ENOENT') throw validationError('VALIDATION_MISSING', error);
    throw error;
  }
  let validation;
  try {
    validation = JSON.parse(receipt.toString('utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw validationError('VALIDATION_INCOMPLETE', error);
  }
  if (validation?.schema_version !== 2 || typeof validation.source_sha256 !== 'string' ||
      !GATES.every(gate => validation.gates?.[gate] === 'pass')) {
    throw validationError('VALIDATION_INCOMPLETE');
  }

  const source = fs.readFileSync(src);
  const sha = crypto.createHash('sha256').update(source).digest('hex');
  if (validation.source_sha256 !== sha) throw validationError('HASH_MISMATCH');
  return { source, receipt };
}

function readOptional(file) {
  try {
    return fs.readFileSync(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function releaseNumber(lock) {
  try {
    fs.rmdirSync(lock);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

// Different titles still share a numbering sequence. Reserve the number before making the archive.
function reserveNumber(dest) {
  let candidate = Number(nextNumber(dest));
  for (;;) {
    const nn = String(candidate).padStart(2, '0');
    const lock = path.join(dest, '.ml-interactive-' + nn + '.lock');
    try {
      fs.mkdirSync(lock);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      candidate++;
      continue;
    }

    // A predecessor could have committed and released the reservation since the first scan.
    try {
      const next = Number(nextNumber(dest));
      if (next <= candidate) return { nn, lock };
      releaseNumber(lock);
      candidate = next;
    } catch (error) {
      releaseNumber(lock);
      throw error;
    }
  }
}

function removeEmpty(dir) {
  try {
    fs.rmdirSync(dir);
  } catch (error) {
    if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error;
  }
}

function publish(dest, name, prepare) {
  const madeDest = fs.mkdirSync(dest, { recursive: true }) !== undefined;
  const pack = path.join(dest, '.pack');
  let lock, madePack, dir, madeDir, html, madeHtml;
  try {
    const reservation = reserveNumber(dest);
    lock = reservation.lock;
    const { nn } = reservation;
    dir = path.join(pack, '자료_인터렉티브_' + nn + '_' + name);
    html = path.join(dest, '인터렉티브_' + nn + '_' + name + '.html');
    madePack = fs.mkdirSync(pack, { recursive: true }) !== undefined;
    fs.mkdirSync(dir);
    madeDir = true;
    const output = prepare({ dir, html });
    const fd = fs.openSync(html, 'wx');
    madeHtml = true;
    try {
      fs.writeFileSync(fd, output);
    } finally {
      fs.closeSync(fd);
    }
    releaseNumber(lock);
    lock = undefined;
    return { nn, html, dir };
  } catch (error) {
    try {
      if (madeHtml) fs.unlinkSync(html);
    } finally {
      if (madeDir) fs.rmSync(dir, { recursive: true, force: true });
      if (madePack) removeEmpty(pack);
    }
    throw error;
  } finally {
    try {
      if (lock) releaseNumber(lock);
    } finally {
      if (madeDest) removeEmpty(dest);
    }
  }
}

function save({ src, dest, name, validationPath, vendorDir }) {
  name = cleanName(name);
  src = path.resolve(src);
  dest = path.resolve(dest);
  if (src.toLowerCase().endsWith('.dc.html')) return legacy.save({ src, dest, name, vendorDir }, publish);

  const sourceDir = path.dirname(src);
  const { source, receipt } = validatedBytes(src, validationPath || path.join(sourceDir, 'validation.json'));
  const brief = readOptional(path.join(sourceDir, 'brief.md'));
  return publish(dest, name, ({ dir, html }) => {
    const archivePath = path.join(dir, 'lab.js');
    const output = buildLab(src, html, source, { vendorDir, archivePath });
    fs.writeFileSync(archivePath, source, { flag: 'wx' });
    fs.writeFileSync(path.join(dir, 'validation.json'), receipt, { flag: 'wx' });
    if (brief !== null) fs.writeFileSync(path.join(dir, 'brief.md'), brief, { flag: 'wx' });
    return output;
  });
}

if (require.main === module) {
  const [src, dest, name] = process.argv.slice(2);
  if (!src || !dest || !name || !fs.existsSync(src) || !fs.statSync(src).isFile()) {
    console.error('usage: node save.cjs <lab.js | Main.dc.html> <DEST> <name>');
    process.exit(2);
  }
  try {
    console.log(JSON.stringify(save({ src, dest, name })));
  } catch (error) {
    console.error('save failed: ' + String(error.message || error).split('\n')[0]);
    process.exit(1);
  }
}

module.exports = { save };
