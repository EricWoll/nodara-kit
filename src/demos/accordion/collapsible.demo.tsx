"use client";

import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";
import { useCollapsible } from "@/components/ui/collapsible/collapsible.components";

const ITEMS = [
  { value: "plan", title: "The plan", body: "Three steps: measure, cut, fit. Each one is checked before the next." },
  { value: "cost", title: "The cost", body: "A fixed price, agreed first. Nothing is added without asking." },
];

// An item is a Collapsible, so what the Collapsible page has works inside it. `useCollapsible()` is the item's own.
function Label() {
  const { open } = useCollapsible();

  return <span>{open ? "Hide" : "Show"}</span>;
}

// Closing from inside the content goes through the accordion, and focus goes back to the trigger on its own.
function Done() {
  const { setOpen } = useCollapsible();

  return (
    <button type="button" onClick={() => setOpen(false)} className="mt-2 cursor-pointer rounded-md border border-zinc-300 px-2 py-1 text-sm hover:bg-zinc-50">
      Done reading
    </button>
  );
}

export default function Demo() {
  return (
    <Accordion defaultValue={["plan"]} className="w-full max-w-md divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
      {ITEMS.map((item) => (
        <AccordionItem key={item.value} value={item.value} className="group">
          <AccordionHeader>
            <AccordionTrigger className="flex w-full items-center gap-2 px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">
              <ChevronRight aria-hidden="true" className="size-4 text-zinc-500 transition-transform duration-500 group-data-[state=open]:rotate-90 motion-reduce:transition-none" />
              {item.title}
              <span className="ml-auto text-sm font-normal text-zinc-500">
                <Label />
              </span>
            </AccordionTrigger>
          </AccordionHeader>
          {/* `duration` is the Collapsible's prop: a slow slide, to see it. */}
          <AccordionContent duration={500} className="px-4 pb-3 text-zinc-600">
            {item.body}
            <div>
              <Done />
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
