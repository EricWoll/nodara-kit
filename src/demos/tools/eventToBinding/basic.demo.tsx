"use client";

import { useState, type KeyboardEvent } from "react";

import { eventToBinding, type KeyboardPlatform } from "@/lib/engines/keyboardEngine/keyboardBindings";

interface Seen {
  key: string;
  code: string;
  mods: string;
  bindings: Record<KeyboardPlatform, string | null>;
  plain: string | null;
}

export default function Demo() {
  const [seen, setSeen] = useState<Seen | null>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Keep the browser's own shortcuts out of the way of the demo, but never the way out of the field.
    if (event.key !== "Tab") event.preventDefault();

    const mods = [event.ctrlKey && "ctrl", event.altKey && "alt", event.shiftKey && "shift", event.metaKey && "meta"].filter(Boolean).join("+");

    setSeen({
      key: event.key,
      code: event.code,
      mods: mods || "none",
      // The same press as it is written for each keyboard: `mod` is whichever key is the main modifier there.
      bindings: {
        mac: eventToBinding(event.nativeEvent, { platform: "mac" }),
        windows: eventToBinding(event.nativeEvent, { platform: "windows" }),
        linux: eventToBinding(event.nativeEvent, { platform: "linux" }),
      },
      // Not portable: exactly the modifiers that were down.
      plain: eventToBinding(event.nativeEvent, { portable: false }),
    });
  };

  return (
    <div className="space-y-3 text-sm">
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="rounded-md border border-dashed border-rule bg-white p-6 text-center text-quiet outline-none focus:border-signal focus:text-ink"
      >
        Click, then press a key or a chord. Try Option+K on a Mac, ?, and a letter on another layout.
      </div>

      {seen && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-md border border-rule bg-white p-3">
          <dt className="text-quiet">event.key</dt>
          <dd className="font-mono">{JSON.stringify(seen.key)}</dd>
          <dt className="text-quiet">event.code</dt>
          <dd className="font-mono">{seen.code}</dd>
          <dt className="text-quiet">modifiers</dt>
          <dd className="font-mono">{seen.mods}</dd>
          <dt className="text-quiet">portable</dt>
          <dd className="font-mono">{String(seen.bindings.mac)} on a Mac, {String(seen.bindings.windows)} on Windows</dd>
          <dt className="text-quiet">not portable</dt>
          <dd className="font-mono">{String(seen.plain)}</dd>
        </dl>
      )}
    </div>
  );
}
