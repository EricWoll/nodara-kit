"use client";

import { useEffect, useRef, useState } from "react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";

const CITIES = ["Berlin", "Lagos", "Lisbon", "London", "Mexico City", "Mumbai", "Nairobi", "New York", "Paris", "Rome", "Seoul", "Sydney", "Tokyo", "Toronto"];

/** Stands in for fetch(). Short queries are slower, so answers can arrive out of order. */
function search(query: string, signal: AbortSignal) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase()))),
      query.length < 3 ? 900 : 300,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

export default function Demo() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState(0);
  const chosen = useRef("");

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();

    // Wait for a pause in typing, then ask. The next keystroke aborts this one.
    const timer = setTimeout(() => {
      setRequests((n) => n + 1);
      search(query.trim(), controller.signal)
        .then((found) => {
          setResults(found);
          setLoading(false);
        })
        .catch(() => {});
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="flex flex-col gap-2">
      <Autocomplete
        className="relative w-72"
        keepInputOnSelect
        // Nothing to show and nothing on the way. With an empty input this
        // hides the list; with text it shows emptyState.
        isEmpty={!loading && results.length === 0}
        onValueChange={(_value, label) => (chosen.current = label)}
        onQueryChange={(text) => {
          // After a pick the input shows the label. That isn't a new search.
          if (text && text === chosen.current) return;
          setQuery(text);
        }}
      >
        <AutocompleteInput
          aria-label="Search cities (slow)"
          placeholder="Type two letters or more"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 pe-8 outline-none focus-visible:border-zinc-900"
        />
        <AutocompleteClear className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer px-1 text-zinc-500 hover:text-zinc-900" />
        <AutocompleteContent aria-label="Matching cities" aria-busy={loading} emptyState={<>No city called “{query.trim()}”.</>}>
          {loading && (
            <div role="status" className="px-2.5 py-1.5 text-zinc-500">
              Searching…
            </div>
          )}
          {/* Keep the previous results on screen while the next ones load. */}
          {results.map((city) => (
            <AutocompleteItem key={city} value={city}>
              {city}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>
      <p className="text-sm text-zinc-600">Requests sent: {requests}</p>
    </div>
  );
}
