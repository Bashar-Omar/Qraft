import { createPrintCode } from "@/application/export/print-code";
export const printCode = createPrintCode(async (code, layout) =>
  (await import("@/engines/export/pdf/pdf-exporter")).buildPdf(code, layout),
);
