"use client";

import { ResizeBox } from "@/components/ui/resizeBox/resizeBox.components";
import { useElementSize } from "@/hooks/useResizeObserver.hooks";

// Container queries in JS: lay out by the width of the box, not the window.
function Card() {
  // axis: "width" means a change in height does not re-render.
  const { ref, width } = useElementSize({ axis: "width" });
  const wide = width >= 420;

  return (
    <div ref={ref} className="h-full overflow-hidden p-3">
      {/* Only the direction changes. The square is the same size in both layouts, and shrink-0 keeps it from being squeezed. */}
      <div className={wide ? "flex h-full items-center gap-4" : "flex h-full flex-col justify-center gap-3"}>
        <div className="size-24 shrink-0 rounded-md bg-linear-to-br from-emerald-200 to-teal-300" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">Layout follows the width</p>
          <p className="mt-1 text-sm text-zinc-500">
            {width}px: {wide ? "side by side" : "stacked"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    // The height is fixed and only the east handle is on, so the width is the one thing that changes.
    <ResizeBox
      defaultSize={{ width: 480, height: 200 }}
      minSize={{ width: 200 }}
      maxSize={{ width: "100%" }}
      handles={["e"]}
      className="rounded-lg border border-zinc-300 bg-white"
    >
      <Card />
    </ResizeBox>
  );
}
