"use client";

import { useEffect, useState } from "react";

import { persistKeymap, type CommandInfo } from "@/lib/engines/keyboardEngine/keyboardEngine";
import { useKeyboard, useKeyboardCommands, useShortcutRecorder } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { useKeyboardEngineContext } from "@/lib/engines/keyboardEngine/reactKeyboardProvider";
import { KeyStage, Keys } from "@/site/key-stage";

function Row({ command }: { command: CommandInfo }) {
  const engine = useKeyboardEngineContext();

  const recorder = useShortcutRecorder({
    // Its own keys are not a conflict with itself.
    ignoreId: command.id,
    // `null` is Backspace: no keys at all. `engine.override(id, null)` would put the default back.
    onRecord: (binding) => engine.override(command.id, binding ?? false),
  });

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="min-w-28 flex-1">{command.title}</span>

      <button
        type="button"
        onClick={recorder.recording ? recorder.stop : recorder.start}
        aria-label={`Change the keys of ${command.title}`}
        className="min-w-32 cursor-pointer rounded-md border border-rule bg-white px-2 py-1 text-start aria-pressed:border-signal"
        aria-pressed={recorder.recording}
      >
        {recorder.recording ? (recorder.preview ? <Keys binding={recorder.preview} /> : "Press the keys…") : command.bindings.length > 0 ? <Keys binding={command.bindings[0]} /> : <span className="text-quiet">none</span>}
      </button>

      <button type="button" disabled={!command.overridden} onClick={() => engine.override(command.id, null)} className="cursor-pointer text-quiet underline disabled:cursor-default disabled:no-underline disabled:opacity-40">
        Reset
      </button>

      {recorder.recording && recorder.conflicts.length > 0 && (
        <span role="status" className="basis-full text-quiet">
          Already used by {recorder.conflicts.map((conflict) => conflict.title).join(", ")}.
        </span>
      )}
    </li>
  );
}

function Panel() {
  const engine = useKeyboardEngineContext();
  const [ran, setRan] = useState("");
  const run = (title: string) => ({ title, handler: () => setRan(title) });

  useKeyboard({
    "mod+s": { id: "file.save", ...run("Save") },
    "mod+shift+p": { id: "file.print", ...run("Print") },
    "g i": { id: "go.inbox", ...run("Go to the inbox") },
    f: { id: "view.fullscreen", ...run("Full screen") },
  });

  // What the user changed is kept as data, and put back on the next visit.
  useEffect(() => persistKeymap(engine, "demo:keyboard:rebind", localStorage), [engine]);

  const commands = useKeyboardCommands();
  const clashes = engine.conflicts();

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {commands.map((command) => (
          <Row key={command.id} command={command} />
        ))}
      </ul>

      {clashes.length > 0 && (
        <p role="status" className="text-quiet">
          {clashes.map((clash) => `${clash.ids.map((id) => engine.get(id)?.title).join(" and ")} ${clash.kind === "same" ? "share" : "overlap on"} ${clash.binding}`).join("; ")}.
        </p>
      )}

      <p aria-live="polite" className="text-quiet">
        {ran ? `Ran: ${ran}.` : "Press a key, change it, press the new one."} Reload: your keys are still yours.
      </p>
      <button type="button" onClick={() => engine.setOverrides({})} className="cursor-pointer text-quiet underline">
        Reset every key
      </button>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage hint="Click in the box. Choose a command’s keys, press new ones (Escape gives up, Backspace clears), then press them.">
      <Panel />
    </KeyStage>
  );
}
