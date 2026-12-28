"use client";
import { FileDrop } from "@/components/file-drop";
import { useHydrated } from "@/lib/use-hydrated";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileSpreadsheet, LockKeyhole } from "lucide-react";
import { batchLayout, type BatchPaper } from "@/application/batch/print-batch";
import type { ValidRow } from "@/application/batch/export-batch";
import {
  fields,
  inferMapping,
  prepareRows,
  isQrType,
  options,
  errorReport,
  type BatchType,
  type CsvTable,
} from "@/core/batch/rows";
import type { QrDesignPresetId } from "@/core/design/presets";
import type { RenderedCode } from "@/core/code/render";
import { printBatch, exportBatch, renderSample, loadTable } from "@/composition/batch";
import { PresetPicker } from "@/features/generator/components/preset-picker";
import { downloadArtifact } from "@/features/generator/lib/download";
import { QrPreview } from "@/features/generator/components/qr-preview";
import { BarcodePreview } from "@/features/generator/components/barcode-preview";
import { isRenderedQrCode } from "@/core/code/render";

const sample =
  "name,url,text,value,ssid,password,security,hidden\r\nmenu,https://example.com/menu,Menu,QRAFT001,Guest,example-only,WPA,false\r\nhours,https://example.com/hours,Hours,QRAFT002,Visitor,,nopass,false\r\n";
function csvDownload(name: string, data: string) {
  downloadArtifact({
    filename: name + ".csv",
    mimeType: "text/csv",
    blob: new Blob([data], { type: "text/csv;charset=utf-8" }),
  });
}
function Sample({
  item,
  type,
  preset,
}: {
  item: ValidRow;
  type: BatchType;
  preset: QrDesignPresetId;
}) {
  const [code, setCode] = useState<RenderedCode | null | undefined>();
  useEffect(() => {
    let active = true;
    void renderSample(item, { type, preset })
      .then((r) => {
        if (active) setCode(r);
      })
      .catch(() => {
        if (active) setCode(null);
      });
    return () => {
      active = false;
    };
  }, [item, preset, type]);
  if (!code)
    return <p>{code === null ? "Preview unavailable. Check this row." : "Rendering sample…"}</p>;
  return isRenderedQrCode(code) ? (
    <QrPreview rendered={code} />
  ) : (
    <BarcodePreview label={code.metadata.symbology} rendered={code} />
  );
}

function BatchEditor({ table, onClear }: { table: CsvTable; onClear: () => void }) {
  const { headers, rows } = table;
  const [type, setType] = useState<BatchType>("url");
  const [mapping, setMapping] = useState(() => inferMapping(headers, "url"));
  const [preset, setPreset] = useState<QrDesignPresetId>("pure-mono");
  const [format, setFormat] = useState<"svg" | "png" | "pdf">("svg");
  const [paper, setPaper] = useState<BatchPaper>("A4");
  const sheet = format === "pdf";
  const [template, setTemplate] = useState("{index}-{type}");
  const [name, setName] = useState(-1);
  const [errorsOnly, filter] = useState(false);
  const [selection, select] = useState(1);
  const [done, progress] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const records = useMemo(
    () => prepareRows(rows, headers.length, type, mapping, template, name),
    [rows, headers, type, mapping, template, name],
  );
  const valid = records.filter((item) => item.valid);
  const perPage = useMemo(() => batchLayout(paper).cells.length, [paper]);
  const pageNumbers = new Map(
    valid.map((item, index) => [item.row, Math.floor(index / perPage) + 1]),
  );
  const errors = records.filter((item) => !item.valid);
  const current = valid.find((item) => item.row === selection) ?? valid[0];
  const busy = done !== null;
  const columnOptions = headers.map((header, index) => (
    <option key={header} value={index}>
      {header}
    </option>
  ));
  async function run() {
    if (controller.current) return;
    const job = new AbortController();
    controller.current = job;
    progress(0);
    setNotice("");
    try {
      const result =
        format === "pdf"
          ? await printBatch(records, { type, preset }, paper, job.signal, progress)
          : await exportBatch(records, { type, preset, format }, job.signal, progress);
      job.signal.throwIfAborted();
      downloadArtifact(result.artifact);
      setNotice(
        (sheet ? "PDF" : "ZIP") +
          " prepared with " +
          result.count +
          " codes. Skipped " +
          result.skipped +
          " rows.",
      );
    } catch (error) {
      setNotice(
        job.signal.aborted
          ? "Export cancelled. No file was saved."
          : error instanceof Error
            ? error.message
            : "Could not prepare this download.",
      );
    } finally {
      controller.current = null;
      progress(null);
    }
  }
  return (
    <div className="work-grid">
      <div className="work-panel">
        <fieldset disabled={busy} onChange={() => setNotice("")}>
          <div className="work-actions">
            <h2>Map columns</h2>
            <button className="text-action" onClick={onClear}>
              Clear CSV
            </button>
          </div>
          <label className="work-field">
            Code type
            <select
              value={type}
              onChange={(event) => {
                const next = options.find((o) => o.id === event.target.value)!.id;
                setType(next);
                setMapping(inferMapping(headers, next));
                filter(false);
                select(1);
              }}
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <div className="column-grid">
            {fields(type).map((key) => (
              <label key={key} className="work-field">
                Column for {key}
                <select
                  value={mapping[key]}
                  onChange={(e) => setMapping({ ...mapping, [key]: Number(e.target.value) })}
                >
                  <option value={-1}>
                    {key === "hidden"
                      ? "Default (false)"
                      : key === "security"
                        ? "Default (WPA)"
                        : "Choose column"}
                  </option>
                  {columnOptions}
                </select>
              </label>
            ))}
          </div>
          {isQrType(type) && (
            <>
              <h3>Style for all rows</h3>
              <PresetPicker
                active={preset}
                onSelect={(p) => {
                  setPreset(p);
                  setNotice("");
                }}
              />
            </>
          )}
          <label className="work-field">
            Export format
            <select
              value={format}
              onChange={(e) =>
                setFormat(
                  e.target.value === "pdf" ? "pdf" : e.target.value === "png" ? "png" : "svg",
                )
              }
            >
              <option value="svg">SVG · vector</option>
              <option value="png">PNG · 1024 px target</option>
              <option value="pdf">PDF · print sheets</option>
            </select>
          </label>
          {sheet ? (
            <>
              <label className="work-field">
                Paper size
                <select
                  value={paper}
                  onChange={(e) => setPaper(e.target.value === "Letter" ? "Letter" : "A4")}
                >
                  <option>A4</option>
                  <option>Letter</option>
                </select>
              </label>
              <small>
                {Math.ceil(valid.length / perPage)}{" "}
                {valid.length <= perPage && valid.length > 0 ? "page" : "pages"} · 3 × 5 per sheet ·
                46 mm cells. Each code keeps its proportions.
              </small>
            </>
          ) : (
            <>
              <label className="work-field">
                Filename template
                <input
                  maxLength={75}
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                />
              </label>
              <small>
                Use {"{index}"}, {"{type}"} or {"{name}"}. Avoid sensitive columns in filenames.
              </small>
              {template.includes("{name}") && (
                <label className="work-field">
                  Filename column
                  <select value={name} onChange={(e) => setName(Number(e.target.value))}>
                    <option value={-1}>Leave blank</option>
                    {columnOptions}
                  </select>
                </label>
              )}
            </>
          )}
        </fieldset>
        {busy ? (
          <>
            <progress aria-label="Batch export" max={valid.length} value={done ?? 0} />
            <button
              className="button button--secondary"
              onClick={() => controller.current?.abort()}
            >
              Cancel export ({done}/{valid.length})
            </button>
          </>
        ) : (
          <button
            className="button button--primary"
            disabled={!valid.length}
            onClick={() => void run()}
          >
            <Download size={17} />
            Download {sheet ? "PDF" : "ZIP"} ({valid.length})
          </button>
        )}
        <small>
          {sheet
            ? "Only valid rows print, in CSV order. Download errors separately. Print at actual size and check a sample."
            : "Only valid rows are included. The ZIP contains a manifest and an error report for skipped rows. Split batches above 48 MiB."}
        </small>
        {notice && <p role="status">{notice}</p>}
      </div>
      <div className="work-panel">
        <h2>Review rows</h2>
        <p>
          {valid.length} ready · {errors.length} invalid
        </p>
        {current && (
          <div className="batch-sample">
            <Sample
              key={JSON.stringify([current.row, type, preset, mapping])}
              item={current}
              type={type}
              preset={preset}
            />
            <small>Sample · Row {current.row}</small>
          </div>
        )}
        <div className="work-actions">
          <label>
            <input
              type="checkbox"
              checked={errorsOnly}
              onChange={(e) => filter(e.target.checked)}
            />{" "}
            Errors only
          </label>
          {!!errors.length && (
            <button
              className="text-action"
              onClick={() => csvDownload("qraft-errors", errorReport(records))}
            >
              Download errors
            </button>
          )}
        </div>
        <div className="row-scroll" tabIndex={0} role="region" aria-label="CSV review">
          <table>
            <thead>
              <tr>
                <th>Row</th>
                <th>{sheet ? "Page" : "File"}</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {(errorsOnly ? errors : records).map((item) => (
                <tr key={item.row}>
                  <td>{item.row}</td>
                  <td>
                    {sheet
                      ? item.valid
                        ? pageNumbers.get(item.row)
                        : "—"
                      : item.base + "." + format}
                  </td>
                  <td>
                    {item.valid ? (
                      <button
                        className="text-action"
                        onClick={() => select(item.row)}
                        aria-pressed={current?.row === item.row}
                      >
                        Preview
                      </button>
                    ) : (
                      item.error
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {errorsOnly && !errors.length && <p>No invalid rows.</p>}
        </div>
      </div>
    </div>
  );
}

export function BatchStudio() {
  const ready = useHydrated();
  const [table, setTable] = useState<CsvTable | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load(file?: File) {
    setMessage("");
    setBusy(true);
    try {
      setTable(await loadTable(file ?? sample));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not read this CSV.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="work-page">
      <section className="shell">
        <h1>Batch codes</h1>
        <p className="work-intro">
          Turn a spreadsheet into a ZIP or printable sheets of QR codes or barcodes.
        </p>
        {table ? (
          <BatchEditor table={table} onClear={() => setTable(null)} />
        ) : (
          <FileDrop
            className="work-panel import-panel"
            disabled={!ready || busy}
            onFile={(file) => void load(file)}
          >
            <div className="paper-stack" aria-hidden="true">
              <FileSpreadsheet size={42} strokeWidth={1.5} />
            </div>
            <h2>{busy ? "Reading spreadsheet…" : "Drop a CSV file here"}</h2>
            <p>
              Use a UTF-8 header and separate columns with commas, semicolons or tabs. Up to 250
              rows, 32 columns and 512 KiB.
            </p>
            <div className="work-actions">
              <label className="button button--primary file-action">
                Choose CSV
                <input
                  type="file"
                  disabled={!ready || busy}
                  accept=".csv,.tsv,text/csv,text/tab-separated-values"
                  aria-label="Choose CSV"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) void load(f);
                  }}
                />
              </label>
              <button
                className="button button--secondary"
                disabled={!ready || busy}
                onClick={() => void load()}
              >
                Try sample data
              </button>
            </div>
            <button
              disabled={!ready}
              className="text-action"
              onClick={() => csvDownload("qraft-template", sample)}
            >
              Download CSV template
            </button>
            {message && <p role="alert">{message}</p>}
            <small className="local-note">
              <LockKeyhole size={15} /> Your spreadsheet stays on this device.
            </small>
          </FileDrop>
        )}
      </section>
    </div>
  );
}
