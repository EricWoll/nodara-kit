"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";

export interface UseChip {
  name: string;
  part?: string;
  type?: string;
  default?: string | null;
  description?: string;
}

/**
 * The props a demo is about. Hover or focus one to read what it does, straight
 * from the component's own documentation.
 */
export function UseChips({ chips }: { chips: UseChip[] }) {
  if (chips.length === 0) return null;

  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Props used in this demo">
      {chips.map((chip) => (
        <li key={chip.name}>
          {chip.description !== undefined ? (
            <Popover>
              <PopoverTrigger className="cursor-help rounded border border-rule bg-white px-1.5 py-0.5 font-mono text-xs text-ink hover:border-signal hover:text-signal">
                {chip.name}
              </PopoverTrigger>
              <PopoverContent
                aria-label={`${chip.name}`}
                side="bottom"
                align="start"
                className="w-80 max-w-[90vw] p-3 text-sm"
              >
                <p className="font-mono text-xs text-quiet">
                  {chip.part}
                  <span className="text-ink">.{chip.name}</span>
                </p>
                <p className="mt-1 font-mono text-xs break-words text-ink">{chip.type}</p>
                {chip.default && (
                  <p className="mt-1 text-xs text-quiet">
                    Default <code className="font-mono text-ink">{chip.default}</code>
                  </p>
                )}
                {chip.description && <p className="mt-2 text-zinc-700">{chip.description}</p>}
              </PopoverContent>
            </Popover>
          ) : (
            <span className="rounded border border-rule bg-white px-1.5 py-0.5 font-mono text-xs text-ink">{chip.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
