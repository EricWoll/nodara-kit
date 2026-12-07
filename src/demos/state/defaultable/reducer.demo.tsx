"use client";

import { useReducer } from "react";
import { createDefaultableState, useDefaultsActions, withDefaults } from "@/lib/state/defaultable.state";

interface Settings {
  name: string;
  volume: number;
}

type Action = { type: "name"; name: string } | { type: "volume"; volume: number };

/** The reducer knows nothing about defaults. It only sees its own actions. */
const reducer = withDefaults<Settings, Action>((settings, action) => {
  switch (action.type) {
    case "name":
      return { ...settings, name: action.name };
    case "volume":
      return { ...settings, volume: action.volume };
  }
});

const PRESET: Settings = { name: "Loud", volume: 90 };
const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function Demo() {
  const [state, dispatch] = useReducer(reducer, createDefaultableState<Settings>({ name: "Quiet", volume: 20 }));
  const { reset, setDefaults, hydrate } = useDefaultsActions(dispatch);
  const changed = state.current !== state.defaults;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4 text-sm">
        <label className="flex flex-col gap-1">
          name
          <input value={state.current.name} onChange={(event) => dispatch({ type: "name", name: event.target.value })} className="rounded-md border border-zinc-300 bg-white px-2 py-1" />
        </label>
        <label className="flex flex-col gap-1">
          volume: {state.current.volume}
          <input type="range" min={0} max={100} value={state.current.volume} onChange={(event) => dispatch({ type: "volume", volume: Number(event.target.value) })} />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} disabled={!changed} onClick={reset}>
          Reset
        </button>
        <button type="button" className={BTN} disabled={!changed} onClick={() => setDefaults()}>
          Save as defaults
        </button>
        <button type="button" className={BTN} onClick={() => hydrate(PRESET)}>
          Load a preset
        </button>
        <button type="button" className={BTN} onClick={() => setDefaults(PRESET, true)}>
          Make the preset the default
        </button>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-sm">
        <dt className="text-zinc-500">current</dt>
        <dd>{JSON.stringify(state.current)}</dd>
        <dt className="text-zinc-500">defaults</dt>
        <dd>{JSON.stringify(state.defaults)}</dd>
        <dt className="text-zinc-500">changed</dt>
        <dd>{String(changed)}</dd>
      </dl>
    </div>
  );
}
