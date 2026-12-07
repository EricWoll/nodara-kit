"use client";

import { useWindowSize } from "@/hooks/useWindowSize.hooks";

/** Re-renders when the width or the height changes. */
function Both() {
  const { width, height } = useWindowSize();

  return (
    <p className="tabular-nums">
      <span className="text-quiet">Whole size</span> {width} × {height}
    </p>
  );
}

/** Re-renders only when the width changes: dragging the window taller or shorter does nothing here. */
function WidthOnly() {
  const width = useWindowSize((size) => size.width);

  return (
    <p className="tabular-nums">
      <span className="text-quiet">Width only</span> {width}
    </p>
  );
}

/** Only when the answer to a question changes, however much the size does. */
function Derived() {
  const narrow = useWindowSize((size) => size.width < 480);

  return (
    <p>
      <span className="text-quiet">Under 480px wide?</span> {narrow ? "yes" : "no"}
    </p>
  );
}

export default function Demo() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-2 rounded-md border border-rule bg-white p-4 text-sm">
      <Both />
      <WidthOnly />
      <Derived />
    </div>
  );
}
