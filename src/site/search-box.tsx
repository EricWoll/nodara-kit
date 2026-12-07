"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteSeparator,
} from "@/components/ui/autocomplete/autocomplete.components";
import { cn } from "@/lib/tools/cn.tools";
import type { SearchEntry } from "@/content/search";

const KINDS = ["Components", "Hooks", "Tools", "State", "Contexts", "Engines", "Demos", "Pages"] as const;

/** Lower is better. `null` means no match. */
function score(entry: SearchEntry, needle: string): number | null {
  const title = entry.title.toLowerCase();
  if (title.startsWith(needle)) return 0;
  if (title.split(/\W+/).some((w) => w.startsWith(needle))) return 1;
  if (title.includes(needle)) return 2;
  if (`${entry.hint} ${entry.keywords ?? ""}`.toLowerCase().includes(needle)) return 3;
  return null;
}

export function SearchBox({ index, size = "header", className }: { index: SearchEntry[]; size?: "header" | "hero"; className?: string }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const hero = size === "hero";

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    // Nothing typed: offer the components.
    if (!needle) return index.filter((e) => e.kind === "Components");

    return index
      .map((entry) => ({ entry, rank: score(entry, needle) }))
      .filter((r): r is { entry: SearchEntry; rank: number } => r.rank !== null)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 14)
      .map((r) => r.entry);
  }, [index, query]);

  // The group of the best match comes first, so an exact hit is not under a scroll because its kind is listed last.
  // `results` is sorted best first, so a group's position there is its rank; the order of `KINDS` settles a tie.
  const groups = KINDS.map((kind) => [kind, results.filter((r) => r.kind === kind)] as const)
    .filter(([, items]) => items.length > 0)
    .sort(([, a], [, b]) => results.indexOf(a[0]) - results.indexOf(b[0]));

  // "/" jumps to the search, unless you are already typing somewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const t = event.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Autocomplete className={cn("relative", className)} isEmpty={results.length === 0} onQueryChange={setQuery}>
      <Search
        aria-hidden
        className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-quiet", hero ? "start-4 size-5" : "start-3 size-4")}
      />
      <AutocompleteInput
        ref={inputRef}
        aria-label="Search components, hooks, tools and demos"
        placeholder={hero ? "Search components, props and demos" : "Search"}
        className={cn(
          "w-full border border-rule bg-white outline-none transition-colors placeholder:text-quiet focus-visible:border-signal focus-visible:ring-2 focus-visible:ring-signal/25",
          hero ? "rounded-lg py-3.5 ps-12 pe-12 text-lg" : "rounded-md py-1.5 ps-9 pe-14 text-sm",
        )}
      />
      {!query && (
        <kbd
          aria-hidden
          className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 rounded border border-rule bg-paper px-1.5 text-xs text-quiet"
        >
          /
        </kbd>
      )}
      <AutocompleteClear className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer px-1 text-lg leading-none text-quiet hover:text-ink" />
      <AutocompleteContent aria-label="Search results" emptyState={<>Nothing called “{query.trim()}”. Try a component or a prop name.</>} className={hero ? "max-h-96" : "max-h-[min(24rem,70dvh)]"}>
        {groups.map(([kind, items], i) => (
          <div key={kind}>
            {i > 0 && <AutocompleteSeparator />}
            <AutocompleteGroup label={kind}>
              {items.map((entry) => (
                <AutocompleteItem key={entry.href} value={entry.href} label={entry.title} asChild>
                  <Link href={entry.href}>
                    <span className="truncate">{entry.title}</span>
                    <span className="ms-auto truncate ps-3 text-xs text-quiet">{entry.hint}</span>
                  </Link>
                </AutocompleteItem>
              ))}
            </AutocompleteGroup>
          </div>
        ))}
      </AutocompleteContent>
    </Autocomplete>
  );
}
