"use client";

import { useState } from "react";

import { WhenSyntaxError, compileWhen, whenKeys } from "@/lib/engines/keyboardEngine/keyboardWhen";

const EXAMPLES = ["signedIn && !readOnly", "mode == 'edit' || (mode == 'review' && count > 0)", "role != 'guest' && selection", "count == 3", "editor.focus"];

export default function Demo() {
  const [expression, setExpression] = useState(EXAMPLES[1]);
  const [signedIn, setSignedIn] = useState(true);
  const [readOnly, setReadOnly] = useState(false);
  const [mode, setMode] = useState("review");
  const [role, setRole] = useState("admin");
  const [count, setCount] = useState(1);

  const context: Record<string, string | number | boolean | undefined> = { signedIn, readOnly, mode, role, count, selection: count > 0 ? true : undefined };

  // Read once and remembered: asking again for the same text is a lookup.
  let outcome: { value: boolean; names: string[] } | { error: string };

  try {
    outcome = { value: compileWhen(expression)({ get: (key) => context[key] }), names: whenKeys(expression) };
  } catch (error) {
    outcome = { error: error instanceof WhenSyntaxError ? error.message : String(error) };
  }

  const field = "rounded-md border border-rule bg-white px-2 py-1";

  return (
    <div className="space-y-4 text-sm">
      <label className="flex flex-col gap-1">
        <span className="text-quiet">when</span>
        <input value={expression} onChange={(event) => setExpression(event.target.value)} spellCheck={false} className={`${field} font-mono`} />
      </label>
      <div className="flex flex-wrap gap-3 text-quiet">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" onClick={() => setExpression(example)} className="cursor-pointer underline">
            {example}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-2"><input type="checkbox" checked={signedIn} onChange={(event) => setSignedIn(event.target.checked)} /> signedIn</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={readOnly} onChange={(event) => setReadOnly(event.target.checked)} /> readOnly</label>
        <label className="flex items-center gap-2">
          mode
          <select value={mode} onChange={(event) => setMode(event.target.value)} className={field}>
            <option>view</option>
            <option>edit</option>
            <option>review</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          role
          <select value={role} onChange={(event) => setRole(event.target.value)} className={field}>
            <option>guest</option>
            <option>member</option>
            <option>admin</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          count
          <input type="number" min={0} value={count} onChange={(event) => setCount(Number(event.target.value))} className={`${field} w-16`} />
        </label>
      </div>

      <p role="status" className="rounded-md border border-rule bg-white p-3">
        {"error" in outcome ? (
          outcome.error
        ) : (
          <>
            <strong className={outcome.value ? "text-signal" : "text-quiet"}>{String(outcome.value)}</strong>
            <span className="text-quiet"> · reads {outcome.names.length ? outcome.names.join(", ") : "nothing"}</span>
          </>
        )}
      </p>
    </div>
  );
}
