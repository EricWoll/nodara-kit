"use client";

import { useState } from "react";

import { Resizable, useResizableLayout } from "@/components/ui/resizable/resizable.components";

function Readout() {
  // Re-renders when a gesture ends, never while dragging.
  const layout = useResizableLayout();
  return (
    <p className="p-3 font-mono text-xs text-zinc-600">
      {Object.entries(layout).map(([id, size]) => `${id}: ${size.toFixed(1)}%`).join("  ·  ")}
    </p>
  );
}

export default function Demo() {
  const [key, setKey] = useState(0);

  return (
    <div className="space-y-3">
      {/* autoSaveId keeps the sizes in localStorage and restores them before the first paint. Reload the page to see it. */}
      <Resizable key={key} autoSaveId="docs-demo" className="h-40 rounded-lg border border-zinc-300 bg-white">
        <Resizable.Panel id="a" defaultSize={25} minSize={10}>
          <Readout />
        </Resizable.Panel>
        <Resizable.Handle withGrip />
        <Resizable.Panel id="b" defaultSize={50} minSize={10}>
          <p className="p-3 text-sm text-zinc-600">Resize me, then reload.</p>
        </Resizable.Panel>
        <Resizable.Handle withGrip />
        <Resizable.Panel id="c" defaultSize={25} minSize={10} />
      </Resizable>
      <div className="flex gap-2 text-sm">
        <button
          className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50"
          onClick={() => {
            try { localStorage.removeItem("resizable:docs-demo"); } catch {}
            setKey((k) => k + 1);
          }}
        >
          Forget the saved sizes
        </button>
      </div>
    </div>
  );
}
