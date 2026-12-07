"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteSeparator,
} from "@/components/ui/autocomplete/autocomplete.components";

const REGIONS: Record<string, { name: string; closed?: boolean }[]> = {
  Europe: [{ name: "Paris" }, { name: "Rome" }, { name: "Lisbon" }],
  Asia: [{ name: "Tokyo" }, { name: "Seoul" }, { name: "Mumbai" }],
  Africa: [{ name: "Cairo" }, { name: "Lagos", closed: true }, { name: "Nairobi" }],
};

export default function Demo() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const groups = Object.entries(REGIONS)
    .map(([region, cities]) => [region, cities.filter((c) => c.name.toLowerCase().includes(needle))] as const)
    .filter(([, cities]) => cities.length > 0);

  return (
    <Autocomplete className="relative w-72" keepInputOnSelect isEmpty={groups.length === 0} onQueryChange={setQuery}>
      <AutocompleteInput
        aria-label="City by region"
        placeholder="Search by region"
        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 pe-8 outline-none focus-visible:border-zinc-900"
      />
      <AutocompleteClear className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer px-1 text-zinc-500 hover:text-zinc-900" />
      <AutocompleteContent
        aria-label="Cities by region"
        emptyState={<>Nothing matches “{query.trim()}”. Try “to”.</>}
      >
        {groups.map(([region, cities], i) => (
          <div key={region}>
            {i > 0 && <AutocompleteSeparator />}
            <AutocompleteGroup label={region}>
              {cities.map((city) => (
                <AutocompleteItem
                  key={city.name}
                  value={city.name}
                  // Can't be highlighted or chosen. Arrow keys skip it.
                  disabled={city.closed}
                  // data-selected marks the chosen option, data-active the highlighted one.
                  className="data-[selected=true]:text-blue-700"
                >
                  {city.name}
                  {city.closed && <span className="ms-auto text-xs">closed</span>}
                </AutocompleteItem>
              ))}
            </AutocompleteGroup>
          </div>
        ))}
      </AutocompleteContent>
    </Autocomplete>
  );
}
