"use client";
import { useHydrated } from "@/lib/use-hydrated";
import { useState, useEffect, useEffectEvent } from "react";
import dynamic from "next/dynamic";
import { Camera, ImageUp, ScanLine, LockKeyhole } from "lucide-react";
import { inspectPayload } from "@/application/inspect/inspect-payload";
import { PayloadInspector } from "@/features/generator/components/payload-inspector";
import { CameraLight } from "./camera-light";
import { useScanner } from "./use-scanner";
const Studio = dynamic(
  () => import("@/features/generator/components/generate-studio").then((m) => m.GenerateStudio),
  { loading: () => <p>Opening studio…</p> },
);
export function ScanStudio() {
  const ready = useHydrated();
  const { state, devices, device, video, start, upload, reset } = useScanner();
  const [edit, setEdit] = useState(false);
  const active = state.kind === "camera" || state.kind === "starting";
  const result = state.kind === "found" ? state.result : null;
  const inspection = result ? inspectPayload(result.value) : null;
  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    if (edit) return;
    const image = Array.from(event.clipboardData?.files ?? []).find((file) =>
      file.type.startsWith("image/"),
    );
    if (image) {
      event.preventDefault();
      void upload(image);
    }
  });
  useEffect(() => {
    const handle = (event: ClipboardEvent) => onPaste(event);
    document.addEventListener("paste", handle);
    return () => document.removeEventListener("paste", handle);
  }, []);
  if (edit && result)
    return (
      <div className="studio-page">
        <div className="studio-container">
          <button className="button button--secondary" onClick={() => setEdit(false)}>
            Back to scan result
          </button>
          <Studio scanned={result.value} />
        </div>
      </div>
    );
  return (
    <div className="work-page">
      <section className="shell">
        <h1>Scan a code</h1>
        <p className="work-intro">
          Read a QR code or barcode. Review the contents before opening a link.
        </p>
        <div className="work-grid">
          <div className="work-panel">
            <div className="viewfinder" data-active={active}>
              <video muted playsInline ref={video} hidden={!active} aria-label="Camera preview" />
              {!active && <ScanLine size={86} strokeWidth={1} />}
            </div>
            <div className="work-actions">
              {active ? (
                <button className="button button--secondary" onClick={reset}>
                  Stop camera
                </button>
              ) : (
                <button
                  className="button button--primary"
                  disabled={!ready}
                  onClick={() => void start()}
                >
                  <Camera size={18} />
                  Start camera
                </button>
              )}
              {state.kind === "camera" && <CameraLight key={state.track.id} track={state.track} />}
              <label className="button button--secondary file-action">
                <ImageUp size={18} />
                Choose image
                <input
                  disabled={!ready}
                  aria-label="Scan image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void upload(file);
                  }}
                />
              </label>
            </div>
            {state.kind === "camera" && devices.length > 1 && (
              <label className="work-field">
                Camera
                <select value={device} onChange={(e) => void start(e.target.value)}>
                  {devices.map((item, i) => (
                    <option key={item.deviceId} value={item.deviceId}>
                      {item.label || "Camera " + (i + 1)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <small>PNG, JPEG or WebP · Up to 4 MiB · 4096 px per side</small>
          </div>
          <div className="work-panel">
            <h2 aria-live="polite">{result ? result.format : "Scan result"}</h2>
            {state.kind === "error" && <p role="alert">{state.message}</p>}
            {state.kind === "idle" && (
              <p>Choose or paste an image, or start the camera. Keep all four edges in view.</p>
            )}
            {state.kind === "reading" && <p role="status">Reading image…</p>}
            {active && (
              <p role="status">
                {state.kind === "starting" ? "Waiting for camera access…" : "Looking for a code…"}
              </p>
            )}
            {result && (
              <>
                <div className="work-actions">
                  <button className="button button--primary" onClick={() => setEdit(true)}>
                    Create QR from result
                  </button>
                  <button className="button button--secondary" onClick={reset}>
                    Clear result
                  </button>
                </div>
                {inspection ? (
                  <div className="studio-shell scan-inspector">
                    <PayloadInspector result={inspection} />
                  </div>
                ) : (
                  <pre>{result.value}</pre>
                )}
              </>
            )}
            <small className="local-note">
              <LockKeyhole size={15} /> Images and results stay on this device.
            </small>
          </div>
        </div>
      </section>
    </div>
  );
}
