"use client";

import { useRef, useState } from "react";
import { useAnchoredPosition } from "@/hooks/useAnchoredPosition.hooks";
import { usePopoverVisibility } from "@/hooks/usePopoverVisibility.hooks";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Shown in the top layer, so the box below can't clip it. When it has gone,
  // focus goes back to the button: the thing a popup owes its opener.
  usePopoverVisibility(panel, open, () => trigger.current?.focus());
  useAnchoredPosition(trigger, panel, { enabled: open, side: "bottom", align: "start" });

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm text-quiet">This box has <code className="font-mono">overflow: hidden</code> and is 64px tall.</p>

      <div className="relative h-16 w-full max-w-sm overflow-hidden rounded-md border border-dashed border-zinc-400 bg-white p-3">
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
        >
          {open ? "Hide" : "Show"} the popup
        </button>

        <div
          ref={panel}
          popover="manual"
          className="m-0 inset-auto w-60 rounded-md border border-rule bg-white p-3 text-sm shadow-lg"
        >
          <p>I am taller than the box, and nothing cuts me off.</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 cursor-pointer rounded border border-rule px-2 py-0.5 text-xs hover:border-zinc-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
