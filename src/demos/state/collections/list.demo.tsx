"use client";

import { useReducer, useState } from "react";
import { removeById, updateById } from "@/lib/state/collections.state";

interface Item {
  id: string;
  label: string;
  done: boolean;
}

type Action =
  | { type: "rename"; id: string; label: string }
  | { type: "toggle"; id: string; done: boolean }
  | { type: "remove"; id: string };

const START: Item[] = [
  { id: "a", label: "Write the reducer", done: true },
  { id: "b", label: "Keep the list", done: false },
  { id: "c", label: "Skip the render", done: false },
];

function reducer(items: Item[], action: Action): Item[] {
  switch (action.type) {
    case "rename":
      return updateById(items, action.id, { label: action.label });
    case "toggle":
      return updateById(items, action.id, { done: action.done });
    case "remove":
      return removeById(items, action.id);
  }
}

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-sm hover:bg-zinc-50";

export default function Demo() {
  const [items, dispatch] = useReducer(reducer, START);
  const [note, setNote] = useState("");

  return (
    <div className="max-w-md space-y-3">
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <input type="checkbox" aria-label={`${item.label} done`} checked={item.done} onChange={(event) => dispatch({ type: "toggle", id: item.id, done: event.target.checked })} />
            <input
              aria-label="Label"
              value={item.label}
              onChange={(event) => dispatch({ type: "rename", id: item.id, label: event.target.value })}
              className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm"
            />
            <button type="button" className={BTN} onClick={() => dispatch({ type: "remove", id: item.id })}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={BTN}
          onClick={() => setNote(updateById(items, "nope", { label: "x" }) === items ? "updateById(list, “nope”, …) returned the same array." : "A different array.")}
        >
          Update an id that isn’t there
        </button>
        <button type="button" className={BTN} onClick={() => setNote(removeById(items, "nope") === items ? "removeById(list, “nope”) returned the same array." : "A different array.")}>
          Remove one
        </button>
      </div>
      <p className="min-h-5 text-sm text-zinc-600" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
