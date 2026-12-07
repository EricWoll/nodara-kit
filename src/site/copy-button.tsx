"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/tools/cn.tools";
import { withSetup } from "@/site/setup";
import { useSetup } from "@/site/use-setup";

/**
 * Copies `text`, with the viewer's import path in its imports and their registry name in its commands, so what is
 * pasted is what the code block shows.
 * Announces the result politely for screen readers.
 */
export function CopyButton({
  text,
  label = "Copy code",
  className,
  pinned = false,
}: {
  text: string;
  label?: string;
  className?: string;
  /** Copy `text` as it is, without the viewer's import path and registry name. */
  pinned?: boolean;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const setup = useSetup();

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(pinned ? text : withSetup(text, setup));
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-xs text-quiet transition-colors hover:bg-plate hover:text-ink",
        className,
      )}
    >
      {state === "copied" ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      <span>{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label}</span>
      <span role="status" className="sr-only">
        {state === "copied" ? "Copied to clipboard" : state === "failed" ? "Could not copy" : ""}
      </span>
    </button>
  );
}
