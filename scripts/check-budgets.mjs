// Static HTML entry scripts only. Measure compressed bytes, excluding on-demand interactions.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const limits = { index: 210, generate: 275, batch: 250, scan: 230, guides: 205, privacy: 205 };
const sizes = new Map();
for (const [route, limit] of Object.entries(limits)) {
  const html = readFileSync("out/" + route + ".html", "utf8");
  const paths = new Set(
    Array.from(
      html.matchAll(/<script[^>]+src="(\/_next\/static\/[^"]+\.js)"/g),
      (match) => match[1],
    ),
  );
  if (!paths.size) throw new Error("Could not measure entry scripts on " + route);
  let bytes = 0;
  for (const path of paths) {
    if (!sizes.has(path)) sizes.set(path, gzipSync(readFileSync("out" + path)).length);
    bytes += sizes.get(path);
  }
  const size = Math.ceil(bytes / 1024);
  console.log(route, size + " KiB gzip", "budget " + limit + " KiB");
  if (size > limit) process.exitCode = 1;
}
