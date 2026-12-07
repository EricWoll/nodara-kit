"use client";

import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

export default function Demo() {
  const [locked, setLocked] = useState(true);

  return (
    <div className="w-full max-w-md space-y-3">
      <Collapsible disabled={locked} className="rounded-md border border-zinc-200 bg-white">
        <CollapsibleTrigger className="w-full rounded-md px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 data-disabled:text-zinc-400">
          Advanced settings
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-3 text-zinc-600">Only people with the right plan get this far.</CollapsibleContent>
      </Collapsible>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
        Locked
      </label>
    </div>
  );
}
