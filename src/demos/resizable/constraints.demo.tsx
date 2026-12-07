"use client";

import { useState } from "react";

import { Resizable } from "@/components/ui/resizable/resizable.components";

export default function Demo() {
  const [keep, setKeep] = useState(true);
  const [width, setWidth] = useState(100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-3">
          Container width
          <input type="range" min={50} max={100} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-40 cursor-pointer" />
          <span className="tabular-nums text-zinc-500">{width}%</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
          <code className="text-xs">keepPixelSize</code> on the sidebar
        </label>
      </div>

      <div style={{ width: `${width}%` }}>
        <Resizable className="h-48 rounded-lg border border-zinc-300 bg-white">
          {/* Limits in px, rem or %. A pixel limit holds even as the container shrinks. */}
          <Resizable.Panel id="side" defaultSize="240px" minSize="12rem" maxSize="70%" keepPixelSize={keep} className="bg-zinc-50">
            <p className="p-3 text-sm">
              <b>min 12rem</b>, <b>max 70%</b>.
              <br />
              {keep ? "Stays 240px when the container changes." : "Keeps its share when the container changes."}
            </p>
          </Resizable.Panel>
          <Resizable.Handle withGrip />
          <Resizable.Panel minSize="120px">
            <p className="p-3 text-sm">
              <b>min 120px</b>.
            </p>
          </Resizable.Panel>
        </Resizable>
      </div>
    </div>
  );
}
