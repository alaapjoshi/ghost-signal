import { createHash } from 'node:crypto';

export const ROW_WIDTH = 46;
export const ROW_COUNT = 6;

export function digest(rows) {
  return createHash('sha256').update(Buffer.concat(rows)).digest('hex');
}

export function xorRows(rows) {
  const result = Buffer.alloc(ROW_WIDTH);
  for (const row of rows) {
    for (let column = 0; column < ROW_WIDTH; column++) {
      result[column] ^= row[column];
    }
  }
  return result;
}

function makePage(number, title, lines, primaryMissing, backupMissing) {
  if (lines.length !== ROW_COUNT || lines.some(line => !/^[ -~]{1,46}$/.test(line))) {
    throw new Error(`Invalid archive page ${number}`);
  }
  const rows = lines.map(line => Buffer.from(line.padEnd(ROW_WIDTH), 'ascii'));
  return {
    number,
    title,
    primary: rows.map((row, index) => primaryMissing.includes(index) ? null : row),
    backup: rows.map((row, index) => backupMissing.includes(index) ? null : row),
    parity: xorRows(rows),
    checksum: digest(rows)
  };
}

export const archive = new Map([
  makePage('101', 'THE MIDNIGHT BULLETIN', [
    'BRACKEN COMMUNITY TELEVISION',
    '31 OCT 1998                  23:57 LOCAL',
    'The storm took the transmitter off air.',
    'Two home recorders caught partial pages.',
    'This is their final surviving broadcast.',
    'Tune 208 for a log or 404 for the sign-off.'
  ], [], []),
  makePage('208', 'ENGINEER\'S LOG', [
    '23:48  Backup generator started.',
    '23:51  The tower light went dark.',
    '23:54  Recorder A lost part of the page.',
    '23:55  Recorder B saved a different part.',
    'The parity row survived on the studio tape.',
    'One missing line can still be rebuilt.'
  ], [1, 3, 5], [2, 4]),
  makePage('404', 'THE LAST SIGN-OFF', [
    'If you can read this, the signal made it.',
    'Put the kettle on. Check on your neighbors.',
    'Leave a light in the upstairs window.',
    'Somebody across the valley is still awake.',
    'From everyone at Bracken Community TV:',
    'Good night. We will be listening.'
  ], [1, 2, 5], [0, 2, 4])
].map(page => [page.number, page]));
