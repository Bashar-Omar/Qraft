import { validateBarcodePayload } from "@/core/code/barcode-input";
import { QR_V40_BYTE_CAPACITY } from "@/core/code/qr-capacity";
import { symbologyRegistry } from "@/core/code/symbology-registry";
import type { BarcodeSymbologyId } from "@/core/code/symbology";
import { payloadRegistry } from "@/core/payload/payload-registry";
import { PayloadValidationError } from "@/core/payload/payload";
import { sanitizeFilenameBase } from "@/lib/files/filename";

export type CsvTable = Readonly<{ headers: string[]; rows: string[][] }>;

const qrFields = {
  url: ["url"],
  text: ["text"],
  wifi: ["ssid", "password", "security", "hidden"],
} as const;
export type BatchType = keyof typeof qrFields | BarcodeSymbologyId;
export const options: ReadonlyArray<{ id: BatchType; label: string }> = [
  { id: "url", label: "Website QR" },
  { id: "text", label: "Text QR" },
  { id: "wifi", label: "Wi-Fi QR" },
  ...symbologyRegistry
    .listLive()
    .flatMap(({ id, label, tier }) => (id === "qr" || tier !== "curated" ? [] : [{ id, label }])),
];
export function isQrType(type: BatchType): type is keyof typeof qrFields {
  return Object.hasOwn(qrFields, type);
}
export function fields(type: BatchType): readonly string[] {
  return isQrType(type) ? qrFields[type] : ["value"];
}
export type Mapping = Readonly<Record<string, number>>;
export function inferMapping(headers: string[], type: BatchType): Mapping {
  const names = headers.map((h) => h.toLowerCase());
  return Object.fromEntries(fields(type).map((key) => [key, names.indexOf(key)]));
}
export type BatchRow = { row: number; base: string } & (
  | { valid: true; input: string | Record<string, string | boolean> }
  | { valid: false; error: string }
);
function wifiInput(cell: (key: string) => string) {
  const security = cell("security").trim() || "WPA";
  const hidden = cell("hidden").trim().toLowerCase();
  if (!["WPA", "WEP", "nopass"].includes(security))
    throw new Error("Use WPA, WEP or nopass for security.");
  if (!["", "true", "false", "0", "1"].includes(hidden))
    throw new Error("Use true or false for hidden.");
  return {
    ssid: cell("ssid"),
    password: cell("password"),
    security,
    hidden: hidden === "true" || hidden === "1",
  };
}
export function prepareRows(
  rows: string[][],
  columns: number,
  type: BatchType,
  map: Mapping,
  template: string,
  nameColumn: number,
): BatchRow[] {
  const used = new Set<string>();
  return rows.map((values, i) => {
    const row = i + 1;
    const cell = (key: string) => values[map[key]] ?? "";
    const candidate = template.replace(/\{(index|type|name)\}/g, (_, key: string) =>
      key === "index"
        ? String(row).padStart(3, "0")
        : key === "type"
          ? type
          : (values[nameColumn] ?? ""),
    );
    const stem = sanitizeFilenameBase(candidate)
      .slice(0, 70)
      .replace(/[\uD800-\uDBFF]$/, "")
      .replace(/[.-]+$/, "")
      .replace(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?=\.|$)/i, "item-$1");
    let base = stem;
    for (let suffix = 2; used.has(base.toLowerCase()); suffix++) base = stem + "-" + suffix;
    used.add(base.toLowerCase());
    if (values.length !== columns)
      return { row, base, valid: false, error: "Column count differs from header." };
    try {
      const input = type === "wifi" ? wifiInput(cell) : cell(isQrType(type) ? type : "value");
      if (isQrType(type)) {
        const { payload } = payloadRegistry.get(type).parseAndEncode(input);
        if (new TextEncoder().encode(payload).length > QR_V40_BYTE_CAPACITY.M)
          throw new Error("Shorten the content for medium correction.");
      } else validateBarcodePayload(type, input);
      return { row, base, valid: true, input };
    } catch (error) {
      const message =
        error instanceof PayloadValidationError
          ? error.issues[0]?.message
          : error instanceof Error
            ? error.message
            : undefined;
      return { row, base, valid: false, error: message || "Check the mapped content." };
    }
  });
}
export function errorReport(rows: readonly BatchRow[]) {
  // Only row numbers and validation messages. Never echo CSV cells.
  const lines = rows.flatMap((r) =>
    r.valid
      ? []
      : [r.row + ',"' + r.error.replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""') + '"'],
  );
  return ["row,problem", ...lines].join("\r\n") + "\r\n";
}
