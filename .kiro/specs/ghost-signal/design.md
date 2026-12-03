# Design

Ghost Signal adapts numbered teletext pages for an interactive lesson in recovering damaged records. The archive is an invented overnight broadcast from the town of Bracken.

## Data flow

1. `archive.js` defines fictional pages and which rows each of two recordings received. During startup it builds packets with a fixed-width XOR parity row and a SHA-256 digest, then retains only the received rows and metadata in those packets.
2. `receiver.js` opens the primary recording as a session. It can fill holes with backup rows. If one row remains missing, its bytes equal the parity bytes XOR every received row. The original digest checks the result for accidental corruption.
3. `screen.js` renders a terminal page, using textual labels for original, mixed, reconstructed and missing rows.
4. `cli.js` dispatches typed commands with Node readline. The demo uses the same dispatch path.

## Wire format and invariants

Each record has six 46-byte rows of printable ASCII, right-padded with spaces. The digest covers the concatenated fixed-width rows. Row indexes start at zero within each packet. The archive builder represents absent rows as null. Parity repairs one erasure when the erased row index is already known.

The archive uses a precomputed digest within each runtime fixture. It models accidental damage and provides no signature or external trust anchor. All pages and recovery progress live in process memory.

## Verification

Tests exhaustively remove each row from every page and check that the recovered bytes reproduce the original digest. Separate checks cover insufficient data, bad parity, corrupted complete recordings, idempotent mixing, and the interactive and demo entry points.
