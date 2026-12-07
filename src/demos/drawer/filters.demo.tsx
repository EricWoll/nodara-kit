"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Drawer } from "@/components/ui/drawer/drawer.components";

const CATEGORIES = ["Books", "Games", "Music", "Film"];

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[]>([]);

  return (
    <div className="flex flex-col items-start gap-3">
      <button
        type="button"
        onClick={() => {
          setDraft(applied);
          setOpen(true);
        }}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        Filters{applied.length > 0 && ` (${applied.length})`}
      </button>

      {/* dismissible={false}: Escape and the backdrop do nothing, so unsaved
          choices can’t be lost by accident. The buttons are the only way out. */}
      <Drawer open={open} onOpenChange={setOpen} label="Filters" side="right" dismissible={false} className="p-5">
        <div className="flex min-h-full flex-col">
        <h2 className="text-lg font-semibold">Filters</h2>
        <fieldset className="mt-4 flex flex-col gap-2">
          <legend className="sr-only">Categories</legend>
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.includes(c)}
                onChange={(e) => setDraft((d) => (e.target.checked ? [...d, c] : d.filter((x) => x !== c)))}
              />
              {c}
            </label>
          ))}
        </fieldset>
        <div className="mt-auto flex justify-end gap-2 pt-6">
          <button type="button" onClick={() => setOpen(false)} className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setApplied(draft);
              setOpen(false);
            }}
            className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700"
          >
            Apply
          </button>
        </div>
        </div>
      </Drawer>

      <p className="text-sm text-zinc-600">Applied: {applied.length ? applied.join(", ") : "none"}</p>
    </div>
  );
}
