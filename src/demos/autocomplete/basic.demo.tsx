"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

const CITIES = ["Berlin", "Lagos", "Lisbon", "London", "Mexico City", "Mumbai", "Nairobi", "New York", "Paris", "Rome", "Seoul", "Sydney", "Tokyo", "Toronto"];

export default function Demo() {
  // You filter. The component only needs to be told when nothing matched.
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState("");
  const results = CITIES.filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex flex-col gap-2">
      <Autocomplete
        className="relative w-72"
        keepInputOnSelect
        isEmpty={results.length === 0}
        onQueryChange={setQuery}
        onValueChange={(value) => setChosen(value)}
      >
        <AutocompleteInput
          aria-label="City"
          placeholder="Search cities"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 pe-8 outline-none focus-visible:border-zinc-900"
        />
        <AutocompleteClear className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer px-1 text-zinc-500 hover:text-zinc-900" />
        <AutocompleteContent aria-label="Cities">
          {results.map((city) => (
            <AutocompleteItem key={city} value={city}>
              {city}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>
      <p className="text-sm text-zinc-600">Chosen: {chosen || "nothing yet"}</p>
    </div>
  );
}
