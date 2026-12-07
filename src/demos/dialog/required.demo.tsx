"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog/dialog.components";

export default function Demo() {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      <Dialog>
        <DialogTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
          Review the terms
        </DialogTrigger>

        {/* No Title here, so the dialog is named with `label`. Escape and a click outside do nothing. */}
        <DialogContent
          className="max-w-sm"
          label="Terms of service"
          closeOnEscape={false}
          closeOnOutsideClick={false}
          duration={400}
          overlayClassName="data-[state=open]:bg-black/50"
        >
          <DialogTitle>New terms</DialogTitle>
          <DialogDescription className="mt-2">You have to choose before you can continue. Try Escape, or a click outside.</DialogDescription>
          <div className="mt-6 flex justify-end gap-2">
            <DialogClose className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50" onClick={() => setAccepted(false)}>
              Decline
            </DialogClose>
            <DialogClose className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700" onClick={() => setAccepted(true)}>
              Accept
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <p className="text-sm text-zinc-600">Terms accepted: {String(accepted)}</p>
    </div>
  );
}
