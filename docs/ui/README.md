# Qraft interface

## Overview

![Qraft overview in light mode](overview.webp)

![Qraft overview in dark mode](dark.webp)

The glass sculpture is decorative. The style picker uses QR samples rendered by Qraft. Choose a preset to open it in the studio.

## QR studio

![QR editor, live preview and export controls](studio.webp)

The editor keeps the design and preview side by side on larger screens. On phones the preview follows the content field. A compact preview stays within reach while editing the design.

## Barcode studio

![Barcode catalog, content and preview](barcode.webp)

## Mobile

| Overview                            | QR studio                                   |
| ----------------------------------- | ------------------------------------------- |
| ![Overview on a phone](mobile.webp) | ![QR editor on a phone](editor-mobile.webp) |

## Implementation notes

- The existing generators, validation, project format and export engines are unchanged. The interface uses the same application ports.
- The studio accepts a preset ID, a content type or barcode mode from the overview. Only recognized choices apply. Content stays out of the URL.
- The Scan and Batch views show examples and link to available tools. Camera input, image scanning and bulk generation remain planned.
- Screenshots show the static production build in Chromium at 1440 × 900 and 390 × 844. The gallery is outside the exported site.
