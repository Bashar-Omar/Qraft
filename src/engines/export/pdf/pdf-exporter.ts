import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import { isRenderedQrCode, type RenderedCode } from "@/core/code/render";
import { matrixToPathData } from "@/core/code/qr-matrix";
import { pointsPerMm as pt, printRasterTarget, type PrintLayout } from "@/core/export/print";
import { canvasToExactBlob, rasterizeRenderedSvg } from "@/engines/export/raster/rasterize-svg";

type Placement = { x: number; y: number; width: number; height: number };
async function embedArtwork(pdf: PDFDocument, code: RenderedCode, target: number) {
  if (isRenderedQrCode(code) && code.metadata.rendererId === "standard-qr") {
    const stamp = pdf.addPage([code.width, code.height]);
    stamp.drawSvgPath(matrixToPathData(code.verificationMatrix), {
      x: 0,
      y: code.height,
      color: rgb(0, 0, 0),
    });
    const artwork = await pdf.embedPage(stamp);
    await artwork.embed();
    pdf.removePage(pdf.getPageCount() - 1);
    return (page: PDFPage, box: Placement) => page.drawPage(artwork, box);
  }
  const { canvas } = await rasterizeRenderedSvg(code, target, "#ffffff");
  const png = await canvasToExactBlob(canvas, "image/png");
  canvas.width = canvas.height = 0;
  const image = await pdf.embedPng(await png.arrayBuffer());
  // Release the uncompressed pixel buffer before processing the next row.
  await image.embed();
  return (page: PDFPage, box: Placement) => page.drawImage(image, box);
}

export async function openSheet(layout: PrintLayout) {
  const pdf = await PDFDocument.create();
  pdf.setCreator("Qraft");
  const perPage = layout.cells.length;
  let page: PDFPage;
  let previous: RenderedCode | undefined;
  let paint: Awaited<ReturnType<typeof embedArtwork>>;
  return {
    async draw(code: RenderedCode, index: number) {
      const cell = layout.cells[index % perPage];
      if (index % perPage === 0)
        page = pdf.addPage([layout.pageWidth * pt, layout.pageHeight * pt]);
      if (previous !== code) {
        paint = await embedArtwork(pdf, code, printRasterTarget(layout));
        previous = code;
      }
      // A CSV can mix different symbol lengths. Fit each one without stretching it.
      const scale = Math.min(layout.width / code.width, layout.height / code.height);
      const width = code.width * scale,
        height = code.height * scale;
      paint(page, {
        x: (cell.x + (layout.width - width) / 2) * pt,
        y: (layout.pageHeight - cell.y - (layout.height + height) / 2) * pt,
        width: width * pt,
        height: height * pt,
      });
    },
    async finish() {
      return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
    },
  };
}

export async function buildPdf(code: RenderedCode, layout: PrintLayout) {
  const writer = await openSheet(layout);
  for (const index of layout.cells.keys()) await writer.draw(code, index);
  return writer.finish();
}
