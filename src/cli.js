import { createInterface } from 'node:readline/promises';
import { stdin, stdout, stderr } from 'node:process';
import { archive } from './archive.js';
import { Receiver } from './receiver.js';
import { render } from './screen.js';

const args = process.argv.slice(2);
const demo = args.includes('--demo');
const color = stdout.isTTY && process.env.TERM !== 'dumb'
  && !Object.hasOwn(process.env, 'NO_COLOR') && !args.includes('--plain');

const sessions = new Map([...archive].map(([number, page]) => [number, new Receiver(page)]));
let receiver = sessions.get('101');

function dispatch(input) {
  const command = input.trim().toLowerCase();
  if (command === 'q') return null;
  if (sessions.has(command)) {
    receiver = sessions.get(command);
    return `Tuned to page ${command}.`;
  }
  if (command === 'm') return receiver.mix();
  if (command === 'r') return receiver.repair();
  if (command === '') return '';
  return 'Unknown command. Use a listed page number, M, R or Q.';
}

function draw(message) {
  stdout.write(`${render(receiver, archive, message, color)}\n`);
}

async function run() {
  if (args.includes('--help')) {
    stdout.write('Usage: node src/cli.js [--demo] [--plain]\n');
    return;
  }
  if (args.some(arg => arg !== '--demo' && arg !== '--plain')) {
    stderr.write('Unknown option. Use --help for usage.\n');
    process.exitCode = 2;
    return;
  }
  if (demo) {
    for (const command of ['404', 'r', 'm', 'r']) {
      stdout.write(`\n> ${command.toUpperCase()}\n`);
      draw(dispatch(command));
    }
    if (receiver.integrity !== 'VERIFIED') process.exitCode = 1;
    return;
  }

  const terminal = stdin.isTTY && stdout.isTTY;
  const readline = createInterface({ input: stdin, output: stdout, terminal });
  readline.on('SIGINT', () => readline.close());
  readline.setPrompt('tune> ');
  draw('The archive is on air. Tune 404 to recover the final broadcast.');
  if (terminal) readline.prompt();
  try {
    for await (const line of readline) {
      const message = dispatch(line);
      if (message === null) break;
      if (message) {
        if (color) stdout.write('\x1b[2J\x1b[H');
        draw(message);
      }
      if (terminal) readline.prompt();
    }
  } finally {
    readline.close();
  }
}

await run();
