export type ScanResult = Readonly<{ value: string; format: string }>;
export type FrameReader<T> = (frame: T) => Promise<ScanResult | null>;

// Native formats vary by device. A miss must still reach the independent reader.
export function createScanner<T>(native: FrameReader<T>, fallback: FrameReader<T>): FrameReader<T> {
  return async (frame) => {
    const result = await native(frame).catch(() => null);
    return result?.value ? result : fallback(frame);
  };
}
