import assert from 'node:assert/strict';
import { test } from 'node:test';
import { archive, digest, xorRows, ROW_COUNT, ROW_WIDTH } from '../src/archive.js';
import { Receiver } from '../src/receiver.js';

// Deterministic PRNG (mulberry32) so any failure replays from its seed.
// Copied from test/parity.property.test.js to keep the suite dependency-free.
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

// Pick `count` distinct row indices in [0, ROW_COUNT) using the seeded PRNG.
function pickIndices(next, count) {
  const pool = Array.from({ length: ROW_COUNT }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).sort((a, b) => a - b);
}

// Build a packet of the shape Receiver consumes from a full row set and a set of
// erased indices. Erased rows are absent from BOTH primary and backup, so they are
// genuinely missing. parity/checksum are derived from the complete rows.
function buildPacket(rows, erased, { parity } = {}) {
  const gone = new Set(erased);
  const present = index => (gone.has(index) ? null : rows[index]);
  return {
    number: '999',
    title: 'PROPERTY FIXTURE',
    primary: rows.map((_, index) => present(index)),
    backup: rows.map((_, index) => present(index)),
    parity: parity ?? xorRows(rows),
    checksum: digest(rows)
  };
}

// Snapshot the receiver's observable row state for an unchanged-after-refusal check.
function snapshot(receiver) {
  return receiver.rows.map(row =>
    row === null ? null : { bytes: Buffer.from(row.bytes), source: row.source });
}

function assertRowsUnchanged(receiver, before, context) {
  assert.equal(receiver.rows.length, before.length, `${context}: row count changed`);
  for (let index = 0; index < before.length; index++) {
    const now = receiver.rows[index];
    const was = before[index];
    if (was === null) {
      assert.equal(now, null, `${context}: position ${index} should remain null`);
    } else {
      assert.notEqual(now, null, `${context}: position ${index} should remain present`);
      assert.equal(now.source, was.source, `${context}: source changed at ${index}`);
      assert.deepEqual(now.bytes, was.bytes, `${context}: bytes changed at ${index}`);
    }
  }
}

// R1, R2: refuse to guess with 2+ missing rows and change nothing.
test('repair refuses and preserves state for every multi-erasure pattern across seeds', () => {
  const seeds = 300;
  for (let seed = 1; seed <= seeds; seed++) {
    const next = mulberry32(seed);
    const rows = Array.from({ length: ROW_COUNT }, () => randomRow(next));
    // Every erasable size that counts as "multiple": 2..ROW_COUNT.
    for (let count = 2; count <= ROW_COUNT; count++) {
      const erased = pickIndices(next, count);
      const context = `seed ${seed} erased [${erased}]`;
      const receiver = new Receiver(buildPacket(rows, erased));

      assert.equal(receiver.missing, count, `${context}: unexpected missing count`);
      const before = snapshot(receiver);
      const integrityBefore = receiver.integrity;

      const message = receiver.repair();
      assert.match(message, /\d+ rows? missing/, `${context}: message "${message}"`);
      assert.ok(message.includes(String(count)), `${context}: message omits count: "${message}"`);

      assertRowsUnchanged(receiver, before, context);
      assert.equal(receiver.missing, count, `${context}: missing changed after refusal`);
      assert.equal(receiver.integrity, integrityBefore, `${context}: integrity changed`);
      assert.equal(receiver.integrity, 'INCOMPLETE', `${context}: should stay INCOMPLETE`);
      // No row may have been fabricated from parity.
      assert.ok(!receiver.rows.some(row => row && row.source === 'XOR'),
        `${context}: a row was fabricated`);
    }
  }
});

// R3: a corrupted parity row must never be accepted on a single erasure.
test('repair rejects corrupted parity for random single erasures across seeds', () => {
  const seeds = 300;
  for (let seed = 1; seed <= seeds; seed++) {
    const next = mulberry32(seed ^ 0x5a5a);
    const rows = Array.from({ length: ROW_COUNT }, () => randomRow(next));
    const erased = pickIndices(next, 1)[0];

    // Corrupt the parity row: flip a nonzero number of random bits so it genuinely differs.
    const parity = Buffer.from(xorRows(rows));
    const flips = 1 + Math.floor(next() * ROW_WIDTH);
    for (let f = 0; f < flips; f++) {
      const column = Math.floor(next() * ROW_WIDTH);
      const bit = 1 << Math.floor(next() * 8);
      parity[column] ^= bit;
    }
    // Guarantee a real change even if flips cancelled out.
    if (parity.equals(xorRows(rows))) parity[0] ^= 1;

    const context = `seed ${seed} erased ${erased} corrupt parity`;
    const receiver = new Receiver(buildPacket(rows, [erased], { parity }));
    assert.equal(receiver.missing, 1, `${context}: expected single erasure`);

    const message = receiver.repair();
    assert.equal(message, 'Repair rejected by checksum.', `${context}: "${message}"`);
    assert.equal(receiver.rows[erased], null, `${context}: hole was filled`);
    assert.ok(!receiver.rows.some(row => row && row.source === 'XOR'),
      `${context}: a row was fabricated from corrupt parity`);
    assert.equal(receiver.integrity, 'INCOMPLETE', `${context}: integrity changed`);
  }
});

// Control: with correct parity the same single erasure must repair and verify,
// so the rejection above is about corruption, not about rejecting everything.
test('control: correct parity repairs the same single erasure', () => {
  const seeds = 50;
  for (let seed = 1; seed <= seeds; seed++) {
    const next = mulberry32(seed ^ 0x5a5a);
    const rows = Array.from({ length: ROW_COUNT }, () => randomRow(next));
    const erased = pickIndices(next, 1)[0];

    const receiver = new Receiver(buildPacket(rows, [erased]));
    const message = receiver.repair();
    assert.match(message, /restored from parity and verified/, `seed ${seed} erased ${erased}: "${message}"`);
    assert.equal(receiver.rows[erased].source, 'XOR', `seed ${seed}: expected XOR source`);
    assert.equal(receiver.integrity, 'VERIFIED', `seed ${seed}: expected VERIFIED`);
  }
});

// R1, R2 on shipped content: erasing an extra row on an archived page yields a
// two-row hole that repair refuses while preserving rows.
test('bundled pages refuse repair when an extra erasure makes two rows missing', () => {
  for (const packet of archive.values()) {
    const complete = packet.primary.map((bytes, index) => bytes ?? packet.backup[index]);
    // Resolve any by-design hole (page 404) using the parity recovery so we start
    // from a full row set, then re-erase two positions from both recordings.
    const rows = complete.map((bytes, index) => {
      if (bytes) return Buffer.from(bytes);
      const remaining = complete.filter((_, p) => p !== index);
      return Buffer.from(xorRows([packet.parity, ...remaining]));
    });
    assert.equal(digest(rows), packet.checksum, `page ${packet.number}: reconstructed rows mismatch`);

    const erased = [0, Math.min(2, ROW_COUNT - 1)];
    const context = `page ${packet.number} erased [${erased}]`;
    const receiver = new Receiver(buildPacket(rows, erased));
    assert.equal(receiver.missing, 2, `${context}: expected two missing`);

    const before = snapshot(receiver);
    const message = receiver.repair();
    assert.match(message, /2 rows missing/, `${context}: "${message}"`);
    assertRowsUnchanged(receiver, before, context);
    assert.equal(receiver.missing, 2, `${context}: missing changed`);
    assert.equal(receiver.integrity, 'INCOMPLETE', `${context}: integrity changed`);
  }
});
