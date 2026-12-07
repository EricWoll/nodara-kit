"use client";

import { useRef, useState } from "react";
import { useAnchoredPosition, type Align, type Side } from "@/hooks/useAnchoredPosition.hooks";
import { usePopoverVisibility } from "@/hooks/usePopoverVisibility.hooks";
import { cn } from "@/lib/tools/cn.tools";

const SIDES: Side[] = ["top", "right", "bottom", "left"];
const ALIGNS: Align[] = ["start", "center", "end"];

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: T[]; value: T; onChange: (next: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1 text-sm">
      <span className="me-1 text-quiet">{label}</span>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "cursor-pointer rounded-md border px-2 py-0.5",
            option === value ? "border-signal bg-signal text-white" : "border-rule bg-white hover:border-zinc-400",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default function Demo() {
  const [open, setOpen] = useState(true);
  const [side, setSide] = useState<Side>("bottom");
  const [align, setAlign] = useState<Align>("center");

  const anchor = useRef<HTMLButtonElement>(null);
  const floating = useRef<HTMLDivElement>(null);

  // The popover attribute puts it in the top layer. The hook only places it.
  usePopoverVisibility(floating, open);
  useAnchoredPosition(anchor, floating, { enabled: open, side, align });

  return (
    <div className="flex flex-col items-center gap-8 py-10">
      <button
        ref={anchor}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="cursor-pointer rounded-md border border-rule bg-white px-4 py-2 text-sm hover:border-zinc-400"
      >
        Anchor
      </button>

      <div
        ref={floating}
        popover="manual"
        className="m-0 inset-auto max-w-[var(--available-width,100vw)] rounded-md border border-rule bg-white p-3 text-sm shadow-lg"
      >
        On the <code className="font-mono">{side}</code>, aligned to the <code className="font-mono">{align}</code>. Scroll the page: it follows.
      </div>

      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
        <Choice label="side" options={SIDES} value={side} onChange={setSide} />
        <Choice label="align" options={ALIGNS} value={align} onChange={setAlign} />
      </div>
    </div>
  );
}
