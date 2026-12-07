"use client";

import { useState } from "react";
import { Link } from "react-router";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

const PAGES = [
  { href: "/components/dialog", name: "Dialog" },
  { href: "/components/drawer", name: "Drawer" },
  { href: "/components/dropdown", name: "Dropdown" },
  { href: "/components/popover", name: "Popover" },
  { href: "/components/tabs", name: "Tabs" },
];

export default function Demo() {
  const [query, setQuery] = useState("");
  const pages = PAGES.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Autocomplete className="w-72" isEmpty={pages.length === 0} onQueryChange={setQuery}>
      <AutocompleteInput
        aria-label="Go to a component"
        placeholder="Go to a component"
        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 outline-none focus-visible:border-zinc-900"
      />
      <AutocompleteContent aria-label="Components">
        {pages.map((page) => (
          // asChild: the option is the link. Arrow to it and press Enter to go.
          <AutocompleteItem key={page.href} value={page.href} label={page.name} asChild>
            <Link to={page.href}>{page.name}</Link>
          </AutocompleteItem>
        ))}
      </AutocompleteContent>
    </Autocomplete>
  );
}
