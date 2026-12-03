# Tasks

- [x] 1. Add a seeded mulberry32 generator, a random printable-row helper, and a
  packet builder (full rows + erased indices -> receiver packet) inside
  `test/multi-erasure.property.test.js`.
  - _Requirements R3, R4_
- [x] 2. Assert the multi-erasure refusal property: for many seeds and every erased
  subset size from 2 to `ROW_COUNT`, `repair()` reports the correct missing count
  and leaves rows, labels, holes, `missing`, and `integrity` unchanged.
  - _Requirements R1, R2, R4_
- [x] 3. Assert the corrupted-parity property: for many seeds, a single erasure with
  a randomly mutated parity row is rejected by checksum, the hole stays `null`, no
  row gains the `XOR` label, and `integrity` stays `INCOMPLETE`; include a control
  case proving uncorrupted parity repairs the same erasure.
  - _Requirements R3, R4_
- [x] 4. Assert the fixture property: erasing an extra row on an archived page yields
  a two-row hole that `repair()` refuses while preserving rows, and confirm the
  suite runs under `npm test`.
  - _Requirements R1, R2, R4_
