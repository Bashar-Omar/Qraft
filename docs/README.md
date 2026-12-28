# Engineering guide

Start with the [working examples](../examples), [current capabilities](../README.md#inside-the-studio) and [release checks](40-RELEASE-READINESS.md). Use the [interface gallery](ui/README.md) to compare desktop and mobile behavior.

## Trace a change

| Goal                           | Start here                                                                                                | Check the result                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Add a QR payload               | [Codecs](../src/core/payload/codecs) and [registry](../src/core/payload/payload-registry.ts)              | [Known payloads](../src/core/payload/common-payloads-golden.test.ts) |
| Add a barcode                  | [Catalog](../src/core/code/symbology-registry.ts) and [input policies](../src/core/code/barcode-input.ts) | [Barcode studio](../tests/e2e/barcode-studio.spec.ts)                |
| Change SVG rendering           | [Renderers](../src/engines/render) and [composition](../src/composition/core-qr.ts)                       | [Router tests](../src/engines/render/qr/qr-renderer.test.ts)         |
| Change camera or file handling | [Scanner](../src/application/scan) and [browser integration](../src/composition/scan.ts)                  | [Local tools](../tests/e2e/local-tools.spec.ts)                      |
| Change labels or PDF layout    | [Batch jobs](../src/application/batch) and [print adapters](../src/composition/print.ts)                  | [Sheet tests](../src/application/batch/print-batch.test.ts)          |

## Design history

Documents 00–20 capture the initial product plan, research and [design decisions](18-ADR-DECISIONS.md). Documents 21–39 record implementation milestones. These documents include proposals, historical package versions and earlier limits. For current behavior use the [release notes](../CHANGELOG.md), [package manifest](../package.json) and the tests linked above.

[Contributing](../CONTRIBUTING.md) · [Security](../SECURITY.md) · [Build workflow](../.github/workflows/ci.yml)
