"use client";

import { useSearchParams } from "next/navigation";
import { Barcode, QrCode, LockKeyhole } from "lucide-react";
import { QR_DESIGN_PRESETS } from "@/core/design/presets";
import { useCallback, useState } from "react";

import type {
  ImportedBarcodeProject,
  ImportedQrProject,
} from "@/application/project/import-qraft-project";
import { BarcodeGenerateStudio } from "@/features/generator/components/barcode-generate-studio";
import { QrGenerateStudio } from "@/features/generator/components/qr-generate-studio";

type StudioMode = "qr" | "barcode";

export function GenerateStudio({ scanned }: { scanned?: string } = {}) {
  const params = useSearchParams();
  const type = scanned ? "raw" : params.get("type");
  const preset = QR_DESIGN_PRESETS.find((item) => item.id === params.get("preset"));
  const [mode, setMode] = useState<StudioMode>(
    !scanned && params.get("mode") === "barcode" ? "barcode" : "qr",
  );
  const [qrVisited, setQrVisited] = useState(mode === "qr");
  const [barcodeVisited, setBarcodeVisited] = useState(mode === "barcode");
  const [qrSeed, setQrSeed] = useState<ImportedQrProject | null>(null);
  const [barcodeSeed, setBarcodeSeed] = useState<ImportedBarcodeProject | null>(null);
  const [qrRevision, setQrRevision] = useState(0);
  const [barcodeRevision, setBarcodeRevision] = useState(0);

  const openBarcode = useCallback((project?: ImportedBarcodeProject) => {
    setBarcodeVisited(true);
    setMode("barcode");
    if (project) {
      setBarcodeSeed(project);
      setBarcodeRevision((revision) => revision + 1);
    }
  }, []);

  const openQr = useCallback((project?: ImportedQrProject) => {
    setQrVisited(true);
    setMode("qr");
    if (project) {
      setQrSeed(project);
      setQrRevision((revision) => revision + 1);
    }
  }, []);

  return (
    <div className="generate-workspace" data-testid="studio-shell">
      <div className="studio-toolbar">
        <h1>Code studio</h1>
        <div
          className="studio-mode-switch"
          role="tablist"
          aria-label="Generate workspace"
          onKeyDown={(e) => {
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            e.preventDefault();
            const target =
              e.key === "Home" || (e.key !== "End" && mode === "barcode") ? "qr" : "barcode";
            document.getElementById(target + "-studio-tab")?.focus();
            if (target === "qr") openQr();
            else openBarcode();
          }}
        >
          {(["qr", "barcode"] as const).map((id) => (
            <button
              key={id}
              aria-controls={id + "-studio-panel"}
              aria-selected={mode === id}
              tabIndex={mode === id ? 0 : -1}
              id={id + "-studio-tab"}
              onClick={() => (id === "qr" ? openQr() : openBarcode())}
              role="tab"
              type="button"
            >
              {id === "qr" ? (
                <>
                  <QrCode size={18} />
                  QR Studio
                </>
              ) : (
                <>
                  <Barcode size={18} />
                  Barcode Studio
                </>
              )}
            </button>
          ))}
        </div>
        <span>
          <LockKeyhole size={15} />
          On this device
        </span>
      </div>
      <div
        aria-labelledby="qr-studio-tab"
        hidden={mode !== "qr"}
        id="qr-studio-panel"
        role="tabpanel"
      >
        {qrVisited && (
          <QrGenerateStudio
            initialType={type}
            scanned={scanned}
            initialDesign={preset?.design}
            initialProject={qrSeed}
            key={`qr-${qrRevision}`}
            onOpenBarcodeProject={openBarcode}
          />
        )}
      </div>

      <div
        aria-labelledby="barcode-studio-tab"
        hidden={mode !== "barcode"}
        id="barcode-studio-panel"
        role="tabpanel"
      >
        {barcodeVisited ? (
          <BarcodeGenerateStudio
            initialProject={barcodeSeed}
            key={`barcode-${barcodeRevision}`}
            onOpenQrProject={openQr}
          />
        ) : null}
      </div>
    </div>
  );
}
