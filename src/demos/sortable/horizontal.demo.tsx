"use client";

import { useState } from "react";

import { Sortable } from "@/components/ui/sortable/sortable.components";

const LABELS: Record<string, string> = { home: "Home", inbox: "Inbox", calendar: "Calendar", files: "Files", settings: "Settings" };

export default function Demo() {
  const [order, setOrder] = useState(Object.keys(LABELS));

  return (
    <Sortable
      value={order}
      onValueChange={setOrder}
      // For the arrow keys: left and right move a picked-up item. The pointer works in any layout.
      orientation="horizontal"
      // Keep the item on the row while it is dragged.
      axis="x"
      // A row that scrolls: holding an item near either end scrolls it.
      className="flex max-w-md gap-2 overflow-x-auto pb-2"
    >
      {order.map((id) => (
        <Sortable.Item
          key={id}
          value={id}
          // Items can be any size: it works by where the pointer is, not by an index.
          className="shrink-0 rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-sm data-dragging:bg-blue-50 data-dragging:ring-2 data-dragging:ring-blue-500"
        >
          {LABELS[id]}
        </Sortable.Item>
      ))}
    </Sortable>
  );
}
