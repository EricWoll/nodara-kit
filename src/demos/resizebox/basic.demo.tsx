"use client";

import { ResizeBox } from "@/components/ui/resizeBox/resizeBox.components";

export default function Demo() {
  return (
    <div className="h-72">
      {/* Edges and the corner are handles. Drag them, or Tab to one and use the arrow keys. */}
      <ResizeBox
        defaultSize={{ width: 320, height: 180 }}
        minSize={{ width: 160, height: 124 }}
        // Shows the size in the middle while resizing, without re-rendering anything.
        showSize
        className="rounded-lg border border-zinc-300 bg-white"
      >
        <p className="p-4 text-sm text-zinc-600">
          Drag the right edge, the bottom edge or the corner. Double-click a
          handle to reset.
        </p>
      </ResizeBox>
    </div>
  );
}
