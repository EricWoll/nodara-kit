"use client";

import { useBreakpoint } from "@/hooks/useWindowSize.hooks";
import { cn } from "@/lib/tools/cn.tools";

const NAMES = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;

export default function Demo() {
  // One name, and it re-renders only when the name changes, not on every pixel.
  const breakpoint = useBreakpoint();

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4">
      <p className="text-sm text-quiet">
        The window is <strong className="font-mono text-ink">{breakpoint}</strong>.
      </p>
      <ol className="flex w-full overflow-hidden rounded-md border border-rule bg-white text-center font-mono text-xs">
        {NAMES.map((name) => (
          <li
            key={name}
            aria-current={name === breakpoint ? "true" : undefined}
            className={cn("flex-1 border-s border-rule py-2 first:border-s-0", name === breakpoint ? "bg-signal text-white" : "text-quiet")}
          >
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
