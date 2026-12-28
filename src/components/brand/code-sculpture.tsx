"use client";

import Image from "next/image";
import { Layers, Layers2 } from "lucide-react";
import { useState, type PointerEvent } from "react";

export function CodeSculpture() {
  const [assembled, setAssembled] = useState(false);

  // CSS interpolates a small offset per plate. Only pointer input needs JS.
  function follow(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const style = event.currentTarget.style;
    style.setProperty("--dx", ((event.clientX - left) / width - 0.5) * 30 + "px");
    style.setProperty("--dy", ((event.clientY - top) / height - 0.5) * 22 + "px");
  }
  return (
    <button
      className="sculpture"
      onPointerMove={follow}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty("--dx");
        currentTarget.style.removeProperty("--dy");
      }}
      type="button"
      onClick={() => setAssembled(!assembled)}
      data-assembled={assembled}
    >
      <span className="assembly" aria-hidden="true">
        {["base", "prism", "crown"].map((part) => (
          <Image
            key={part}
            className={part}
            alt=""
            src={"/brand/" + part + ".webp"}
            unoptimized
            width={1120}
            height={896}
            loading="eager"
            fetchPriority={part === "crown" ? "high" : "auto"}
          />
        ))}
      </span>
      <span className="stack-action">
        {assembled ? <Layers2 size={16} /> : <Layers size={16} />}
        {assembled ? "Separate layers" : "Stack layers"}
      </span>
    </button>
  );
}
