"use client";

import { PanelLeft } from "lucide-react";

import { Resizable, useResizablePanel } from "@/components/ui/resizable/resizable.components";

function Rail() {
  const { collapsed, toggle } = useResizablePanel();
  return (
    <div className="p-2">
      <button onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="grid size-8 place-items-center rounded-md hover:bg-zinc-200">
        <PanelLeft className="size-4" />
      </button>
      {/* A rail is not inert: its button stays reachable. */}
      <p className="mt-2 overflow-hidden whitespace-nowrap text-sm text-zinc-600">{collapsed ? "" : "Projects, Inbox, Settings"}</p>
    </div>
  );
}

export default function Demo() {
  return (
    <Resizable className="h-48 rounded-lg border border-zinc-300 bg-white">
      {/*
        collapsible: dragging past halfway between the minimum and the collapsed
        size snaps it shut, dragging back past that opens it at its minimum.
        collapsedSize: what "shut" means: here a 56px icon rail.
      */}
      <Resizable.Panel defaultSize="220px" minSize="160px" maxSize="40%" collapsible collapsedSize="56px" className="bg-zinc-50">
        <Rail />
      </Resizable.Panel>
      {/* doubleClick="toggle" makes a double-click open or close the neighbouring panel. */}
      <Resizable.Handle doubleClick="toggle" withGrip />
      <Resizable.Panel>
        <p className="p-4 text-sm text-zinc-600">Double-click the handle, press Enter on it, or drag the sidebar narrow.</p>
      </Resizable.Panel>
    </Resizable>
  );
}
