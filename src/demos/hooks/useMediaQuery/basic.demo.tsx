"use client";

import { useMediaQuery } from "@/hooks/useMediaQuery.hooks";
import { cn } from "@/lib/tools/cn.tools";

function Query({ query, note }: { query: string; note: string }) {
  // Each call subscribes to one query, and re-renders only when its answer flips.
  const matches = useMediaQuery(query);

  return (
    <li className="flex items-center gap-3 border-b border-rule py-2.5 text-sm last:border-b-0">
      <span
        className={cn(
          "w-14 shrink-0 rounded px-1.5 py-0.5 text-center font-mono text-xs",
          matches ? "bg-emerald-100 text-emerald-800" : "bg-zinc-100 text-zinc-500",
        )}
      >
        {String(matches)}
      </span>
      <code className="font-mono text-[0.8125rem]">{query}</code>
      <span className="ms-auto hidden text-quiet sm:block">{note}</span>
    </li>
  );
}

export default function Demo() {
  return (
    <ul className="mx-auto max-w-xl rounded-md border border-rule bg-white px-4">
      <Query query="(min-width: 40rem)" note="wider than 640px" />
      <Query query="(min-width: 64rem)" note="wider than 1024px" />
      <Query query="(orientation: portrait)" note="taller than wide" />
      <Query query="(hover: hover)" note="a mouse, not a finger" />
      <Query query="(prefers-reduced-motion: reduce)" note="asks for less motion" />
      <Query query="(prefers-color-scheme: dark)" note="dark mode" />
    </ul>
  );
}
