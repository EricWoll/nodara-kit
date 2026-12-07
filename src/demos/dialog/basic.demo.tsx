"use client";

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
  return (
    <Dialog>
      <DialogTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
        Delete project
      </DialogTrigger>

      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete “Atlas”?</DialogTitle>
        </DialogHeader>
        <DialogDescription className="mt-2">This removes 14 files and can’t be undone.</DialogDescription>

        <div className="mt-6 flex justify-end gap-2">
          <DialogClose className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50">Cancel</DialogClose>
          <DialogClose className="cursor-pointer rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700">Delete</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
