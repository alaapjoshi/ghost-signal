import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(args, input = '') {
  const result = spawnSync(process.execPath, [cli, ...args], {
    input, encoding: 'utf8', timeout: 5000
  });
  assert.equal(result.error, undefined);
  assert.equal(result.signal, null);
  return result;
}

test('demo shows erasures, mixing and parity repair in order', () => {
  const { status, stdout, stderr } = run(['--demo', '--plain']);
  assert.equal(status, 0);
  assert.equal(stderr, '');
  assert.match(stdout, /3\/6 ROWS[\s\S]*3 rows missing[\s\S]*5\/6 ROWS[\s\S]*6\/6 ROWS +VERIFIED/);
  assert.match(stdout, /03 XOR  Leave a light in the upstairs window\./);
  assert.doesNotMatch(stdout, /\x1b/);
});

test('interactive commands retain progress across retuning and stop at quit', () => {
  const { status, stdout } = run([], '404\n  M \nr\n208\n404\nunknown\nq\n101\n');
  assert.equal(status, 0);
  assert.equal(stdout.match(/P101 \/ THE MIDNIGHT BULLETIN/g)?.length, 1);
  assert.match(stdout, /Tuned to page 208\.[\s\S]*P404[\s\S]*6\/6 ROWS +VERIFIED[\s\S]*Tuned to page 404\./);
  assert.match(stdout, /Unknown command/);
});

test('EOF exits cleanly and invalid flags receive a usage error', () => {
  assert.equal(run([]).status, 0);
  const { status, stderr } = run(['--unknown']);
  assert.equal(status, 2);
  assert.match(stderr, /--help/);
});
