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
  const [current, setCurrent] = useState<(typeof CASES)[number] | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {CASES.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setCurrent(c)}
            className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            {c.label}
          </button>
        ))}
      </div>

      <Drawer
        open={current !== null}
        onOpenChange={(open) => !open && setCurrent(null)}
        label="Size example"
        side={current?.side ?? "right"}
        // Slower, so the slide is easy to see.
        duration={450}
        className={`${current?.sizeClass ?? "w-[20rem]"} p-5`}
      >
        <p className="text-sm">
          Size <b>{current?.size}</b>, from the <b>{current?.side}</b>. A drawer never covers more than 85% of the window.
        </p>
      </Drawer>
    </>
  );
}
