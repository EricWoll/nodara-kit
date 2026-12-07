"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

const CITIES = [
  { id: "syd", name: "Sydney" },
  { id: "cai", name: "Cairo" },
  { id: "tok", name: "Tokyo" },
  { id: "tor", name: "Toronto" },
];

export default function Demo() {
  const [query, setQuery] = useState("");
  // Keep the pair. The label is what the input shows.
  const [city, setCity] = useState({ value: "tok", label: "Tokyo" });
  const results = CITIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  const set = (id: string) => {
    const found = CITIES.find((c) => c.id === id);
    setCity(found ? { value: found.id, label: found.name } : { value: "", label: "" });
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-3">
      <Autocomplete
        className="relative w-72"
        keepInputOnSelect
        value={city.value}
        valueLabel={city.label}
        // Editing the text calls this with ("", ""), so your state clears too.
        onValueChange={(value, label) => setCity({ value, label })}
        isEmpty={results.length === 0}
        onQueryChange={setQuery}
      >
        <AutocompleteInput
          aria-label="City"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 pe-8 outline-none focus-visible:border-zinc-900"
        />
        <AutocompleteClear className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer px-1 text-zinc-500 hover:text-zinc-900" />
        <AutocompleteContent aria-label="Cities">
          {results.map((c) => (
            <AutocompleteItem key={c.id} value={c.id} label={c.name}>
              {c.name}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>

      <div className="flex flex-wrap gap-2">
        {[
          ["Sydney", "syd"],
          ["Cairo", "cai"],
          ["Reset", ""],
        ].map(([label, id]) => (
          <button
            key={label}
            type="button"
            onClick={() => set(id)}
            className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-sm hover:bg-zinc-50"
          >
            {label === "Reset" ? label : `Set ${label}`}
          </button>
        ))}
      </div>
      <pre className="text-xs text-zinc-600">{JSON.stringify(city)}</pre>
    </div>
  );
}
