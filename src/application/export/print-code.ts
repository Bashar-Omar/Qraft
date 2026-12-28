import type { RenderedCode } from "@/core/code/render";
import { layoutPrint, type PrintSettings, type PrintLayout } from "@/core/export/print";
import type { ExportArtifact } from "@/core/export/export";
type PdfPort = (code: RenderedCode, layout: PrintLayout) => Promise<Blob>;
export function createPrintCode(build: PdfPort) {
  return async (code: RenderedCode, settings: PrintSettings): Promise<ExportArtifact> => {
    const layout = layoutPrint(code, settings);
    return {
      blob: await build(code, layout),
      filename: "qraft-" + code.metadata.symbology + ".pdf",
      mimeType: "application/pdf",
    };
  };
}
