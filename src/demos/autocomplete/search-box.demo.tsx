"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

const PEOPLE = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Katherine Johnson", "Margaret Hamilton", "Tim Berners-Lee"];

export default function Demo() {
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState<string[]>([]);
  const results = PEOPLE.filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex flex-col gap-3">
      {/* No keepInputOnSelect: after a pick the box empties, ready for the next one. */}
      <Autocomplete className="w-72" isEmpty={results.length === 0} onQueryChange={setQuery}>
        <AutocompleteInput
          aria-label="Add a teammate"
          placeholder="Add a teammate"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 outline-none focus-visible:border-zinc-900"
        />
        <AutocompleteContent aria-label="People">
          {results.map((person) => (
            <AutocompleteItem
              key={person}
              value={person}
              // onSelect runs on every pick, even the same person twice.
              // onValueChange would stay quiet the second time.
              onSelect={() => setTeam((t) => (t.includes(person) ? t : [...t, person]))}
            >
              {person}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>

      <ul className="flex min-h-7 flex-wrap gap-1.5">
        {team.length === 0 && <li className="text-sm text-zinc-500">Nobody added yet.</li>}
        {team.map((person) => (
          <li key={person} className="flex items-center gap-1 rounded-full border border-zinc-300 bg-white ps-3 pe-1 text-sm">
            {person}
            <button
              type="button"
              aria-label={`Remove ${person}`}
              onClick={() => setTeam((t) => t.filter((p) => p !== person))}
              className="cursor-pointer rounded-full px-1.5 text-zinc-500 hover:text-zinc-900"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
