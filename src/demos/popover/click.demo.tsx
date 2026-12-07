"use client";

import { useState } from "react";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";

export default function Demo() {
  const [shared, setShared] = useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      {/* clickToOpen: a click toggles it, and focus moves into the panel. */}
      <Popover clickToOpen>
        <PopoverTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">Share</PopoverTrigger>
        <PopoverContent aria-label="Share" align="start" className="w-72 p-4">
          <label htmlFor="share-link" className="text-sm font-medium">
            Anyone with the link can view
          </label>
          <input
            id="share-link"
            readOnly
            value="https://example.com/p/atlas"
            className="mt-2 w-full rounded-md border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-sm"
          />
          <div className="mt-3 flex justify-end gap-2">
            <PopoverClose className="cursor-pointer rounded-md border border-zinc-300 px-2.5 py-1 text-sm hover:bg-zinc-50">Close</PopoverClose>
            <PopoverClose
              onClick={() => setShared(true)}
              className="cursor-pointer rounded-md bg-zinc-900 px-2.5 py-1 text-sm text-white hover:bg-zinc-700"
            >
              Copy link
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <p className="text-sm text-zinc-600">Copied: {String(shared)}</p>
    </div>
  );
}
