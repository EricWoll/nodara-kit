"use client";

import { Resizable } from "@/components/ui/resizable/resizable.components";

function Pane({ title, children }: { title: string; children?: string }) {
  return (
    <div className="p-4">
      <p className="text-sm font-semibold text-zinc-800">{title}</p>
      <p className="mt-1 text-sm text-zinc-500">{children}</p>
    </div>
  );
}

export default function Demo() {
  return (
    <Resizable className="h-64 rounded-lg border border-zinc-300 bg-white">
      {/* A number is a percentage of the space the panels share. */}
      <Resizable.Panel defaultSize={30} minSize={15} maxSize={50}>
        <Pane title="Sidebar">Between 15% and 50%.</Pane>
      </Resizable.Panel>

      {/* The handle sits between two panels. Drag it, or focus it and use the arrow keys. */}
      <Resizable.Handle withGrip />

      <Resizable.Panel minSize={30}>
        <Pane title="Content">Takes whatever is left, and never less than 30%.</Pane>
      </Resizable.Panel>
    </Resizable>
  );
}
