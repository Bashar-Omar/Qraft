import { parse } from "csv-parse/browser/esm/sync";

import type { CsvTable } from "@/core/batch/rows";
const limit = 512 * 1024;
// Infer a separator from the header only. Quoted cells can contain literal delimiters.
function headerDelimiter(text: string) {
  let inQuotes = false;
  for (const char of text) {
    if (char === '"') inQuotes = !inQuotes;
    if (inQuotes) continue;
    if (char === "\r" || char === "\n") break;
    if (char === "," || char === ";" || char === "\t") return char;
  }
  return ",";
}

export function parseTable(text: string): CsvTable {
  if (new TextEncoder().encode(text).length > limit || text.includes("\0"))
    throw new Error("Choose a UTF-8 CSV up to 512 KiB.");
  let data: string[][];
  try {
    data = parse(text, {
      delimiter: headerDelimiter(text),
      bom: true,
      skip_empty_lines: true,
      relax_column_count: true,
      max_record_size: 16384,
      to: 252,
    });
  } catch {
    throw new Error("Check CSV quotes, separators and row lengths.");
  }
  const headers = data.shift()?.map((value) => value.trim()) ?? [];
  if (
    !headers.length ||
    headers.length > 32 ||
    headers.some((h) => !h || h.length > 100) ||
    new Set(headers.map((h) => h.toLowerCase())).size !== headers.length
  )
    throw new Error("Use 1–32 unique, nonempty column names up to 100 characters.");
  if (!data.length || data.length > 250) throw new Error("Include a header and 1–250 data rows.");
  return { headers, rows: data };
}
export async function readCsv(file: File) {
  if (file.size > limit) throw new Error("CSV files must be 512 KiB or smaller.");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new Error("Save this spreadsheet as a UTF-8 CSV first.");
  }
  return parseTable(text);
}
