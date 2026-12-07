"use client";

import { ResizeBox } from "@/components/ui/resizeBox/resizeBox.components";

export default function Demo() {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm text-zinc-500">
          <code>aspectRatio={"{16 / 9}"}</code>: every handle moves both axes and the shape is kept.
        </p>
        <ResizeBox
          defaultSize={{ width: 320, height: 180 }}
          minSize={{ width: 160 }}
          maxSize={{ width: "100%" }}
          aspectRatio={16 / 9}
          showSize
          className="grid place-items-center rounded-lg bg-linear-to-br from-sky-200 to-indigo-300 text-sm font-medium text-indigo-950"
        >
          16 : 9
        </ResizeBox>
      </div>

      <div>
        <p className="mb-2 text-sm text-zinc-500">
          Free by default, but hold <kbd className="rounded border border-zinc-300 px-1 text-xs">Shift</kbd> while dragging a corner to keep the proportions it had.
        </p>
        <ResizeBox
          defaultSize={{ width: 240, height: 140 }}
          minSize={{ width: 100, height: 60 }}
          showSize
          className="grid place-items-center rounded-lg bg-linear-to-br from-amber-200 to-rose-300 text-sm font-medium text-rose-950"
        >
          free
        </ResizeBox>
      </div>
    </div>
  );
}
