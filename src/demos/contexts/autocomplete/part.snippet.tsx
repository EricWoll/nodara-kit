"use client";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  useAutocomplete,
} from "@/components/ui/autocomplete/autocomplete.components";

// A part of your own. Anything inside <Autocomplete> can read what it shows and drive it.
function Status() {
  const { isOpen, value, display } = useAutocomplete();

  return (
    <p aria-live="polite" className="text-xs text-zinc-500">
      {isOpen ? "Suggestions are showing" : value ? `Chosen: ${display}` : "Type to search"}
    </p>
  );
}

function StartOver() {
  const { display, clear, inputRef } = useAutocomplete();
  if (!display) return null;

  return (
    <button
      type="button"
      onClick={() => {
        clear();
        inputRef.current?.focus(); // focus stays in the field: that's the pattern
      }}
    >
      Start over
    </button>
  );
}

export function CitySearch({ cities }: { cities: string[] }) {
  return (
    <Autocomplete isEmpty={cities.length === 0}>
      <AutocompleteInput aria-label="City" />
      <AutocompleteContent aria-label="Cities">
        {cities.map((city) => (
          <AutocompleteItem key={city} value={city}>
            {city}
          </AutocompleteItem>
        ))}
      </AutocompleteContent>
      <StartOver />
      <Status />
    </Autocomplete>
  );
}
