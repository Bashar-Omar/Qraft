import { useState } from "react";

export function CameraLight({ track }: { track: MediaStreamTrack }) {
  const [on, setOn] = useState(false);
  const [changing, setChanging] = useState(false);
  const [failed, setFailed] = useState(false);
  const supportsTorch = (
    track.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined
  )?.torch;
  if (!supportsTorch) return null;
  async function toggle() {
    setChanging(true);
    try {
      const settings: MediaTrackConstraintSet & { torch: boolean } = { torch: !on };
      await track.applyConstraints({ advanced: [settings] });
      setOn(!on);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setChanging(false);
    }
  }
  return (
    <>
      <button
        className="button button--secondary"
        type="button"
        aria-pressed={on}
        disabled={changing}
        onClick={() => void toggle()}
      >
        Camera light {on ? "on" : "off"}
      </button>
      {failed && (
        <small role="status">The camera could not change the light. Stop it to reset.</small>
      )}
    </>
  );
}
