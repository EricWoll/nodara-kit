"use client";

import { useState } from "react";

import { useKeyboard, useShortcutRecorder } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Panel() {
  const [sequence, setSequence] = useState(false);
  const [portable, setPortable] = useState(true);
  const [result, setResult] = useState<string | null | undefined>(undefined);
  const [cancelled, setCancelled] = useState(false);

  // Something taken, to show what a conflict looks like.
  useKeyboard({ "mod+k": { id: "palette", title: "Command palette", handler: () => {} }, "g i": { id: "go.inbox", title: "Go to the inbox", handler: () => {} } });

  const recorder = useShortcutRecorder({
    sequence,
    portable,
    onRecord: (binding) => (setResult(binding), setCancelled(false)),
    onCancel: () => setCancelled(true),
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2"><input type="checkbox" checked={sequence} onChange={(event) => setSequence(event.target.checked)} /> sequence (waits for more chords)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={portable} onChange={(event) => setPortable(event.target.checked)} /> portable (<code>mod</code> for Ctrl or Cmd)</label>
      </div>

      <button
        type="button"
        onClick={recorder.recording ? recorder.stop : recorder.start}
        aria-pressed={recorder.recording}
        className="min-w-56 cursor-pointer rounded-md border border-rule bg-white px-3 py-2 text-start aria-pressed:border-signal"
      >
        {recorder.recording ? (recorder.preview ? <Keys binding={recorder.preview} /> : "Press the shortcut…") : "Click, then press a shortcut"}
      </button>

      <p role="status" className="min-h-5 text-quiet">
        {recorder.recording && recorder.conflicts.length > 0 && <>Taken by {recorder.conflicts.map((c) => c.title).join(", ")}. </>}
        {!recorder.recording && cancelled && "Gave up (Escape)."}
        {!recorder.recording && !cancelled && result === null && "Cleared (Backspace)."}
      </p>

      {!recorder.recording && typeof result === "string" && (
        <p>
          Recorded <code>{result}</code>, which prints as <Keys binding={result} />
        </p>
      )}
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage hint="While it records, every key is taken: Tab, Escape (gives up), Backspace (clears) and the browser’s own shortcuts included.">
      <Panel />
    </KeyStage>
  );
}
