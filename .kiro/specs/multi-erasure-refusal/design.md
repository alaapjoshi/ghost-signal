# Design

This spec adds a property-based test suite that proves `Receiver.repair()` refuses
to guess when two or more rows are missing and never accepts a corrupted parity
row. Where the sibling `parity-recovery-properties` spec proves the recovery
algebra is correct, this suite proves the receiver's refusal guards are correct.
It adds no source changes; `src/` is touched only if a test reveals a real bug.

## What the receiver already promises

`Receiver.repair()` branches on `this.missing`:

- `missing > 1` returns `` `${missing} rows missing. Mix the backup first.` `` and
  returns before touching `this.rows`.
- `missing === 1` computes a candidate via `xorRows([parity, ...received])`, and
  installs it only if `digest(candidate) === packet.checksum`; otherwise it returns
  `'Repair rejected by checksum.'` and leaves the hole in place.

The properties below assert these guards hold for arbitrary pages and arbitrary
erasure patterns, so the guarantee follows from the logic rather than from the
three bundled fixtures.

## Properties under test

### P1 — multi-erasure refusal (R1, R2)

For a random page of `ROW_COUNT` printable rows with a correctly derived parity,
choose a subset of 2..`ROW_COUNT` positions to erase (model them as absent from
both primary and backup). Build a `Receiver`, snapshot `rows`, `missing`, and
`integrity`, then call `repair()`. Assert:

- the return message matches `/\d+ rows? missing/` and names the correct count,
- `rows` is byte-for-byte and label-for-label identical to the snapshot,
- the `null` holes are in exactly the same positions,
- `missing` and `integrity` are unchanged.

The erased subset is drawn across every size from 2 to `ROW_COUNT` and across many
seeds so all combinations are exercised.

### P2 — corrupted parity never accepted (R3)

For a random page with correctly derived parity, erase exactly one random position,
then mutate the parity row at one or more random bytes (guaranteeing a real change).
Build a `Receiver` with the corrupted parity, call `repair()`. Assert:

- the return is `'Repair rejected by checksum.'`,
- the erased position is still `null`,
- no row carries the `XOR` source,
- `integrity` is `INCOMPLETE`.

A control case within the suite confirms that with *uncorrupted* parity the same
single erasure repairs and verifies, so P2 is rejecting corruption rather than
rejecting everything.

### P3 — fixtures (R1, R2)

Walk the bundled `archive` pages: for page 404 (missing one row from both
recordings), erasing an extra row produces a two-row hole; assert `repair()`
refuses and preserves rows. This ties the random property back to shipped content.

## Seeded random generator

A self-contained mulberry32 PRNG lives inside the test file, copied from
`test/parity.property.test.js`, so a failing case replays from its seed. Rows are
`ROW_WIDTH` printable ASCII bytes (0x20–0x7e), matching the archive's `^[ -~]` row
constraint. Erased subsets and parity mutations are drawn from the same PRNG, and
the seed plus the erased positions are printed in every assertion message.

## Building packets

A helper builds a packet of the shape `Receiver` consumes
(`{ number, title, primary, backup, parity, checksum }`) from a full row set and a
set of erased indices, erasing those indices in both `primary` and `backup` so the
rows are genuinely missing. `parity` and `checksum` are derived from the full rows
with the real `xorRows` and `digest`.

## Non-goals

The suite does not change `src/`, add dependencies, or re-test the single-row
recovery success path beyond the control case (covered by
`parity-recovery-properties` and `receiver.test.js`).
