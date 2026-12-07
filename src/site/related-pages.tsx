"use client";

import Link from "next/link";
import { Link2 } from "lucide-react";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";

/**
 * The pages that go with this one, in a popover. It is the only thing at the top of a page that isn't already on it:
 * the import line and the source file are shown below, where they can be read and copied.
 */
export function RelatedPages({ related }: { related: { href: string; name: string }[] }) {
  if (related.length === 0) return null;

  return (
    <Popover clickToOpen>
      <PopoverTrigger className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
        <Link2 className="size-4" aria-hidden />
        Related
      </PopoverTrigger>
      <PopoverContent aria-label="Related pages" side="bottom" align="end" className="w-60 p-1.5 text-sm">
        <ul>
          {related.map((r) => (
            <li key={r.href}>
              {/* Choosing one goes to its page, and the popover has done its job. */}
              <PopoverClose asChild>
                <Link href={r.href} className="block rounded px-2.5 py-1.5 text-ink hover:bg-plate">
                  {r.name}
                </Link>
              </PopoverClose>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
