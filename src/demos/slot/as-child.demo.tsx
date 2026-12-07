"use client";

import type { ComponentProps, Ref } from "react";
import { Slot } from "@/components/ui/slot/slot.components";
import { cn } from "@/lib/tools/cn.tools";

type BadgeProps = ComponentProps<"span"> & {
  /** Render the child you give it, instead of a <span>. */
  asChild?: boolean;
};

// The whole of `asChild`: the same props go to a Slot, or to the element the component would have been.
function Badge({ asChild = false, className, children, ref, ...props }: BadgeProps) {
  const classes = cn(
    "inline-flex items-center rounded-full border border-rule bg-white px-2.5 py-0.5 text-xs font-medium",
    className,
  );

  if (asChild) {
    return (
      <Slot {...props} className={classes} ref={ref as Ref<HTMLElement>}>
        {children}
      </Slot>
    );
  }

  return (
    <span {...props} className={classes} ref={ref}>
      {children}
    </span>
  );
}

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge>A span</Badge>
      <Badge asChild className="text-signal hover:border-signal">
        <a href="/components/slot">A link</a>
      </Badge>
      <Badge asChild className="cursor-pointer hover:border-zinc-400">
        <button type="button" onClick={() => alert("A button, with the badge’s look.")}>
          A button
        </button>
      </Badge>
    </div>
  );
}
