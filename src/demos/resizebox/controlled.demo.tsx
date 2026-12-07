"use client";

import { useState } from "react";

import {
  ResizeBox,
  useResizeBox,
  type BoxSize,
} from "@/components/ui/resizeBox/resizeBox.components";

// Inside a ResizeBox, a hook gives you its size and whether it is being resized.
// It updates once per gesture, not per pointer move.
function Status() {
  const { size, resizing, reset } = useResizeBox();
  return (
    <div className="p-3 text-xs text-zinc-600">
      <p>{resizing ? "Resizing…" : "Idle"}</p>
      <p className="font-mono">{JSON.stringify(size)}</p>
      <button
        onClick={reset}
        className="mt-2 rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-50"
      >
        Reset
      </button>
    </div>
  );
}

export default function Demo() {
  const [size, setSize] = useState<BoxSize>({ width: 280, height: 160 });
  const [live, setLive] = useState<BoxSize>(size);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          onClick={() => setSize({ width: 216, height: 120 })}
          className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50"
        >
          Small
        </button>
        <button
          onClick={() => setSize({ width: 480, height: 240 })}
          className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50"
        >
          Large
        </button>
        <code className="ml-auto self-center text-xs text-zinc-500">
          live: {Math.round(live.width ?? 0)} × {Math.round(live.height ?? 0)}
        </code>
      </div>

      <div className="h-64">
        <ResizeBox
          size={size}
          // Fires at most once per frame while dragging: for keeping something else in step.
          onSizeChange={setLive}
          // Fires once when the size is final: that is the one to keep in state.
          onSizeChangeEnd={(next) => {
            setSize(next);
            setLive(next);
          }}
          className="rounded-lg border border-zinc-300 bg-white"
          minSize={{
            height: 90,
            width: 216,
          }}
        >
          <Status />
        </ResizeBox>
      </div>
    </div>
  );
}
