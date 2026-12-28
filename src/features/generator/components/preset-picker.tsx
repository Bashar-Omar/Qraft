import Image from "next/image";
import { QR_DESIGN_PRESETS, type QrDesignPresetId } from "@/core/design/presets";

export function PresetPicker({
  active,
  onSelect,
}: {
  active?: QrDesignPresetId;
  onSelect: (id: QrDesignPresetId) => void;
}) {
  return (
    <div className="design-presets" role="group" aria-label="Design presets">
      {QR_DESIGN_PRESETS.map((preset) => (
        <button
          className="design-preset"
          key={preset.id}
          type="button"
          aria-pressed={active === preset.id}
          title={preset.description}
          onClick={() => onSelect(preset.id)}
        >
          <Image src={`/samples/${preset.id}.png`} unoptimized alt="" width={60} height={60} />
          {preset.label}
        </button>
      ))}
    </div>
  );
}
