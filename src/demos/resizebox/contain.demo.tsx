"use client";

import { ResizeBox } from "@/components/ui/resizeBox/resizeBox.components";

export default function Demo() {
  return (
    <div className="relative h-72 overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50">
      {/* containment="parent": it can grow only as far as the parent's edges. Use "viewport" for the window. */}
      <ResizeBox
        containment="parent"
        defaultSize={{ width: 200, height: 120 }}
        minSize={{ width: 164, height: 64 }}
        handles="all"
        className="absolute bottom-6 right-6 top-auto rounded-lg border border-zinc-300 bg-white shadow-sm"
        showSize
      >
        <p className="p-3 text-xs text-zinc-500">Anchored bottom-right, so the north-west handles work too.</p>
      </ResizeBox>
    </div>
  );
}
