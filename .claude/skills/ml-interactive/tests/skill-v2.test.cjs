'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { check } = require('../scripts/check.cjs');

const skill = path.resolve(__dirname, '..');
const entry = path.join(skill, 'SKILL.md');
const references = path.join(skill, 'references');

function relativeLinks(markdown) {
  return [...markdown.matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)]
    .map(([, target]) => target.trim().replace(/^<([^>]+)>$/, '$1').split(/[?#]/)[0])
    .filter((target) => target && !/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(target));
}

function isFileWithExactCase(file) {
  const parent = path.dirname(file);
  if (parent === file) return true;
  if (!isFileWithExactCase(parent)) return false;
  return fs.readdirSync(parent).some((name) => name.normalize('NFC') === path.basename(file).normalize('NFC'));
}

test('the skill entry point exposes the v2 authoring and publishing workflow', () => {
  const markdown = fs.readFileSync(entry, 'utf8');
  assert.ok(markdown.replace(/\r?\n$/, '').split(/\r?\n/).length <= 140, 'SKILL.md must fit within 140 lines');
  const links = relativeLinks(markdown);
  for (const target of [
    'references/topic-selection.md', 'references/lab-api.md', 'references/design.md',
    'references/math-validation.md', 'references/note-links.md', '../ml-note-audit/SKILL.md',
  ]) {
    assert.ok(links.includes(target), 'missing skill entry link: ' + target);
  }
  for (const name of ['workbench', 'breaker', 'tuner', 'trace', 'machine', 'math_audit', 'probe', 'browser']) {
    assert.match(markdown, new RegExp('\\b' + name + '\\b'));
  }
  assert.ok(markdown.includes('tmp/ml-interactive/<runId>'));
  assert.match(markdown, /--brief\b/);
});

test('local links in the entry point and references resolve to files with matching case', () => {
  const documents = [entry, ...fs.readdirSync(references)
    .filter((name) => name.endsWith('.md'))
    .map((name) => path.join(references, name))];
  for (const document of documents) {
    for (const link of relativeLinks(fs.readFileSync(document, 'utf8'))) {
      const target = path.resolve(path.dirname(document), decodeURIComponent(link));
      assert.ok(fs.existsSync(target) && fs.statSync(target).isFile() && isFileWithExactCase(target),
        path.relative(skill, document) + ' links to a missing file: ' + link);
    }
  }
});

test('the runnable reference passes the v2 checker', () => {
  const result = check(path.join(references, 'example-lab.js'));
  assert.equal(result.ok, true, result.details.join('\n'));
});

test('the note-linking commands reuse the POSIX setup variables', () => {
  const markdown = fs.readFileSync(entry, 'utf8');
  const skillVariable = markdown.match(/`([a-z]+)=\.claude\/skills\/ml-interactive`/)?.[1];
  const runVariable = markdown.match(/`([a-z]+)=\$\(mktemp -d tmp\/ml-interactive\/[^)]+\)`/)?.[1];
  assert.ok(skillVariable && runVariable, 'missing POSIX skill or run variable setup');

  const commands = markdown.split(/\r?\n/).filter((line) => /^node .*link-notes\.cjs\b/.test(line));
  const apply = 'node "$' + skillVariable + '/scripts/link-notes.cjs" "$' + runVariable + '/note-links.json"';
  assert.deepEqual(commands, [apply + ' --dry-run', apply, apply]);
});
