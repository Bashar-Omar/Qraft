import { Zip, ZipPassThrough } from "fflate";

export function createArchive() {
  const parts: BlobPart[] = [];
  let failure: Error | undefined;
  const zip = new Zip((err, chunk) => {
    if (err) failure = err;
    else parts.push(new Uint8Array(chunk));
  });
  return {
    add(path: string, data: Uint8Array) {
      const entry = new ZipPassThrough(path);
      zip.add(entry);
      entry.push(data, true);
      if (failure) throw failure;
    },
    finish() {
      zip.end();
      if (failure) throw failure;
      return new Blob(parts, { type: "application/zip" });
    },
  };
}
