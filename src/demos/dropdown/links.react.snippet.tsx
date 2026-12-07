"use client";

import { Link } from "react-router";
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownTrigger } from "@/components/ui/dropdown/dropdown.components";

export default function Demo() {
  return (
    <Dropdown>
      <DropdownTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">Go to…</DropdownTrigger>
      <DropdownContent aria-label="Pages" matchTriggerWidth={false} className="w-48">
        <DropdownLabel>Documentation</DropdownLabel>
        {/* asChild: the item is a real link, so middle-click and "open in new tab" work. */}
        <DropdownItem asChild>
          <Link to="/guide">Guide</Link>
        </DropdownItem>
        <DropdownItem asChild>
          <Link to="/hooks">Hooks</Link>
        </DropdownItem>
        <DropdownItem asChild>
          <a href="https://developer.mozilla.org/docs/Web/API/Popover_API" target="_blank" rel="noreferrer">
            Popover API on MDN
          </a>
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
