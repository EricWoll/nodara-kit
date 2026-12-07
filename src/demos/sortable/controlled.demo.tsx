"use client";

import { useState } from "react";

import { Sortable, useSortable, useSortableItem } from "@/components/ui/sortable/sortable.components";

// Inside an item, a hook gives its place in the order. Buttons like these are what someone who can't
// drag, or can't use the keyboard pick-up, will use. `useSortable()` says whether anything is being moved.
function MoveButtons() {
  const { index, count, moveBy, disabled } = useSortableItem();
  const { sorting } = useSortable();
  const inactive = disabled || sorting;
  // The first place belongs to the pinned item (see `onValueChange` below).
  const first = 1;
  const button = "rounded px-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <span className="ms-auto flex">
      <button aria-label="Move up" disabled={inactive || index <= first} onClick={() => moveBy(-1)} className={button}>↑</button>
      <button aria-label="Move down" disabled={inactive || index === count - 1} onClick={() => moveBy(1)} className={button}>↓</button>
    </span>
  );
}

export default function Demo() {
  const [order, setOrder] = useState(["pinned", "beta", "gamma", "delta"]);
  const [log, setLog] = useState("");

  return (
    <div className="max-w-sm space-y-2">
      <Sortable
        value={order}
        // `change` says which item moved, from where to where, and what moved it: the pointer, the keyboard or code.
        onValueChange={(next, change) => {
          // A controlled list can refuse. This one keeps the first item first: anything else
          // that would land above it is ignored, and the list stays as it was.
          if (change.to === 0) return;
          setOrder(next);
          setLog(`${change.id}: ${change.from} → ${change.to} (${change.source})`);
        }}
        className="flex flex-col gap-1.5"
      >
        {order.map((id) => (
          <Sortable.Item
            key={id}
            value={id}
            // A disabled item can't be picked up. The others can still move past it.
            disabled={id === "pinned"}
            className="flex items-center rounded-md border border-zinc-300 bg-white py-1.5 pe-2 ps-3 text-sm data-dragging:shadow-lg data-disabled:bg-zinc-50 data-disabled:text-zinc-400"
          >
            {id}
            <MoveButtons />
          </Sortable.Item>
        ))}
      </Sortable>
      <p className="font-mono text-xs text-zinc-500">{log || "Drag, or Tab to an item and press Space."}</p>
    </div>
  );
}
