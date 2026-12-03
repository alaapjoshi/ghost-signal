import assert from 'node:assert/strict';
import { test } from 'node:test';
import { archive, digest } from '../src/archive.js';
import { Receiver } from '../src/receiver.js';

const signOff = archive.get('404');

test('mix preserves received rows and adds each backup row once', () => {
  const receiver = new Receiver(signOff);
  const original = receiver.rows[0];
  assert.equal(receiver.missing, 3);
  assert.match(receiver.repair(), /3 rows missing/);
  assert.equal(receiver.missing, 3);
  assert.equal(receiver.mix(), 'Backup added 2 rows.');
  assert.equal(receiver.rows[0], original);
  assert.equal(receiver.rows[1].source, 'TAPE');
  assert.equal(receiver.mix(), 'Backup has no additional rows.');
  assert.equal(receiver.missing, 1);
  assert.equal(receiver.integrity, 'INCOMPLETE');
});

test('XOR rebuilds every individual row across every archived page', () => {
  for (const packet of archive.values()) {
    const complete = packet.primary.map((bytes, index) => bytes ?? packet.backup[index]);
    if (complete.includes(null)) {
      const receiver = new Receiver(packet);
      receiver.mix();
      receiver.repair();
      complete[complete.indexOf(null)] = receiver.rows.find(row => row.source === 'XOR').bytes;
    }
    for (const [index, expectedBytes] of complete.entries()) {
      const primary = [...complete];
      primary[index] = null;
      const receiver = new Receiver({ ...packet, primary });
      receiver.repair();
      assert.deepEqual(receiver.rows[index], { bytes: expectedBytes, source: 'XOR' });
      assert.equal(digest(receiver.rows.map(row => row.bytes)), packet.checksum);
      assert.equal(receiver.integrity, 'VERIFIED');
      assert.equal(receiver.repair(), 'Page already verified.');
    }
  }
});

test('bad parity does not replace an erased row', () => {
  const parity = Buffer.from(signOff.parity);
  parity[0] ^= 1;
  const receiver = new Receiver({ ...signOff, parity });
  receiver.mix();
  assert.equal(receiver.repair(), 'Repair rejected by checksum.');
  assert.equal(receiver.rows[2], null);
  assert.equal(receiver.integrity, 'INCOMPLETE');
});

test('a complete corrupted recording fails verification', () => {
  const packet = archive.get('101');
  const primary = packet.primary.map(bytes => Buffer.from(bytes));
  primary[0][0] ^= 1;
  const receiver = new Receiver({ ...packet, primary });
  assert.equal(receiver.integrity, 'CHECKSUM FAILED');
  assert.match(receiver.repair(), /requires a missing row/);
});

test('page 208 can be completed using the backup alone', () => {
  const receiver = new Receiver(archive.get('208'));
  assert.equal(receiver.integrity, 'INCOMPLETE');
  assert.equal(receiver.mix(), 'Backup added 3 rows.');
  assert.equal(receiver.integrity, 'VERIFIED');
});
