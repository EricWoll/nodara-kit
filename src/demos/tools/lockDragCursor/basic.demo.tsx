"use client";

import { useRef } from "react";
import { lockDragCursor } from "@/lib/tools/dragLock.tools";

export default function Demo() {
  const release = useRef<(() => void) | null>(null);

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    release.current?.();
    // The cursor is "grabbing" wherever the pointer goes, over this button (which has a cursor of its own) and the
    // links and buttons around it too, and nothing gets selected.
    release.current = lockDragCursor("grabbing");

    const done = () => {
      release.current?.();
      release.current = null;
      window.removeEventListener("pointerup", done);
      window.removeEventListener("pointercancel", done);
    };
    window.addEventListener("pointerup", done);
    window.addEventListener("pointercancel", done);

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <button
        type="button"
        onPointerDown={onPointerDown}
        className="cursor-grab touch-none rounded-md border border-rule bg-white px-4 py-2 text-sm select-none hover:border-zinc-400"
      >
        Hold, then move the pointer around
      </button>
      <p className="max-w-md text-sm text-quiet">
        While the button is held, the cursor is the same over this text, over the links, over the buttons and over the page, and dragging doesn&apos;t select
        any of it. When you let go, both come back as they were.
      </p>
    </div>
  );
}
