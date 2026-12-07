"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardPending } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Panel() {
  const [did, setDid] = useState("");
  const go = (title: string) => ({ title, handler: () => setDid(title) });

  useKeyboard({
    "g i": go("Go to the inbox"),
    "g s": go("Go to sent"),
    "g d": go("Go to the drafts"),
    "mod+k mod+c": go("Comment the lines"),
    "mod+k mod+u": go("Uncomment the lines"),
    // Also the start of two sequences: it waits for a second chord, and runs if none comes.
    "mod+k": go("Open the palette"),
  });

  // Null until a sequence has begun, and then what has been pressed and what could come next.
  const pending = useKeyboardPending();

  return (
    <div className="space-y-3">
      <p className="text-quiet">
        Press <Keys binding="g" />, then <Keys binding="i" />, <Keys binding="s" /> or <Keys binding="d" />. Or <Keys binding="mod+k" /> then <Keys binding="mod+c" /> or <Keys binding="mod+u" />. Or <Keys binding="mod+k" /> and wait.
      </p>

      <div aria-live="polite" className="min-h-24 rounded-md border border-rule bg-white p-3">
        {pending ? (
          <>
            <p className="flex flex-wrap items-center gap-1.5">
              {pending.keys.map((key, index) => (
                <Keys key={index} binding={key} />
              ))}
              <span className="text-quiet">then…</span>
            </p>
            <ul className="mt-2 space-y-1">
              {pending.options.map((option) => (
                <li key={option.binding} className="flex items-center gap-2">
                  <Keys binding={option.binding} />
                  <span>{option.title ?? "…"}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-quiet">{did ? `Did: ${did}` : "No sequence begun."}</p>
        )}
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage hint="Click in the box, then press keys. A sequence waits a moment (here under a second) for its next key.">
      <Panel />
    </KeyStage>
  );
}
