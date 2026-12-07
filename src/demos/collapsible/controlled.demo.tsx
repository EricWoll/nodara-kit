"use client";

import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function Demo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-md space-y-3">
      <Collapsible open={open} onOpenChange={setOpen} className="rounded-md border border-zinc-200 bg-white">
        <CollapsibleTrigger className="w-full rounded-md px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-400">
          Order #4821
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-3 text-zinc-600">Two items, shipped on Tuesday.</CollapsibleContent>
      </Collapsible>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} onClick={() => setOpen(true)} disabled={open}>
          Open
        </button>
        <button type="button" className={BTN} onClick={() => setOpen(false)} disabled={!open}>
          Close
        </button>
        <span className="text-sm text-zinc-600">
          open: <code className="rounded bg-white px-1">{String(open)}</code>
        </span>
      </div>
    </div>
  );
}
