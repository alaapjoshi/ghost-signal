# Requirements

## R1. Recover any single erased row

As an archivist, I want proof that XOR parity recovery reconstructs any single missing row, so I can trust the recovery path for every page and every row position.

- For every archived page, when exactly one row is erased, XORing the parity row with the remaining rows shall reproduce the erased row's bytes exactly.
- The property shall hold for each of the six row positions on each page.
- The reconstructed full page shall match the page's recorded SHA-256 digest.

## R2. Recover for arbitrary row contents

As an archivist, I want the recovery property to hold for random page contents, not only the bundled fixtures, so the guarantee follows from the math rather than from a specific archive.

- Given a page of randomly generated fixed-width printable rows, a derived parity row, and any single erased position, recovery shall reproduce the erased row's bytes.
- The random contents shall be produced by a seeded generator so that failures are reproducible from the recorded seed.
- The property shall be exercised across many seeds and across every row position.

## R3. No new dependencies, consistent style

As a maintainer, I want the property suite to stay offline and conventional.

- The suite shall use only Node's built-in `node:test` and `node:assert/strict`.
- The suite shall exercise the real `xorRows` and `digest` functions exported from `src/archive.js`.
- The suite shall run under the existing `npm test` command on Node.js 20 or newer with no added packages.
