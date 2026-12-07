"use client";

import { useState } from "react";
import { AnimatedCursor } from "@/components/ui/typewriter/components/animatedCursor.components";

const CURSORS = ["|", "_", "▍", "█"];

export default function Demo() {
  const [cursor, setCursor] = useState("|");
  const [isBlinking, setBlinking] = useState(true);
  const [isVisible, setVisible] = useState(true);

  return (
    <div className="space-y-4">
      <p className="text-2xl font-medium">
        Hello
        <AnimatedCursor options={{ isBlinking, isVisible, cursor }} />
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          cursor
          <select value={cursor} onChange={(event) => setCursor(event.target.value)} className="rounded-md border border-zinc-300 bg-white px-2 py-1">
            {CURSORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isBlinking} onChange={(event) => setBlinking(event.target.checked)} />
          isBlinking
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isVisible} onChange={(event) => setVisible(event.target.checked)} />
          isVisible
        </label>
      </div>
    </div>
  );
}
