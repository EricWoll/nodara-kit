"use client";

import { useState } from "react";

import { useKeyboard, useKeyboardScope } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Editor() {
  // On while this is mounted. The scope turned on last is asked first.
  useKeyboardScope("editor");
  return null;
}

function Insert() {
  // `exclusive` shuts out every scope beneath, the global one too.
  useKeyboardScope("insert", { exclusive: true });
  return null;
}

function Panel() {
  const [editor, setEditor] = useState(false);
  const [insert, setInsert] = useState(false);
  const [said, setSaid] = useState("");
  const say = (text: string) => () => setSaid(text);

  useKeyboard({ e: say("global: e"), g: say("global: g") });
  useKeyboard({ e: say("editor: e (it takes the key first)"), w: say("editor: w") }, { scope: "editor" });
  useKeyboard({ escape: () => setInsert(false), i: say("insert: i") }, { scope: "insert" });

  return (
    <div className="space-y-3">
      {editor && <Editor />}
      {insert && <Insert />}

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={editor} onChange={(event) => setEditor(event.target.checked)} /> editor scope
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={insert} onChange={(event) => setInsert(event.target.checked)} /> insert scope (exclusive)
        </label>
      </div>

      <p className="text-quiet">
        Press <Keys binding="e" />, <Keys binding="g" />, <Keys binding="w" /> and <Keys binding="i" /> under each combination of scopes. <Keys binding="escape" /> leaves insert.
      </p>
      <p aria-live="polite">{said || "…"}</p>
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
