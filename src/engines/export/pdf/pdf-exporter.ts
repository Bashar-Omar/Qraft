import { PDFDocument, rgb } from "pdf-lib";
import { isRenderedQrCode, type RenderedCode } from "@/core/code/render";
import { matrixToPathData } from "@/core/code/qr-matrix";
import { pointsPerMm as pt, printRasterTarget, type PrintLayout } from "@/core/export/print";
import { canvasToExactBlob, rasterizeRenderedSvg } from "@/engines/export/raster/rasterize-svg";

export async function buildPdf(code: RenderedCode, layout: PrintLayout) {
  const pdf = await PDFDocument.create();
  pdf.setCreator("Qraft");
  const page = pdf.addPage([layout.pageWidth * pt, layout.pageHeight * pt]);
  const width = layout.width * pt,
    height = layout.height * pt;
  if (isRenderedQrCode(code) && code.metadata.rendererId === "standard-qr") {
    // Only the standard renderer uses this matrix as the exact artwork.
    const path = matrixToPathData(code.verificationMatrix);
    // Embed one reusable vector form, even for dense QR sheets.
    const stamp = pdf.addPage([code.width, code.height]);
    stamp.drawSvgPath(path, { x: 0, y: code.height, color: rgb(0, 0, 0) });
    const artwork = await pdf.embedPage(stamp);
    pdf.removePage(1);
    for (const cell of layout.cells) {
      page.drawPage(artwork, {
        x: cell.x * pt,
        y: (layout.pageHeight - cell.y) * pt - height,
        width,
        height,
      });
    }
  } else {
    const { canvas } = await rasterizeRenderedSvg(code, printRasterTarget(layout), "#ffffff");
    const png = await canvasToExactBlob(canvas, "image/png");
    const image = await pdf.embedPng(await png.arrayBuffer());
    for (const cell of layout.cells)
      page.drawImage(image, {
        x: cell.x * pt,
        y: (layout.pageHeight - cell.y) * pt - height,
        width,
        height,
      });
  }
  return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
}
