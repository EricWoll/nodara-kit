"use client";

import { useState } from "react";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";

export default function Demo() {
  const [open, setOpen] = useState(false);

  return (
    <Popover clickToOpen open={open} onOpenChange={setOpen}>
      <div className="flex flex-col items-start gap-4">
        {/*
          A button that opens the popover is its PopoverTrigger, wherever it sits inside <Popover>. Any other
          element is outside it: pressing it closes the popover, and then its own click opens it again.
        */}
        <PopoverTrigger asChild>
          <button
            type="button"
            className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            {open ? "Hide" : "Show"} the note
          </button>
        </PopoverTrigger>

        {/* The popover points at this text, not at the button that opens it. */}
        <PopoverAnchor asChild>
          <p className="max-w-sm rounded bg-yellow-100 px-2 py-1 text-sm">The deadline moved to Friday.</p>
        </PopoverAnchor>
      </div>

      <PopoverContent aria-label="Note" side="right" align="center" className="w-60 p-3 text-sm">
        Changed by Grace on Tuesday, after the client call.
      </PopoverContent>
    </Popover>
  );
}
