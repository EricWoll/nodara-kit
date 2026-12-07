"use client";

import type { ReactNode } from "react";

import { useKeyHeld } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Cap({ name, shown }: { name: string; shown?: ReactNode }) {
  // Re-renders when this key goes down or up, and for no other.
  const held = useKeyHeld(name);

  return (
    <li
      data-held={held ? "" : undefined}
      className="flex min-w-24 flex-col items-center gap-1 rounded-md border border-rule bg-white px-3 py-2 transition-colors data-held:border-signal data-held:bg-signal/10"
    >
      {shown ?? <Keys binding={name} />}
      <span className="text-xs text-quiet">{held ? "down" : "up"}</span>
    </li>
  );
}

function Panel() {
  return (
    <div className="space-y-3">
      <p className="text-quiet">
        Hold keys, in any mix. Let the window lose focus (click away) and all of them are let go. <code>mod</code> is the platform’s main modifier.
      </p>
      <ul className="flex flex-wrap gap-2">
        <Cap name="shift" />
        <Cap name="alt" />
        <Cap name="ctrl" />
        <Cap name="meta" />
        <Cap name="mod" shown={<code>mod</code>} />
        <Cap name="k" />
        <Cap name="KeyJ" shown={<Keys binding="j" />} />
      </ul>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage hint="Click in the box, then hold keys.">
      <Panel />
    </KeyStage>
  );
}
