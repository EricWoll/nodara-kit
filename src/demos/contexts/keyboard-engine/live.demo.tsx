"use client";

import { useState, useSyncExternalStore } from "react";

import { useKeyboard, useKeyboardCommands, useKeyboardContext, useKeyboardScope } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { useKeyboardEngineContext } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";
import { KeyStage, Keys } from "@/site/key-stage";

// Everything the engine knows, read from the engine itself.
function Readout() {
  const engine = useKeyboardEngineContext();

  // `getVersion` changes whenever the keymap, the scopes, the context or the user's changes do.
  const version = useSyncExternalStore(engine.subscribe, engine.getVersion, () => 0);
  const commands = useKeyboardCommands();
  const now = engine.list({ available: true }).length;

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-md border border-rule bg-white p-3">
      <dt className="text-quiet">platform</dt>
      <dd className="font-mono">{engine.platform}</dd>
      <dt className="text-quiet">version</dt>
      <dd className="font-mono">{version}</dd>
      <dt className="text-quiet">scopes on</dt>
      <dd className="font-mono">{engine.scopes.length ? engine.scopes.join(", ") : "none"}</dd>
      <dt className="text-quiet">commands</dt>
      <dd className="font-mono">{commands.length} known, {now} that can run</dd>
      <dt className="text-quiet">getContext("mode")</dt>
      <dd className="font-mono">{String(engine.getContext("mode"))}</dd>
      <dt className="text-quiet">conflicts</dt>
      <dd className="font-mono">{engine.conflicts().map((c) => `${c.binding} (${c.kind})`).join(", ") || "none"}</dd>
    </dl>
  );
}

function Panel() {
  const [scope, setScope] = useState(false);
  const [mode, setMode] = useState("view");
  const [twice, setTwice] = useState(false);
  const noop = () => {};

  useKeyboardContext({ mode });
  useKeyboardScope("panel", { active: scope });
  useKeyboard({ e: { id: "edit", title: "Edit", when: "mode == 'view'", handler: () => setMode("edit") }, escape: { id: "done", title: "Done", when: "mode == 'edit'", handler: () => setMode("view") } });
  useKeyboard({ e: { id: "panel.e", title: "Panel edit", handler: noop } }, { scope: "panel" });
  useKeyboard({ g: { id: "go", title: "Go", handler: noop }, "g g": { id: "go.top", title: "Go to the top", handler: noop } }, { enabled: twice });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2"><input type="checkbox" checked={scope} onChange={(event) => setScope(event.target.checked)} /> turn the panel scope on</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={twice} onChange={(event) => setTwice(event.target.checked)} /> add <Keys binding="g" /> and <Keys binding="g g" /></label>
        <span className="text-quiet">Press <Keys binding="e" /> and <Keys binding="escape" />.</span>
      </div>
      <Readout />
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
