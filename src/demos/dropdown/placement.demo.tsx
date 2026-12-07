"use client";

import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown/dropdown.components";
import type { Align, Side } from "@/hooks/useAnchoredPosition.hooks";

const PLACEMENTS: { side: Side; align: Align }[] = [
  { side: "bottom", align: "start" },
  { side: "bottom", align: "end" },
  { side: "top", align: "center" },
  { side: "right", align: "start" },
  { side: "left", align: "end" },
];

export default function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-3 px-24 py-24">
      {PLACEMENTS.map(({ side, align }) => (
        <Dropdown key={`${side}-${align}`}>
          <DropdownTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
            {side}, {align}
          </DropdownTrigger>
          {/* Flips to the other side if there isn't room, and stays inside the window. */}
          <DropdownContent aria-label={`${side} ${align}`} side={side} align={align} sideOffset={6} matchTriggerWidth={false} className="w-40">
            <DropdownItem>One</DropdownItem>
            <DropdownItem>Two</DropdownItem>
            <DropdownItem>Three</DropdownItem>
          </DropdownContent>
        </Dropdown>
      ))}
    </div>
  );
}
