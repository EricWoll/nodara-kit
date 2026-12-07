"use client";

import { useElementSize } from "@/hooks/useResizeObserver.hooks";

export default function Demo() {
  // Only the width matters here, so a change in height never re-renders.
  const { ref, width } = useElementSize({ axis: "width" });
  const compact = width < 320;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-quiet">Drag the corner. Under 320px it switches layout.</p>

      {/* The box itself, not the window, decides what to show. */}
      <div
        ref={ref}
        className="h-32 min-w-48 max-w-full resize-x overflow-auto rounded-md border border-rule bg-white p-4 text-sm"
        style={{ width: 400 }}
      >
        {compact ? (
          <div className="flex h-full flex-col justify-between">
            <strong>Compact</strong>
            <span className="tabular-nums text-quiet">{width}px</span>
          </div>
        ) : (
          <div className="flex h-full items-center justify-between gap-4">
            <div>
              <strong>Full layout</strong>
              <p className="text-quiet">There is room for the description, too.</p>
            </div>
            <span className="tabular-nums text-quiet">{width}px</span>
          </div>
        )}
      </div>
    </div>
  );
}
