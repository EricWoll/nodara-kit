"use client";

import { useState } from "react";
import { removeById, updateById } from "@/lib/state/collections.state";

/** Identified by `dailyId`, not by `id`. */
interface Entry {
  dailyId: number;
  note: string;
}

const START: Entry[] = [
  { dailyId: 101, note: "Stand-up ran long" },
  { dailyId: 102, note: "Shipped the fix" },
  { dailyId: 103, note: "Lunch" },
];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-sm hover:bg-zinc-50";

export default function Demo() {
  const [entries, setEntries] = useState(START);

  return (
    <ul className="max-w-md space-y-2">
      {entries.map((entry) => (
        <li key={entry.dailyId} className="flex items-center gap-2">
          <code className="text-sm text-zinc-500">{entry.dailyId}</code>
          <input
            aria-label={`Note ${entry.dailyId}`}
            value={entry.note}
            // The key goes last, and the id has to be a number, like the key.
            onChange={(event) => setEntries((list) => updateById(list, entry.dailyId, { note: event.target.value }, "dailyId"))}
            className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm"
          />
          <button type="button" className={BTN} onClick={() => setEntries((list) => removeById(list, entry.dailyId, "dailyId"))}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
