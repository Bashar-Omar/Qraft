import { it, expect } from "vitest";
import { parseTable } from "./csv";
import { inferMapping, prepareRows, errorReport } from "@/core/batch/rows";
it("handles a BOM, embedded commas, quoted line breaks and uneven rows", () => {
  const { headers, rows } = parseTable('\uFEFFName,text\n"one, two","line\nnext"\nmissing');
  expect(rows[0]).toEqual(["one, two", "line\nnext"]);
  expect(
    prepareRows(rows, 2, "text", inferMapping(headers, "text"), "{name}", 0).map((r) => r.valid),
  ).toEqual([true, false]);
});
it("rejects ambiguous headers, broken quotes and oversized imports", () => {
  for (const data of [
    "x,X\n1,2",
    'x\n"invalid',
    "x\n" + "1\n".repeat(251),
    "x".repeat(512 * 1024 + 1),
  ])
    expect(() => parseTable(data)).toThrow();
});
it("generates portable paths and resolves case insensitive collisions", () => {
  const records = prepareRows(
    ["../CON", "con", "a/B", "A-B"].map((value) => [value]),
    1,
    "text",
    { text: 0 },
    "{name}",
    0,
  );
  expect(records.map((r) => r.base)).toEqual(["item-CON", "item-con-2", "a-B", "A-B-2"]);
});
it("does not put sensitive cells in error reports", () => {
  const rows = prepareRows(
    [
      ["", "secret"],
      ["Guest", "secret"],
    ],
    2,
    "wifi",
    { ssid: 0, password: 1 },
    "{index}",
    -1,
  );
  expect(rows.map((r) => r.valid)).toEqual([false, true]);
  expect(errorReport(rows)).not.toContain("secret");
  expect(errorReport([{ valid: false, base: "", row: 1, error: '=test("a")' }])).toContain(
    "'=test",
  );
});
it("accepts regional separators and keeps Arabic filenames portable", () => {
  const input = parseTable('"region, city";text\nالقاهرة;مرحبا\nالقاهرة;أهلا');
  const rows = prepareRows(input.rows, 2, "text", { text: 1 }, "{name}", 0);
  expect(rows.map((r) => r.base)).toEqual(["القاهرة", "القاهرة-2"]);
  expect(parseTable("item\ttext\n01\thello, world").rows).toEqual([["01", "hello, world"]]);
});
