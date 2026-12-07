"use client";

import { ResizeBox, useResizeBox } from "@/components/ui/resizeBox/resizeBox.components";

// Inside the box: a readout and a reset button of your own.
function Controls() {
  // `size` is the committed size: it changes when a gesture ends, not on every pointer move.
  const { size, resizing, getSize, setSize, reset } = useResizeBox();

  return (
    <div className="flex items-center gap-2 text-sm">
      <span>{resizing ? "resizing…" : size ? `${size.width ?? "auto"} × ${size.height ?? "auto"}` : "natural size"}</span>
      <button type="button" onClick={() => setSize({ width: 480, height: 320 })}>
        480 × 320
      </button>
      <button type="button" onClick={() => console.log(getSize())}>
        Measure now
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
    </div>
  );
}

export function Card() {
  return (
    <ResizeBox defaultSize={{ width: 360, height: 240 }}>
      <Controls />
    </ResizeBox>
  );
}
