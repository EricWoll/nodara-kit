"use client";

import { createContext, useMemo, useReducer, type ReactNode } from "react";
import {
  createDefaultableState,
  useDefaultsActions,
  useLatest,
  useRequiredContext,
  withDefaults,
  type iDefaultable,
} from "@/lib/state/defaultable.state";

interface Settings {
  volume: number;
}

type Action = { type: "volume"; volume: number };

const reducer = withDefaults<Settings, Action>((settings, action) => ({ ...settings, volume: action.volume }));

/** The state changes with every action. */
const StateContext = createContext<iDefaultable<Settings> | undefined>(undefined);

/** These never change identity, so a part that only calls them never renders because of the state. */
interface Actions {
  setVolume: (volume: number) => void;
  reset: () => void;
  /** The current settings, read when you call it. Subscribes nobody. */
  getSnapshot: () => Settings;
}
const ActionsContext = createContext<Actions | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, createDefaultableState<Settings>({ volume: 50 }));
  const latest = useLatest(state);
  const defaults = useDefaultsActions(dispatch);

  const actions = useMemo<Actions>(
    () => ({
      setVolume: (volume) => dispatch({ type: "volume", volume }),
      reset: defaults.reset,
      getSnapshot: () => latest.current.current,
    }),
    [defaults.reset, latest],
  );

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>{children}</StateContext>
    </ActionsContext>
  );
}

// Used outside the provider, this throws "useSettings must be used within <SettingsProvider>" instead of a bare undefined.
export const useSettings = () => useRequiredContext(StateContext, "useSettings", "<SettingsProvider>");
export const useSettingsActions = () => useRequiredContext(ActionsContext, "useSettingsActions", "<SettingsProvider>");
