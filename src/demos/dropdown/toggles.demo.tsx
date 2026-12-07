"use client";

import { useState } from "react";
import {
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownLabel,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown/dropdown.components";

export default function Demo() {
  const [grid, setGrid] = useState(true);
  const [sort, setSort] = useState("name");

  return (
    <div className="flex flex-col items-start gap-3">
      <Dropdown>
        <DropdownTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">View</DropdownTrigger>
        <DropdownContent aria-label="View options" matchTriggerWidth={false} className="w-52">
          <DropdownLabel>Show</DropdownLabel>
          {/* Controlled. They stay open so several can be changed in a row. */}
          <DropdownCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Grid lines
          </DropdownCheckboxItem>
          {/* Uncontrolled. */}
          <DropdownCheckboxItem defaultChecked>Rulers</DropdownCheckboxItem>
          <DropdownSeparator />
          <DropdownLabel>Sort by</DropdownLabel>
          <DropdownRadioGroup value={sort} onValueChange={setSort}>
            <DropdownRadioItem value="name">Name</DropdownRadioItem>
            <DropdownRadioItem value="date">Date modified</DropdownRadioItem>
            <DropdownRadioItem value="size">Size</DropdownRadioItem>
          </DropdownRadioGroup>
        </DropdownContent>
      </Dropdown>
      <p className="text-sm text-zinc-600">
        Grid lines: {String(grid)}. Sorted by {sort}.
      </p>
    </div>
  );
}
