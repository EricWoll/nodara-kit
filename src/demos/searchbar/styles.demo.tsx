"use client";

import { SearchBar } from "@/components/ui/searchBar/searchBar.components";

const noop = () => {};

// `className` styles the wrapper (size, border, radius). `inputClassName` styles the input.
export default function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SearchBar
        aria-label="Pill"
        placeholder="Pill"
        onSearch={noop}
        className="h-11 rounded-full border border-zinc-300 bg-white px-1"
        inputClassName="px-3"
      />
      <SearchBar
        aria-label="Underline"
        placeholder="Underline"
        onSearch={noop}
        className="h-10 border-b-2 border-zinc-900"
      />
      <SearchBar
        aria-label="Compact"
        placeholder="Compact"
        onSearch={noop}
        className="h-8 rounded border border-zinc-300 bg-zinc-100"
        inputClassName="text-sm"
      />
      <SearchBar aria-label="Disabled" placeholder="Disabled" disabled onSearch={noop} className="h-10 rounded-md border border-zinc-300 bg-white opacity-60" />
    </div>
  );
}
