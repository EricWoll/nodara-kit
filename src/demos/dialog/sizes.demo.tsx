"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog/dialog.components";

// The panel's width is yours to set: a class on DialogContent.
const SIZES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-none h-full",
};

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(SIZES).map(([size, width]) => (
        <Dialog key={size}>
          <DialogTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
            {size}
          </DialogTrigger>
          <DialogContent className={width}>
            <DialogHeader>
              <DialogTitle>Size “{size}”</DialogTitle>
            </DialogHeader>
            <DialogDescription className="mt-2">
              The panel is never wider than the window, and scrolls inside itself when its content is taller.
            </DialogDescription>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
