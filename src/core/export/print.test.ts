import { expect, it } from "vitest";
import { changeUnit, defaults, layoutPrint, printRasterTarget } from "./print";
const code = { width: 60, height: 30 };

it("keeps artwork size across units and preserves the barcode aspect ratio", () => {
  const layout = layoutPrint(code, changeUnit(defaults, "in"));
  expect(layout.pageWidth).toBeCloseTo(36, 4);
  expect(layout.pageHeight).toBeCloseTo(18, 4);
  expect(layout.cells).toEqual([{ x: 0, y: 0 }]);
});
it("centers the grid on landscape Letter pages", () => {
  const layout = layoutPrint(code, { ...defaults, paper: "Letter", landscape: true });
  expect(layout.cells).toHaveLength(9);
  expect(layout.cells[0].x).toBeCloseTo((279.4 - 116) / 2);
  expect(layout.cells[8].y + 18).toBeCloseTo(215.9 - layout.cells[0].y);
});
it("rejects invalid dimensions and grids that would clip artwork", () => {
  expect(() => layoutPrint(code, { ...defaults, width: NaN })).toThrow();
  expect(() => layoutPrint(code, { ...defaults, paper: "A4", columns: 6 })).toThrow(/fit/);
  expect(() => layoutPrint(code, { ...defaults, paper: "custom", rows: 2.2 })).toThrow(/rows/);
});
it("uses supported raster targets at nonstandard DPI without exceeding 4096", () => {
  expect(printRasterTarget(layoutPrint(code, { ...defaults, width: 100 }))).toBe(2048);
  expect(printRasterTarget(layoutPrint(code, { ...defaults, width: 500 }))).toBe(4096);
});
