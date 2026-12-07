"use client";

import { useRef, useState } from "react";
import { useDrag, type DragAxis } from "@/hooks/useDrag.hooks";
import { cn } from "@/lib/tools/cn.tools";

const AXES: DragAxis[] = ["both", "x", "y"];

export default function Demo() {
  const frame = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const rest = useRef({ x: 0, y: 0 });
  const [axis, setAxis] = useState<DragAxis>("both");

  const show = (x: number, y: number) => {
    if (card.current) card.current.style.translate = `${x}px ${y}px`;
  };

  // The grip is what you press. `target` is what moves, and `bounds` is where it may go.
  const drag = useDrag({
    bounds: frame,
    target: card,
    axis,
    snap: 20,
    cursor: "grabbing",
    onMove: ({ dx, dy }) => show(rest.current.x + dx, rest.current.y + dy),
    onEnd: ({ dx, dy, cancelled }) => {
      if (!cancelled) rest.current = { x: rest.current.x + dx, y: rest.current.y + dy };
      show(rest.current.x, rest.current.y);
    },
  });

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Direction" className="flex items-center gap-1 text-sm">
        <span className="me-1 text-quiet">axis</span>
        {AXES.map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={a === axis}
            onClick={() => setAxis(a)}
            className={cn(
              "cursor-pointer rounded-md border px-2 py-0.5",
              a === axis ? "border-signal bg-signal text-white" : "border-rule bg-white hover:border-zinc-400",
            )}
          >
            {a}
          </button>
        ))}
      </div>

      <div
        ref={frame}
        className="relative h-56 rounded-md border border-dashed border-zinc-400 bg-white"
        style={{ backgroundImage: "linear-gradient(var(--color-rule) 1px, transparent 1px), linear-gradient(90deg, var(--color-rule) 1px, transparent 1px)", backgroundSize: "20px 20px" }}
      >
        <div ref={card} className="absolute start-5 top-5 w-28 overflow-hidden rounded-lg border border-rule bg-white shadow-md">
          <div {...drag.props} className="cursor-grab touch-none select-none bg-plate px-3 py-1.5 text-center text-xs text-quiet data-dragging:cursor-grabbing">
            ⠿ grip
          </div>
          <p className="p-3 text-center text-sm">Stays inside, lands on the grid.</p>
        </div>
      </div>
    </div>
  );
}
