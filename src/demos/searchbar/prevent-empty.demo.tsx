"use client";

import { useState } from "react";
import { SearchBar } from "@/components/ui/searchBar/searchBar.components";

const CITIES = ["Amsterdam", "Athens", "Auckland", "Barcelona", "Berlin", "Bogotá", "Brussels", "Cairo", "Cape Town", "Copenhagen", "Dublin", "Lagos", "Lima", "Lisbon", "Madrid", "Nairobi", "Oslo", "Paris", "Prague", "Rome", "Seoul", "Tokyo", "Vienna"];

// Use case: filter a list as you type, 250 ms after the last keystroke. Enter
// and the magnifier still search at once. Because an empty query never reaches
// onSearch, the list is reset in onClear.
export default function Demo() {
  const [query, setQuery] = useState("");
  const shown = CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="w-full max-w-sm">
      <SearchBar
        aria-label="Filter cities"
        placeholder="Filter cities"
        preventEmpty
        searchOn="change"
        debounce={250}
        onSearch={setQuery}
        onClear={() => setQuery("")}
        className="h-10 rounded-md border border-zinc-300 bg-white"
      />
      <p aria-live="polite" className="mt-2 text-sm text-zinc-600">
        {shown.length} of {CITIES.length} cities
      </p>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        {shown.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </div>
  );
}
