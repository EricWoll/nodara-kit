"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";

export default function Demo() {
  return (
    <div className="max-w-md text-sm leading-7">
      The release is built from{" "}
      <Popover>
        <PopoverTrigger className="cursor-help rounded border-b border-dashed border-zinc-500 hover:bg-white">commit 4f9a2c1</PopoverTrigger>
        {/* Hover or focus the trigger and it opens. It stays open while the pointer is on the trigger or on this panel. */}
        <PopoverContent aria-label="Commit 4f9a2c1" side="top" className="w-72 p-3 text-sm">
          <p className="font-medium">Fix focus loss after Escape</p>
          <p className="mt-1 text-zinc-600">Ada Lovelace, 2 days ago. Touches 3 files.</p>
          <a href="#hover" className="mt-2 inline-block text-blue-600 underline">
            View the diff
          </a>
        </PopoverContent>
      </Popover>
      , which passed every check.
    </div>
  );
}
