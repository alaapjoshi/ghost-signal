# Ghost Signal

**Resurrection · Kiroween 2026**

A storm knocked Bracken Community Television off the air in 1998. Two home recorders saved different pieces of its final broadcast. Tune the archive, combine the recordings, and reconstruct a missing line from parity to hear Bracken sign off.

Ghost Signal brings back teletext's numbered pages, fixed-width text and bright terminal colors as a hands-on exhibit for digital preservation. The town, station and recordings are fictional.

## Run

Requires Node.js 20+ and a terminal. There's nothing to install.

```sh
npm start
```

Type a command and press Enter.

| Command | Action |
| --- | --- |
| `101` | Read the fully intact bulletin. |
| `208` | Tune to the engineer's log. The backup contains all its missing rows. |
| `404` | Tune to the final sign-off. One row is missing from both recordings. |
| `M` | Fill holes with rows from the backup tape. |
| `R` | Rebuild a single missing row from parity and verify the result. |
| `Q` | Exit the archive. |

To restore the sign-off, enter **404 → M → R**. Labels identify where each row came from. `AIR` came from the primary recording, `TAPE` came from the backup, and `XOR` was reconstructed. Retuning retains progress until you quit. Use `npm start -- --plain` for a scrollback-friendly, color-free display.

## Replay and verify

```sh
npm run demo
npm test
```

The replay uses the same commands as the interactive receiver and exits with an error if page 404 fails verification. See [DEMO.md](DEMO.md) for a two-minute recording script.

## How it works

Each fixture has six fixed-width rows, a parity row, and a SHA-256 checksum. At startup the archive builder generates two partial copies. Mixing takes available rows from the backup. When a single row is missing, XORing the received rows with the parity row cancels the known bytes and leaves the missing row. The receiver compares the complete page with the checksum before accepting the repair.

Ghost Signal models known erasures on bundled local recordings. It uses a simplified, invented archive format and has no external dependencies or services.

## Spec and Kiro workflow

The [feature requirements](.kiro/specs/ghost-signal/requirements.md), [technical design](.kiro/specs/ghost-signal/design.md), [implementation tasks](.kiro/specs/ghost-signal/tasks.md), and [steering rules](.kiro/steering) are ready to inspect in a Kiro workspace. The spec captures when repair is allowed and how failed verification preserves the page. The test suite checks those rules, including every possible single-row loss across the three pages.

### How Kiro was used

- **Codex** wrote the original Ghost Signal app (`src/`), the first spec/steering files and the first tests.
- **Kiro CLI** (v3.8, run non-interactively) then worked spec-first on the repo: it wrote the [`multi-erasure-refusal` spec](.kiro/specs/multi-erasure-refusal) (EARS requirements, design, tasks) and implemented it as a seeded property-based test, [`test/multi-erasure.property.test.js`](test/multi-erasure.property.test.js). The properties: the receiver refuses to guess when two or more rows are missing, never alters rows or source labels when it refuses, and never accepts a corrupted parity row. It ran `npm test` (15/15 pass) and found no bug in `src/`.
- Steering files in `.kiro/steering` and a run-tests-on-save hook in `.kiro/hooks` give Kiro the project's conventions. `.kiro` is committed, not ignored.

[Kiro's spec and steering guide](https://kiro.dev/docs/getting-started/first-project/)

## License

[MIT](LICENSE).
