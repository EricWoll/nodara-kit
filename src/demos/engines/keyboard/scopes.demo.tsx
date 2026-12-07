"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardScope } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Modal({ onClose }: { onClose: (saved: boolean) => void }) {
  // Everything beneath this scope is shut out while the modal is up, except shortcuts that say `always`.
  useKeyboardScope("modal", { exclusive: true });

  useKeyboard({ escape: () => onClose(false), enter: () => onClose(true) }, { scope: "modal" });

  return (
    <div role="dialog" aria-label="Save the note" className="rounded-md border border-signal bg-white p-3 shadow-sm">
      <p>Save the note?</p>
      <p className="mt-1 text-quiet">
        <Keys binding="enter" /> saves, <Keys binding="escape" /> cancels. The page’s own keys do nothing behind this.
      </p>
    </div>
  );
}

function Panel() {
  const [notes, setNotes] = useState(0);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");

  useKeyboard({
    n: () => setNotes((count) => count + 1),
    o: () => setOpen(true),
    // Works through the modal: a way to get help, or out, is not a page shortcut.
    "?": { handler: () => setSaid("Help: a shortcut with `always` works through an exclusive scope."), always: true },
  });

  return (
    <div className="space-y-3">
      <p>
        <Keys binding="n" /> adds a note ({notes}), <Keys binding="o" /> opens the modal, <Keys binding="?" /> is help.
      </p>
      {open ? (
        <Modal
          onClose={(saved) => {
            setOpen(false);
            if (saved) setNotes((count) => count + 1);
          }}
        />
      ) : null}
      <p aria-live="polite" className="text-quiet">{said}</p>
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
