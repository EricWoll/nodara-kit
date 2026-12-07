"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardPending } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

// A status bar, as an editor has: it says nothing until a sequence has begun, then what can follow.
function WhichKey() {
  const pending = useKeyboardPending();

  if (!pending) return <p className="text-quiet">Ready.</p>;

  return (
    <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {pending.keys.map((key, index) => (
        <Keys key={index} binding={key} />
      ))}
      {pending.options.map((option) => (
        <span key={option.binding} className="inline-flex items-center gap-1">
          <Keys binding={option.binding} /> {option.title ?? (option.more ? "…" : option.id)}
        </span>
      ))}
    </p>
  );
}

function Panel() {
  const [said, setSaid] = useState("");
  const go = (title: string) => ({ title, handler: () => setSaid(title) });

  useKeyboard({
    "space f f": go("Find a file"),
    "space f r": go("Recent files"),
    "space b b": go("Switch buffer"),
    "space b d": go("Close buffer"),
    "space w v": go("Split vertically"),
    "space w s": go("Split horizontally"),
  });

  return (
    <div className="space-y-3">
      <p className="text-quiet">
        Press <Keys binding="space" /> and follow the hints: <Keys binding="f" /> <Keys binding="b" /> <Keys binding="w" />.
      </p>
      <div className="min-h-8 rounded-md border border-rule bg-white px-3 py-1.5">
        <WhichKey />
      </div>
      <p aria-live="polite">{said && `Did: ${said}`}</p>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage sequenceTimeout={2500} hint="Click in the box, then press Space. This one waits 2.5 seconds between keys.">
      <Panel />
    </KeyStage>
  );
}
