"use client";

import { useEffect } from "react";

import { persistKeymap } from "@/lib/engines/keyboardEngine/keyboardEngine";
import { useKeyboardEngineContext } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";

// The engine is a plain object: everything the hooks do, you can do from here, and from outside React.
export function Examples() {
  const engine = useKeyboardEngineContext();

  useEffect(() => {
    // Load a group of shortcuts under a name, and take the group out with what `load` returns (or `unload(name)`).
    const unload = engine.load("route:inbox", [
      { id: "inbox.archive", binding: "e", title: "Archive", group: "Inbox", handler: () => console.log("archive") },
      { id: "inbox.reply", binding: ["r", "mod+enter"], title: "Reply", group: "Inbox", handler: () => console.log("reply") },
    ]);

    // Say what is true; `when` reads it.
    const context = engine.setContext({ route: "inbox" });

    // The user's keymap, as data: kept in localStorage, and put back on the next visit.
    const stop = persistKeymap(engine, "keymap", localStorage);

    return () => {
      unload();
      context();
      stop();
    };
  }, [engine]);

  // Run a command as if its keys had been pressed: what a palette or a menu item does.
  engine.run("inbox.archive");

  // What there is, with the keys each has now: the user's, if they changed them.
  for (const command of engine.list({ available: true })) console.log(command.id, command.display);

  // The user's change, and getting the default back.
  engine.override("inbox.archive", "a");
  engine.override("inbox.archive", null);

  // Two commands with the same keys, or one that starts another's sequence (and so waits to be sure).
  console.log(engine.conflicts());

  // Stop answering keys while something else listens (a recorder, an editor). It nests.
  const resume = engine.suspend();
  resume();

  return null;
}
