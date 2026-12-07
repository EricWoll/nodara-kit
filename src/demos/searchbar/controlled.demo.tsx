"use client";

import { useState } from "react";
import { SearchBar } from "@/components/ui/searchBar/searchBar.components";

const SUGGESTIONS = ["dialog", "focus trap", "popover", "z-index"];

// Controlled: the text is yours, so a chip can fill the box and run the search.
export default function Demo() {
  const [text, setText] = useState("");
  const [searched, setSearched] = useState("");

  function run(value: string) {
    setText(value);
    setSearched(value);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchBar
        aria-label="Search"
        value={text}
        onValueChange={setText}
        onSearch={setSearched}
        className="h-10 rounded-md border border-zinc-300 bg-white"
      />
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => run(s)}
            className="cursor-pointer rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 text-xs hover:bg-zinc-50"
          >
            {s}
          </button>
        ))}
      </div>
      <p className="text-sm text-zinc-600">
        text: “{text}”. last search: “{searched}”.
      </p>
    </div>
  );
}
