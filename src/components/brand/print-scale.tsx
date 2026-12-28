"use client";

import { useState } from "react";
import Image from "next/image";
import { defaults, layoutPrint } from "@/core/export/print";

export function PrintScale() {
  const [width, setWidth] = useState(defaults.width);
  const { pixelWidth } = layoutPrint({ width: 1, height: 1 }, { ...defaults, width });
  return (
    <div className="print-scale">
      <div className="scale-canvas" aria-hidden="true">
        <div style={{ width: width * 2.7 }}>
          <Image alt="" src="/samples/pure-mono.png" width={218} height={218} unoptimized />
          <span>{width} mm</span>
        </div>
      </div>
      <label>
        <span>Print width</span>
        <output>
          {pixelWidth} px at {defaults.dpi} DPI
        </output>
        <input
          type="range"
          min={20}
          max={80}
          value={width}
          onChange={(e) => setWidth(e.target.valueAsNumber)}
          aria-label="Print width in millimeters"
          aria-valuetext={width + " millimeters"}
        />
      </label>
      <small>Illustration only. Print at actual size to check the result.</small>
    </div>
  );
}
