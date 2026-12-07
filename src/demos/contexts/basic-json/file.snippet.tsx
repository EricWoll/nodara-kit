"use client";

import type { ChangeEvent } from "react";
import createFileJsonContext from "@/lib/contexts/jsonContexts/basicJson.contexts";
import { assertIs, isBoolean, isNumber, shape } from "@/lib/tools/guard.tools";

interface SettingsData {
  fontSize: number;
  wrap: boolean;
}

const isSettings = shape({ fontSize: isNumber, wrap: isBoolean });

// Made once, at module level: the provider, and the hooks that read what it holds.
export const Settings = createFileJsonContext<SettingsData>({
  name: "Settings",
  initialData: { fontSize: 14, wrap: true },
  maxBytes: 100 * 1024,
  // What a file may say. The throw is the refusal; the message ends up in `error`.
  parse: (raw) => {
    assertIs(isSettings, raw, "Expected { fontSize: number, wrap: boolean }.");
    return raw;
  },
});

function OpenSettings() {
  const { data, status, error } = Settings.useFileState();
  const { loadFile, reset } = Settings.useFileActions();

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void loadFile(file);
    // So that choosing the same file again is a change.
    event.target.value = "";
  };

  return (
    <div>
      <input type="file" accept="application/json" onChange={choose} />
      {status === "error" && <p role="alert">{error}</p>}
      <p>
        Font size {data.fontSize}, {data.wrap ? "wrapping" : "not wrapping"}.
      </p>
      <button type="button" onClick={reset}>
        Back to the defaults
      </button>
    </div>
  );
}

export function SettingsFromFile() {
  return (
    <Settings.Provider>
      <OpenSettings />
    </Settings.Provider>
  );
}
