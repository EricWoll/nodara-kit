"use client";

import { ResizeBox } from "@/components/ui/resizeBox/resizeBox.components";

export default function Demo() {
  return (
    <div className="h-72">
      <ResizeBox
        defaultSize={{ width: 320, height: 160 }}
        // Numbers are px. Strings take px, %, rem, em, vw and vh.
        minSize={{ width: "10rem", height: 120 }}
        maxSize={{ width: "100%", height: 260 }}
        // Round to a 20px grid. The grid never lets it past a limit.
        snap={20}
        showSize
        className="rounded-lg border border-zinc-300 bg-white"
      >
        <p className="p-4 text-sm text-zinc-600">
          At least 10rem × 96px, at most the container wide and 260px tall, in
          steps of 20px.
        </p>
      </ResizeBox>
    </div>
  );
}
