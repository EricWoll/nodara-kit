"use client";

import { useState } from "react";

import { Sortable } from "@/components/ui/sortable/sortable.components";

const COLORS = ["bg-rose-200", "bg-amber-200", "bg-lime-200", "bg-emerald-200", "bg-sky-200", "bg-indigo-200", "bg-fuchsia-200", "bg-orange-200", "bg-teal-200", "bg-violet-200", "bg-pink-200", "bg-cyan-200"];
const IDS = COLORS.map((_, i) => String(i + 1));

export default function Demo() {
  const [order, setOrder] = useState(IDS);

  return (
    // A wrapping grid: drag diagonally, to the next row, anywhere. Nothing here tells it the grid has columns.
    <Sortable value={order} onValueChange={setOrder} className="grid max-w-md grid-cols-3 gap-3 sm:grid-cols-4">
      {order.map((id) => (
        <Sortable.Item
          key={id}
          value={id}
          className={`flex aspect-square items-center justify-center rounded-xl text-lg font-semibold text-zinc-700 ${COLORS[Number(id) - 1]} data-dragging:shadow-xl data-dragging:ring-2 data-dragging:ring-blue-500`}
        >
          {id}
        </Sortable.Item>
      ))}
    </Sortable>
  );
}
