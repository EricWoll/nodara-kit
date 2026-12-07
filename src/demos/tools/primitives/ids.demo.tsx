"use client";

import { useState } from "react";
import { newId } from "@/lib/tools/primitives.tools";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

/** Runs `make` as a page on plain http would see it: with no `crypto.randomUUID`. Put back before it returns. */
function withoutRandomUUID<T>(make: () => T): T {
  Object.defineProperty(crypto, "randomUUID", { value: undefined, configurable: true });
  try {
    return make();
  } finally {
    // The own property shadowed the browser's; deleting it uncovers the real one.
    delete (crypto as { randomUUID?: unknown }).randomUUID;
  }
}

export default function Demo() {
  const [ids, setIds] = useState<{ id: string; fallback: boolean }[]>([]);
  const has = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} onClick={() => setIds((l) => [{ id: newId(), fallback: false }, ...l].slice(0, 5))}>
          newId()
        </button>
        <button type="button" className={BTN} onClick={() => setIds((l) => [{ id: withoutRandomUUID(newId), fallback: true }, ...l].slice(0, 5))}>
          newId() on plain http
        </button>
        <span className="text-sm text-zinc-600">
          this page has <code className="rounded bg-white px-1">crypto.randomUUID</code>: {has ? "yes" : "no, so every id is the fallback"}
        </span>
      </div>

      <ul className="space-y-1 font-mono text-sm" aria-live="polite">
        {ids.map(({ id, fallback }) => (
          <li key={id} className="flex gap-3">
            <span>{id}</span>
            <span className="text-zinc-500">{fallback ? "time + random" : "randomUUID"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
