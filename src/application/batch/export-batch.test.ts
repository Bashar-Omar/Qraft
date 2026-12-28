import { it, expect, vi } from "vitest";
import { createBatchExporter } from "./export-batch";
it("does not complete a ZIP when cancelled during a render", async () => {
  const controller = new AbortController();
  const finish = vi.fn(),
    add = vi.fn();
  const run = createBatchExporter({
    open: async () => ({ add, finish }),
    render: async () => {
      controller.abort();
      return new Blob(["svg"]);
    },
  });
  await expect(
    run(
      [{ row: 1, base: "a", valid: true, input: "hello" }],
      { type: "text", preset: "pure-mono", format: "svg" },
      controller.signal,
      vi.fn(),
    ),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(add).not.toHaveBeenCalled();
  expect(finish).not.toHaveBeenCalled();
});
