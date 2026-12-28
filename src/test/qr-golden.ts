import {
  BinaryBitmap,
  DecodeHintType,
  HybridBinarizer,
  QRCodeReader,
  RGBLuminanceSource,
} from "@zxing/library";
import type { QrMatrix } from "@/core/code/render";

// Decode the emitted modules independently of the encoder and its private bitmap types.
export function decodeQrMatrixForGoldenTest(matrix: QrMatrix): string {
  const scale = 4;
  const side = matrix.length * scale;
  const pixels = new Uint8ClampedArray(side * side);
  for (let y = 0; y < side; y++) {
    const row = matrix[Math.floor(y / scale)];
    for (let x = 0; x < side; x++) pixels[y * side + x] = row[Math.floor(x / scale)] ? 0 : 255;
  }
  const source = new RGBLuminanceSource(pixels, side, side);
  return new QRCodeReader()
    .decode(
      new BinaryBitmap(new HybridBinarizer(source)),
      new Map([[DecodeHintType.PURE_BARCODE, true]]),
    )
    .getText();
}
