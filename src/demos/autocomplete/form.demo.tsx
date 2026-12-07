"use client";

import { useState } from "react";
import { X } from "lucide-react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  useAutocomplete,
} from "@/components/ui/autocomplete/autocomplete.components";

const CITIES = [
  { id: "par", name: "Paris" },
  { id: "lon", name: "London" },
  { id: "rom", name: "Rome" },
  { id: "ber", name: "Berlin" },
  { id: "lis", name: "Lisbon" },
];

/** The input shows a label, so a native form needs the value from somewhere else. */
function HiddenField({ name }: { name: string }) {
  const { value } = useAutocomplete();
  return <input type="hidden" name={name} value={value} />;
}

export default function Demo() {
  const [query, setQuery] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const results = CITIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <form
      className="flex flex-col items-start gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("city")));
      }}
    >
      <label htmlFor="destination" className="text-sm font-medium">
        Destination
      </label>
      <Autocomplete
        className="relative w-72"
        // Starts with a value. The component can't look a label up for it, so
        // you pass the label along.
        defaultValue="par"
        valueLabel="Paris"
        keepInputOnSelect
        isEmpty={results.length === 0}
        onQueryChange={setQuery}
      >
        <AutocompleteInput
          id="destination"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 pe-8 outline-none focus-visible:border-zinc-900"
        />
        <AutocompleteClear
          aria-label="Clear destination"
          className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-900"
        >
          <X className="size-4" />
        </AutocompleteClear>
        <HiddenField name="city" />
        <AutocompleteContent aria-label="Destinations">
          {results.map((c) => (
            <AutocompleteItem key={c.id} value={c.id} label={c.name}>
              {c.name}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>
      <div className="flex items-center gap-3">
        <button type="submit" className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700">
          Book
        </button>
        {sent !== null && <span className="text-sm text-zinc-600">Form sent city={JSON.stringify(sent)}</span>}
      </div>
    </form>
  );
}
