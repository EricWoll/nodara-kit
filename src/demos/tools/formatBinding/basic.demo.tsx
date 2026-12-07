"use client";

import { useState } from "react";

import { KeyBindingError, formatBinding, formatBindingParts, normalizeBinding, parseBinding, type KeyboardPlatform } from "@/lib/engines/keyboardEngine/keyboardBindings";

const PLATFORMS: KeyboardPlatform[] = ["mac", "windows", "linux"];

export default function Demo() {
  const [text, setText] = useState("mod+shift+p");
  const [platform, setPlatform] = useState<KeyboardPlatform>("mac");

  // Reading can throw: a binding that can't be read says what is wrong with it.
  let result: { printed: string; parts: ReturnType<typeof formatBindingParts>; normal: string; steps: string } | { error: string };

  try {
    result = {
      printed: formatBinding(text, { platform }),
      parts: formatBindingParts(text, platform),
      normal: normalizeBinding(text, platform),
      steps: JSON.stringify(parseBinding(text, platform)),
    };
  } catch (error) {
    result = { error: error instanceof KeyBindingError ? error.message : String(error) };
  }

  const field = "rounded-md border border-rule bg-white px-2 py-1";

  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-quiet">binding</span>
          <input value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} className={`${field} w-64 font-mono`} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-quiet">platform</span>
          <select value={platform} onChange={(event) => setPlatform(event.target.value as KeyboardPlatform)} className={field}>
            {PLATFORMS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2 text-quiet">
          {["mod+k", "g i", "ctrl+k ctrl+c", "alt+left", "shift+?", "mod+plus", "f5", "[KeyW]", "mod+k+k"].map((example) => (
            <button key={example} type="button" onClick={() => setText(example)} className="cursor-pointer underline">
              {example}
            </button>
          ))}
        </div>
      </div>

      {"error" in result ? (
        <p role="alert" className="rounded-md border border-rule bg-white p-3">{result.error}</p>
      ) : (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-md border border-rule bg-white p-3">
          <dt className="text-quiet">formatBinding</dt>
          <dd className="font-mono">{result.printed}</dd>
          <dt className="text-quiet">formatBindingParts</dt>
          <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {result.parts.map((chord, index) => (
              <span key={index} className="inline-flex gap-1">
                {chord.map((key, keyIndex) => (
                  <kbd key={keyIndex} title={key.name} className="rounded border border-b-2 border-rule bg-paper px-1.5 text-xs">
                    {key.text}
                  </kbd>
                ))}
              </span>
            ))}
          </dd>
          <dt className="text-quiet">normalizeBinding</dt>
          <dd className="font-mono">{result.normal}</dd>
          <dt className="text-quiet">parseBinding</dt>
          <dd className="font-mono break-all">{result.steps}</dd>
        </dl>
      )}
    </div>
  );
}
