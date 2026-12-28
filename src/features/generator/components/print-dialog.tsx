"use client";
import { useRef, useState, useMemo, type CSSProperties } from "react";
import { Printer, X } from "lucide-react";
import {
  changeUnit,
  defaults,
  printRasterTarget,
  layoutPrint,
  type PrintSettings,
} from "@/core/export/print";
import { isRenderedQrCode, type RenderedCode } from "@/core/code/render";
import { resolveRasterDimensions } from "@/core/export/raster";
import { printCode } from "@/composition/print";
import { downloadArtifact } from "../lib/download";

function getLayout(code: RenderedCode, settings: PrintSettings) {
  try {
    return layoutPrint(code, settings);
  } catch (error) {
    return error instanceof Error ? error.message : "Invalid layout.";
  }
}
export function PrintDialog({ code, disabled }: { code: RenderedCode; disabled: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [settings, set] = useState<PrintSettings>(defaults);
  const [busy, working] = useState(false);
  const [error, fail] = useState("");
  const layout = getLayout(code, settings);
  const vector = isRenderedQrCode(code) && code.metadata.rendererId === "standard-qr";
  const sheet = settings.paper !== "artboard";
  const [open, setOpen] = useState(false);
  const source = useMemo(
    () => (open ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(code.svg) : ""),
    [code.svg, open],
  );
  const pixels =
    typeof layout === "string" || vector
      ? null
      : resolveRasterDimensions(code, printRasterTarget(layout));
  function numeric(
    key: Exclude<keyof PrintSettings, "unit" | "paper" | "landscape">,
    label: string,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          step={["rows", "columns", "dpi"].includes(key) ? 1 : "any"}
          min={0}
          value={Number.isNaN(settings[key]) ? "" : settings[key]}
          onChange={(e) => set({ ...settings, [key]: e.target.valueAsNumber })}
        />
      </label>
    );
  }
  async function save() {
    working(true);
    fail("");
    try {
      const artifact = await printCode(code, settings);
      if (dialog.current?.open) downloadArtifact(artifact);
    } catch {
      fail("Could not create the PDF. Try a smaller print size.");
    } finally {
      working(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="button button--secondary"
        disabled={disabled}
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Printer size={16} />
        Print &amp; PDF
      </button>
      <dialog
        onClose={() => setOpen(false)}
        className="print-modal"
        ref={dialog}
        aria-label="Print layout"
      >
        <div className="studio-pane__heading">
          <h2>Print layout</h2>
          <button
            className="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close print layout"
          >
            <X size={20} />
          </button>
        </div>
        <div className="print-columns">
          <fieldset disabled={busy} onChange={() => fail("")}>
            <label>
              Paper
              <select
                value={settings.paper}
                onChange={(e) =>
                  set({ ...settings, paper: e.target.value as PrintSettings["paper"] })
                }
              >
                {(["artboard", "A4", "Letter", "custom"] as const).map((p) => (
                  <option key={p} value={p}>
                    {p === "artboard" ? "Code only" : p === "custom" ? "Custom" : p}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Units
              <select
                value={settings.unit}
                onChange={(e) => set(changeUnit(settings, e.target.value === "in" ? "in" : "mm"))}
              >
                <option value="mm">mm</option>
                <option value="in">in</option>
              </select>
            </label>
            {numeric("width", "Code width")}
            {numeric("dpi", "Target DPI")}
            {sheet && (
              <>
                {settings.paper === "custom" && (
                  <>
                    {numeric("pageWidth", "Page width")}
                    {numeric("pageHeight", "Page height")}
                  </>
                )}
                {numeric("columns", "Columns")}
                {numeric("rows", "Rows")}
                {numeric("margin", "Min. margin")}
                {numeric("gap", "Gap")}
                <label className="studio-checkbox">
                  <input
                    type="checkbox"
                    checked={settings.landscape}
                    onChange={(e) => set({ ...settings, landscape: e.target.checked })}
                  />
                  Landscape
                </label>
              </>
            )}
          </fieldset>
          <div className="print-result">
            {typeof layout === "string" ? (
              <p role="alert">{layout}</p>
            ) : (
              <>
                <div className="sheet-proof">
                  <div
                    style={
                      {
                        "--proof-image": 'url("' + source + '")',
                        aspectRatio: layout.pageWidth + "/" + layout.pageHeight,
                        width: "min(100%, " + (260 * layout.pageWidth) / layout.pageHeight + "px)",
                      } as CSSProperties
                    }
                  >
                    {layout.cells.map(({ x, y }, index) => (
                      <span
                        key={index}
                        style={{
                          left: (x / layout.pageWidth) * 100 + "%",
                          top: (y / layout.pageHeight) * 100 + "%",
                          width: (layout.width / layout.pageWidth) * 100 + "%",
                          height: (layout.height / layout.pageHeight) * 100 + "%",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <strong>
                  {layout.cells.length} × {layout.width.toFixed(2)} by {layout.height.toFixed(2)} mm
                </strong>
                {isRenderedQrCode(code) && (
                  <small>
                    {(layout.width / code.metadata.totalModules).toFixed(3)} mm per module ·{" "}
                    {code.metadata.quietZoneModules} clear modules per side
                  </small>
                )}
                <small>
                  Target at {settings.dpi} DPI · {layout.pixelWidth} × {layout.pixelHeight} px
                </small>
                <small>
                  {pixels
                    ? "Embedded PNG · " +
                      pixels.width +
                      " × " +
                      pixels.height +
                      " px. Use SVG for vector artwork."
                    : "Vector QR · Resolution independent."}{" "}
                  {pixels &&
                    (pixels.width < layout.pixelWidth || pixels.height < layout.pixelHeight) &&
                    "Below target resolution. Reduce the print size. "}
                  Print at actual size and test a proof.
                </small>
              </>
            )}
            <button
              className="button button--primary"
              disabled={busy || typeof layout === "string"}
              onClick={() => void save()}
            >
              {busy ? "Preparing PDF…" : "Download PDF"}
            </button>
            {error && <p role="alert">{error}</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}
