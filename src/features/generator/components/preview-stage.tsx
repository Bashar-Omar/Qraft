import { useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize2, X } from "lucide-react";
export function PreviewStage({
  children,
  status,
  id,
}: {
  children: ReactNode;
  status: "ready" | "waiting" | "error";
  id: string;
}) {
  const [surface, setSurface] = useState("grid");
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if (status === "waiting") return;
    const timer = window.setTimeout(
      () =>
        setAnnouncement(
          status === "ready" ? "Preview ready." : "Preview unavailable. Check your content.",
        ),
      450,
    );
    return () => window.clearTimeout(timer);
  }, [status]);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="preview-block" id={id} data-status={status}>
      <span className="sr-only" role="status">
        {announcement}
      </span>
      <div className="studio-pane__heading">
        <h2>Live preview</h2>
        <button
          aria-label="Enlarge preview"
          type="button"
          disabled={status !== "ready"}
          onClick={() => dialog.current?.showModal()}
        >
          <Maximize2 size={17} />
        </button>
      </div>
      <div className="preview-stage" data-surface={surface} aria-busy={status === "waiting"}>
        {children}
      </div>
      <div className="surface-choice" role="group" aria-label="Preview background">
        {["grid", "light", "dark", "checker"].map((option) => (
          <button
            key={option}
            data-surface={option}
            title={option}
            aria-label={option + " background"}
            type="button"
            aria-pressed={surface === option}
            onClick={() => setSurface(option)}
          />
        ))}
      </div>
      <dialog
        data-surface={surface}
        ref={dialog}
        aria-label="Enlarged preview"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <button aria-label="Close preview" type="button" onClick={() => dialog.current?.close()}>
          <X size={22} />
        </button>
        {children}
      </dialog>
    </div>
  );
}
