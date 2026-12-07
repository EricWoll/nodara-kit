"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog/dialog.components";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("Ada");
  const [locked, setLocked] = useState(false);
  const [events, setEvents] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <Dialog
        open={open}
        disabled={locked}
        onOpenChange={(next) => {
          setOpen(next);
          setEvents((n) => n + 1);
        }}
      >
        <DialogTrigger className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 data-disabled:cursor-not-allowed data-disabled:opacity-40">
          Edit name
        </DialogTrigger>

        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit name</DialogTitle>
          </DialogHeader>
          <DialogDescription className="mt-1">The form is mounted only while the dialog is open, so it starts fresh each time.</DialogDescription>
          <form
            className="mt-4 flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              setSaved(String(new FormData(event.currentTarget).get("name")));
              setOpen(false);
            }}
          >
            <input
              name="name"
              aria-label="Name"
              defaultValue={saved}
              autoFocus
              className="rounded-md border border-zinc-300 px-3 py-1.5 outline-none focus-visible:border-zinc-900"
            />
            <div className="flex justify-end gap-2">
              <DialogClose className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50">Cancel</DialogClose>
              <button type="submit" className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700">
                Save
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
        Prevent opening
      </label>
      <p className="text-sm text-zinc-600">
        Saved name: <b>{saved}</b>. onOpenChange calls: {events}.
      </p>
    </div>
  );
}
