"use client";

import { Resizable } from "@/components/ui/resizable/resizable.components";

export default function Demo() {
  return (
    <Resizable direction="vertical" className="h-64 rounded-lg border border-zinc-300 bg-white">
      <Resizable.Panel defaultSize={60} minSize={20}>
        <p className="p-3 text-sm text-zinc-600">A vertical group: handles are horizontal bars, and the Up and Down arrows move them.</p>
      </Resizable.Panel>

      {/* asChild: bring your own element. It keeps the separator role, the keyboard and the pointer handling. */}
      <Resizable.Handle asChild>
        <button type="button" className="group relative h-px w-full cursor-row-resize bg-zinc-100 outline-none hover:bg-blue-100 focus-visible:bg-blue-200 data-dragging:bg-blue-200">
          <span className="absolute left-1/2 top-1/2 h-1 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-400 group-hover:bg-blue-500" />
        </button>
      </Resizable.Handle>

      <Resizable.Panel minSize={20} className="bg-zinc-50">
        <p className="p-3 text-sm text-zinc-600">Styling hooks: <code>data-dragging</code>, <code>data-disabled</code>, <code>data-direction</code>.</p>
      </Resizable.Panel>
    </Resizable>
  );
}
