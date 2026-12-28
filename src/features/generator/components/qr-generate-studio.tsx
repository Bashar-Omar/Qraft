"use client";
import { PayloadIcon } from "./payload-icon";
import { PreviewStage } from "./preview-stage";

import { useEffect, useMemo, useRef, useState } from "react";

import { prepareQrLogo } from "@/application/assets/prepare-qr-logo";
import { inspectPayload } from "@/application/inspect/inspect-payload";
import { exportQraftProject } from "@/application/project/export-qraft-project";
import {
  importQraftProject,
  type ImportedBarcodeProject,
  type ImportedQraftProjectLogo,
  type ImportedQrProject,
} from "@/application/project/import-qraft-project";
import type { GeneratedCode } from "@/application/generate/generate-code";
import { exportCode, generateCode, selfTestQr } from "@/composition/core-qr";
import {
  CodeRenderError,
  type QrErrorCorrectionLevel,
  type QrLogoRenderAsset,
} from "@/core/code/render";
import { DEFAULT_QR_DESIGN, type QraftQrDesign } from "@/core/design/qr-design";
import { DEFAULT_QR_LOGO_CONFIG, type QraftQrLogoConfig } from "@/core/design/qr-logo";
import { QrLogoFileValidationError } from "@/core/design/qr-logo-file";
import { payloadRegistry } from "@/core/payload/payload-registry";
import { evaluateQrQuality } from "@/core/quality/evaluate-qr-quality";
import type { QrSelfTestResult } from "@/core/quality/self-test";
import { PayloadValidationError, type PayloadId, type PayloadIssue } from "@/core/payload/payload";
import {
  QualityAssistant,
  type QualitySelfTestState,
} from "@/features/generator/components/quality-assistant";
import { QrDesignPanel } from "@/features/generator/components/qr-design-panel";
import { QrLogoPanel, type QrLogoPanelAsset } from "@/features/generator/components/qr-logo-panel";
import { QrPreview } from "@/features/generator/components/qr-preview";
import { getPayloadEditorRegistration } from "@/features/generator/components/payload-editor-registry";
import { PayloadInspector } from "@/features/generator/components/payload-inspector";
import {
  ExportProjectPanel,
  type ExportBusyState,
} from "@/features/generator/components/export-project-panel";
import { MobileExport } from "./mobile-export";
import { downloadArtifact } from "@/features/generator/lib/download";
import {
  DEFAULT_RASTER_PIXEL_SIZE,
  resolveRasterDimensions,
  type RasterPixelSize,
} from "@/core/export/raster";

const ECC_OPTIONS: readonly Readonly<{
  id: QrErrorCorrectionLevel;
  label: string;
  recovery: string;
}>[] = [
  { id: "L", label: "Low", recovery: "~7%" },
  { id: "M", label: "Medium", recovery: "~15%" },
  { id: "Q", label: "Quartile", recovery: "~25%" },
  { id: "H", label: "High", recovery: "~30%" },
];

function createInitialDrafts(
  definitions: ReturnType<typeof payloadRegistry.list>,
): Record<PayloadId, unknown> {
  return Object.fromEntries(
    definitions.map((definition) => [definition.id, definition.createInitialInput()]),
  ) as Record<PayloadId, unknown>;
}

type GenerationState =
  | Readonly<{ status: "ready"; requestKey: string; value: GeneratedCode }>
  | Readonly<{
      status: "error";
      requestKey: string;
      message: string;
      issues?: readonly PayloadIssue[];
    }>
  | Readonly<{ status: "waiting" }>;

type SelectedLogo = Readonly<{
  renderAsset: QrLogoRenderAsset;
  panelAsset: QrLogoPanelAsset;
  blob: Blob;
}>;

type SelfTestGenerationState =
  | Readonly<{ status: "idle" }>
  | Readonly<{ status: "running"; requestKey: string }>
  | Readonly<{ status: "complete"; requestKey: string; result: QrSelfTestResult }>;

function createImportedSelectedLogo(
  importedLogo: ImportedQraftProjectLogo,
  id: string,
): SelectedLogo {
  return {
    blob: importedLogo.blob,
    renderAsset: {
      id,
      uri: importedLogo.renderUri,
      width: importedLogo.width,
      height: importedLogo.height,
    },
    panelAsset: {
      name: importedLogo.name,
      sourceWidth: importedLogo.width,
      sourceHeight: importedLogo.height,
      normalizedDimension: importedLogo.width,
    },
  };
}

function toGenerationError(
  error: unknown,
): Readonly<{ message: string; issues?: readonly PayloadIssue[] }> {
  if (error instanceof PayloadValidationError) {
    return {
      message: error.message,
      issues: error.issues,
    };
  }

  if (error instanceof CodeRenderError) {
    return { message: error.message };
  }

  return { message: "Qraft could not generate this QR code." };
}

type QrGenerateStudioProps = Readonly<{
  initialType?: string | null;
  scanned?: string;
  initialDesign?: QraftQrDesign;
  initialProject?: ImportedQrProject | null;
  onOpenBarcodeProject(project: ImportedBarcodeProject): void;
}>;

export function QrGenerateStudio({
  initialType,
  scanned,
  initialDesign,
  initialProject,
  onOpenBarcodeProject,
}: QrGenerateStudioProps) {
  const definitions = useMemo(() => payloadRegistry.list(), []);
  const [payloadId, setPayloadId] = useState<PayloadId>(
    () =>
      initialProject?.payloadId ?? definitions.find((item) => item.id === initialType)?.id ?? "url",
  );
  const [drafts, setDrafts] = useState<Record<PayloadId, unknown>>(() => ({
    ...createInitialDrafts(definitions),
    ...(scanned ? { raw: { value: scanned } } : {}),
    ...(initialProject ? { [initialProject.payloadId]: initialProject.input } : {}),
  }));
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState<QrErrorCorrectionLevel>(
    initialProject?.errorCorrectionLevel ?? "M",
  );
  const [design, setDesign] = useState<QraftQrDesign>(
    initialProject?.design ?? initialDesign ?? DEFAULT_QR_DESIGN,
  );
  const [logo, setLogo] = useState<SelectedLogo | null>(() =>
    initialProject?.logo
      ? createImportedSelectedLogo(
          initialProject.logo,
          `project-logo-initial-${initialProject.logo.blob.size}`,
        )
      : null,
  );
  const [logoPreparing, setLogoPreparing] = useState(false);
  const [logoIssue, setLogoIssue] = useState<string | null>(null);
  const [generation, setGeneration] = useState<GenerationState>({ status: "waiting" });
  const [rasterPixelSize, setRasterPixelSize] = useState<RasterPixelSize>(
    initialProject?.rasterPixelSize ?? DEFAULT_RASTER_PIXEL_SIZE,
  );
  const [exporting, setExporting] = useState<ExportBusyState>(null);
  const [exportIssue, setExportIssue] = useState<string | null>(null);
  const [projectNotice, setProjectNotice] = useState<string | null>(
    initialProject ? "Opened QR project locally as schema v2." : null,
  );
  const [selfTest, setSelfTest] = useState<SelfTestGenerationState>({ status: "idle" });
  const selfTestAttempt = useRef(0);
  const logoPrepareAttempt = useRef(0);
  const logoObjectUrl = useRef<string | null>(null);
  const currentDraft = drafts[payloadId];
  const editorRegistration = getPayloadEditorRegistration(payloadId);
  const PayloadEditor = editorRegistration.component;
  const requestKey = useMemo(
    () =>
      JSON.stringify([
        payloadId,
        currentDraft,
        errorCorrectionLevel,
        design,
        logo?.renderAsset.id ?? null,
      ]),
    [currentDraft, design, errorCorrectionLevel, logo, payloadId],
  );

  useEffect(() => {
    return () => {
      logoPrepareAttempt.current += 1;
      if (logoObjectUrl.current) {
        URL.revokeObjectURL(logoObjectUrl.current);
        logoObjectUrl.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    const timer = window.setTimeout(() => {
      void generateCode({
        payloadId,
        input: currentDraft,
        errorCorrectionLevel,
        design,
        logoAsset: logo?.renderAsset,
      })
        .then((value) => {
          if (active) {
            setGeneration({ status: "ready", requestKey, value });
          }
        })
        .catch((error: unknown) => {
          if (active) {
            const details = toGenerationError(error);
            setGeneration({ status: "error", requestKey, ...details });
          }
        });
    }, 80);
    return () => {
      window.clearTimeout(timer);
      active = false;
    };
  }, [currentDraft, design, errorCorrectionLevel, logo, payloadId, requestKey]);

  const selectPayload = (nextPayloadId: PayloadId) => {
    setPayloadId(nextPayloadId);
  };

  const updateDraft = (value: unknown) => {
    setDrafts((current) => ({
      ...current,
      [payloadId]: value,
    }));
  };

  const chooseLogo = async (file: File) => {
    const attempt = logoPrepareAttempt.current + 1;
    logoPrepareAttempt.current = attempt;
    setLogoPreparing(true);
    setLogoIssue(null);

    try {
      const prepared = await prepareQrLogo(file);

      if (logoPrepareAttempt.current !== attempt) {
        return;
      }

      const uri = URL.createObjectURL(prepared.blob);
      const previousUri = logoObjectUrl.current;
      logoObjectUrl.current = uri;

      setLogo({
        blob: prepared.blob,
        renderAsset: {
          id: `logo-${attempt}-${prepared.blob.size}`,
          uri,
          width: prepared.normalizedDimension,
          height: prepared.normalizedDimension,
        },
        panelAsset: {
          name: file.name || "Local logo",
          sourceWidth: prepared.source.width,
          sourceHeight: prepared.source.height,
          normalizedDimension: prepared.normalizedDimension,
        },
      });
      setDesign((current) => ({
        ...current,
        logo: current.logo ?? DEFAULT_QR_LOGO_CONFIG,
      }));

      if (previousUri) {
        URL.revokeObjectURL(previousUri);
      }
    } catch (error) {
      if (logoPrepareAttempt.current === attempt) {
        setLogoIssue(
          error instanceof QrLogoFileValidationError
            ? error.message
            : "Qraft could not prepare this logo image.",
        );
      }
    } finally {
      if (logoPrepareAttempt.current === attempt) {
        setLogoPreparing(false);
      }
    }
  };

  const updateLogoConfig = (config: QraftQrLogoConfig) => {
    setDesign((current) => ({ ...current, logo: config }));
  };

  const applyConservativeLogoSettings = () => {
    setDesign((current) => ({ ...current, logo: DEFAULT_QR_LOGO_CONFIG }));
    setErrorCorrectionLevel("Q");
  };

  const removeLogo = () => {
    logoPrepareAttempt.current += 1;
    setLogoPreparing(false);
    setLogoIssue(null);

    if (logoObjectUrl.current) {
      URL.revokeObjectURL(logoObjectUrl.current);
      logoObjectUrl.current = null;
    }

    setLogo(null);
    setDesign((current) => ({ ...current, logo: undefined }));
  };

  const currentGeneration: GenerationState =
    generation.status === "waiting" || generation.requestKey === requestKey
      ? generation
      : { status: "waiting" };

  const qualityAssessment =
    currentGeneration.status === "ready"
      ? evaluateQrQuality({
          design: currentGeneration.value.design,
          metadata: currentGeneration.value.rendered.metadata,
        })
      : null;

  const currentSelfTest: QualitySelfTestState =
    selfTest.status === "idle" || selfTest.requestKey === requestKey
      ? selfTest.status === "complete"
        ? { status: "complete", result: selfTest.result }
        : selfTest.status === "running"
          ? { status: "running" }
          : { status: "idle" }
      : { status: "idle" };

  const runSelfTest = async () => {
    if (currentGeneration.status !== "ready") {
      return;
    }

    const selfTestRequestKey = requestKey;
    const attempt = selfTestAttempt.current + 1;
    selfTestAttempt.current = attempt;
    setSelfTest({ status: "running", requestKey: selfTestRequestKey });

    const result = await selfTestQr({
      rendered: currentGeneration.value.rendered,
      design: currentGeneration.value.design,
      expectedPayload: currentGeneration.value.payload,
    });

    if (selfTestAttempt.current === attempt) {
      setSelfTest({ status: "complete", requestKey: selfTestRequestKey, result });
    }
  };

  const download = async (format: "svg" | "png" | "jpeg" | "webp") => {
    if (currentGeneration.status !== "ready") {
      return;
    }

    setExporting(format);
    setExportIssue(null);
    setProjectNotice(null);

    try {
      const artifact = await exportCode(
        currentGeneration.value.rendered,
        format,
        `qraft-${currentGeneration.value.definition.id}`,
        { pixelSize: rasterPixelSize },
      );
      downloadArtifact(artifact);
    } catch (error) {
      setExportIssue(
        error instanceof Error
          ? error.message
          : `Qraft could not prepare the ${format.toUpperCase()} download.`,
      );
    } finally {
      setExporting(null);
    }
  };

  const saveProject = async () => {
    setExporting("project");
    setExportIssue(null);
    setProjectNotice(null);

    try {
      const artifact = await exportQraftProject({
        mode: "qr",
        payloadId,
        input: currentDraft,
        errorCorrectionLevel,
        design,
        rasterPixelSize,
        ...(logo
          ? {
              logo: {
                blob: logo.blob,
                name: logo.panelAsset.name,
                width: logo.renderAsset.width,
                height: logo.renderAsset.height,
              },
            }
          : {}),
      });
      downloadArtifact(artifact);
      setProjectNotice("Portable project saved locally as schema v2.");
    } catch (error) {
      setExportIssue(error instanceof Error ? error.message : "Qraft could not save this project.");
    } finally {
      setExporting(null);
    }
  };

  const openProject = async (file: File) => {
    const attempt = logoPrepareAttempt.current + 1;
    logoPrepareAttempt.current = attempt;
    setExporting("import");
    setExportIssue(null);
    setProjectNotice(null);

    try {
      const imported = await importQraftProject(file);

      if (logoPrepareAttempt.current !== attempt) {
        return;
      }
      if (imported.mode === "barcode") {
        onOpenBarcodeProject(imported);
        return;
      }

      const previousUri = logoObjectUrl.current;
      logoObjectUrl.current = null;
      const nextLogo = imported.logo
        ? createImportedSelectedLogo(
            imported.logo,
            `project-logo-${attempt}-${imported.logo.blob.size}`,
          )
        : null;

      setPayloadId(imported.payloadId);
      setDrafts((current) => ({ ...current, [imported.payloadId]: imported.input }));
      setErrorCorrectionLevel(imported.errorCorrectionLevel);
      setDesign(imported.design);
      setRasterPixelSize(imported.rasterPixelSize);
      setLogo(nextLogo);
      setLogoIssue(null);

      if (previousUri) {
        URL.revokeObjectURL(previousUri);
      }

      setProjectNotice(`Opened ${file.name || "Qraft project"} locally.`);
    } catch (error) {
      setExportIssue(error instanceof Error ? error.message : "Qraft could not open this project.");
    } finally {
      if (logoPrepareAttempt.current === attempt) {
        setExporting(null);
      }
    }
  };

  const fieldIssues = currentGeneration.status === "error" ? currentGeneration.issues : undefined;
  const payloadNotice =
    currentGeneration.status === "ready"
      ? (editorRegistration.getNotice?.(currentGeneration.value.parsedData) ?? null)
      : null;
  const actualRasterDimensions =
    currentGeneration.status === "ready"
      ? resolveRasterDimensions(currentGeneration.value.rendered, rasterPixelSize)
      : undefined;
  const payloadInspection =
    currentGeneration.status === "ready"
      ? inspectPayload(currentGeneration.value.payload, {
          preferredPayloadId: currentGeneration.value.definition.id,
        })
      : null;

  return (
    <div className="studio-shell">
      <aside className="studio-pane studio-pane--types">
        <h2>Content type</h2>
        <div className="type-list studio-mobile-types" aria-label="Payload type">
          {definitions.map((definition) => (
            <button
              aria-pressed={payloadId === definition.id}
              className="type-row"
              key={definition.id}
              onClick={() => selectPayload(definition.id)}
              type="button"
              title={definition.description}
            >
              <PayloadIcon id={definition.id} />
              {definition.label}
            </button>
          ))}
        </div>
      </aside>
      <div className="studio-center">
        <section className="studio-pane studio-pane--editor">
          <h2>{payloadRegistry.get(payloadId).label} content</h2>
          <div className="studio-editor-stack">
            <PayloadEditor
              issues={fieldIssues}
              onChange={updateDraft}
              renderContext={{ symbology: "qr", qrErrorCorrectionLevel: errorCorrectionLevel }}
              value={currentDraft}
            />

            {payloadNotice ? (
              <div className="studio-inline-note" role="status">
                <span className="mono-label">NORMALIZED</span>
                <p>{payloadNotice}</p>
              </div>
            ) : null}
          </div>
        </section>
        <MobileExport
          anchor="qr-preview"
          disabled={exporting !== null || currentGeneration.status !== "ready"}
          download={() => void download("png")}
        >
          {currentGeneration.status === "ready" ? (
            <span aria-hidden="true">
              <QrPreview rendered={currentGeneration.value.rendered} />
            </span>
          ) : null}
        </MobileExport>
        <div className="studio-pane studio-options">
          <div className="studio-editor-stack">
            <div className="print-reset">
              <button
                type="button"
                className="button button--secondary"
                onClick={() => {
                  removeLogo();
                  setDesign(DEFAULT_QR_DESIGN);
                  if (errorCorrectionLevel === "L") setErrorCorrectionLevel("M");
                }}
              >
                Apply print-safe design
              </button>
              <small>
                Restores black on white, square modules and a four-module border. Removes the logo.
              </small>
            </div>
            <QrDesignPanel onChange={setDesign} value={design} />

            <QrLogoPanel
              asset={logo?.panelAsset ?? null}
              config={design.logo}
              errorCorrectionLevel={errorCorrectionLevel}
              issue={logoIssue}
              onApplyConservative={applyConservativeLogoSettings}
              onChangeConfig={updateLogoConfig}
              onChooseFile={(file) => void chooseLogo(file)}
              onRemove={removeLogo}
              preparing={logoPreparing}
            />

            <fieldset className="ecc-control">
              <legend>Error correction</legend>
              <div className="ecc-grid">
                {ECC_OPTIONS.map((option) => (
                  <button
                    aria-pressed={errorCorrectionLevel === option.id}
                    className={errorCorrectionLevel === option.id ? "is-active" : ""}
                    key={option.id}
                    onClick={() => setErrorCorrectionLevel(option.id)}
                    type="button"
                  >
                    <span>{option.id}</span>
                    <strong>{option.label}</strong>
                    <small>{option.recovery}</small>
                  </button>
                ))}
              </div>
              <p>
                Medium is the safe default. Higher recovery increases symbol density for the same
                payload.
              </p>
            </fieldset>
          </div>
        </div>
        <div className="studio-diagnostics">
          {currentGeneration.status === "ready" ? (
            <>
              <details className="symbol-info">
                <summary>Code specifications</summary>
                <div className="preview-meta">
                  <span>FORMAT</span>
                  <strong>
                    {currentGeneration.value.rendered.metadata.rendererId === "designer-qr"
                      ? "QR / DESIGNER"
                      : "QR / STANDARD"}
                  </strong>
                  <span>VERSION</span>
                  <strong>V{currentGeneration.value.rendered.metadata.version}</strong>
                  <span>ECC</span>
                  <strong>{currentGeneration.value.rendered.metadata.errorCorrectionLevel}</strong>
                  <span>QUIET ZONE</span>
                  <strong>
                    {currentGeneration.value.rendered.metadata.quietZoneModules} MODULES
                  </strong>
                  <span>DATA</span>
                  <strong>{currentGeneration.value.rendered.metadata.payloadBytes} BYTES</strong>
                </div>
              </details>
              {qualityAssessment ? (
                <QualityAssistant
                  assessment={qualityAssessment}
                  onRunSelfTest={() => void runSelfTest()}
                  selfTest={currentSelfTest}
                />
              ) : null}

              {payloadInspection ? <PayloadInspector result={payloadInspection} /> : null}
            </>
          ) : null}
        </div>
      </div>
      <aside className="studio-pane studio-pane--preview">
        <PreviewStage id="qr-preview" status={currentGeneration.status}>
          {currentGeneration.status === "ready" ? (
            <QrPreview rendered={currentGeneration.value.rendered} />
          ) : currentGeneration.status === "error" ? (
            <div className="preview-error">
              <span className="mono-label">CHECK CONTENT</span>
              <strong>{currentGeneration.message}</strong>
            </div>
          ) : (
            <div className="preview-pending">Generating…</div>
          )}
        </PreviewStage>
        {qualityAssessment ? (
          <a
            className={"check-link check-link--" + qualityAssessment.status}
            href="#quality-heading"
          >
            {qualityAssessment.status === "good" ? "View quality checks" : "Review design warnings"}{" "}
            <span aria-hidden="true">↓</span>
          </a>
        ) : null}
        <ExportProjectPanel
          code={currentGeneration.status === "ready" ? currentGeneration.value.rendered : undefined}
          actualRasterDimensions={actualRasterDimensions}
          busy={exporting}
          canExport={currentGeneration.status === "ready"}
          exportIssue={exportIssue}
          onChangeRasterPixelSize={setRasterPixelSize}
          onDownload={(format) => void download(format)}
          onOpenProject={(file) => void openProject(file)}
          onSaveProject={() => void saveProject()}
          projectNotice={projectNotice}
          rasterPixelSize={rasterPixelSize}
        />
      </aside>
    </div>
  );
}
