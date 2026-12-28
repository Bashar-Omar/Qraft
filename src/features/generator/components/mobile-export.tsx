import type { ReactNode } from "react";
import { Download } from "lucide-react";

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
  return (
    <div className="preview-jump">
      <a href={"#" + anchor}>{children}Preview &amp; export</a>
      <button type="button" disabled={disabled} onClick={download} aria-label="Quick save PNG">
        <Download size={16} aria-hidden /> PNG
      </button>
    </div>
  );
}
