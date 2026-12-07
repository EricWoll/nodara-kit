"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

const FRUIT = [
  "Apple",
  "Apricot",
  "Banana",
  "Cherry",
  "Fig",
  "Grape",
  "Mango",
  "Peach",
  "Pear",
  "Plum",
];

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = FRUIT.filter((f) =>
    f.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex flex-col items-start gap-3">
      <Autocomplete
        className="w-72"
        keepInputOnSelect
        // Tabbing in doesn't open it. Clicking, typing and arrow keys do.
        openOnFocus={false}
        open={open}
        onOpenChange={setOpen}
        isEmpty={results.length === 0}
        onQueryChange={setQuery}
      >
        <AutocompleteInput
          aria-label="Fruit"
          placeholder="Click or type"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 outline-none focus-visible:border-zinc-900"
        />
        {/* Hung off the right edge, wider than the input, above it. It flips
            below if there is no room, and follows the input on scroll. */}
        <AutocompleteContent
          aria-label="Fruit"
          side="top"
          align="end"
          sideOffset={10}
          className="w-96 max-h-48"
        >
          {results.map((f) => (
            <AutocompleteItem key={f} value={f}>
              {f}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>

      <div className="flex items-center gap-3 text-sm">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1 hover:bg-zinc-50"
        >
          {open ? "Close the list" : "Open the list"}
        </button>
        <span className="text-zinc-600">open: {String(open)}</span>
      </div>
    </div>
  );
}
