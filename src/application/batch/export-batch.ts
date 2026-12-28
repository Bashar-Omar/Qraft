import type { BatchRow, BatchType } from "@/core/batch/rows";
import { errorReport, isQrType } from "@/core/batch/rows";
import type { QrDesignPresetId } from "@/core/design/presets";
import type { ExportArtifact } from "@/core/export/export";

export type BatchSettings = { type: BatchType; preset: QrDesignPresetId; format: "svg" | "png" };
export type ValidRow = Extract<BatchRow, { valid: true }>;
type Archive = { add(path: string, data: Uint8Array): void; finish(): Blob };
type Dependencies = {
  open: () => Promise<Archive>;
  render: (row: ValidRow, settings: BatchSettings) => Promise<Blob>;
};

export function createBatchExporter({ open, render }: Dependencies) {
  return async function run(
    rows: BatchRow[],
    settings: BatchSettings,
    signal: AbortSignal,
    progress: (done: number) => void,
  ) {
    signal.throwIfAborted();
    const archive = await open();
    const files: { row: number; path: string }[] = [];
    const errors = rows.filter((row) => !row.valid);
    const encoder = new TextEncoder();
    let size = 0;
    let processed = 0;
    for (const item of rows) {
      if (!item.valid) continue;
      signal.throwIfAborted();
      let bytes: Uint8Array;
      try {
        const blob = await render(item, settings);
        bytes = new Uint8Array(await blob.arrayBuffer());
      } catch {
        signal.throwIfAborted();
        errors.push({
          valid: false,
          base: item.base,
          row: item.row,
          error: "Rendering failed. Check the selected format and content.",
        });
        progress(++processed);
        await new Promise((resolve) => setTimeout(resolve, 0));
        continue;
      }
      signal.throwIfAborted();
      size += bytes.byteLength;
      if (size > 48 * 1024 * 1024)
        throw new Error("Archive exceeds 48 MiB. Split the CSV or use a smaller format.");
      const path = "codes/" + item.base + "." + settings.format;
      archive.add(path, bytes);
      files.push({ row: item.row, path });
      progress(++processed);
      // Only one render is in flight, including DOM-based QR styling. Yield for cancel and paint.
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    signal.throwIfAborted();
    if (!files.length)
      throw new Error("No codes could be rendered. Check your CSV and try another format.");
    const manifest = {
      schema: 1,
      type: settings.type,
      format: settings.format,
      preset: isQrType(settings.type) ? settings.preset : undefined,
      files,
      skipped: errors.length,
    };
    archive.add("manifest.json", encoder.encode(JSON.stringify(manifest, null, 2)));
    if (errors.length) archive.add("errors.csv", encoder.encode(errorReport(errors)));
    const artifact: ExportArtifact = {
      filename: "qraft-batch.zip",
      mimeType: "application/zip",
      blob: archive.finish(),
    };
    return { artifact, count: files.length, skipped: errors.length };
  };
}
