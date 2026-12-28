import { expect, it, vi } from "vitest";
import { createScanner } from "./scan-frame";
const result = { value: "hello", format: "QR" };
it("only calls the independent reader on a native miss or failure", async () => {
  const fallback = vi.fn(async () => result);
  const native = vi
    .fn()
    .mockResolvedValueOnce(result)
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(Error());
  const read = createScanner(native, fallback);
  expect(await read(1)).toEqual(result);
  expect(fallback).not.toHaveBeenCalled();
  expect(await read(2)).toEqual(result);
  expect(await read(3)).toEqual(result);
  expect(fallback.mock.calls).toEqual([[2], [3]]);
});
