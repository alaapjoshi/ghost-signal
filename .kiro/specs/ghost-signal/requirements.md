# Requirements

## R1. Tune the archive

As a reader, I want to tune numbered teletext pages and understand which portions of each recording survived.

- When the app starts, it shall show the three available page numbers and the available controls.
- When a valid page number is entered, the terminal shall display its title, recorded rows, row sources and current integrity.
- When a reader revisits a page, the app shall preserve all work from the current session.

## R2. Restore a broadcast

As an archivist, I want to combine partial copies and reconstruct missing text so I can read the complete page.

- When the reader selects Mix, the receiver shall add rows from the backup while preserving received rows.
- When exactly one row is missing, the receiver shall reconstruct its bytes using XOR parity.
- When multiple rows are missing, repair shall report how many remain missing and preserve the received rows.
- When every row is present, the receiver shall compare the assembled page with the archived checksum before marking it verified.
- If the checksum rejects a reconstructed row, the receiver shall discard that candidate and report the failure.

## R3. Demonstrate offline

As a presenter, I want a repeatable demo that runs from a clean checkout.

- When started with the demo switch, the app shall play the primary, mixed and verified states for page 404 and exit successfully.
- The app shall run on Node.js 20 or newer from the included fictional archive using standard library modules.
- When color is unavailable or disabled, all controls, row sources and verification states shall remain readable.
