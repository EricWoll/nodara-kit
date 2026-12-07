"use client";

import { useState } from "react";

import { Sortable } from "@/components/ui/sortable/sortable.components";

const SONGS = Array.from({ length: 14 }, (_, i) => `Track ${String(i + 1).padStart(2, "0")}`);

export default function Demo() {
  const [order, setOrder] = useState(SONGS);
  const [saved, setSaved] = useState<string[] | null>(null);

  return (
    <div className="max-w-sm space-y-2">
      {/* The list scrolls. A finger on a handle sorts; a finger anywhere else still scrolls it. */}
      <div className="h-72 overflow-y-auto rounded-lg border border-zinc-300 bg-zinc-50 p-2">
        <Sortable
          value={order}
          onValueChange={setOrder}
          // `onValueChange` runs on every step. Save when the drag ends, and only if it wasn't cancelled.
          onSortEnd={({ cancelled, value }) => !cancelled && setSaved(value)}
          className="flex flex-col gap-1.5"
        >
          {order.map((id) => (
            <Sortable.Item key={id} value={id} className="flex shrink-0 items-center gap-2 rounded-md border border-zinc-200 bg-white py-1.5 pe-3 ps-1.5 text-sm data-dragging:shadow-lg">
              {/* A button: Tab to it, Space to pick it up, the arrow keys to move it, Space to drop. */}
              <Sortable.Handle />
              {id}
            </Sortable.Item>
          ))}
        </Sortable>
      </div>
      <p className="text-xs text-zinc-500">{saved ? `Saved: ${saved.slice(0, 3).join(", ")}…` : "Drop an item to save the order."}</p>
    </div>
  );
}
