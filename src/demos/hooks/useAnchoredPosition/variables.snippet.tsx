"use client";

import { useRef, useState } from "react";
import { useAnchoredPosition } from "@/hooks/useAnchoredPosition.hooks";
import { usePopoverVisibility } from "@/hooks/usePopoverVisibility.hooks";

export function Menu({ items }: { items: string[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  usePopoverVisibility(list, open);
  useAnchoredPosition(button, list, { enabled: open, side: "bottom", align: "start", sideOffset: 4 });

  return (
    <>
      <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Menu
      </button>

      {/*
        The hook sets these on the list:
          --anchor-width      as wide as the button, at least
          --available-height  the room on the side it chose, minus the padding kept from the edge
          --available-width   the same, sideways
        and `data-side`, which is the side it settled on.
      */}
      <ul
        ref={list}
        popover="manual"
        className="m-0 inset-auto max-h-(--available-height) min-w-(--anchor-width) overflow-auto rounded-md border bg-white p-1 shadow-lg data-[side=top]:origin-bottom"
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}
