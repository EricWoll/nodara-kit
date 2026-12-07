"use client";

import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "@/components/ui/accordion/accordion.components";

const KBD = "rounded border border-zinc-300 bg-white px-1";

export default function Demo() {
  return (
    <div className="w-full max-w-md space-y-3">
      <Accordion defaultValue={["facts"]} className="divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
        <AccordionItem value="facts">
          <AccordionHeader>
            <AccordionTrigger className="w-full px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">Facts</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent hiddenUntilFound className="px-4 pb-3 text-zinc-600">Tortoises can live for more than a hundred years.</AccordionContent>
        </AccordionItem>

        <AccordionItem value="food">
          <AccordionHeader>
            <AccordionTrigger className="w-full px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400">Food</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent hiddenUntilFound className="px-4 pb-3 text-zinc-600">
            Mostly grasses and weeds, with the odd <mark id="accordion-dandelion" className="rounded bg-yellow-200 px-0.5">dandelion</mark>.
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <p className="text-sm text-zinc-600">
        Press <kbd className={KBD}>Ctrl</kbd> + <kbd className={KBD}>F</kbd> (<kbd className={KBD}>⌘</kbd> + <kbd className={KBD}>F</kbd> on a Mac) and search for “dandelion”, or{" "}
        <a href="#accordion-dandelion" className="text-blue-700 underline underline-offset-2">
          follow a link to it
        </a>
        . The item with the match opens and, because this accordion is single, the one that was open folds.
      </p>
    </div>
  );
}
