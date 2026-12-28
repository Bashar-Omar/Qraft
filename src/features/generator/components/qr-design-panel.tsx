import { Check, Palette } from "lucide-react";
import { PresetPicker } from "./preset-picker";
import type { ChangeEvent } from "react";

import { QR_DESIGN_PRESETS, type QrDesignPresetId } from "@/core/design/presets";
import type {
  QrEyeDotShape,
  QrEyeFrameShape,
  QrHexColor,
  QrLinearGradientPaint,
  QrModuleShape,
  QraftQrDesign,
} from "@/core/design/qr-design";

const MODULE_OPTIONS: readonly Readonly<{ value: QrModuleShape; label: string }>[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "dots", label: "Dots" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
  { value: "extra-rounded", label: "Extra rounded" },
];

const EYE_FRAME_OPTIONS: readonly Readonly<{ value: QrEyeFrameShape; label: string }>[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Dot" },
  { value: "extra-rounded", label: "Extra rounded" },
];

const EYE_DOT_OPTIONS: readonly Readonly<{ value: QrEyeDotShape; label: string }>[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Dot" },
];

const INKS = [
  ["Carbon", "#000000"],
  ["Slate", "#334155"],
  ["Ocean", "#18458f"],
  ["Pine", "#006149"],
  ["Plum", "#673460"],
  ["Garnet", "#972333"],
] as const;

const GRADIENT_ANGLES = [0, 45, 90, 135] as const;

function asHexColor(value: string): QrHexColor {
  return value as QrHexColor;
}

function visualDesign(design: QraftQrDesign): Omit<QraftQrDesign, "logo"> {
  return {
    foreground: design.foreground,
    background: design.background,
    moduleShape: design.moduleShape,
    eyeFrame: design.eyeFrame,
    eyeDot: design.eyeDot,
    quietZoneModules: design.quietZoneModules,
  };
}

function designMatches(left: QraftQrDesign, right: QraftQrDesign): boolean {
  return JSON.stringify(visualDesign(left)) === JSON.stringify(visualDesign(right));
}

type QrDesignPanelProps = Readonly<{
  value: QraftQrDesign;
  onChange(value: QraftQrDesign): void;
}>;

export function QrDesignPanel({ value, onChange }: QrDesignPanelProps) {
  const activePreset = QR_DESIGN_PRESETS.find((preset) => designMatches(preset.design, value));
  const foregroundPrimary =
    value.foreground.kind === "solid" ? value.foreground.color : value.foreground.from;

  const applyPreset = (presetId: QrDesignPresetId) => {
    const preset = QR_DESIGN_PRESETS.find((candidate) => candidate.id === presetId);

    if (preset) {
      onChange({ ...preset.design, ...(value.logo ? { logo: value.logo } : {}) });
    }
  };

  const updateGradient = (patch: Partial<Omit<QrLinearGradientPaint, "kind">>) => {
    if (value.foreground.kind !== "linear-gradient") {
      return;
    }

    onChange({
      ...value,
      foreground: { ...value.foreground, ...patch },
    });
  };

  return (
    <section className="design-panel" aria-labelledby="designer-heading">
      <h2 className="editing-title" id="designer-heading">
        <Palette size={18} />
        Design
      </h2>
      <PresetPicker active={activePreset?.id} onSelect={applyPreset} />
      <fieldset className="design-group">
        <legend>Foreground</legend>
        <div className="design-segmented" aria-label="Foreground paint type">
          <button
            aria-pressed={value.foreground.kind === "solid"}
            className={value.foreground.kind === "solid" ? "is-active" : ""}
            onClick={() =>
              onChange({
                ...value,
                foreground: { kind: "solid", color: foregroundPrimary },
              })
            }
            type="button"
          >
            Solid
          </button>
          <button
            aria-pressed={value.foreground.kind === "linear-gradient"}
            className={value.foreground.kind === "linear-gradient" ? "is-active" : ""}
            onClick={() =>
              onChange({
                ...value,
                foreground:
                  value.foreground.kind === "linear-gradient"
                    ? value.foreground
                    : {
                        kind: "linear-gradient",
                        from: value.foreground.color,
                        to: "#0b6b55",
                        rotationDegrees: 45,
                      },
              })
            }
            type="button"
          >
            Gradient
          </button>
        </div>

        {value.foreground.kind === "solid" ? (
          <div className="ink-controls">
            <label className="design-color-field">
              <span>Module color</span>
              <span className="design-color-control">
                <input
                  aria-label="Module color"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    onChange({
                      ...value,
                      foreground: { kind: "solid", color: asHexColor(event.target.value) },
                    })
                  }
                  type="color"
                  value={value.foreground.color}
                />
                <code>{value.foreground.color.toUpperCase()}</code>
              </span>
            </label>
            <div className="ink-swatches" role="group" aria-label="Ink presets">
              {INKS.map(([title, color]) => (
                <button
                  key={title}
                  type="button"
                  title={title}
                  aria-label={title + " ink"}
                  aria-pressed={foregroundPrimary.toLowerCase() === color}
                  onClick={() => onChange({ ...value, foreground: { kind: "solid", color } })}
                >
                  <span style={{ backgroundColor: color }}>
                    {foregroundPrimary.toLowerCase() === color && <Check size={15} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="design-gradient-grid">
            <label className="design-color-field">
              <span>Gradient start</span>
              <span className="design-color-control">
                <input
                  aria-label="Gradient start color"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateGradient({ from: asHexColor(event.target.value) })
                  }
                  type="color"
                  value={value.foreground.from}
                />
                <code>{value.foreground.from.toUpperCase()}</code>
              </span>
            </label>
            <label className="design-color-field">
              <span>Gradient end</span>
              <span className="design-color-control">
                <input
                  aria-label="Gradient end color"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateGradient({ to: asHexColor(event.target.value) })
                  }
                  type="color"
                  value={value.foreground.to}
                />
                <code>{value.foreground.to.toUpperCase()}</code>
              </span>
            </label>
            <div className="design-angle-field">
              <span>Gradient angle</span>
              <div className="design-angle-options">
                {GRADIENT_ANGLES.map((angle) => (
                  <button
                    aria-pressed={
                      value.foreground.kind === "linear-gradient" &&
                      value.foreground.rotationDegrees === angle
                    }
                    className={
                      value.foreground.kind === "linear-gradient" &&
                      value.foreground.rotationDegrees === angle
                        ? "is-active"
                        : ""
                    }
                    key={angle}
                    onClick={() => updateGradient({ rotationDegrees: angle })}
                    type="button"
                  >
                    {angle}°
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="design-group">
        <legend>Background</legend>
        <label className="design-check-row">
          <span>
            <strong>Transparent background</strong>
          </span>
          <input
            checked={value.background.kind === "transparent"}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              onChange({
                ...value,
                background: event.target.checked
                  ? { kind: "transparent" }
                  : { kind: "solid", color: "#ffffff" },
              })
            }
            type="checkbox"
          />
        </label>

        {value.background.kind === "solid" ? (
          <label className="design-color-field">
            <span>Background color</span>
            <span className="design-color-control">
              <input
                aria-label="Background color"
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  onChange({
                    ...value,
                    background: { kind: "solid", color: asHexColor(event.target.value) },
                  })
                }
                type="color"
                value={value.background.color}
              />
              <code>{value.background.color.toUpperCase()}</code>
            </span>
          </label>
        ) : null}
      </fieldset>

      <div className="design-shape-grid">
        <label>
          <span>Modules</span>
          <select
            aria-label="Module shape"
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onChange({ ...value, moduleShape: event.target.value as QrModuleShape })
            }
            value={value.moduleShape}
          >
            {MODULE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Eye frame</span>
          <select
            aria-label="Eye frame shape"
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onChange({ ...value, eyeFrame: event.target.value as QrEyeFrameShape })
            }
            value={value.eyeFrame}
          >
            {EYE_FRAME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Eye dot</span>
          <select
            aria-label="Eye dot shape"
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onChange({ ...value, eyeDot: event.target.value as QrEyeDotShape })
            }
            value={value.eyeDot}
          >
            {EYE_DOT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="zone-setting">
        Quiet zone · {value.quietZoneModules} modules
        <input
          type="range"
          min={4}
          max={16}
          value={value.quietZoneModules}
          onChange={(e) => onChange({ ...value, quietZoneModules: e.target.valueAsNumber })}
        />
      </label>
    </section>
  );
}
