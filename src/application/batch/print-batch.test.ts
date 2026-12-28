import { it, expect, vi } from "vitest";
import { batchLayout, createBatchPrinter } from "./print-batch";
import { standardQrRenderer } from "@/engines/render/standard-qr/standard-qr-renderer";

const settings = { type: "text", preset: "pure-mono" } as const;
const row = { row: 1, base: "one", valid: true, input: "abc" } as const;
it("lays out fifteen slots with room for margins on either paper size", () => {
  for (const paper of ["Letter", "A4"] as const) {
    const sheet = batchLayout(paper);
    expect(sheet.cells.length).toBe(15);
    expect(sheet.cells[14].y + sheet.height).toBeLessThanOrEqual(sheet.pageHeight - 10);
  }
});
it("discards a partial sheet on cancellation without finalizing a PDF", async () => {
  const controller = new AbortController();
  const finish = vi.fn(),
    draw = vi.fn();
  const print = createBatchPrinter({
    open: async () => ({ draw, finish }),
    render: async () => standardQrRenderer.render({ symbology: "qr", payload: "abc" }),
  });
  await expect(
    print([row, row], settings, "A4", controller.signal, () => controller.abort()),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(draw).toHaveBeenCalledTimes(1);
  expect(finish).not.toHaveBeenCalled();
});
