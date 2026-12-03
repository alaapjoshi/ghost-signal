---
inclusion: always
---

# Testing

Ghost Signal verifies recovery with Node's built-in `node:test` and `node:assert/strict`. Add no runtime or test dependencies.

## Property-based tests for recovery

The parity recovery path deserves property-based coverage, not just worked examples. A property test states a rule that must hold for every input in a range, then checks it against many generated inputs.

- State the invariant, not a single case. For XOR parity the rule is: for any page and any single erased row index, `xorRows([parity, ...remaining])` reproduces the erased row, and the reassembled page matches its SHA-256 digest.
- Cover every row position on every page, and generate random page contents so the guarantee follows from the algebra rather than from the bundled fixtures.
- Generate inputs with a small seeded PRNG defined in the test file (for example mulberry32). Seeding keeps failures reproducible: print the seed and row index in the assertion message so a failing case can be replayed.
- Exercise the real exports from `src/archive.js` (`xorRows`, `digest`, `ROW_WIDTH`, `ROW_COUNT`). Do not reimplement recovery inside the test.
- Keep generated rows within the archive's row constraint: `ROW_WIDTH` bytes of printable ASCII (0x20–0x7e).

Property files live in `test/` and end in `.test.js` so `node --test` discovers them. Run `npm test` after any change to the recovery path.
