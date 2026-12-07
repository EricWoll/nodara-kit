"use client";

import { useState } from "react";
import { Drawer, type DrawerSide } from "@/components/ui/drawer/drawer.components";

const SIDES: DrawerSide[] = ["left", "right", "top", "bottom"];

export default function Demo() {
  const [side, setSide] = useState<DrawerSide | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {SIDES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSide(s)}
            className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
          >
            From the {s}
          </button>
        ))}
      </div>

      {/* A Drawer is controlled: you hold `open`. It reports Escape and backdrop clicks through onOpenChange. */}
      <Drawer open={side !== null} onOpenChange={(open) => !open && setSide(null)} label="Example drawer" side={side ?? "left"} className="p-5">
        <h2 className="text-lg font-semibold">From the {side}</h2>
        <p className="mt-2 text-sm text-zinc-600">Escape, a click on the dimmed page, or the button closes it. Focus is trapped inside while it is open.</p>
        <button
          type="button"
          onClick={() => setSide(null)}
          className="mt-4 cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
        >
          Close
        </button>
      </Drawer>
    </>
  );
}
