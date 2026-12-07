"use client";

import { Popover, PopoverContent, PopoverTrigger, usePopover } from "@/components/ui/popover/popover.components";

// Closes the popover it is in. `close` puts focus back on the trigger; `dismiss` doesn't touch focus.
function Apply({ onApply }: { onApply: () => void }) {
  const { close } = usePopover();

  return (
    <button
      type="button"
      onClick={() => {
        onApply();
        close();
      }}
    >
      Apply
    </button>
  );
}

function Hint() {
  const { isOpen, hover } = usePopover();
  return <p>{hover ? "Opens when you hover." : "Opens when you click."} It is {isOpen ? "open" : "closed"}.</p>;
}

export function Filters({ onApply }: { onApply: () => void }) {
  return (
    <Popover clickToOpen>
      <PopoverTrigger>Filters</PopoverTrigger>
      <PopoverContent aria-label="Filters">
        <Hint />
        <Apply onApply={onApply} />
      </PopoverContent>
    </Popover>
  );
}
