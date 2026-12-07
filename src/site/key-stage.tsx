"use client";

import { useMemo, useState, type ReactNode } from "react";

import { Kbd, type KbdProps } from "@/components/ui/kbd/kbd.components";
import { createKeyboardEngine } from "@/lib/engines/keyboardEngine/keyboardEngine";
import type { KeyboardPlatform } from "@/lib/engines/keyboardEngine/keyboardBindings";
import { KeyboardEngineProvider } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";
import { cn } from "@/lib/tools/cn.tools";

/**
 * A panel for the keyboard demos. It gives the demo an engine that listens to the panel and not to the whole
 * window, so the demos on one page don't answer each other's keys, and focus has to be inside to count.
 *
 * Only the demos use it. On your page you would leave it out: the shared engine of the window is the default.
 */
export function KeyStage({ children, hint = "Click in the box, then press keys.", platform, sequenceTimeout = 900, className }: { children: ReactNode; hint?: string; platform?: KeyboardPlatform; sequenceTimeout?: number; className?: string }) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null);

  // Before the panel exists (the server, the first render) the engine listens to nothing, and the demo renders as it will.
  const engine = useMemo(() => createKeyboardEngine({ target: stage, platform, sequenceTimeout }), [stage, platform, sequenceTimeout]);

  return (
    <div
      ref={setStage}
      tabIndex={0}
      role="group"
      aria-label="Keyboard demo: focus it, then press keys"
      className={cn("rounded-lg border border-rule bg-plate/40 p-4 text-sm outline-none transition-colors focus-within:border-signal focus-visible:border-signal", className)}
    >
      <p className="mb-3 text-xs text-quiet">{hint}</p>
      <KeyboardEngineProvider engine={engine}>{children}</KeyboardEngineProvider>
    </div>
  );
}

/** `Kbd` drawn as keycaps, for the demos. */
export function Keys({ className, ...props }: KbdProps) {
  return (
    <Kbd
      {...props}
      className={cn(
        "inline-flex items-center gap-0.5 whitespace-nowrap",
        "[&_[data-key]]:inline-block [&_[data-key]]:min-w-6 [&_[data-key]]:rounded [&_[data-key]]:border [&_[data-key]]:border-rule [&_[data-key]]:border-b-2 [&_[data-key]]:bg-white [&_[data-key]]:px-1.5 [&_[data-key]]:text-center [&_[data-key]]:font-mono [&_[data-key]]:text-xs",
        "[&_[data-separator]]:mx-0.5 [&_[data-separator]]:text-quiet [&_[data-chord]]:inline-flex [&_[data-chord]]:items-center [&_[data-chord]]:gap-0.5",
        className,
      )}
    />
  );
}
