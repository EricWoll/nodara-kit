"use client";

import { useState } from "react";

import { Shortcut } from "@/lib/engines/keyboardEngine/reactKeyboardComponents";
import { useKeyboard, useKeyboardCommands, useKeyboardContext } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Panel() {
  const [files, setFiles] = useState(["notes.md", "budget.csv", "logo.png"]);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState<string[]>([]);
  const [admin, setAdmin] = useState(false);
  const [said, setSaid] = useState("Select a file, then try a key.");

  const isLocked = selected !== null && locked.includes(selected);

  // What is true now. A shortcut's `when` reads it only when a key that could run it is pressed.
  useKeyboardContext({ hasSelection: selected !== null, locked: isLocked });

  useKeyboard({
    delete: {
      title: "Delete the file",
      when: "hasSelection && !locked",
      handler: () => {
        setFiles((list) => list.filter((file) => file !== selected));
        setSaid(`Deleted ${selected}.`);
        setSelected(null);
      },
    },
    d: { title: "Duplicate", when: "hasSelection", handler: () => (setFiles((list) => [...list, `copy of ${selected}`]), setSaid(`Duplicated ${selected}.`)) },
    l: {
      title: "Lock or unlock",
      when: "hasSelection",
      handler: () => setLocked((list) => (selected === null ? list : list.includes(selected) ? list.filter((file) => file !== selected) : [...list, selected])),
    },
  });

  // Every command, with whether it could run right now.
  const commands = useKeyboardCommands();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <ul className="space-y-1" aria-label="Files">
          {files.map((file) => (
            <li key={file}>
              <button
                type="button"
                aria-pressed={selected === file}
                onClick={() => setSelected(file)}
                className="w-full cursor-pointer rounded-md border border-rule bg-white px-2 py-1 text-start aria-pressed:border-signal aria-pressed:bg-signal/5"
              >
                {file} {locked.includes(file) && <span className="text-quiet">(locked)</span>}
              </button>
            </li>
          ))}
        </ul>
        <label className="flex items-center gap-2 text-quiet">
          <input type="checkbox" checked={admin} onChange={(event) => setAdmin(event.target.checked)} />
          I’m an admin
        </label>
        <p aria-live="polite" className="text-quiet">{said}</p>
      </div>

      <ul className="space-y-1.5" aria-label="Commands">
        {commands.map((command) => (
          <li key={command.id} data-available={command.available ? "" : undefined} className="flex items-center justify-between gap-3 opacity-40 data-available:opacity-100">
            <span>
              {command.title} {!command.available && <span className="text-quiet">(not now)</span>}
            </span>
            <Keys binding={command.bindings[0]} />
          </li>
        ))}
      </ul>

      {/* Not rendered, not loaded: this key does not exist for anyone who isn't an admin. */}
      {admin && <Shortcut binding="x" title="Purge the trash" handler={() => setSaid("Trash purged.")} />}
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
