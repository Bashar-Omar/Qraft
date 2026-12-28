import { useRef, type ReactNode } from "react";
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
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="preview-block" id={id}>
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
      <div className="preview-stage" aria-busy={status === "waiting"}>
        {children}
      </div>
      <dialog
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
