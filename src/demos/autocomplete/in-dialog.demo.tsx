"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog/dialog.components";

const ASSIGNEES = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Katherine Johnson", "Margaret Hamilton"];

export default function Demo() {
  const [query, setQuery] = useState("");
  const results = ASSIGNEES.filter((a) => a.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Dialog>
      <DialogTrigger className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700">
        Assign task
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Assign task</DialogTitle>
        </DialogHeader>
        <DialogDescription className="mt-1">
          The list opens in the browser’s top layer, so it appears above this dialog. No portal, no z-index.
        </DialogDescription>

        <Autocomplete className="mt-4" keepInputOnSelect isEmpty={results.length === 0} onQueryChange={setQuery}>
          <AutocompleteInput
            aria-label="Assignee"
            placeholder="Who should do it?"
            className="w-full rounded-md border border-zinc-300 px-3 py-1.5 outline-none focus-visible:border-zinc-900"
          />
          <AutocompleteContent aria-label="People">
            {results.map((a) => (
              <AutocompleteItem key={a} value={a}>
                {a}
              </AutocompleteItem>
            ))}
          </AutocompleteContent>
        </Autocomplete>

        <div className="mt-24 flex justify-end">
          <DialogClose className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50">Done</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
