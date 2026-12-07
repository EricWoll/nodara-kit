"use client";

import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const PLANS = [
  { value: "free", name: "Free", body: "One project, community support." },
  { value: "team", name: "Team", body: "Unlimited projects, five seats, email support." },
  { value: "org", name: "Organisation", body: "Single sign-on, audit log, a named contact." },
];

export default function Demo() {
  return (
    <div className="w-full max-w-md space-y-2">
      {/* The open one can't be closed, only replaced. Its trigger says so with aria-disabled, and still takes focus. */}
      <Accordion collapsible={false} defaultValue={["free"]} className="divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
        {PLANS.map((p) => (
          <AccordionItem key={p.value} value={p.value}>
            <AccordionHeader>
              <AccordionTrigger className="w-full px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400 aria-disabled:cursor-default aria-disabled:bg-zinc-50">
                {p.name}
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionContent className="px-4 pb-3 text-zinc-600">{p.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="text-sm text-zinc-600">Click the open one: nothing happens. Open another and it takes over.</p>
    </div>
  );
}
