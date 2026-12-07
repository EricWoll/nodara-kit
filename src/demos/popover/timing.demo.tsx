"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-4 py-16">
      <Popover openDelay={0} closeDelay={0}>
        <PopoverTrigger className="cursor-help rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm">No delay</PopoverTrigger>
        <PopoverContent aria-label="No delay" side="top" sideOffset={4} className="px-2 py-1 text-sm">
          Opens and closes at once
        </PopoverContent>
      </Popover>

      <Popover openDelay={600} closeDelay={400}>
        <PopoverTrigger className="cursor-help rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm">Slow</PopoverTrigger>
        <PopoverContent aria-label="Slow" side="bottom" align="start" className="px-2 py-1 text-sm">
          Waits 600 ms to open, 400 ms to close
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger className="cursor-help rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm">Right edge</PopoverTrigger>
        <PopoverContent aria-label="Right edge" side="right" align="end" sideOffset={12} className="px-2 py-1 text-sm">
          side, align and sideOffset
        </PopoverContent>
      </Popover>
    </div>
  );
}
