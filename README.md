# Ghost Signal

> A terminal-based digital preservation exhibit that lets visitors reconstruct a fictional teletext broadcast from two partial recordings.

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20modules-F7DF1E?style=flat&logo=javascript&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat&logo=node.js&logoColor=white) ![License](https://img.shields.io/badge/license-MIT-blue?style=flat)

![Project cover](docs/images/cover.png)

## About

Ghost Signal is a Kiroween 2026 submission in the Resurrection category. A storm knocked Bracken Community Television off the air in 1998, and two home recorders saved different pieces of its final broadcast. The exhibit revives teletext's numbered pages, fixed-width text and bright terminal colors, then lets visitors combine the recordings to hear Bracken sign off. The town, station and recordings are fictional.

## Features

- Tunes three numbered pages, from the intact bulletin to the damaged final sign-off.
- Fills available gaps from the backup and labels each row by its source.
- Reconstructs one missing row with XOR parity and checks the entire page before accepting the repair.
- Keeps each page's repair progress when you retune during a session.
- Offers a color-free terminal display and an automated replay.

## Gallery

<table>
  <tr>
    <td width="50%"><img src="docs/images/gallery-1.png" alt="Flow diagram showing page 404 tuning, backup mixing, XOR recovery and SHA-256 verification" /><br /><sub>The four steps from tuning page 404 to accepting a verified repair.</sub></td>
    <td width="50%"><img src="docs/images/gallery-2.png" alt="Terminal excerpts showing page 404 progressing from three rows to six verified rows, including the restored XOR line" /><br /><sub>Page 404 replay excerpts checked by the CLI test.</sub></td>
  </tr>
</table>

## Tech Stack

| Layer | Technology |
|---|---|
| Language | JavaScript (ES modules) |
| Runtime | Node.js 20+ with built-in readline and crypto modules |
| Interface | Terminal teletext display with ANSI colors and a plain mode |
| Tools | npm scripts, Node.js test runner, Kiro CLI v3.8 |

## Getting Started

### Prerequisites

- Node.js 20+ and a terminal.

### Installation

```sh
git clone https://github.com/alaapjoshi/ghost-signal.git
cd ghost-signal
```

The app uses only Node.js built-ins and runs locally.

### Usage

```sh
npm start
```

The receiver opens on page 101. Type a command and press Enter.

| Command | Action |
| --- | --- |
| `101` | Read the fully intact bulletin. |
| `208` | Tune to the engineer's log. The backup contains all its missing rows. |
| `404` | Tune to the final sign-off. One row is missing from both recordings. |
| `M` | Fill holes with rows from the backup tape. |
| `R` | Rebuild a single missing row from parity and verify the result. |
| `Q` | Exit the archive. |

To restore the sign-off, enter **404 → M → R**. Labels identify where each row came from. `AIR` came from the primary recording, `TAPE` came from the backup, and `XOR` was reconstructed. Retuning retains progress until you quit. Use `npm start -- --plain` for a scrollback-friendly, color-free display.

After the final repair, the display shows `6/6 ROWS    VERIFIED` and `03 XOR  Leave a light in the upstairs window.`

```sh
npm run demo
npm test
```

The replay uses the same commands as the interactive receiver and exits with an error if page 404 fails verification. See [DEMO.md](DEMO.md) for a two-minute recording script.

## Project Structure

```text
ghost-signal/
  src/             # CLI, bundled archive, receiver and terminal renderer
  test/            # CLI, receiver and property tests
  .kiro/           # Specs, steering rules and the test hook
  docs/images/src/ # Cover and gallery HTML sources
  package.json     # Node.js requirement and npm scripts
  DEMO.md          # Recording walkthrough
  STATUS.md        # Project status
```

## How It Works

```mermaid
flowchart LR
    CLI[Terminal commands] --> Receiver[Page receiver]
    Archive[Bundled archive] --> Receiver
    Receiver --> Screen[Teletext display]
```

Each fixture has six fixed-width rows, a parity row, and a SHA-256 checksum. At startup the archive builder generates two partial copies. Mixing takes available rows from the backup. When a single row is missing, XORing the received rows with the parity row cancels the known bytes and leaves the missing row. The receiver compares the complete page with the checksum before accepting the repair.

Ghost Signal models known erasures on bundled local recordings. It uses a simplified, invented archive format and has no external dependencies or services.

### Spec and Kiro Workflow

The [feature requirements](.kiro/specs/ghost-signal/requirements.md), [technical design](.kiro/specs/ghost-signal/design.md), [implementation tasks](.kiro/specs/ghost-signal/tasks.md), and [steering rules](.kiro/steering) are ready to inspect in a Kiro workspace. The spec captures when repair is allowed and how failed verification preserves the page. The test suite checks those rules, including every possible single-row loss across the three pages.

- **Codex** wrote the original Ghost Signal app (`src/`), the first spec/steering files and the first tests.
- **Kiro CLI** (v3.8, run non-interactively) then worked spec-first on the repo: it wrote the [`multi-erasure-refusal` spec](.kiro/specs/multi-erasure-refusal) (EARS requirements, design, tasks) and implemented it as a seeded property-based test, [`test/multi-erasure.property.test.js`](test/multi-erasure.property.test.js). The properties: the receiver refuses to guess when two or more rows are missing, never alters rows or source labels when it refuses, and never accepts a corrupted parity row. It ran `npm test` (15/15 passed in that recorded run) and found no bug in `src/`.
- Steering files in `.kiro/steering` and a run-tests-on-save hook in `.kiro/hooks` give Kiro the project's conventions. The repository tracks `.kiro`.

[Kiro's spec and steering guide](https://kiro.dev/docs/getting-started/first-project/)

## Future Improvements

- Add an in-terminal walkthrough of the tune, mix and repair sequence.
- Add an archive page that still has multiple gaps after mixing both recordings.

## Author

**Alaap Joshi** - Computer Science + Data Science, Rutgers University-New Brunswick
[GitHub](https://github.com/alaapjoshi) | [LinkedIn](https://linkedin.com/in/alaapjoshi)

## License

MIT. See [LICENSE](LICENSE).
