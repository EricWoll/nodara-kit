"use client";

import { useState } from "react";
import { useModalDialog } from "@/hooks/useModalDialog.hooks";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const { ref, props, present } = useModalDialog({ open, onOpenChange: setOpen, duration: 200 });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
      >
        Open the dialog
      </button>

      {/* A shell as big as the window and see-through: a click on it is a click outside the panel. */}
      <dialog
        ref={ref}
        {...props}
        aria-label="Your own dialog"
        style={{ transitionDuration: "200ms" }}
        className="group/dialog fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none items-center justify-center bg-transparent p-4 open:flex backdrop:bg-transparent transition-colors data-[state=open]:bg-black/40 motion-reduce:transition-none"
      >
        <div
          style={{ transitionDuration: "200ms" }}
          className="w-full max-w-sm scale-95 rounded-lg bg-white p-5 opacity-0 shadow-xl transition-[opacity,scale] group-data-[state=open]/dialog:scale-100 group-data-[state=open]/dialog:opacity-100 motion-reduce:transition-none"
        >
          {/* Unmounted once the exit animation is over, not the moment it starts. */}
          {present && (
            <>
              <h3 className="text-lg font-semibold">Your own dialog</h3>
              <p className="mt-2 text-sm text-quiet">
                The browser traps focus, makes the page inert and puts this above everything. The hook adds the fade, Escape and outside click.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-4 cursor-pointer rounded-md bg-ink px-3 py-1.5 text-sm text-white"
              >
                Done
              </button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
