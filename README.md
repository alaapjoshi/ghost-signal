<p align="center"><img src="docs/images/banner.png" alt="Ghost Signal, an interactive teletext exhibit"></p>

Ghost Signal is a terminal exhibit where visitors piece together a fictional TV station’s last teletext broadcast from two partial recordings.

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20modules-F7DF1E?style=flat&logo=javascript&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat&logo=node.js&logoColor=white) ![License](https://img.shields.io/badge/license-MIT-blue?style=flat)

## Highlights

- **3 playable pages** trace Bracken Community Television’s final broadcast, from the intact bulletin to the damaged sign-off.
- **1,200 recovery cases** check every row position across 200 seeded pages.
- **15 passing tests** cover the CLI replay, retuning, checksum failures, and repair limits.

## Gallery

<table>
  <tr>
    <td width="50%"><img src="docs/images/gallery-1.png" alt="Flow diagram showing page 404 tuning, backup mixing, XOR recovery and SHA-256 verification" /><br /><sub>The four steps from tuning page 404 to accepting a verified repair.</sub></td>
    <td width="50%"><img src="docs/images/gallery-2.png" alt="Terminal excerpts showing page 404 progressing from three rows to six verified rows, including the restored XOR line" /><br /><sub>Page 404 replay excerpts checked by the CLI test.</sub></td>
  </tr>
</table>

[Project cover](docs/images/cover.png)

## How it works

The archive builds two recordings from each bundled page. Mixing fills gaps with any rows available on the backup. When exactly one row is missing, XORing the known rows with the stored parity row reconstructs it. The receiver accepts the repair only if the full page matches its SHA-256 checksum.

The display labels rows by source. `AIR` is the primary recording, `TAPE` is the backup, and `XOR` is a reconstructed row.

## Run it

With Node.js 20+ installed, clone the repo and start the receiver.

```sh
git clone https://github.com/alaapjoshi/ghost-signal.git
cd ghost-signal
npm start
```

The receiver opens on page `101`. Enter `208` for the engineer’s log or enter `404`, then `M` to mix and `R` to repair the final sign-off. Press Enter after each command. Use `Q` to quit.

```sh
npm start -- --plain
npm run demo
npm test
```

Use plain mode for color-free scrollback, the demo for an automatic replay, or the test script to run the suite. See the [two-minute demo script](DEMO.md).

## Stack

- JavaScript ES modules on Node.js 20+, using built-in `readline`, `crypto`, and `node:test`.
- ANSI terminal rendering with a plain mode.
- Kiro [requirements](.kiro/specs/ghost-signal/requirements.md), [design](.kiro/specs/ghost-signal/design.md), [tasks](.kiro/specs/ghost-signal/tasks.md), and [steering rules](.kiro/steering). See the [multi-erasure refusal spec](.kiro/specs/multi-erasure-refusal), its [seeded property tests](test/multi-erasure.property.test.js), and [Kiro’s spec and steering guide](https://kiro.dev/docs/getting-started/first-project/).

## Notes

Built for the Resurrection category of Kiroween 2026. The exhibit runs offline with zero external dependencies and uses fictional recordings in a simplified archive format. Repair handles one missing row per page. Retuning preserves progress until you quit.

**Alaap Joshi** · [GitHub](https://github.com/alaapjoshi) · [LinkedIn](https://linkedin.com/in/alaapjoshi)

[MIT License](LICENSE)
