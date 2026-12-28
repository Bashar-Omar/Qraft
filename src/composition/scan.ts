import { createScanner } from "@/application/scan/scan-frame";
import { browserReader } from "@/engines/decode/native/browser-reader";
import { zxingFrameReader } from "@/engines/decode/zxing/frame-reader";
export const scanFrame = createScanner(browserReader, zxingFrameReader);
