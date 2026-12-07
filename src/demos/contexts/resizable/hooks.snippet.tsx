"use client";

import { Resizable, useResizableGroup, useResizableLayout, useResizablePanel } from "@/components/ui/resizable/resizable.components";

// Inside the group: a toolbar of your own.
function Toolbar() {
  const group = useResizableGroup(); // stable, and never re-renders you
  const sidebar = useResizablePanel("sidebar"); // re-renders only when it collapses or expands
  const layout = useResizableLayout(); // as of the last finished change, not mid-drag

  return (
    <div className="flex gap-2">
      <button type="button" onClick={sidebar.toggle}>
        {sidebar.collapsed ? "Show" : "Hide"} the sidebar
      </button>
      <button type="button" onClick={() => group.resize("sidebar", "20rem")}>
        20rem
      </button>
      <button type="button" onClick={group.reset}>
        Reset ({Math.round(layout.sidebar ?? 0)}%)
      </button>
    </div>
  );
}

export function Workspace() {
  return (
    <Resizable className="h-80">
      <Resizable.Panel id="sidebar" defaultSize={25} minSize={15} collapsible>
        Sidebar
      </Resizable.Panel>
      <Resizable.Handle />
      <Resizable.Panel id="main">
        <Toolbar />
      </Resizable.Panel>
    </Resizable>
  );
}
