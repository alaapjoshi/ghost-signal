# Tasks

- [ ] 1. Add a seeded mulberry32 generator and a random printable-row helper inside the test file.
  - _Requirements R2, R3_
- [ ] 2. Assert the fixture property: every row position on every archived page recovers from parity and matches the digest.
  - _Requirements R1, R3_
- [ ] 3. Assert the random property across many seeds and every row position, reporting the seed on failure.
  - _Requirements R2, R3_
- [ ] 4. Assert parity self-consistency (all rows XOR parity is zero) and confirm the suite runs under `npm test`.
  - _Requirements R1, R3_
