"use client";

import { useState } from "react";
import { asArray, asString, isRecord } from "@/lib/tools/primitives.tools";

interface Todo {
  title: string;
  tags: string[];
  owner: string;
}

/** `unknown` in, a Todo out. Nothing in it throws, whatever the JSON held. */
function normalizeTodo(raw: unknown): Todo {
  const record = isRecord(raw) ? raw : {};
  return {
    title: asString(record.title, "Untitled"),
    tags: asArray(record.tags).filter((tag): tag is string => typeof tag === "string"),
    owner: isRecord(record.owner) ? asString(record.owner.name) : "",
  };
}

const SAMPLE = `{
  "title": "Buy milk",
  "tags": ["home", 3, "errand"],
  "owner": { "name": "Ada" }
}`;

export default function Demo() {
  const [text, setText] = useState(SAMPLE);

  let result: string;
  try {
    result = JSON.stringify(normalizeTodo(JSON.parse(text)), null, 2);
  } catch {
    result = "That isn’t JSON yet.";
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-zinc-600">what arrives</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          rows={8}
          className="rounded-md border border-zinc-300 bg-white p-2 font-mono text-sm"
        />
      </label>
      <div className="flex flex-col gap-1 text-sm">
        <span className="text-zinc-600">what comes out</span>
        <pre className="min-h-40 overflow-x-auto rounded-md border border-zinc-200 bg-white p-2 font-mono text-sm">{result}</pre>
      </div>
    </div>
  );
}
