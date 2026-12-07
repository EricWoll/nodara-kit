"use client";

import { useState } from "react";
import { Dropdown, DropdownClose, DropdownContent, DropdownTrigger } from "@/components/ui/dropdown/dropdown.components";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  return (
    <div className="flex flex-col items-start gap-3">
      {/* role="dialog": free-form content with its own tab order, not a list of items. */}
      <Dropdown role="dialog" open={open} onOpenChange={setOpen}>
        <DropdownTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">New folder</DropdownTrigger>
        <DropdownContent aria-label="New folder" matchTriggerWidth={false} className="w-64 p-3">
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Folder name"
              placeholder="Folder name"
              autoFocus
              className="rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm outline-none focus-visible:border-zinc-900"
            />
            <div className="flex justify-end gap-2">
              <DropdownClose className="cursor-pointer rounded-md border border-zinc-300 px-2.5 py-1 text-sm hover:bg-zinc-50">Cancel</DropdownClose>
              <button type="submit" className="cursor-pointer rounded-md bg-zinc-900 px-2.5 py-1 text-sm text-white hover:bg-zinc-700">
                Create
              </button>
            </div>
          </form>
        </DropdownContent>
      </Dropdown>
      <p className="text-sm text-zinc-600">open: {String(open)}</p>
    </div>
  );
}
