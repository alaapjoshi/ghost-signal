# Ghost Signal demo script

**Target runtime** 2 minutes on a desktop terminal. All commands below require Enter.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:20 | Run `npm start`. Leave the restored bulletin on screen. | “This is Ghost Signal. It brings teletext back as a playable archive. In our fictional town of Bracken, a storm cut off the station in the middle of its last broadcast.” |
| 0:20–0:45 | Enter `404`. Point to the three missing rows. Enter `R`. | “The final sign-off survived across two damaged home recordings. Here’s what the first one caught. Trying to repair it now leaves three unknown rows, so the receiver asks for more data.” |
| 0:45–1:05 | Enter `M`. Point to rows 02 and 06, marked TAPE. | “The second tape contributes two lines. Now both recordings have told us everything they can. Row three is still missing.” |
| 1:05–1:30 | Enter `R`. Hold on row 03 and the VERIFIED label. | “The studio's parity row gives us just enough information to recover the final line. The checksum verifies the full page. ‘Leave a light in the upstairs window.’” |
| 1:30–1:45 | Tune `208`, then tune `404` again. | “The archive remembers our work as we flip through pages. The whole exhibit runs offline from three fictional broadcasts.” |
| 1:45–2:00 | Show the requirement and test for a failed repair, then return to page 404. | “The spec makes one rule explicit. If the checksum rejects a repair, keep the original gap. The tests check that rule and every single-row erasure in the archive.” |

For an automatic replay, run `npm run demo`. Use the interactive sequence for a slower walkthrough where each state stays on screen.
