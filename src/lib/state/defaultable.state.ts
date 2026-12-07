// @docs-page
import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  type Context,
  type Dispatch,
} from "react";

/**
 * "Defaultable" state: the live value plus the baseline it resets to.
 *
 * State is immutable, so `reset` just points `current` back at `defaults`.
 * No cloning, no deep copies, and unchanged branches keep their identity.
 */
export interface iDefaultable<S> {
  /** What the UI renders from. */
  current: S;
  /** What `reset` restores. */
  defaults: S;
}

export type DefaultsAction<S> =
  | { type: "@defaults/reset" }
  /** Replace the baseline. No payload = snapshot whatever is current. */
  | { type: "@defaults/set"; payload?: S; apply?: boolean }
  /** Replace current state (e.g. loading a file) without touching the baseline. */
  | { type: "@defaults/hydrate"; payload: S };

function isDefaultsAction<S>(action: {
  type: string;
}): action is DefaultsAction<S> {
  return action.type.startsWith("@defaults/");
}

export function createDefaultableState<S>(initial: S): iDefaultable<S> {
  return { current: initial, defaults: initial };
}

/**
 * Wraps a plain domain reducer with the shared reset / setDefaults / hydrate
 * behaviour. The domain reducer only ever sees its own actions.
 */
export function withDefaults<S, A extends { type: string }>(
  reduce: (state: S, action: A) => S,
) {
  return function reducer(
    state: iDefaultable<S>,
    action: A | DefaultsAction<S>,
  ): iDefaultable<S> {
    if (isDefaultsAction<S>(action)) {
      switch (action.type) {
        case "@defaults/reset":
          return state.current === state.defaults
            ? state
            : { ...state, current: state.defaults };

        case "@defaults/set": {
          const next = action.payload ?? state.current;
          return {
            defaults: next,
            current: action.apply ? next : state.current,
          };
        }

        case "@defaults/hydrate":
          return { ...state, current: action.payload };
      }
    }

    const next = reduce(state.current, action as A);
    return next === state.current ? state : { ...state, current: next };
  };
}

/** Stable reset / setDefaults / hydrate callbacks bound to a dispatch. */
export function useDefaultsActions<S>(dispatch: Dispatch<DefaultsAction<S>>) {
  return useMemo(
    () => ({
      reset: () => dispatch({ type: "@defaults/reset" }),
      setDefaults: (payload?: S, apply = false) =>
        dispatch({ type: "@defaults/set", payload, apply }),
      hydrate: (payload: S) => dispatch({ type: "@defaults/hydrate", payload }),
    }),
    [dispatch],
  );
}

/**
 * Ref that always holds the latest value. Lets actions expose a stable
 * `getSnapshot()` without subscribing consumers to every state change.
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}

export function useRequiredContext<T>(
  context: Context<T | undefined>,
  hookName: string,
  providerName: string,
): T {
  const value = useContext(context);
  if (value === undefined) {
    throw new Error(`${hookName} must be used within ${providerName}`);
  }
  return value;
}
