"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

type Field = "cheese" | "drink" | "appetizer";
type Values = Record<Field, string>;
type Option = { value: string; label: string };

const FIELDS: Field[] = ["cheese", "drink", "appetizer"];

const EMPTY: Values = { cheese: "", drink: "", appetizer: "" };

const OPTIONS: Record<Field, Option[]> = {
  cheese: [
    { value: "cheddar", label: "Cheddar" },
    { value: "brie", label: "Brie" },
  ],
  drink: [
    { value: "ipa", label: "IPA" },
    { value: "champagne", label: "Champagne" },
  ],
  appetizer: [
    { value: "apple", label: "Apple slices" },
    { value: "baguette", label: "Baguette" },
  ],
};

// Each row is one pairing. Choose any one value and the rest follow.
const PAIRINGS: Values[] = [
  { cheese: "cheddar", drink: "ipa", appetizer: "apple" },
  { cheese: "brie", drink: "champagne", appetizer: "baguette" },
];

function PairingField({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string;
  onChange: (field: Field, value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const options = OPTIONS[field];

  // With a choice made, show every option so it's easy to change.
  const results = value
    ? options
    : options.filter((o) =>
        o.label.toLowerCase().includes(query.trim().toLowerCase()),
      );

  return (
    <Autocomplete
      className="w-72"
      keepInputOnSelect
      // Tabbing in doesn't open it. Clicking, typing and arrow keys do.
      openOnFocus={false}
      value={value}
      valueLabel={options.find((o) => o.value === value)?.label ?? ""}
      onValueChange={(next) => onChange(field, next)}
      onQueryChange={setQuery}
      isEmpty={results.length === 0}
    >
      <AutocompleteInput
        aria-label={field}
        placeholder={`Choose ${field}`}
        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 outline-none focus-visible:border-zinc-900"
      />
      <AutocompleteContent aria-label={field} className="max-h-48">
        {results.map((o) => (
          <AutocompleteItem key={o.value} value={o.value}>
            {o.label}
          </AutocompleteItem>
        ))}
      </AutocompleteContent>
    </Autocomplete>
  );
}

export default function Demo() {
  const [values, setValues] = useState<Values>(EMPTY);

  // Bumped for inputs that were filled in for the user, so they drop any
  // half-typed text and show the new value.
  const [epochs, setEpochs] = useState<Record<Field, number>>({
    cheese: 0,
    drink: 0,
    appetizer: 0,
  });

  function bump(fields: Field[]) {
    setEpochs((prev) => {
      const next = { ...prev };
      for (const f of fields) next[f] += 1;
      return next;
    });
  }

  function handleChange(field: Field, value: string) {
    const pairing = value
      ? PAIRINGS.find((row) => row[field] === value)
      : undefined;

    // Cleared, edited, or no pairing: only this field changes.
    if (!pairing) {
      setValues((prev) => ({ ...prev, [field]: value }));
      return;
    }

    setValues(pairing);
    bump(FIELDS.filter((f) => f !== field));
  }

  function reset() {
    setValues(EMPTY);
    bump(FIELDS);
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {FIELDS.map((field) => (
        <PairingField
          key={`${field}-${epochs[field]}`}
          field={field}
          value={values[field]}
          onChange={handleChange}
        />
      ))}

      <div className="flex items-center gap-3 text-sm">
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1 hover:bg-zinc-50"
        >
          Reset
        </button>
        <span className="text-zinc-600">{JSON.stringify(values)}</span>
      </div>
    </div>
  );
}
