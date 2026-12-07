"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardCommands } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

// KeyStage listens to this panel, not the whole window, so the demos on a page don't answer each other's keys.
// On your page you leave it out: the shared engine of the window is the default.
function Panel() {
  const [done, setDone] = useState<string[]>([]);
  const run = (title: string) => ({ title, handler: () => setDone((list) => [title, ...list].slice(0, 4)) });

  // The keys on the left, what they do on the right. They are live while this component is.
  useKeyboard({
    "mod+k": run("Open the palette"),
    "mod+s": run("Save"),
    "g i": run("Go to the inbox"),
    "g d": run("Go to the drafts"),
    "?": run("Show the help"),
    escape: run("Close"),
  });

  // The same keymap, read back: what the page shows next to a menu item or in a help list.
  const commands = useKeyboardCommands();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ul className="space-y-1.5">
        {commands.map((command) => (
          <li key={command.id} className="flex items-center justify-between gap-3">
            <span>{command.title}</span>
            <Keys binding={command.bindings[0]} />
          </li>
        ))}
      </ul>

      <div className="space-y-3">
        <label className="flex flex-col gap-1">
          <span className="text-quiet">A field. Letters are the field’s; Ctrl or Cmd chords and Escape still work.</span>
          <input className="rounded-md border border-rule bg-white px-2 py-1" placeholder="Type g, i, ? here…" />
        </label>

        <ol aria-live="polite" className="min-h-20 space-y-0.5 text-quiet">
          {done.length === 0 ? <li>Nothing yet.</li> : done.map((what, index) => <li key={index} className={index === 0 ? "text-ink" : undefined}>{what}</li>)}
        </ol>
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage>
      <Panel />
    </KeyStage>
  );
}
