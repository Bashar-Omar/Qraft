import { useState } from "react";
import type { RenderedCode } from "@/core/code/render";
import type { RasterPixelSize } from "@/core/export/raster";
import { exportCode } from "@/composition/core-qr";

export function CopyArtwork({
  code,
  size,
  disabled,
}: {
  code: RenderedCode;
  size: RasterPixelSize;
  disabled: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");
  async function copy(format: "svg" | "png") {
    setPending(true);
    setFeedback("");
    try {
      if (format === "svg") {
        await navigator.clipboard.writeText(code.svg);
        setFeedback("SVG markup copied.");
      } else {
        if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error();
        // Write inside the user gesture, letting the clipboard await PNG rendering.
        const image = exportCode(code, "png", "clipboard", { pixelSize: size }).then(
          (result) => result.blob,
        );
        await navigator.clipboard.write([new ClipboardItem({ "image/png": image })]);
        setFeedback("PNG image copied.");
      }
    } catch {
      setFeedback("Clipboard unavailable. Download the file instead.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="copy-actions">
      <button
        className="button button--secondary"
        type="button"
        disabled={pending || disabled}
        onClick={() => void copy("svg")}
      >
        Copy SVG
      </button>
      <button
        className="button button--secondary"
        type="button"
        disabled={pending || disabled}
        onClick={() => void copy("png")}
      >
        Copy PNG
      </button>
      {feedback && <small role="status">{feedback}</small>}
    </div>
  );
}
