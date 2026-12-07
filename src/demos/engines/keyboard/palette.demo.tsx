"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardCommands } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { useKeyboardEngineContext } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";
import { KeyStage, Keys } from "@/site/key-stage";

function Palette({ onClose }: { onClose: () => void }) {
  const engine = useKeyboardEngineContext();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  // Only what can run right now, which is the point: no “Save” while there is nothing to save.
  const commands = useKeyboardCommands({ available: true });
  const shown = commands.filter((command) => command.id !== "palette" && (command.title ?? command.id).toLowerCase().includes(query.toLowerCase()));
  const choice = shown[Math.min(active, shown.length - 1)];

  return (
    <div role="dialog" aria-label="Commands" className="rounded-md border border-signal bg-white p-2 shadow-sm">
      <input
        autoFocus
        role="combobox"
        aria-expanded
        aria-controls="demo-commands"
        aria-activedescendant={choice ? `demo-command-${choice.id}` : undefined}
        value={query}
        placeholder="Type a command…"
        className="w-full rounded border border-rule px-2 py-1"
        onChange={(event) => (setQuery(event.target.value), setActive(0))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") (event.preventDefault(), setActive((index) => Math.min(index + 1, shown.length - 1)));
          else if (event.key === "ArrowUp") (event.preventDefault(), setActive((index) => Math.max(index - 1, 0)));
          else if (event.key === "Escape") onClose();
          else if (event.key === "Enter" && choice) {
            event.preventDefault();
            onClose();
            // Runs it as if its keys had been pressed: the handler is the same one.
            engine.run(choice.id);
          }
        }}
      />
      <ul id="demo-commands" role="listbox" className="mt-2 space-y-0.5">
        {shown.map((command) => (
          <li
            key={command.id}
            id={`demo-command-${command.id}`}
            role="option"
            aria-selected={command === choice}
            className="flex items-center justify-between rounded px-2 py-1 aria-selected:bg-signal/10"
          >
            <span>{command.title}</span>
            <Keys binding={command.bindings[0]} fallback="" />
          </li>
        ))}
        {shown.length === 0 && <li className="px-2 py-1 text-quiet">Nothing matches.</li>}
      </ul>
    </div>
  );
}

function Panel() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [said, setSaid] = useState("");
  const say = (title: string, handler: () => void = () => setSaid(title)) => ({ title, handler });

  useKeyboard({
    "mod+k": { id: "palette", ...say("Open the palette", () => setOpen(true)) },
    "mod+s": { id: "file.save", ...say("Save the file") },
    n: { id: "file.new", ...say("New file") },
    t: { id: "view.theme", ...say("Toggle the theme", () => setTheme((now) => (now === "light" ? "dark" : "light"))) },
    "g i": { id: "go.inbox", ...say("Go to the inbox") },
    "g s": { id: "go.settings", ...say("Go to settings") },
  });

  return (
    <div className="space-y-3">
      <p className="text-quiet">
        Open the palette with <Keys binding="mod+k" />, type to filter, move with the arrows and press Enter. Or ignore it and press the keys.
      </p>
      {open && <Palette onClose={() => setOpen(false)} />}
      <p aria-live="polite">{said || "Nothing run yet."} <span className="text-quiet">(theme: {theme})</span></p>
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
