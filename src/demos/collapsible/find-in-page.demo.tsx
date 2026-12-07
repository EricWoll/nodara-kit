"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

export default function Demo() {
  return (
    <div className="w-full max-w-md space-y-3">
      <Collapsible className="rounded-md border border-zinc-200 bg-white">
        <CollapsibleTrigger className="w-full rounded-md px-4 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-400">
          Field notes
        </CollapsibleTrigger>

        {/* Folded away, but the browser can still see inside: a search that matches opens it. */}
        <CollapsibleContent hiddenUntilFound className="px-4 pb-3 text-zinc-600">
          The <mark id="collapsible-quokka" className="rounded bg-yellow-200 px-0.5">quokka</mark> is a small marsupial that lives on a few islands off Western Australia.
        </CollapsibleContent>
      </Collapsible>

      <p className="text-sm text-zinc-600">
        Press <kbd className="rounded border border-zinc-300 bg-white px-1">Ctrl</kbd> + <kbd className="rounded border border-zinc-300 bg-white px-1">F</kbd> (<kbd className="rounded border border-zinc-300 bg-white px-1">⌘</kbd> + <kbd className="rounded border border-zinc-300 bg-white px-1">F</kbd> on a Mac) and search for “quokka”, or{" "}
        <a href="#collapsible-quokka" className="text-blue-700 underline underline-offset-2">
          follow a link to it
        </a>
        . Where the browser can’t do this, the section stays folded until you open it.
      </p>
    </div>
  );
}
