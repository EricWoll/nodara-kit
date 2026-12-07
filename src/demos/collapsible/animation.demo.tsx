"use client";

import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

const OPTIONS = [
  { label: "None", ms: 0 },
  { label: "Quick", ms: 200 },
  { label: "Slow", ms: 800 },
];

export default function Demo() {
  const [duration, setDuration] = useState(200);

  return (
    <div className="w-full max-w-md space-y-3">
      <div role="group" aria-label="Duration" className="flex gap-2">
        {OPTIONS.map((o) => (
          <button
            key={o.ms}
            type="button"
            aria-pressed={duration === o.ms}
            onClick={() => setDuration(o.ms)}
            className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white"
          >
            {o.label}
          </button>
        ))}
      </div>

      <Collapsible className="rounded-md border border-zinc-200 bg-white">
        <CollapsibleTrigger className="w-full rounded-md px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-400">
          Release notes
        </CollapsibleTrigger>
        {/* Padding and a border on the content slide with it, and click again halfway: it turns round from where it is. */}
        <CollapsibleContent duration={duration} className="border-t border-zinc-200 px-4 py-4 text-zinc-600">
          <ul className="list-disc space-y-1 pl-5">
            <li>Faster first paint on slow connections.</li>
            <li>Dark mode follows the system setting.</li>
            <li>Fixed a crash when the cart was empty.</li>
            <li>Exports now keep their column order.</li>
          </ul>
        </CollapsibleContent>
      </Collapsible>

      <p className="text-sm text-zinc-600">With reduced motion turned on in your system settings, there is none, whatever this says.</p>
    </div>
  );
}
