import type { RenderedCode } from "@/core/code/render";
import { RASTER_PIXEL_SIZES } from "./raster";

export type PrintSettings = {
  paper: "artboard" | "A4" | "Letter" | "custom";
  landscape: boolean;
  unit: "mm" | "in";
  width: number;
  rows: number;
  columns: number;
  margin: number;
  gap: number;
  dpi: number;
  pageWidth: number;
  pageHeight: number;
};
export const defaults: PrintSettings = {
  paper: "artboard",
  landscape: false,
  unit: "mm",
  width: 36,
  rows: 3,
  columns: 3,
  margin: 10,
  gap: 4,
  dpi: 300,
  pageWidth: 210,
  pageHeight: 297,
};
export const pointsPerMm = 72 / 25.4;
export function changeUnit(settings: PrintSettings, unit: PrintSettings["unit"]): PrintSettings {
  if (settings.unit === unit) return settings;
  const scale = unit === "in" ? 1 / 25.4 : 25.4;
  const convert = (n: number) => Math.round(n * scale * 1e6) / 1e6;
  return {
    ...settings,
    unit,
    width: convert(settings.width),
    margin: convert(settings.margin),
    gap: convert(settings.gap),
    pageWidth: convert(settings.pageWidth),
    pageHeight: convert(settings.pageHeight),
  };
}
export function layoutPrint(
  rendered: Pick<RenderedCode, "width" | "height">,
  settings: PrintSettings,
) {
  const s = changeUnit(settings, "mm");
  const sheet = s.paper !== "artboard";
  const [rows, columns, gap, margin] = sheet ? [s.rows, s.columns, s.gap, s.margin] : [1, 1, 0, 0];
  if (![columns, rows].every((n) => Number.isInteger(n) && n >= 1 && n <= 12))
    throw new Error("Use 1–12 rows and columns.");
  if (![margin, gap].every((n) => Number.isFinite(n) && n >= 0))
    throw new Error("Margins and gaps must be zero or greater.");
  if (!Number.isInteger(s.dpi) || s.dpi < 72 || s.dpi > 1200)
    throw new Error("Use a resolution from 72 to 1200 DPI.");
  const width = s.width,
    height = (width * rendered.height) / rendered.width;
  const papers = {
    artboard: [width, height],
    A4: [210, 297],
    Letter: [215.9, 279.4],
    custom: [s.pageWidth, s.pageHeight],
  };
  let [pageWidth, pageHeight] = papers[s.paper];
  if (sheet && s.landscape) [pageWidth, pageHeight] = [pageHeight, pageWidth];
  if (
    ![pageWidth, pageHeight, width, height].every((n) => Number.isFinite(n) && n >= 1 && n <= 1000)
  )
    throw new Error("Use dimensions between 1 and 1000 mm.");
  const x = (pageWidth - columns * width - (columns - 1) * gap) / 2;
  const y = (pageHeight - rows * height - (rows - 1) * gap) / 2;
  if (x + 0.0001 < margin || y + 0.0001 < margin)
    throw new Error("The grid does not fit. Reduce the width, margins or number of copies.");
  const cells = Array.from({ length: rows * columns }, (_, i) => ({
    x: x + (i % columns) * (width + gap),
    y: y + Math.floor(i / columns) * (height + gap),
  }));
  return {
    pageWidth,
    pageHeight,
    width,
    height,
    cells,
    pixelWidth: Math.ceil((width * s.dpi) / 25.4),
    pixelHeight: Math.ceil((height * s.dpi) / 25.4),
  };
}
export type PrintLayout = ReturnType<typeof layoutPrint>;

export function printRasterTarget(layout: PrintLayout) {
  const requested = Math.max(layout.pixelWidth, layout.pixelHeight, 1024);
  return RASTER_PIXEL_SIZES.find((size) => size >= requested) ?? 4096;
}
