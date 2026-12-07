"use client";

import { useRef, useState } from "react";
import { createFileListContext } from "@/lib/contexts/jsonContexts/basicJson.contexts";
import { arrayOf, isBoolean, isString, shape } from "@/lib/tools/guard.tools";

interface Todo {
  id: string;
  title: string;
  done: boolean;
}

const isTodos = arrayOf(shape({ id: isString, title: isString, done: isBoolean }));

// Made once, outside any component: the provider and the hooks that go with it.
const Todos = createFileListContext<Todo>({
  name: "Todos",
  initialData: [
    { id: "1", title: "Read the docs", done: true },
    { id: "2", title: "Load some JSON", done: false },
  ],
  // The one place that says what a file may hold. Throw to refuse it: the list it had is kept.
  parse: (raw) => {
    if (!isTodos(raw)) throw new Error("Expected a list of { id, title, done }.");
    return raw;
  },
});

const BUTTON =
  "cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400";

const VALID = `[
  { "id": "a", "title": "From pasted JSON", "done": false },
  { "id": "b", "title": "Another one", "done": true }
]`;
const WRONG = `{ "title": "This is not a list" }`;

function List() {
  const { data } = Todos.useFileState();
  const { update, remove, add } = Todos.useListActions();
  const next = useRef(3);
  const [title, setTitle] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-1.5">
        {data.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2 rounded-md border border-rule bg-white px-3 py-1.5 text-sm">
            <input
              type="checkbox"
              checked={todo.done}
              aria-label={`${todo.title}: done`}
              onChange={(event) => update(todo.id, { done: event.target.checked })}
            />
            <span className={todo.done ? "flex-1 text-quiet line-through" : "flex-1"}>{todo.title}</span>
            <button type="button" aria-label={`Remove ${todo.title}`} className="cursor-pointer text-quiet hover:text-ink" onClick={() => remove(todo.id)}>
              ×
            </button>
          </li>
        ))}
        {data.length === 0 && <li className="text-sm text-quiet">Nothing here. Reset brings the first list back.</li>}
      </ul>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          add({ id: `new-${next.current++}`, title: title.trim(), done: false });
          setTitle("");
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add an item"
          aria-label="New item"
          className="min-w-0 flex-1 rounded-md border border-rule bg-white px-3 py-1.5 text-sm"
        />
        <button type="submit" className={BUTTON}>
          Add
        </button>
      </form>
    </div>
  );
}

function Loader() {
  const { loadFromText, reset } = Todos.useFileActions();
  const { status, error } = Todos.useFileState();
  const [text, setText] = useState(VALID);

  return (
    <div className="flex flex-col gap-3">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="JSON to load"
        spellCheck={false}
        rows={6}
        className="w-full rounded-md border border-rule bg-white p-3 font-mono text-xs"
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BUTTON} onClick={() => loadFromText(text)}>
          Load this text
        </button>
        <button type="button" className={BUTTON} onClick={() => setText(text === WRONG ? VALID : WRONG)}>
          {text === WRONG ? "Put the list back" : "Break it"}
        </button>
        <button type="button" className={BUTTON} onClick={reset}>
          Reset
        </button>
      </div>
      <p className="text-sm text-quiet" role="status">
        Status: <code>{status}</code>
        {error && <span className="block text-red-700">{error}</span>}
      </p>
    </div>
  );
}

export default function Demo() {
  return (
    <Todos.Provider>
      <div className="grid gap-6 md:grid-cols-2">
        <List />
        <Loader />
      </div>
    </Todos.Provider>
  );
}
