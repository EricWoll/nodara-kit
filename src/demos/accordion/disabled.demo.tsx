"use client";

import { useState } from "react";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

export default function Demo() {
  const [locked, setLocked] = useState(false);

  return (
    <div className="w-full max-w-md space-y-3">
      <Accordion disabled={locked} className="divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger className="w-full px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400 data-disabled:text-zinc-400">Profile</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent className="px-4 pb-3 text-zinc-600">Name, photo and a short bio.</AccordionContent>
        </AccordionItem>

        {/* Disabled on its own. Arrow keys step over it. */}
        <AccordionItem value="b" disabled>
          <AccordionHeader>
            <AccordionTrigger className="w-full px-4 py-3 text-left font-medium outline-none data-disabled:text-zinc-400">Billing (ask an admin)</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent className="px-4 pb-3 text-zinc-600">Cards and invoices.</AccordionContent>
        </AccordionItem>

        <AccordionItem value="c">
          <AccordionHeader>
            <AccordionTrigger className="w-full px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400 data-disabled:text-zinc-400">Notifications</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent className="px-4 pb-3 text-zinc-600">Email and push, per project.</AccordionContent>
        </AccordionItem>
      </Accordion>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
        Disable the whole accordion
      </label>
    </div>
  );
}
