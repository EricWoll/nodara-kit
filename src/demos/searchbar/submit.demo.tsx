"use client";

import { useState } from "react";
import { SearchBar } from "@/components/ui/searchBar/searchBar.components";

export default function Demo() {
  const [last, setLast] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {/* Searches on Enter or a click on the magnifier. An empty box searches too, unless preventEmpty is set. */}
      <SearchBar
        aria-label="Search the docs"
        placeholder="Search the docs"
        onSearch={setLast}
        onClear={() => setLast(null)}
        className="h-10 rounded-md border border-zinc-300 bg-white"
      />
      <p className="text-sm text-zinc-600">{last === null ? "Press Enter to search." : last === "" ? "Searched for an empty box." : `Searched for “${last}”.`}</p>
    </div>
  );
}
