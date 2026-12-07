"use client";

import { useState } from "react";

import { useKeyboard, useKeyHeld } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Tool({ name, binding, onUse }: { name: string; binding: string; onUse: () => void }) {
  // The keys show only while Alt is down: the toolbar stays clean, and the keys are a look away.
  const peek = useKeyHeld("alt");

  useKeyboard({ [binding]: onUse });

  return (
    <button type="button" onClick={onUse} className="relative cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5">
      {name}
      {peek && (
        <span className="absolute -top-2.5 -end-1">
          <Keys binding={binding} />
        </span>
      )}
    </button>
  );
}

function Panel() {
  const [used, setUsed] = useState("");
  const shift = useKeyHeld("shift");

  return (
    <div className="space-y-4">
      <p className="text-quiet">
        Hold <Keys binding="alt" /> to see the keys of the tools. Hold <Keys binding="shift" /> and the tools change to do the other thing.
      </p>
      <div className="flex gap-3 pt-2">
        {[
          ["Select", "v"],
          ["Draw", "b"],
          ["Erase", "e"],
        ].map(([name, key]) => (
          <Tool key={name} name={shift ? `${name} (add)` : name} binding={key} onUse={() => setUsed(`${name}${shift ? " (add)" : ""}`)} />
        ))}
      </div>
      <p aria-live="polite">{used ? `Used: ${used}` : "Press v, b or e, or click."}</p>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage hint="Click in the box, then hold Alt (Option).">
      <Panel />
    </KeyStage>
  );
}
