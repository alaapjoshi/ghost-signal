# Design

This spec adds a property-based test suite that proves the XOR parity recovery used by Ghost Signal reconstructs any single erased row. The existing `test/receiver.test.js` already walks every fixture row through the `Receiver`; this suite targets the underlying algebra directly and extends it to random contents.

## The property

For a page of `ROW_COUNT` fixed-width rows `r[0..n-1]`, the parity row is `p = r[0] XOR r[1] XOR ... XOR r[n-1]`. XOR is associative, commutative, and self-inverse, so for any erased index `k`:

```
p XOR (XOR over all i != k of r[i]) = r[k]
```

The suite asserts this identity rather than trusting a single example.

## Inputs under test

- `xorRows(rows)` and `digest(rows)` exported from `src/archive.js` are the real functions exercised. `ROW_WIDTH` and `ROW_COUNT` describe the fixture geometry.
- Fixture pages come from the exported `archive` map, reconstructing the full row set from `primary`/`backup` as `receiver.test.js` does.
- Random pages come from a seeded generator so contents vary while remaining reproducible.

## Seeded random generator

A small, self-contained mulberry32 PRNG lives inside the test file. It takes a 32-bit seed and yields deterministic values, so a failing case can be replayed from the seed printed in the assertion message. No external dependency is introduced. The generator produces rows of `ROW_WIDTH` printable ASCII bytes (0x20–0x7e), matching the archive's `^[ -~]` row constraint.

## Test structure

1. Fixture property: for each page in `archive`, rebuild the complete row set, derive parity via `xorRows`, then for each row index erase that row, recover it with `xorRows([parity, ...remaining])`, and assert byte equality plus a digest match on the reassembled page. Page 404 is missing one row from both recordings by design, so that page is checked only as the single-erasure case: its missing row is rebuilt from the stored `parity` and the remaining rows and asserted against the stored `checksum`.
2. Random property: for many seeds, generate `ROW_COUNT` random rows, derive parity, and for each erased index assert the recovered bytes equal the original row. Include the seed and index in the assertion message.
3. Parity self-consistency: XORing all rows together with the parity row yields an all-zero buffer, confirming the derived parity is internally consistent.

## Non-goals

The suite does not touch `src/` logic, does not add dependencies, and does not cover multi-row erasure (recoverable only with additional backup rows, already handled by `receiver.test.js`).
