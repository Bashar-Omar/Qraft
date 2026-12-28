import type { BatchRow } from "@/core/batch/rows";
import type { RenderedCode } from "@/core/code/render";
import type { ExportArtifact } from "@/core/export/export";
import { defaults, layoutPrint, type PrintLayout } from "@/core/export/print";
import type { BatchSettings, ValidRow } from "./export-batch";

export type BatchPaper = "A4" | "Letter";
type Style = Pick<BatchSettings, "type" | "preset">;
type SheetWriter = {
  draw(code: RenderedCode, index: number): Promise<void>;
  finish(): Promise<Blob>;
};
type Dependencies = {
  open(layout: PrintLayout): Promise<SheetWriter>;
  render(row: ValidRow, style: Style): Promise<RenderedCode>;
};

export function batchLayout(paper: BatchPaper) {
  return layoutPrint(
    { width: 1, height: 1 },
    { ...defaults, paper, width: 46, columns: 3, rows: 5, gap: 6 },
  );
}

export function createBatchPrinter({ open, render }: Dependencies) {
  return async (
    rows: readonly BatchRow[],
    style: Style,
    paper: BatchPaper,
    signal: AbortSignal,
    progress: (n: number) => void,
  ) => {
    signal.throwIfAborted();
    const valid = rows.filter((row) => row.valid);
    if (!valid.length) throw new Error("No rows are ready to print.");
    const writer = await open(batchLayout(paper));
    for (const [index, row] of valid.entries()) {
      signal.throwIfAborted();
      try {
        const code = await render(row, style);
        signal.throwIfAborted();
        await writer.draw(code, index);
      } catch {
        signal.throwIfAborted();
        throw new Error(
          "Could not print row " + row.row + ". Check the row or export a smaller batch.",
        );
      }
      progress(index + 1);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    signal.throwIfAborted();
    const artifact: ExportArtifact = {
      filename: "qraft-sheets.pdf",
      mimeType: "application/pdf",
      blob: await writer.finish(),
    };
    signal.throwIfAborted();
    return { artifact, count: valid.length, skipped: rows.length - valid.length };
  };
}
