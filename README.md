# Qraft

Design, scan and print QR codes and barcodes in your browser. No account or file upload service is required.

[Live app](https://qraft-jade.vercel.app) · [Screenshots](docs/ui/README.md) · [Release checklist](docs/40-RELEASE-READINESS.md) · [Release notes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

![Qraft for the web](docs/ui/overview.webp)

## Try it

1. In **Generate**, enter a destination, choose a style and run the local self-test. Save an editable `.qraft.json` project or export SVG, PNG, JPEG or WebP. Copy SVG markup or a PNG image on supported browsers.
2. In **Print & PDF**, choose a physical width including the quiet zone. Export a single code or repeat it on A4, Letter or custom paper. Print at actual size and scan a proof.
3. In **Scan**, drop, paste or select a PNG, JPEG or WebP, or allow camera access over HTTPS or localhost. Review decoded content before opening any destination. Send the original text to the QR editor without adding it to a URL.
4. In **Batch**, try the sample, then import a CSV. Map the columns, inspect invalid rows and download successful codes as a ZIP or a multi-page PDF. A4 and Letter sheets fit up to 15 different codes per page, in source order.

## Coverage

| Area    | Supported                                                                                                               | Limits                                                                                                                                  |
| ------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| QR      | URL, text, Wi-Fi, email, phone, SMS, contact, WhatsApp, calendar event, location, app link, social link and raw text    | Static content. Changing a printed destination requires a separate redirect service.                                                    |
| Barcode | 12 curated, 6 expert and one experimental format                                                                        | Some formats only support rendering. The catalog identifies independent self-test coverage separately.                                  |
| Scan    | Native detection where available, then ZXing                                                                            | One result at a time. Image input up to 4 MiB and 4096 px per side. Device and format support vary.                                     |
| Print   | mm or inches, orientation, margins, gap and up to 12 × 12 copies                                                        | Standard QR stays vector. Styled QR and barcodes use an embedded PNG. Choose SVG for scalable styled artwork.                           |
| Batch   | Website, text and Wi-Fi QR or curated barcodes. SVG or PNG archive with manifest and optional error CSV, or PDF sheets. | UTF-8 with a header and comma, semicolon or tab separators, 250 data rows, 32 columns, 512 KiB. ZIP input limited to 48 MiB of artwork. |

### Privacy

The application runs as a static site. Files, camera frames and payload processing stay in the browser. The host still receives ordinary page and asset requests. Opening a destination contacts that destination. Project files, codes and exported archives can reveal private content, including network passwords. Use non-sensitive filename columns. See [Privacy](src/app/privacy/page.tsx) for clipboard, camera and storage details.

A successful self-test checks a rendered sample against its payload. It cannot predict every camera, printer, material or lighting condition.

## Run locally

Use Node.js 24 and the pnpm version pinned in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The production build emits a static site in `out/`. Set `NEXT_PUBLIC_SITE_URL` at build time to replace the default https://qraft-jade.vercel.app origin in canonical links, robots and the sitemap.

```sh
pnpm verify
pnpm exec playwright install --with-deps chromium
pnpm test:e2e
```

The build checks [compressed JavaScript limits](scripts/check-budgets.mjs) for each entry page. The browser suite includes automated accessibility checks in desktop and mobile layouts.

## Studio

![Live QR preview, color controls and export panel](docs/ui/studio.webp)

The mobile toolbar links to the preview and design controls and exports a PNG in one tap. Expand the content picker to see all QR actions. On the overview, select the sculpture to move its individual layers and use the print guide to estimate raster size.

## Architecture

```mermaid
flowchart TD
  UI[React features] --> Use[Application use cases]
  UI --> Wire[Composition]
  Wire --> Use
  Wire --> Adapters[Browser and library adapters]
  Use --> Domain[Core rules and contracts]
  Adapters --> Domain
```

- [Core](src/core) contains payload codecs, format definitions, layout math and validation.
- [Application](src/application) coordinates generation, inspection, decoding, self-tests, exports and batch jobs through injected ports.
- [Composition](src/composition) selects [adapters](src/engines) and defers expensive work until needed.
- [Features](src/features) owns the browser interactions and UI state.

See the [roadmap](docs/13-ROADMAP.md), [architecture notes](docs/06-ARCHITECTURE-SOLID.md) and [security policy](SECURITY.md).

## License

The [MIT License](LICENSE) covers the original Qraft code, documentation, logo and visual identity. Third-party packages and fonts retain their own licenses.
