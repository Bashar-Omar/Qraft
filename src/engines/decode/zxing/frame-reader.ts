import type { FrameReader } from "@/application/scan/scan-frame";
import { rgbaToLuminance } from "./zxing-artifact-raster";

export const zxingFrameReader: FrameReader<HTMLCanvasElement> = async (canvas) => {
  const {
    MultiFormatReader,
    BarcodeFormat,
    RGBLuminanceSource,
    HybridBinarizer,
    BinaryBitmap,
    DecodeHintType,
    ReaderException,
    NotFoundException,
  } = await import("@zxing/library");
  const { width, height } = canvas;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image reading unavailable");
  const data = rgbaToLuminance(context.getImageData(0, 0, width, height));
  const source = new RGBLuminanceSource(data, width, height);
  const reader = new MultiFormatReader();
  try {
    const result = reader.decode(
      new BinaryBitmap(new HybridBinarizer(source)),
      new Map([[DecodeHintType.TRY_HARDER, true]]),
    );
    return {
      value: result.getText(),
      format: BarcodeFormat[result.getBarcodeFormat()].replaceAll("_", " "),
    };
  } catch (error) {
    if (error instanceof NotFoundException || error instanceof ReaderException) return null;
    throw error;
  } finally {
    reader.reset();
  }
};
