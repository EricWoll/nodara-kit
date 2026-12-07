"use client";

import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const SECTIONS = [
  { value: "size", title: "Size and fit", body: "Runs a little large. Take the smaller size if you are between two." },
  { value: "material", title: "Material", body: "Organic cotton, 220 gsm, pre-washed so it keeps its shape." },
  { value: "origin", title: "Where it is made", body: "Cut and sewn in Porto, in a workshop we have used since 2019." },
];

export default function Demo() {
  return (
    // Any number can be open. Without a role on the content, a long stack of open panels stays out of the landmark list.
    <Accordion type="multiple" defaultValue={["size", "material"]} className="w-full max-w-md divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
      {SECTIONS.map((s) => (
        <AccordionItem key={s.value} value={s.value} className="group">
          <AccordionHeader>
            <AccordionTrigger className="flex w-full items-center gap-2 px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">
              <ChevronRight aria-hidden="true" className="size-4 text-zinc-500 transition-transform duration-200 group-data-[state=open]:rotate-90 motion-reduce:transition-none" />
              {s.title}
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent className="pr-4 pb-3 pl-10 text-zinc-600">{s.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
