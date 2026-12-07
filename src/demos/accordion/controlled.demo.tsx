"use client";

import { useState } from "react";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const ITEMS = ["intro", "install", "usage"];
const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function Demo() {
  const [value, setValue] = useState<string[]>(["intro"]);

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} disabled={value.length === ITEMS.length} onClick={() => setValue(ITEMS)}>
          Expand all
        </button>
        <button type="button" className={BTN} disabled={value.length === 0} onClick={() => setValue([])}>
          Collapse all
        </button>
        <span className="text-sm text-zinc-600">
          open: <code className="rounded bg-white px-1">[{value.join(", ")}]</code>
        </span>
      </div>

      <Accordion type="multiple" value={value} onValueChange={setValue} className="divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
        {ITEMS.map((id) => (
          <AccordionItem key={id} value={id}>
            <AccordionHeader>
              <AccordionTrigger className="w-full px-4 py-3 text-left font-medium capitalize outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">{id}</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent className="px-4 pb-3 text-zinc-600">Notes on {id}.</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
