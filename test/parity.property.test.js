import assert from 'node:assert/strict';
import { test } from 'node:test';
import { archive, digest, xorRows, ROW_COUNT, ROW_WIDTH } from '../src/archive.js';

// Deterministic PRNG (mulberry32) so any failure replays from its seed.
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A row of ROW_WIDTH printable ASCII bytes (0x20-0x7e), matching the archive's row constraint.
function randomRow(next) {
  const row = Buffer.alloc(ROW_WIDTH);
  for (let column = 0; column < ROW_WIDTH; column++) {
    row[column] = 0x20 + Math.floor(next() * (0x7e - 0x20 + 1));
  }
  return row;
}

function completeRows(packet) {
  return packet.primary.map((bytes, index) => bytes ?? packet.backup[index]);
}

test('parity recovers every erased row position on every archived page', () => {
  for (const packet of archive.values()) {
    const rows = completeRows(packet);
    const erased = rows.indexOf(null);
    if (erased !== -1) {
      // Page 404 is missing one row from both recordings by design: the only
      // copy of that row is the stored parity, so this is the single-erasure case.
      const remaining = rows.filter((_, position) => position !== erased);
      const recovered = xorRows([packet.parity, ...remaining]);
      const reassembled = rows.map((row, position) => position === erased ? recovered : row);
      assert.equal(digest(reassembled), packet.checksum, `page ${packet.number} rebuilt from stored parity`);
      continue;
    }
    for (let index = 0; index < ROW_COUNT; index++) {
      const remaining = rows.filter((_, position) => position !== index);
      const recovered = xorRows([packet.parity, ...remaining]);
      assert.deepEqual(recovered, rows[index], `page ${packet.number} row ${index}`);
      const reassembled = rows.map((row, position) => position === index ? recovered : row);
      assert.equal(digest(reassembled), packet.checksum, `page ${packet.number} digest after row ${index}`);
    }
  }
});

test('parity recovers every erased row for random page contents across many seeds', () => {
  const seeds = 200;
  for (let seed = 1; seed <= seeds; seed++) {
    const next = mulberry32(seed);
    const rows = Array.from({ length: ROW_COUNT }, () => randomRow(next));
    const parity = xorRows(rows);
    for (let index = 0; index < ROW_COUNT; index++) {
      const remaining = rows.filter((_, position) => position !== index);
      const recovered = xorRows([parity, ...remaining]);
      assert.deepEqual(recovered, rows[index], `seed ${seed} row ${index}`);
    }
  }
});

test('derived parity is self-consistent: all rows XOR parity is zero', () => {
  const next = mulberry32(42);
  const rows = Array.from({ length: ROW_COUNT }, () => randomRow(next));
  const parity = xorRows(rows);
  assert.deepEqual(xorRows([parity, ...rows]), Buffer.alloc(ROW_WIDTH), 'seed 42');
});
