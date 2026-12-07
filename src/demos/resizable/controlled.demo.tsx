"use client";

import { useRef, useState } from "react";

import { Resizable, type ResizableGroupApi, type ResizableLayout } from "@/components/ui/resizable/resizable.components";

const PRESETS: Record<string, ResizableLayout> = {
  "Focus": { nav: 0, main: 70, aside: 30 },
  "Balanced": { nav: 20, main: 55, aside: 25 },
  "Reading": { nav: 15, main: 85, aside: 0 },
};

export default function Demo() {
  // Controlled: you own the layout. The group follows it, and reports every committed change.
  const [layout, setLayout] = useState<ResizableLayout>(PRESETS.Balanced!);
  const api = useRef<ResizableGroupApi>(null);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {Object.entries(PRESETS).map(([name, preset]) => (
          <button key={name} onClick={() => setLayout(preset)} className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50">
            {name}
          </button>
        ))}
        {/* The imperative API needs no state at all. */}
        <button onClick={() => api.current?.resize("main", "500px")} className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50">
          main → 500px
        </button>
        <button onClick={() => api.current?.reset()} className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50">
          reset
        </button>
        <code className="ml-auto text-xs text-zinc-500">{JSON.stringify(Object.fromEntries(Object.entries(layout).map(([k, v]) => [k, Math.round(v)])))}</code>
      </div>

      <Resizable apiRef={api} layout={layout} onLayoutChanged={setLayout} className="h-40 rounded-lg border border-zinc-300 bg-white">
        <Resizable.Panel id="nav" minSize={10} collapsible className="bg-zinc-50"><p className="p-3 text-sm">nav</p></Resizable.Panel>
        <Resizable.Handle withGrip />
        <Resizable.Panel id="main" minSize={25}><p className="p-3 text-sm">main</p></Resizable.Panel>
        <Resizable.Handle withGrip />
        <Resizable.Panel id="aside" minSize={10} collapsible className="bg-zinc-50"><p className="p-3 text-sm">aside</p></Resizable.Panel>
      </Resizable>
    </div>
  );
}
