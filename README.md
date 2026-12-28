[![Qraft · QR codes and barcodes, made in your browser](docs/media/cover.webp)](https://qraft-jade.vercel.app)

<p align="center">
  <strong><a href="https://qraft-jade.vercel.app/generate?preset=soft-mint">Open the studio</a></strong> ·
  <a href="https://qraft-jade.vercel.app/scan">Scan a code</a> ·
  <a href="https://qraft-jade.vercel.app/batch">Make a batch</a> ·
  <a href="https://qraft-jade.vercel.app/guides">Guides</a> ·
  <a href="docs/ui/README.md">Gallery</a>
</p>
<p align="center">
  <a href="https://github.com/Bashar-Omar/Qraft/actions/workflows/ci.yml"><img alt="CI on main" src="https://github.com/Bashar-Omar/Qraft/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="tsconfig.json"><img alt="TypeScript strict mode" src="https://img.shields.io/badge/TypeScript-strict-146654?style=flat"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-146654?style=flat"></a>
</p>

**Qraft** is a local-first studio for designing, checking and printing static codes. Take a link from a blank canvas to a sheet of labels, or bring a finished image back into the scanner to see exactly what it says. No sign-up, hosted redirects or file uploads required.

[![One project in the light desktop studio and dark mobile editor](docs/media/show.webp)](docs/ui/README.md)

## Try a complete project

Save the three [example files](examples) using GitHub’s **Download raw file** button. They contain public links to Qraft.

| File                                            | Try it                                                                                  | What to look for                                                                                |
| ----------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [studio.qraft.json](examples/studio.qraft.json) | Choose **Open project** in [Generate](https://qraft-jade.vercel.app/generate).          | The Soft Mint gradient and destination come back. Change a color and export a PNG.              |
| [studio.png](examples/studio.png)               | Drop the supplied image or your export into [Scan](https://qraft-jade.vercel.app/scan). | Check the destination before opening it. The sample points to `https://qraft-jade.vercel.app/`. |
| [labels.csv](examples/labels.csv)               | Select the file in [Batch](https://qraft-jade.vercel.app/batch).                        | Four rows are ready. Export a ZIP with a manifest or print all four on one PDF page.            |

**Why is the sample 481 × 481 pixels?** The export target is 512 px. This QR spans 37 modules including its clear border. Qraft fits 13 whole pixels per module, so the final image measures 37 × 13 = 481 px. The [raster sizing code](src/core/export/raster.ts) keeps the grid aligned to pixel boundaries.

## Inside the studio

- **Design** a QR with custom eyes, patterns, gradients and a local logo. Save an editable project or export SVG, PNG, JPEG or WebP.
- **Check** contrast and clear space. Run a self-test to read the rendered artwork back and compare it with the source text. Scan a file, paste an image or use a camera over HTTPS or localhost.
- **Print** in millimeters or inches. Standard QR artwork stays vector in PDF. Styled QR codes and barcodes use embedded PNGs. Export SVG for scalable styled artwork.
- **Batch** website, text and Wi-Fi codes or curated barcodes. Review invalid rows before export. A4 and Letter sheets hold up to 15 different codes per page in source order.

<details>
<summary><strong>Format coverage and import limits</strong></summary>

| Capability                          | Coverage                                                                                                                |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 13 QR content types                 | URL, Wi-Fi, email, phone, SMS, text, contact, WhatsApp, calendar event, location, app link, social link and raw payload |
| 12 barcodes with independent checks | Code 128, Code 39, Code 93, ITF, ITF-14, EAN-13, EAN-8, UPC-A, UPC-E, Data Matrix, PDF417 and Aztec                     |
| 6 expert formats                    | Codabar, Code 11, MSI Plessey, Plessey, Micro QR and MaxiCode. Verify with your target reader.                          |
| Experimental                        | rMQR, opt-in rendering                                                                                                  |
| Image scan                          | PNG, JPEG or WebP up to 4 MiB and 4096 px per side. One result at a time.                                               |
| CSV                                 | UTF-8 with a header. Comma, semicolon or tab separators. Up to 250 rows, 32 columns and 512 KiB.                        |
| Archive                             | SVG or PNG files, a manifest and an error report for skipped rows. Artwork input capped at 48 MiB.                      |

</details>

A self-test measures one digital sample. Before a print run, print a proof at actual size and scan it on the intended material with the intended reader. See [release checks](docs/40-RELEASE-READINESS.md).

## How a code gets made

Qraft ships as a static **Next.js 16** export with **React 19** and strict **TypeScript**. The browser does the work. The [composition layer](src/composition) supplies engines to the application through typed interfaces, keeping vendor options out of React views.

```mermaid
flowchart LR
  Input[Typed input] --> Codec[Payload codec]
  Codec --> Render[SVG artwork]
  Render --> Export[Image or PDF]
  Render --> Read[Independent decoder]
  Read --> Match{Exact match?}
  Codec --> Match
```

| Engineering decision                              | Implementation                                                                                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a payload without changing the drawing engine | The [registry](src/core/payload/payload-registry.ts) selects a codec. [Generation](src/application/generate/generate-code.ts) passes the encoded value to the renderer.         |
| Keep plain codes lightweight                      | The [QR router](src/engines/render/qr/qr-renderer.ts) loads the designer for visual styles. A border-only change keeps the standard matrix.                                     |
| Check the actual artwork                          | The [self-test](src/application/quality/self-test-qr.ts) asks ZXing to decode a rasterized SVG. The [scanner](src/application/scan/scan-frame.ts) tries native detection first. |
| Keep large jobs interruptible                     | [Batch export](src/application/batch/export-batch.ts) renders one row at a time, yields between rows and supports cancellation.                                                 |

[Engineering guide](docs/README.md) · [Performance budgets](scripts/check-budgets.mjs) · [Browser tests](tests/e2e) · [Release notes](CHANGELOG.md)

## Run locally

Use Node.js 24 and pnpm 11.23.0, pinned in [package.json](package.json).

```sh
git clone https://github.com/Bashar-Omar/Qraft.git
cd Qraft
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Stop the dev server before running the full checks.

```sh
pnpm verify
pnpm exec playwright install --with-deps chromium
pnpm test:e2e
```

`pnpm verify` checks formatting, lint, types, unit and contract tests, the production build and compressed JavaScript budgets. Playwright covers desktop and mobile Chromium layouts, including [the examples above](tests/e2e/examples.spec.ts).

**Self-hosting** · Set `NEXT_PUBLIC_SITE_URL` to your public origin before running `pnpm build`. Serve `out/` over HTTPS. The variable sets canonical links, robots and the sitemap. See [Vercel headers](vercel.json) for the hosting configuration.

## Privacy and licensing

Camera frames, payloads and imported files stay in the browser during normal use. The host receives page and asset requests. Opening a scanned link contacts its destination. Codes, project files and archives can expose private data such as Wi-Fi passwords. Use fictional data in public reports.

[Privacy](https://qraft-jade.vercel.app/privacy) · [Report a vulnerability](SECURITY.md) · [Contribute](CONTRIBUTING.md) · [Open an issue](https://github.com/Bashar-Omar/Qraft/issues/new/choose)

The [MIT License](LICENSE) covers Qraft’s original code, documentation, logo and visual identity. Third-party packages and [fonts](public/fonts/OFL.txt) retain their respective licenses.
