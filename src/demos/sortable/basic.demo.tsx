"use client";

import { useState } from "react";

import { Sortable } from "@/components/ui/sortable/sortable.components";

const TASKS: Record<string, string> = {
  write: "Write the spec",
  review: "Review the design",
  build: "Build it",
  test: "Test on a phone",
  ship: "Ship",
};

export default function Demo() {
  // The order is just the ids, in the order you want them.
  const [order, setOrder] = useState(Object.keys(TASKS));

  return (
    // The list is yours to lay out: this one is a column. `value` and `onValueChange` work like a text field's.
    <Sortable value={order} onValueChange={setOrder} className="flex max-w-sm flex-col gap-2">
      {order.map((id) => (
        <Sortable.Item
          key={id}
          value={id}
          // `data-dragging` is on the item while it is held: style it like anything else.
          className="rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm shadow-sm data-dragging:shadow-lg data-dragging:ring-2 data-dragging:ring-blue-500"
        >
          {TASKS[id]}
        </Sortable.Item>
      ))}
    </Sortable>
  );
}
