"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { type QrDesignPresetId } from "@/core/design/presets";
import { PresetPicker } from "@/features/generator/components/preset-picker";
export function StyleDemo() {
  const [preset, select] = useState<QrDesignPresetId>("qraft-mint");
  return (
    <section className="shell spread" id="styles">
      <div className="sample-art">
        <div className="sample-tag">
          <Image
            key={preset}
            src={`/samples/${preset}.png`}
            unoptimized
            alt="Sample QR code for https://example.com"
            width={260}
            height={260}
          />
          <strong>Scan to explore</strong>
        </div>
      </div>
      <div>
        <h2>Find your QR style.</h2>
        <p>
          Try a preset on the same link. Then bring your own colors, logo and content into the
          studio.
        </p>
        <PresetPicker active={preset} onSelect={select} />
        <Link className="button button--primary" href={`/generate?preset=${preset}`}>
          Use this style
        </Link>
      </div>
    </section>
  );
}
