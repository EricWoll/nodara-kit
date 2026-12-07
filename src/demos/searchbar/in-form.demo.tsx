"use client";

import { useState } from "react";
import { SearchBar } from "@/components/ui/searchBar/searchBar.components";

// Every other prop goes to the <input>, so `name` works and a <form> sees it.
// Enter doesn't call preventDefault: it searches AND submits the form.
export default function Demo() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("q")));
      }}
    >
      <SearchBar
        name="q"
        aria-label="Search"
        placeholder="Search"
        onSearch={() => {}}
        className="h-10 rounded-md border border-zinc-300 bg-white"
      />
      <p className="text-sm text-zinc-600">{submitted === null ? "Press Enter to submit the form." : `Form submitted q=“${submitted}”.`}</p>
    </form>
  );
}
