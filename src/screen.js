const ansi = { cyan: 96, pink: 95, green: 92, amber: 93, white: 97, gray: 90 };
const WIDTH = 64;
const DIVIDER = '+' + '-'.repeat(WIDTH) + '+';

export function render(receiver, archive, message, color) {
  const tint = (value, tone) => color ? `\x1b[${ansi[tone]}m${value}\x1b[0m` : value;
  const frame = (value, tone = 'white') =>
    tint('|', 'cyan') + tint(value.padEnd(WIDTH), tone) + tint('|', 'cyan');
  const { number, title } = receiver.packet;
  const tabs = [...archive.values()].map(page => {
    const label = `${page.number} ${page.title.split(' ').at(-1)}`;
    return page.number === number ? `[${label}]` : label;
  }).join('   ');
  const integrity = receiver.integrity;
  const rows = receiver.rows.map((row, index) => {
    const counter = String(index + 1).padStart(2, '0');
    const source = row?.source ?? '---';
    const content = row ? row.bytes.toString('ascii').trimEnd() : '.................... SIGNAL LOST ................';
    const tone = { AIR: 'white', TAPE: 'cyan', XOR: 'green' }[source] ?? 'gray';
    return frame(` ${counter} ${source}  ${content}`, tone);
  });
  return [
    tint(DIVIDER, 'cyan'),
    frame(' GHOST SIGNAL                              BRACKEN TV / ARCHIVE', 'cyan'),
    frame(` ${tabs}`, 'pink'),
    tint(DIVIDER, 'cyan'),
    frame(` P${number} / ${title}`, 'pink'),
    frame(` ${receiver.rows.length - receiver.missing}/${receiver.rows.length} ROWS    ${integrity}`,
      integrity === 'VERIFIED' ? 'green' : 'amber'),
    frame(''),
    ...rows,
    tint(DIVIDER, 'cyan'),
    frame(' AIR original     TAPE backup     XOR reconstructed', 'gray'),
    frame(' [101/208/404] Tune    [M] Mix    [R] Repair    [Q] Quit', 'cyan'),
    tint(DIVIDER, 'cyan'),
    message
  ].join('\n');
}
