"use client";

import { useState } from "react";
import { Sortable, useSortable, useSortableItem } from "@/components/ui/sortable/sortable.components";

// Inside an item: its place in the order, and buttons for people who can't drag.
function MoveButtons() {
  const { index, count, moveBy, disabled } = useSortableItem();
  const { sorting } = useSortable(); // is anything being moved right now?
  const idle = !disabled && !sorting;

  return (
    <span>
      <button type="button" aria-label="Move up" disabled={!idle || index === 0} onClick={() => moveBy(-1)}>
        ↑
      </button>
      <button type="button" aria-label="Move down" disabled={!idle || index === count - 1} onClick={() => moveBy(1)}>
        ↓
      </button>
    </span>
  );
}

export function Playlist() {
  const [order, setOrder] = useState(["intro", "verse", "chorus"]);

  return (
    <Sortable value={order} onValueChange={setOrder}>
      {order.map((id) => (
        <Sortable.Item key={id} value={id}>
          {id} <MoveButtons />
        </Sortable.Item>
      ))}
    </Sortable>
  );
}
