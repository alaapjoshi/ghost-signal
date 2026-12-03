# Requirements

XOR parity can rebuild at most one missing row. When two or more rows are gone,
the parity equation has more unknowns than it can solve, so any "repair" would be
a guess. A parity row that has been altered must never let a wrong row pass as
restored. These requirements pin those two safety rules on `Receiver.repair()` in
`src/receiver.js`.

## R1. Refuse to guess when two or more rows are missing

As an archivist, I want the receiver to decline repair whenever more than one row
is missing, so a page is never silently filled with guessed bytes.

- When two or more rows are missing, `repair()` shall not reconstruct any row.
- When two or more rows are missing, `repair()` shall return a message stating how
  many rows remain missing and shall not raise an error.
- The property shall hold for every count of missing rows from 2 through `ROW_COUNT`
  and for every combination of erased positions.

## R2. Preserve rows and source labels on refusal

As an archivist, I want a refused repair to leave the received page exactly as it
was, so no row bytes, source labels, or `null` holes change.

- When `repair()` refuses because two or more rows are missing, every present row
  shall keep its original bytes and its original source label (`AIR` or `TAPE`).
- When `repair()` refuses, every missing position shall remain `null`.
- After a refused repair, the `missing` count and the `integrity` state shall be
  unchanged.

## R3. Never accept a corrupted parity row

As an archivist, I want a single-row repair driven by a corrupted parity row to be
rejected, so a verified page always matches its recorded checksum.

- Given exactly one missing row and a parity row altered in any byte, `repair()`
  shall reject the candidate by checksum and shall not install it.
- When a corrupted-parity repair is rejected, the missing position shall remain
  `null`, no row shall carry the `XOR` source label, and `integrity` shall stay
  `INCOMPLETE`.
- The property shall hold across randomly chosen missing positions and randomly
  chosen corrupting mutations over many seeds.

## R4. No new dependencies, consistent style

As a maintainer, I want the property suite to stay offline and conventional.

- The suite shall use only Node's built-in `node:test` and `node:assert/strict`.
- The suite shall exercise the real `Receiver` from `src/receiver.js` and the real
  `archive`, `digest`, `xorRows`, `ROW_COUNT`, `ROW_WIDTH` exports from
  `src/archive.js`, without reimplementing recovery.
- The suite shall run under the existing `npm test` command on Node.js 20 or newer
  with no added packages, using a seeded PRNG so failures replay from their seed.
