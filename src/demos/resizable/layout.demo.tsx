"use client";

import { Resizable, useResizablePanel } from "@/components/ui/resizable/resizable.components";

function Pane({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="p-3">
      <p className="text-sm font-semibold text-zinc-800">{title}</p>
      {children}
    </div>
  );
}

// A button inside a panel that works on that panel: no ids, no refs.
function TerminalToggle() {
  const { collapsed, toggle } = useResizablePanel();
  return (
    <button onClick={toggle} className="mt-2 rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-50">
      {collapsed ? "Open" : "Close"} terminal
    </button>
  );
}

function EditorToolbar() {
  const { collapsed, toggle } = useResizablePanel("term");
  return (
    <button onClick={toggle} className="mt-2 rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-50">
      {collapsed ? "Show" : "Hide"} terminal (from the editor)
    </button>
  );
}

export default function Demo() {
  return (
    <Resizable className="h-80 rounded-lg border border-zinc-300 bg-white">
      <Resizable.Panel id="files" defaultSize={22} minSize={12} maxSize={40} collapsible className="bg-zinc-50">
        <Pane title="Files" />
      </Resizable.Panel>
      <Resizable.Handle withGrip />
      <Resizable.Panel id="work" minSize={30}>
        {/* Groups nest: this one is vertical, inside a panel of the horizontal one. */}
        <Resizable direction="vertical">
          <Resizable.Panel id="editor" minSize={20}>
            <Pane title="Editor">
              <EditorToolbar />
            </Pane>
          </Resizable.Panel>
          <Resizable.Handle withGrip />
          {/* Drag it small enough and it collapses; Enter on the handle opens it again. */}
          <Resizable.Panel id="term" defaultSize={30} minSize={15} collapsible className="bg-zinc-900 text-zinc-100 [&_p]:text-zinc-100">
            <Pane title="Terminal">
              <TerminalToggle />
            </Pane>
          </Resizable.Panel>
        </Resizable>
      </Resizable.Panel>
    </Resizable>
  );
}
