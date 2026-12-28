import { inspectQrLogoFileBytes } from "@/core/design/qr-logo-file";
import { QR_LOGO_LIMITS } from "@/core/design/qr-logo";
import type { FrameReader } from "./scan-frame";

export function captureFrame(source: HTMLVideoElement | ImageBitmap, canvas: HTMLCanvasElement) {
  const video = "videoWidth" in source;
  const width = video ? source.videoWidth : source.width;
  const height = video ? source.videoHeight : source.height;
  if (!width || !height) throw new Error("Empty image");
  const scale = Math.min(1, (video ? 960 : 2048) / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function scanImage(
  file: File,
  read: FrameReader<HTMLCanvasElement>,
  signal?: AbortSignal,
) {
  if (!file.size || file.size > QR_LOGO_LIMITS.maxFileBytes) throw new Error("Image size");
  const bytes = new Uint8Array(await file.arrayBuffer());
  signal?.throwIfAborted();
  const info = inspectQrLogoFileBytes(bytes, file.size);
  const bitmap = await createImageBitmap(new Blob([bytes], { type: info.mimeType }));
  try {
    signal?.throwIfAborted();
    return await read(captureFrame(bitmap, document.createElement("canvas")));
  } finally {
    bitmap.close();
  }
}
