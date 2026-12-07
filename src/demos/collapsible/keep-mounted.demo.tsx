"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

const TRIGGER = "w-full rounded-md px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-400";

export default function Demo() {
  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
      <Collapsible className="rounded-md border border-zinc-200 bg-white">
        <CollapsibleTrigger className={TRIGGER}>Reply (keeps your draft)</CollapsibleTrigger>
        {/* Hidden, not removed: what you typed is still here when you open it again. */}
        <CollapsibleContent keepMounted className="px-4 pb-3">
          <label htmlFor="collapsible-keep" className="sr-only">Reply</label>
          <textarea id="collapsible-keep" rows={3} placeholder="Type, fold it away, open it again." className="w-full rounded-md border border-zinc-300 p-2" />
        </CollapsibleContent>
      </Collapsible>

      <Collapsible className="rounded-md border border-zinc-200 bg-white">
        <CollapsibleTrigger className={TRIGGER}>Reply (starts fresh)</CollapsibleTrigger>
        {/* Not rendered while closed: it costs nothing until opened, and starts empty each time. */}
        <CollapsibleContent className="px-4 pb-3">
          <label htmlFor="collapsible-fresh" className="sr-only">Reply</label>
          <textarea id="collapsible-fresh" rows={3} placeholder="Type, fold it away, open it again." className="w-full rounded-md border border-zinc-300 p-2" />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
