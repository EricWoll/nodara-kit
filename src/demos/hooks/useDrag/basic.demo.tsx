"use client";

import { useRef } from "react";
import { useDrag } from "@/hooks/useDrag.hooks";

export default function Demo() {
  const box = useRef<HTMLDivElement>(null);
  const rest = useRef({ x: 0, y: 0 });

  // The hook never re-renders, so the moves go straight to the DOM. Put them in
  // state instead if something else on the page needs them.
  const show = (x: number, y: number) => {
    if (box.current) box.current.style.translate = `${x}px ${y}px`;
  };

  const drag = useDrag({
    cursor: "grabbing",
    onMove: ({ dx, dy }) => show(rest.current.x + dx, rest.current.y + dy),
    onEnd: ({ dx, dy, cancelled }) => {
      // Escape, a cancelled touch or an unmount put it back where it was.
      if (!cancelled) rest.current = { x: rest.current.x + dx, y: rest.current.y + dy };
      show(rest.current.x, rest.current.y);
    },
  });

  return (
    <div className="grid h-52 place-items-center">
      <div
        ref={box}
        {...drag.props}
        className="grid size-24 cursor-grab touch-none select-none place-items-center rounded-lg bg-signal text-sm text-white shadow-md data-dragging:cursor-grabbing"
      >
        Drag me
      </div>
    </div>
  );
}
