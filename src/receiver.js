import { digest, xorRows } from './archive.js';

export class Receiver {
  constructor(packet) {
    this.packet = packet;
    this.rows = packet.primary.map(bytes => bytes && { bytes, source: 'AIR' });
  }

  get missing() {
    return this.rows.reduce((count, row) => count + Number(row === null), 0);
  }

  get integrity() {
    if (this.missing) return 'INCOMPLETE';
    return digest(this.rows.map(row => row.bytes)) === this.packet.checksum
      ? 'VERIFIED'
      : 'CHECKSUM FAILED';
  }

  mix() {
    let added = 0;
    this.packet.backup.forEach((bytes, index) => {
      if (bytes && this.rows[index] === null) {
        this.rows[index] = { bytes, source: 'TAPE' };
        added++;
      }
    });
    return added ? `Backup added ${added} row${added === 1 ? '' : 's'}.`
      : 'Backup has no additional rows.';
  }

  repair() {
    const missing = this.missing;
    if (missing > 1) return `${missing} rows missing. Mix the backup first.`;
    if (missing === 0) {
      return this.integrity === 'VERIFIED' ? 'Page already verified.'
        : 'Checksum failed. Parity repair requires a missing row.';
    }

    const index = this.rows.indexOf(null);
    const received = this.rows.filter(Boolean).map(row => row.bytes);
    const bytes = xorRows([this.packet.parity, ...received]);
    const candidate = this.rows.map((row, position) => position === index ? bytes : row.bytes);
    if (digest(candidate) !== this.packet.checksum) return 'Repair rejected by checksum.';

    this.rows[index] = { bytes, source: 'XOR' };
    return `Row ${String(index + 1).padStart(2, '0')} restored from parity and verified.`;
  }
}
