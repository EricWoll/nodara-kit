"use client";

import { useId, useState } from "react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteSync,
} from "@/components/ui/autocomplete/autocomplete.components";

const CITIES = ["Berlin", "Lisbon", "London", "Paris", "Rome", "Tokyo"];
const LANGUAGES = ["Go", "Kotlin", "Python", "Rust", "TypeScript", "Zig"];

/** One input. What it types and which options it lists stay its own. */
function Field({ label, options }: { label: string; options: string[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const results = options.filter((o) =>
    o.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-1">
      {/* The label wraps only its own text. Wrapping the Autocomplete would make
          the whole box, the clear button and the open list forward clicks to the input. */}
      <label htmlFor={id} className="self-start text-xs text-zinc-600">
        {label}
      </label>
      <Autocomplete
        className="relative w-56 text-sm text-zinc-900"
        keepInputOnSelect
        isEmpty={results.length === 0}
        onQueryChange={setQuery}
      >
        <AutocompleteInput
          id={id}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 pe-8 outline-none focus-visible:border-zinc-900"
        />
        <AutocompleteClear className="absolute end-1.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-zinc-500 hover:text-zinc-900" />
        <AutocompleteContent aria-label={`${label} options`}>
          {results.map((o) => (
            <AutocompleteItem key={o} value={o}>
              {o}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>
    </div>
  );
}

export default function Demo() {
  const [city, setCity] = useState("Paris");
  const [language, setLanguage] = useState("");

  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div className="flex flex-col gap-3">
        <h4 className="text-sm font-medium">Group A: three inputs, one city</h4>
        <AutocompleteSync
          defaultValue="Paris"
          valueLabel="Paris"
          onValueChange={(value) => setCity(value)}
        >
          <Field label="Header" options={CITIES} />
          <Field label="Sidebar" options={CITIES} />
          <Field label="Footer" options={CITIES} />
        </AutocompleteSync>
        <p className="text-xs text-zinc-600">
          Group A value: {JSON.stringify(city)}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h4 className="text-sm font-medium">Group B: its own language</h4>
        <AutocompleteSync onValueChange={(value) => setLanguage(value)}>
          <Field label="Primary" options={LANGUAGES} />
          <Field label="Mirror" options={LANGUAGES} />
        </AutocompleteSync>
        <p className="text-xs text-zinc-600">
          Group B value: {JSON.stringify(language)}
        </p>

        <h4 className="mt-2 text-sm font-medium">Outside every group</h4>
        <Field label="Standalone" options={CITIES} />
      </div>
    </div>
  );
}
