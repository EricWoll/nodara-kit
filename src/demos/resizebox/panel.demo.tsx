"use client";

import { ResizeBox } from "@/components/ui/resizeBox/resizeBox.components";

export default function Demo() {
  return (
    <div className="flex h-64 overflow-hidden rounded-lg border border-zinc-300 bg-zinc-50">
      <div className="min-w-0 flex-1 p-4 text-sm text-zinc-600">Main content</div>

      {/*
        A side panel anchored to the right grows to the left. Only the width is
        fixed, so the height stays the container's. "w" and "n" handles grow
        towards the handle, so the box must be anchored on the opposite side.
      */}
      <ResizeBox
        handles={["w"]}
        defaultSize={{ width: 220 }}
        minSize={{ width: 160 }}
        maxSize={{ width: "70%" }}
        showSize
        className="h-full border-l border-zinc-300 bg-white"
      >
        <p className="p-4 text-sm text-zinc-600">Drag my left edge.</p>
      </ResizeBox>
    </div>
  );
}
