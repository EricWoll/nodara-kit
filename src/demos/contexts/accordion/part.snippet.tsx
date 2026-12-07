"use client";

import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger, useAccordion, useAccordionItem } from "@/components/ui/accordion/accordion.components";

const SECTIONS = ["shipping", "returns", "care"];

// A part of your own: expands or collapses every section. Several calls in a row
// build on each other, so a loop is fine.
function ExpandAll() {
  const { value, setItemOpen } = useAccordion();
  const all = value.length === SECTIONS.length;

  return (
    <button type="button" onClick={() => SECTIONS.forEach((item) => setItemOpen(item, !all))}>
      {all ? "Collapse all" : "Expand all"}
    </button>
  );
}

// Another, inside an item: it reads which one it is in.
function Name() {
  const { value } = useAccordionItem();

  return <span className="capitalize">{value}</span>;
}

export function Sections() {
  return (
    <Accordion type="multiple">
      <ExpandAll />
      {SECTIONS.map((item) => (
        <AccordionItem key={item} value={item}>
          <AccordionHeader>
            <AccordionTrigger>
              <Name />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Notes on {item}.</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
