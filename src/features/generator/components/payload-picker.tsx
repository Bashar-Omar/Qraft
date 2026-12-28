import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { PayloadId } from "@/core/payload/payload";
import { PayloadIcon } from "./payload-icon";

type Choice = Readonly<{ id: PayloadId; label: string; description: string }>;

export function PayloadPicker({
  choices,
  selected,
  onSelect,
}: {
  choices: readonly Choice[];
  selected: PayloadId;
  onSelect: (id: PayloadId) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const rail = list.current;
    const active = rail?.querySelector<HTMLButtonElement>("[aria-pressed=true]");
    if (!rail || !active || expanded || rail.scrollWidth <= rail.clientWidth) return;
    const offset = active.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (offset < 0 || offset + active.offsetWidth > rail.clientWidth) {
      rail.scrollLeft += offset - (rail.clientWidth - active.offsetWidth) / 2;
    }
  }, [expanded, selected]);

  return (
    <aside className="studio-pane studio-pane--types payload-picker" data-expanded={expanded}>
      <h2>Content type</h2>
      <div
        ref={list}
        id={id}
        className="type-list studio-mobile-types"
        role="group"
        aria-label="Payload type"
      >
        {choices.map((choice) => (
          <button
            aria-pressed={selected === choice.id}
            className="type-row"
            key={choice.id}
            onClick={() => {
              onSelect(choice.id);
              setExpanded(false);
            }}
            type="button"
            title={choice.description}
          >
            <PayloadIcon id={choice.id} />
            {choice.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="expand-types"
        aria-expanded={expanded}
        aria-controls={id}
        aria-label={expanded ? "Collapse content types" : "Show all content types"}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
    </aside>
  );
}
