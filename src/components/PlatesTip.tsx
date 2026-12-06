"use client";

import { useId, useRef } from "react";
import type { Part } from "@/lib/calc";
import { hoursLabel } from "@/lib/format";
import { partTime } from "@/lib/parts";

/** "3 placas", with each plate's weight and time on hover or tap. */
export function PlatesTip({ parts }: { parts: Part[] }) {
  const id = useId();
  const anchor = `--plates${id.replace(/[^\w-]/g, "")}`;
  const tip = useRef<HTMLSpanElement>(null);
  const show = () => {
    if (!tip.current?.matches(":popover-open")) tip.current?.showPopover();
  };

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        popoverTargetAction="show"
        className="cursor-help underline decoration-dotted underline-offset-2"
        style={{ anchorName: anchor }}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={(e) => e.pointerType === "mouse" && tip.current?.hidePopover()}
      >
        {parts.length} placas
      </button>
      {/* A popover sits above the table's scroll box, which would clip a plain tooltip. */}
      <span
        ref={tip}
        id={id}
        popover="auto"
        role="tooltip"
        className="tip max-w-72 whitespace-normal rounded-md border border-line bg-ticket px-2.5 py-1.5 text-left text-xs text-ink-2 shadow-lg"
        style={{ positionAnchor: anchor }}
      >
        {parts.map((p, i) => (
          <span key={p.id} className="flex justify-between gap-4 py-0.5">
            <span className="min-w-0 truncate">{p.name.trim() || `Placa ${i + 1}`}</span>
            <span className="num shrink-0">
              {Number.isFinite(p.grams) ? p.grams : 0} g, {hoursLabel(partTime(p))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
