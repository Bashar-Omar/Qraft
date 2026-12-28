const SAFE_FILENAME_PATTERN = /[^\p{L}\p{N}._-]+/gu;

export function sanitizeFilenameBase(value: string): string {
  const normalized = value
    .normalize("NFC")
    .trim()
    .replace(SAFE_FILENAME_PATTERN, "-")
    .replace(/-+/g, "-");
  const stripped = normalized.replace(/^[-.]+|[-.]+$/g, "");

  return stripped.slice(0, 80).replace(/[\uD800-\uDBFF]$/, "") || "qraft-code";
}
