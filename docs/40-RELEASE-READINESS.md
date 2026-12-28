# Release checks · Qraft 1.0

[Production](https://qraft-jade.vercel.app) · [CI results](https://github.com/Bashar-Omar/Qraft/actions/workflows/ci.yml) · [Gallery](ui/README.md) · [Changes](../CHANGELOG.md)

The application runs as a static export. Generation, scanning, editing and printing work without an API server, account or database. A saved project can regenerate a code. Editing a project cannot change content already printed on paper.

## Reproduce the checks

Follow the [setup instructions](../README.md#run-locally). The 1.0 suite includes 237 unit and contract tests and 92 Playwright cases across desktop and mobile Chromium layouts. Browser emulation covers layout and interactions. The camera lifecycle test uses a simulated stream.

| Area                | Evidence                                                                                                     | What to check on a release candidate                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Generate and reopen | [Example tests](../tests/e2e/examples.spec.ts)                                                               | Open the sample project, confirm Soft Mint and export at the 512 px target. The 481 px PNG should decode to the Qraft homepage.               |
| Scan                | [Local tools](../tests/e2e/local-tools.spec.ts)                                                              | Check invalid images, exact text reuse, scanner fallback and camera track shutdown.                                                           |
| Batch               | [ZIP](../src/application/batch/export-batch.test.ts) and [PDF](../src/application/batch/print-batch.test.ts) | Import [four labels](../examples/labels.csv). Confirm four SVGs and a manifest, then one A4 page. Use invalid rows to check the error report. |
| Accessibility       | [Automated checks](../tests/e2e/accessibility.spec.ts)                                                       | Exercise focus order, contrast, controls and messages in both layouts.                                                                        |
| Delivery            | [Route budgets](../scripts/check-budgets.mjs) and [headers](../vercel.json)                                  | Match the production commit to main. Check canonical URLs, HTTPS, camera permission policy and response headers.                              |

## Digital print evidence

A 16-row batch produced two pages. The scanner recovered the sixteenth URL from the rasterized second page of both standard and styled QR sheets. At the 250-row limit, both versions produced 17 A4 pages and the final code on each last page decoded correctly. A 16-row Code 128 batch on Letter paper also returned the expected value on page two.

## Device and print checks

One successful user scan has been reported. Device and lighting details were unavailable. Keep the following checks separate from the automated suite.

- On physical iOS and Android devices, test permission denial, camera switching, torch availability and stopping the stream. Check contact, calendar and app handoffs.
- Print a proof at actual size. Measure the quiet zone and code width, then scan with the intended reader under realistic lighting. Use dedicated equipment for specialty formats.
- Check focus, error announcements and keyboard navigation with VoiceOver or TalkBack. Try a large styled batch on a memory-constrained phone.

Record the device, browser, media and outcome with a synthetic payload. Never attach a real network password or contact record.
