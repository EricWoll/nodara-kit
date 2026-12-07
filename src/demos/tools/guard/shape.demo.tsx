"use client";

import { useState } from "react";
import { arrayOf, isNumber, isString, optional, shape } from "@/lib/tools/guard.tools";

// The guard is all that is written down. The type is read from it, so the two can't disagree:
//   { name: string; age: number | undefined }
const isPerson = shape({ name: isString, age: optional(isNumber) });
const isPeople = arrayOf(isPerson);

const SAMPLES = [
  ["A list that is right", '[{ "name": "Ada", "age": 36 }, { "name": "Grace" }]'],
  ["A name that isn’t text", '[{ "name": 7 }]'],
  ["An age that is text", '[{ "name": "Ada", "age": "36" }]'],
  ["Not a list", '{ "name": "Ada" }'],
] as const;

type Verdict = { ok: true; people: number } | { ok: false; why: string };

function check(text: string): Verdict {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, why: "That isn’t JSON." };
  }
  return isPeople(value)
    ? { ok: true, people: value.length }
    : { ok: false, why: "It is JSON, but not a list of { name: string, age?: number }." };
}

export default function Demo() {
  const [text, setText] = useState<string>(SAMPLES[0][1]);
  const verdict = check(text);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map(([label, sample]) => (
          <button
            key={label}
            type="button"
            aria-pressed={text === sample}
            onClick={() => setText(sample)}
            className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400 aria-pressed:border-signal"
          >
            {label}
          </button>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="JSON to check"
        spellCheck={false}
        rows={3}
        className="w-full rounded-md border border-rule bg-white p-3 font-mono text-xs"
      />

      <p role="status" className={verdict.ok ? "text-sm text-green-800" : "text-sm text-red-700"}>
        {verdict.ok
          ? `Yes: ${verdict.people} ${verdict.people === 1 ? "person" : "people"}, and TypeScript knows it.`
          : verdict.why}
      </p>
    </div>
  );
}
