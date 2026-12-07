"use client";

import { useRef, useState } from "react";

import { useKeyboard, useShortcut, useShortcuts } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { useKeyboardEngineContext } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";

export function Examples({ canEdit, panel }: { canEdit: boolean; panel: HTMLElement | null }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);

  // A map of binding to handler, or to the handler with what is special about it.
  useKeyboard({
    "mod+k": () => setOpen(true),
    "mod+shift+p": { handler: () => setOpen(true), title: "Commands", group: "General" },
    "g i": () => console.log("go to the inbox"),
    // A handler that returns false says "not mine": the browser keeps the key, and another shortcut may have it.
    "mod+f": (event) => (document.activeElement === document.body ? false : void event),
  });

  // What goes for every shortcut in the call goes in the options.
  useKeyboard({ delete: () => console.log("remove"), "mod+d": () => console.log("duplicate") }, { within: listRef, when: "hasSelection && !readOnly", enabled: canEdit });

  // Another place to listen, instead of the window: an element, a document (an iframe's), or null for nothing yet.
  useKeyboard({ escape: () => setOpen(false) }, { target: panel });

  // One shortcut, for a component that has just one.
  useShortcut("mod+s", () => console.log("save"), { id: "file.save", title: "Save", preventDefault: true });

  // The long form of the same thing: definitions, for an engine you hold.
  const engine = useKeyboardEngineContext();
  useShortcuts(engine, [{ id: "dialog.toggle", chord: [{ key: "g" }, { key: "d", alt: true }], handler: () => setOpen((now) => !now) }]);

  return open ? <p>Open</p> : null;
}
