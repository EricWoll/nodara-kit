"use client";

import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const STEPS = [
  { value: "plan", title: "Plan", body: "Decide what the page is for, and for whom." },
  { value: "build", title: "Build", body: "Start with the content, then the layout." },
  { value: "ship", title: "Ship", body: "Check it on a phone before anyone else does." },
];

export default function Demo() {
  return (
    // A real list: the root is the <ol>, each item an <li>, with no wrapper <div>s. The heading level is yours too.
    <Accordion asChild defaultValue={["plan"]}>
      <ol className="w-full max-w-md list-none divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white p-0">
        {STEPS.map((s, i) => (
          <AccordionItem key={s.value} value={s.value} asChild>
            <li>
              <AccordionHeader level={2}>
                <AccordionTrigger className="flex w-full items-center gap-3 px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">
                  <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-zinc-900 text-xs text-white">{i + 1}</span>
                  {s.title}
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionContent className="pr-4 pb-3 pl-13 text-zinc-600">{s.body}</AccordionContent>
            </li>
          </AccordionItem>
        ))}
      </ol>
    </Accordion>
  );
}
