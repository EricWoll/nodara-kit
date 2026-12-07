"use client";

import { useEffect, useRef } from "react";
import { startDrag } from "@/lib/tools/drag.tools";

export default function Demo() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;

    let x = 0;
    let y = 0;

    // Plain DOM, no React: the same call works from any pointerdown listener.
    const onPointerDown = (event: PointerEvent) => {
      const session = startDrag(event, {
        cursor: "grabbing",
        threshold: 4,
        onMove: ({ dx, dy }) => {
          element.style.translate = `${x + dx}px ${y + dy}px`;
        },
        onEnd: ({ dx, dy, cancelled }) => {
          // Escape and a lost pointer end it as cancelled. Put it back.
          if (!cancelled) {
            x += dx;
            y += dy;
          }
          element.style.translate = `${x}px ${y}px`;
        },
      });

      // `null` means the press was refused, for example a right click.
      void session;
    };

    element.addEventListener("pointerdown", onPointerDown);
    return () => element.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div className="grid h-48 place-items-center">
      <div
        ref={box}
        className="grid size-24 cursor-grab touch-none select-none place-items-center rounded-lg bg-ink text-sm text-white shadow-md"
      >
        No hook
      </div>
    </div>
  );
}
