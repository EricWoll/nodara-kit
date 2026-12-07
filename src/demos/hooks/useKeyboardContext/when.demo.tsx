"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardCommands, useKeyboardContext } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Panel() {
  const [signedIn, setSignedIn] = useState(false);
  const [mode, setMode] = useState("view");
  const [count, setCount] = useState(0);

  // Plain values, set while this component is mounted. Several components can set the same key: the latest wins.
  useKeyboardContext({ signedIn, mode, count });

  const noop = () => {};
  useKeyboard({
    s: { id: "save", title: "Save", when: "signedIn && mode == 'edit'", handler: noop },
    e: { id: "edit", title: "Edit", when: "signedIn && mode != 'edit'", handler: () => setMode("edit") },
    p: { id: "publish", title: "Publish", when: "signedIn && count > 0 && mode == 'view'", handler: noop },
    "?": { id: "help", title: "Help", handler: noop },
    escape: { id: "leave", title: "Leave editing", when: "mode == 'edit'", handler: () => setMode("view") },
    // A function is fine too, for what the context can't say. The palette reads it when the keymap changes.
    x: { id: "odd", title: "Only on odd counts", when: () => count % 2 === 1, handler: noop },
  });

  const commands = useKeyboardCommands();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <label className="flex items-center gap-2"><input type="checkbox" checked={signedIn} onChange={(event) => setSignedIn(event.target.checked)} /> signedIn</label>
        <label className="flex items-center gap-2">
          mode
          <select value={mode} onChange={(event) => setMode(event.target.value)} className="rounded border border-rule bg-white px-1 py-0.5">
            <option>view</option>
            <option>edit</option>
          </select>
        </label>
        <div className="flex items-center gap-2">
          count
          <button type="button" aria-label="Add one to count" onClick={() => setCount((now) => now + 1)} className="cursor-pointer rounded border border-rule bg-white px-2">
            +1
          </button>
          <output aria-label="count">{count}</output>
        </div>
      </div>

      <ul aria-label="Commands" className="space-y-1">
        {commands.map((command) => (
          <li key={command.id} data-available={command.available ? "" : undefined} className="flex items-center justify-between gap-3 opacity-40 data-available:opacity-100">
            <span>{command.title}</span>
            <Keys binding={command.bindings[0]} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage hint="Change what is true; the commands that can run follow.">
      <Panel />
    </KeyStage>
  );
}
