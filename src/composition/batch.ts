import { createBatchPrinter } from "@/application/batch/print-batch";
import {
  createBatchExporter,
  type BatchSettings,
  type ValidRow,
} from "@/application/batch/export-batch";
import { isQrType } from "@/core/batch/rows";
import { getQrDesignPreset } from "@/core/design/presets";
import { exportCode, generateCode, renderBarcode } from "./core-qr";

export async function loadTable(source: File | string) {
  const csv = await import("@/engines/batch/csv");
  return typeof source === "string" ? csv.parseTable(source) : csv.readCsv(source);
}

export async function renderSample(
  item: ValidRow,
  { type, preset }: Pick<BatchSettings, "type" | "preset">,
) {
  const result = isQrType(type)
    ? await generateCode({
        payloadId: type,
        input: item.input,
        design: getQrDesignPreset(preset).design,
      })
    : await renderBarcode({ symbology: type, payload: item.input });
  return result.rendered;
}
export const exportBatch = createBatchExporter({
  open: async () => (await import("@/engines/batch/archive")).createArchive(),
  render: async (row, settings) => {
    const rendered = await renderSample(row, settings);
    return (await exportCode(rendered, settings.format, row.base, { pixelSize: 1024 })).blob;
  },
});
export const printBatch = createBatchPrinter({
  render: renderSample,
  open: async (layout) => (await import("@/engines/export/pdf/pdf-exporter")).openSheet(layout),
});
