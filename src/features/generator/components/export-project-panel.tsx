import { CopyArtwork } from "./copy-artwork";
import { PrintDialog } from "./print-dialog";
import type { RenderedCode } from "@/core/code/render";
import { Download, FolderOpen, Save } from "lucide-react";
import { useId } from "react";
import type { ChangeEvent } from "react";

import {
  RASTER_PIXEL_SIZES,
  type RasterDimensions,
  type RasterPixelSize,
} from "@/core/export/raster";

export type ExportBusyState = "svg" | "png" | "jpeg" | "webp" | "project" | "import" | null;

type ExportProjectPanelProps = Readonly<{
  code?: RenderedCode;
  busy: ExportBusyState;
  canExport: boolean;
  rasterPixelSize: RasterPixelSize;
  actualRasterDimensions?: RasterDimensions;
  exportIssue: string | null;
  projectNotice: string | null;
  onChangeRasterPixelSize(value: RasterPixelSize): void;
  onDownload(format: "svg" | "png" | "jpeg" | "webp"): void;
  onSaveProject(): void;
  onOpenProject(file: File): void;
}>;

export function ExportProjectPanel({
  code,
  busy,
  canExport,
  rasterPixelSize,
  actualRasterDimensions,
  exportIssue,
  projectNotice,
  onChangeRasterPixelSize,
  onDownload,
  onSaveProject,
  onOpenProject,
}: ExportProjectPanelProps) {
  const chooseProject = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      onOpenProject(file);
    }
  };

  const headingId = useId();
  return (
    <section className="export-studio" aria-labelledby={headingId}>
      <h2 id={headingId}>Export</h2>
      <label className="export-size-field">
        <span>
          <strong>Target size</strong>
          <small>
            {canExport && actualRasterDimensions
              ? `Output  ${actualRasterDimensions.width} × ${actualRasterDimensions.height} px`
              : "Check your content first."}
          </small>
        </span>
        <select
          aria-label="Raster size"
          disabled={busy !== null || !canExport}
          onChange={(event: ChangeEvent<HTMLSelectElement>) =>
            onChangeRasterPixelSize(Number(event.target.value) as RasterPixelSize)
          }
          value={rasterPixelSize}
        >
          {RASTER_PIXEL_SIZES.map((size) => (
            <option key={size} value={size}>
              {size} px
            </option>
          ))}
        </select>
      </label>
      <div className="export-format-grid" aria-label="Download format">
        {(["svg", "png", "jpeg", "webp"] as const).map((format) => (
          <button
            key={format}
            className={format === "svg" ? "button button--primary" : "button button--secondary"}
            disabled={busy !== null || !canExport}
            aria-label={"Download " + format.toUpperCase()}
            onClick={() => onDownload(format)}
            type="button"
          >
            {busy === format ? (
              "…"
            ) : (
              <>
                <Download size={15} aria-hidden />
                {format.toUpperCase()}
              </>
            )}
          </button>
        ))}
      </div>
      {!canExport ? (
        <p className="export-studio__note export-studio__note--attention">
          Check your content to enable downloads. You can still open a saved project locally.
        </p>
      ) : null}
      <small>SVG scales freely. JPEG fills transparent areas with white.</small>
      {code && (
        <CopyArtwork code={code} size={rasterPixelSize} disabled={busy !== null || !canExport} />
      )}
      {code && <PrintDialog code={code} disabled={busy !== null || !canExport} />}
      <div className="project-actions">
        <button
          className="button button--secondary"
          disabled={busy !== null || !canExport}
          onClick={onSaveProject}
          type="button"
        >
          <Save size={16} /> {busy === "project" ? "Saving project…" : "Save .qraft.json"}
        </button>
        <label
          className={
            busy !== null ? "button button--secondary is-disabled" : "button button--secondary"
          }
        >
          <input
            accept=".qraft.json,application/json"
            aria-label="Open Qraft project"
            disabled={busy !== null}
            onChange={chooseProject}
            type="file"
          />
          <FolderOpen size={16} /> {busy === "import" ? "Opening project…" : "Open project"}
        </label>
      </div>
      <small>Project files include your content. Keep them private.</small>{" "}
      {projectNotice ? <p className="project-notice">{projectNotice}</p> : null}
      {exportIssue ? (
        <p className="export-issue" role="alert">
          {exportIssue}
        </p>
      ) : null}
    </section>
  );
}
