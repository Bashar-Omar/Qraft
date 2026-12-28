import type { FrameReader } from "@/application/scan/scan-frame";

type Detector = {
  detect(source: HTMLCanvasElement): Promise<{ rawValue: string; format: string }[]>;
};
let detector: Detector | undefined;
export const browserReader: FrameReader<HTMLCanvasElement> = async (frame) => {
  const { BarcodeDetector } = window as Window & { BarcodeDetector?: new () => Detector };
  if (!BarcodeDetector) return null;
  detector ??= new BarcodeDetector();
  const hit = (await detector.detect(frame)).find((item) => item.rawValue);
  return hit
    ? { value: hit.rawValue, format: hit.format.replaceAll("_", " ").toUpperCase() }
    : null;
};
