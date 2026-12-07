"use client";

import { useState } from "react";
import { Drawer, type DrawerSide } from "@/components/ui/drawer/drawer.components";

// A drawer has no size of its own: it is the width (left, right) or the height (top, bottom) you give the panel.
const CASES: { label: string; side: DrawerSide; size: string; sizeClass: string }[] = [
  { label: "sm", side: "right", size: "16rem", sizeClass: "w-[16rem]" },
  { label: "md", side: "right", size: "20rem", sizeClass: "w-[20rem]" },
  { label: "lg", side: "right", size: "28rem", sizeClass: "w-[28rem]" },
  { label: "30rem", side: "right", size: "30rem", sizeClass: "w-[30rem]" },
  { label: "bottom, 40vh", side: "bottom", size: "40vh", sizeClass: "h-[40vh]" },
];

export default function Demo() {
  const [open, setOpen] = useState(false);
  // Kept after the drawer closes: it slides out at this size and from this side, so neither can reset while it does.
  const [current, setCurrent] = useState(CASES[1]);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {CASES.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => {
              setCurrent(c);
              setOpen(true);
            }}
            className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            {c.label}
          </button>
        ))}
      </div>

      <Drawer
        open={open}
        onOpenChange={setOpen}
        label="Size example"
        side={current.side}
        // Slower, so the slide is easy to see.
        duration={450}
        className={`${current.sizeClass} p-5`}
      >
        <p className="text-sm">
          Size <b>{current.size}</b>, from the <b>{current.side}</b>. A drawer never covers more than 85% of the window.
        </p>
      </Drawer>
    </>
  );
}
