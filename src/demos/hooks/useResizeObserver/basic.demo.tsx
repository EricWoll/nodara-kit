"use client";

import { useRef } from "react";
import { useResizeObserver } from "@/hooks/useResizeObserver.hooks";

export default function Demo() {
  const readout = useRef<HTMLOutputElement>(null);

  // Nothing is state here, so dragging the corner re-renders nothing: the size
  // goes straight to the DOM. Charts and canvases are redrawn the same way.
  const ref = useResizeObserver<HTMLDivElement>(({ width, height }) => {
    if (!readout.current) return;
    readout.current.value = `${Math.round(width)} × ${Math.round(height)}`;
  });

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-quiet">Drag the corner. The text changes, and React does no work.</p>
      <div
        ref={ref}
        className="grid h-32 w-80 min-w-40 max-w-full resize place-items-center overflow-auto rounded-md border border-rule bg-white"
      >
        <output ref={readout} className="font-mono text-lg tabular-nums" aria-live="off">
          measuring…
        </output>
      </div>
    </div>
  );
}
