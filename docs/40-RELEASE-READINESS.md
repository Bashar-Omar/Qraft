# Qraft v1 readiness

Snapshot against main at `4ee7763`, 28 December 2026. The [roadmap](13-ROADMAP.md) defines the release gates. These points are a planning estimate weighted by user journeys and verification effort. They exclude later cloud, analytics, sync and PWA ideas.

| Workstream                    |  Weight | Before | Candidate | Remaining evidence or work                                    |
| ----------------------------- | ------: | -----: | --------: | ------------------------------------------------------------- |
| Static app, ports, CI         |      10 |     10 |        10 | Keep builds reproducible                                      |
| QR payloads                   |      18 |     17 |        17 | Check real contact, calendar and app handoffs                 |
| Styling, quality and projects |      14 |     12 |        13 | Final visual and accessibility review                         |
| Barcodes                      |      11 |     10 |        10 | Verify specialty samples with independent equipment           |
| Scanner                       |      12 |      2 |        10 | Physical iOS and Android tests including device changes       |
| Print                         |      10 |      0 |         8 | Check output in a print workflow and measure a physical proof |
| Batch                         |      13 |      0 |        12 | Low-memory device tests, particularly styled PNGs             |
| Hardening                     |       7 |      5 |         6 | Accessibility, performance and deployed header review         |
| Public release                |       5 |      3 |         3 | Publish the approved build, release notes and tag             |
| **Total**                     | **100** | **59** |    **89** |                                                               |

## Runtime boundary

The Next.js app exports static pages. There are no API routes, database migrations, authentication server or upload endpoints to finish for v1. The business logic runs locally. The main gaps were the Scan and Batch placeholders and the absence of physical print export.

## Repository audit before the candidate

There were ten branches including main and five open Dependabot pull requests. A squash merge changes commit ancestry. For each completed branch the tip tree matched the merge result, and that merge result was reachable from main.

| Branch                       | Merged PR | Action after rechecking the tip |
| ---------------------------- | --------- | ------------------------------- |
| feat/phase-3b-event-raw      | #13       | Retire                          |
| feat/phase-4-barcode-breadth | #17       | Retire                          |
| feat/phase-4f-expert-catalog | #18       | Retire                          |
| feat/qraft-studio-redesign   | #27       | Retire                          |

| Open PR | Observed                                  | Recommended disposition                                                             |
| ------- | ----------------------------------------- | ----------------------------------------------------------------------------------- |
| #19     | Node types 26, CI passed                  | Keep types on the Node 24 runtime line. Defer the major upgrade.                    |
| #20     | Next 16.3.4, manifest conflict            | Superseded by the paired 16.5.3 update after this candidate lands.                  |
| #21     | React DOM types, CI passed                | Same 19.2.7 update included here. Recheck after merge.                              |
| #23     | qr 0.7.0 failed CI                        | Keep 0.6.0 until encoder contract and fixture checks pass on a dedicated upgrade.   |
| #26     | Grouped tooling update, lockfile conflict | Refresh against the new lockfile. Review lint and test runner majors independently. |

Dependabot now pairs the Next packages, isolates ESLint majors and ignores major Node type bumps. Existing bot branches should reconcile against the updated base before manual cleanup.

## Verification notes

- The scan pipeline tries native detection before the independent reader. Tests cover scanner fallback, invalid input, exact text reuse and simulated camera shutdown. A real PNG and a rasterized PDF decoded to the original example URL. A Code 128 sample decoded to the expected text.
- Print layout uses millimeters internally and PDF points at the adapter. One artwork is reused for all cells. The UI shows target and actual embedded dimensions for raster artwork.
- Batch renders one row at a time and yields between attempted renders. A local Chromium run generated 250 short URL SVGs in about 1.1 seconds and verified all ZIP entries. Cancellation was exercised separately. That timing excludes CSV import and does not predict PNG or mobile performance.
- Heavy CSV parsing, ZIP assembly and PDF generation use lazily loaded csv-parse, fflate and pdf-lib adapters. The release checks should include the deployed site, browser camera permissions and a real print proof.
