import { type ReactNode } from "react";
import { Download, SlidersHorizontal, Scan } from "lucide-react";

export function MobileExport({
  children,
  anchor,
  disabled,
  download,
}: {
  children?: ReactNode;
  anchor: string;
  disabled: boolean;
  download: () => void;
}) {
  const qr = anchor === "qr-preview";
  return (
    <div className="preview-jump">
      <a href={"#" + anchor} aria-label="Preview and export">
        {children ?? <Scan size={20} />}Preview
      </a>
      {qr && (
        <a href="#designer-heading">
          <SlidersHorizontal size={16} aria-hidden />
          Design
        </a>
      )}
      <button type="button" disabled={disabled} onClick={download} aria-label="Quick save PNG">
        <Download size={16} aria-hidden />
        PNG
      </button>
    </div>
  );
}
