"use client";

import { useEffect, useState } from "react";

import { useKeyboardCommands } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { useKeyboardEngineContext } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";
import { KeyStage, Keys } from "@/site/key-stage";

type Screen = "inbox" | "calendar" | "settings";

// A screen loads its shortcuts when it is shown and takes them out when it goes, as one group.
function useScreenShortcuts(screen: Screen, say: (text: string) => void) {
  const engine = useKeyboardEngineContext();

  useEffect(() => {
    const defs = {
      inbox: [
        { id: "inbox.archive", binding: "e", title: "Archive the message", group: "Inbox", handler: () => say("Archived.") },
        { id: "inbox.reply", binding: "r", title: "Reply", group: "Inbox", handler: () => say("Replying…") },
      ],
      calendar: [
        { id: "calendar.today", binding: "t", title: "Go to today", group: "Calendar", handler: () => say("Today.") },
        { id: "calendar.week", binding: "w", title: "Week view", group: "Calendar", handler: () => say("Week view.") },
        { id: "calendar.new", binding: "c", title: "New event", group: "Calendar", handler: () => say("New event.") },
      ],
      settings: [{ id: "settings.reset", binding: "mod+shift+r", title: "Reset to defaults", group: "Settings", handler: () => say("Reset.") }],
    }[screen];

    // `load` returns what takes them all out again.
    return engine.load(`screen:${screen}`, defs);
  }, [engine, screen, say]);
}

function Panel() {
  const [screen, setScreen] = useState<Screen>("inbox");
  const [said, setSaid] = useState("");

  useScreenShortcuts(screen, setSaid);

  // What is loaded now, whoever loaded it.
  const commands = useKeyboardCommands();

  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Screens" className="flex gap-2">
        {(["inbox", "calendar", "settings"] as const).map((name) => (
          <button
            key={name}
            role="tab"
            aria-selected={screen === name}
            onClick={() => (setScreen(name), setSaid(""))}
            className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1 capitalize aria-selected:border-signal aria-selected:bg-signal/5"
          >
            {name}
          </button>
        ))}
      </div>

      <ul aria-label="Loaded shortcuts" className="space-y-1">
        {commands.map((command) => (
          <li key={command.id} className="flex items-center justify-between gap-3">
            <span>
              {command.title} <span className="text-quiet">({command.source})</span>
            </span>
            <Keys binding={command.bindings[0]} />
          </li>
        ))}
      </ul>

      <p aria-live="polite" className="text-quiet">{said || "Press one, then change the screen."}</p>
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
