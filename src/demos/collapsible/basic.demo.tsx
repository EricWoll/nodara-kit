"use client";

import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

export default function Demo() {
  return (
    // `group` on the root lets the icon react to `data-state` without any state of its own.
    <Collapsible className="group w-full max-w-md rounded-md border border-zinc-200 bg-white">
      <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-400">
        How long does shipping take?
        <ChevronDown aria-hidden="true" className="size-4 text-zinc-500 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>

      <CollapsibleContent className="px-4 pb-3 text-zinc-600">
        Two to four working days within the country, five to eight abroad. You get a tracking link as soon as the parcel leaves us.
      </CollapsibleContent>
    </Collapsible>
  );
}
