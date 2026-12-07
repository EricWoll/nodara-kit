"use client";

import { useState } from "react";
import { cn } from "@/lib/tools/cn.tools";

export default function Demo() {
  const [active, setActive] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [override, setOverride] = useState(false);

  // Falsy values are skipped, an object includes a class when its value is true,
  // and a later Tailwind class replaces an earlier one that sets the same thing.
  const className = cn(
    "rounded-md px-4 py-2 text-sm",
    active && "bg-signal text-white",
    { "opacity-40": disabled },
    override && "px-8 rounded-full",
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {(
          [
            ["active", active, setActive],
            ["disabled", disabled, setDisabled],
            ["override", override, setOverride],
          ] as const
        ).map(([name, value, set]) => (
          <label key={name} className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={value} onChange={(event) => set(event.target.checked)} />
            {name}
          </label>
        ))}
      </div>

      <div>
        <span className={className}>A button-ish thing</span>
      </div>

      <p className="rounded-md border border-rule bg-white px-3 py-2 font-mono text-[0.8125rem] break-words">{className}</p>
      <p className="text-sm text-quiet">
        With <em>override</em> on, <code className="font-mono">px-8</code> replaces <code className="font-mono">px-4</code> instead of both
        being left for the stylesheet&apos;s order to settle.
      </p>
    </div>
  );
}
