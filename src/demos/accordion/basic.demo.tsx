"use client";

import { ChevronDown } from "lucide-react";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const FAQ = [
  { value: "shipping", q: "How long does shipping take?", a: "Two to four working days within the country, five to eight abroad." },
  { value: "returns", q: "Can I return something?", a: "Within thirty days, unused and in its packaging. We pay the postage." },
  { value: "care", q: "How do I wash it?", a: "Cold wash, line dry. Do not iron the print." },
];

export default function Demo() {
  return (
    <Accordion defaultValue={["shipping"]} className="w-full max-w-md divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
      {FAQ.map((item) => (
        // `group` lets the icon follow the item's data-state with no state of its own.
        <AccordionItem key={item.value} value={item.value} className="group">
          <AccordionHeader>
            <AccordionTrigger className="flex w-full items-center justify-between px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">
              {item.q}
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-500 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent className="px-4 pb-3 text-zinc-600">{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
