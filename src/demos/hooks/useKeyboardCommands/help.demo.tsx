"use client";

import { useState } from "react";

import { useCommand, useKeyboard, useKeyboardCommands } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Panel() {
  const [only, setOnly] = useState(true);
  const [locked, setLocked] = useState(false);
  const noop = () => {};

  useKeyboard({
    "mod+s": { id: "file.save", title: "Save", group: "File", enabled: !locked, handler: noop },
    "mod+o": { id: "file.open", title: "Open…", group: "File", handler: noop },
    "mod+f": { id: "edit.find", title: "Find", group: "Edit", handler: noop },
    "mod+shift+f": { id: "edit.replace", title: "Replace", group: "Edit", enabled: !locked, handler: noop },
    "g i": { id: "go.inbox", title: "Go to the inbox", group: "Go", handler: noop },
    "g s": { id: "go.settings", title: "Go to settings", group: "Go", handler: noop },
  });

  // The list follows the keymap: a shortcut that mounts, a scope or a context that changes, a key the user rebinds.
  const commands = useKeyboardCommands({ available: only ? true : undefined });

  // One command, wherever a menu item wants its keys.
  const save = useCommand("file.save");

  const groups = Object.groupBy(commands, (command) => command.group ?? "Other");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2"><input type="checkbox" checked={only} onChange={(event) => setOnly(event.target.checked)} /> only what can run now</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={locked} onChange={(event) => setLocked(event.target.checked)} /> document is locked</label>
        <button type="button" disabled={!save?.available} className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1 disabled:opacity-40">
          Save {save?.display[0]}
        </button>
      </div>

      <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {Object.entries(groups).map(([group, list]) => (
          <div key={group}>
            <dt className="font-semibold">{group}</dt>
            <dd>
              <ul className="mt-1 space-y-1">
                {list?.map((command) => (
                  <li key={command.id} className="flex items-center justify-between gap-3" style={command.available ? undefined : { opacity: 0.4 }}>
                    <span>{command.title}</span>
                    <Keys binding={command.bindings[0]} />
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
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
