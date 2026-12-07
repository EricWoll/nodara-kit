"use client";

import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const TRIGGER = "w-full px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400";

export default function Demo() {
  return (
    <Accordion defaultValue={["docs"]} className="w-full max-w-md divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
      <AccordionItem value="docs">
        <AccordionHeader level={3}>
          <AccordionTrigger className={TRIGGER}>Documentation</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent className="pb-2 pl-4">
          {/* Its own accordion: Tab and the arrow keys stay inside each one, and a level further down. */}
          <Accordion type="multiple" className="divide-y divide-zinc-100 border-l border-zinc-200">
            {["Guides", "Reference"].map((name) => (
              <AccordionItem key={name} value={name}>
                <AccordionHeader level={4}>
                  <AccordionTrigger className={TRIGGER}>{name}</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent className="px-4 pb-3 text-zinc-600">{name} for the library.</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="support">
        <AccordionHeader level={3}>
          <AccordionTrigger className={TRIGGER}>Support</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent className="px-4 pb-3 text-zinc-600">Weekdays, nine to five.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
