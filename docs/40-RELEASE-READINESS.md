# Qraft v1 readiness

The [roadmap](13-ROADMAP.md) defines v1. The estimate weights user journeys and the evidence still needed to ship them. It excludes post-v1 cloud services, analytics, sync and PWA work. This table records the earlier estimates for R1 (`7737cca`) and R2 (`e781964`). See the [release notes](../CHANGELOG.md) for changes since R2.

| Workstream                    |  Weight | Before |     R1 |     R2 | Remaining work                                              |
| ----------------------------- | ------: | -----: | -----: | -----: | ----------------------------------------------------------- |
| Static app, ports, CI         |      10 |     10 |     10 |     10 | Keep builds reproducible                                    |
| QR payloads                   |      18 |     17 |     17 |     17 | Verify contact, calendar and app handoffs on phones         |
| Styling, quality and projects |      14 |     12 |     13 |     13 | Final visual and manual accessibility review                |
| Barcodes                      |      11 |     10 |     10 |     10 | Check specialty formats with independent equipment          |
| Scanner                       |      12 |      2 |     10 |     11 | Check cameras and torch on physical iOS and Android devices |
| Print                         |      10 |      0 |      8 |      9 | Print at actual size, measure and scan a proof              |
| Batch                         |      13 |      0 |     12 |     13 | Monitor memory on lower-end devices with styled artwork     |
| Hardening                     |       7 |      5 |      6 |      7 | Recheck headers on the final deployment                     |
| Public release                |       5 |      3 |      3 |      3 | Publish the approved build, release notes and tag           |
| **Total**                     | **100** | **59** | **89** | **93** |                                                             |

## Public build

Git deployments are enabled. Vercel builds the static export on main. Check the production commit, canonical origin and response headers when deploying. The [gallery](ui/README.md) records the desktop and mobile layouts. Physical cameras, external readers, assistive technologies and print proofs still require manual verification.

## Runtime boundary

The Next.js app exports static pages. There are no API routes, database migrations, authentication server or upload endpoints to finish for v1. The business logic runs locally. The main gaps were the Scan and Batch placeholders and the absence of physical print export.

## Repository maintenance

The [cleanup run](https://github.com/Bashar-Omar/Qraft/actions/runs/52229314891) removed the branches for #13, #17, #18, #27 and #28. Each branch tip tree matched its squash result on main. The one-time workflow was removed.

- #19 and #29 were deferred. Keep Node types aligned with Node 24 and stay on ESLint 9 until the lint plugins support the next major.
- #20 and #21 were superseded by the Next and React DOM type updates in #28.
- #23, #26, #30, #31 and #32 were replaced by a coordinated tooling, React and QR update in R2. The QR tests use an independent decoder after the encoder removed its bitmap helper. Dependabot groups related runtime and type packages together.

## Verification notes

- The scan pipeline tries native detection before the independent reader. Tests cover scanner fallback, invalid input, exact text reuse and simulated camera shutdown. A real PNG and a rasterized PDF decoded to the original example URL. A Code 128 sample decoded to the expected text.
- Print layout uses millimeters internally and PDF points at the adapter. One artwork is reused for all cells. The UI shows target and actual embedded dimensions for raster artwork.
- Batch renders one row at a time and yields between attempted renders. A local Chromium run generated 250 short URL SVGs in about 1.1 seconds and verified all ZIP entries. Cancellation was exercised separately. That timing excludes CSV import and does not predict PNG or mobile performance.
- Heavy CSV parsing, ZIP assembly and PDF generation use lazily loaded csv-parse, fflate and pdf-lib adapters. The release checks should include the deployed site, browser camera permissions and a real print proof.

- The R2 suite includes 237 unit and contract tests and 82 Chromium cases across desktop and mobile layouts. Static controls for scanning and CSV input stay disabled until their handlers are ready. Automated accessibility checks cover seven page states. Manual screen-reader and device checks remain open.
- A 16-row test produced two PDF pages. After rasterizing the second page, the scanner recovered the expected sixteenth URL for both standard and styled QR sheets. Both styles also produced a 17-page A4 PDF at the 250-row limit. The last code on each final page decoded to the expected URL. A separate 16-row Code 128 sample on Letter paper returned the expected value on page two. These checks verify the digital workflow only.
- The static build checks compressed entry JavaScript per route. Generate was the largest measured entry at 247 KiB against a 275 KiB limit. This measurement excludes scripts fetched later on demand.
