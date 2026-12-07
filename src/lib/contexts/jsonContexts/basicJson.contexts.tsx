// @docs-page
import {
  createContext,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  parseJSON,
  readJSONFile,
} from "@/lib/tools/json/readJsonFile.tools.json";
import { removeById, updateById } from "@/lib/state/collections.state";
import { useRequiredContext } from "@/lib/state/defaultable.state";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

/** Nothing yet, a load under way, the last load worked, or the last load was refused. */
export type FileJsonStatus = "idle" | "loading" | "loaded" | "error";

/** What `useFileState()` returns. */
export interface iFileJsonState<T> {
  /** Always a real value, never null. Starts as the defaults. */
  data: T;
  /** What `reset()` restores. */
  defaults: T;
  /** The file `data` was loaded from, if any. */
  file: File | null;
  status: FileJsonStatus;
  error: string | null;
}

/** What `useFileActions()` returns. Every function is stable, so it is safe in a dependency list. */
export interface iFileJsonActions<T> {
  /** Read, validate, and apply a file. A failed load keeps the previous data. */
  loadFile: (file: File) => Promise<void>;
  loadFromText: (text: string) => void;
  setData: (next: T) => void;
  updateData: (updater: (prev: T) => T) => void;
  /** Back to the defaults; forgets the file and cancels any load in flight. */
  reset: () => void;
  /** Replace the defaults. No arg = use current data. `apply` also applies them now. */
  setDefaults: (next?: T, apply?: boolean) => void;
}

/** What a file context is made from. */
export interface FileJsonOptions<T> {
  /** Used in error messages, devtools and hook names. */
  name: string;
  /** Defaults on page load. Can be overridden per Provider via `initialData`. */
  initialData: T;
  /**
   * Turn parsed JSON into T. THROW to reject the file. This is the one place
   * for validation and normalization (fill in ids, drop unknown keys, ...).
   */
  parse: (raw: unknown) => T;
  /** Reject files larger than this. Defaults to 10 MB. */
  maxBytes?: number;
}

/* -------------------------------------------------------------------------- */
/*  Pure reducer (exported so it can be unit tested without React)            */
/* -------------------------------------------------------------------------- */

export type FileJsonAction<T> =
  | { type: "load/start"; file: File | null }
  | { type: "load/success"; data: T }
  | { type: "load/failure"; error: string }
  | { type: "data/set"; data: T }
  | { type: "data/update"; updater: (prev: T) => T }
  | { type: "defaults/set"; data?: T; apply?: boolean }
  | { type: "reset" };

/** The state of a file context before anything is loaded: `initialData` as both the data and the defaults. */
export function createFileJsonState<T>(initialData: T): iFileJsonState<T> {
  return {
    data: initialData,
    defaults: initialData,
    file: null,
    status: "idle",
    error: null,
  };
}

/**
 * The reducer behind every file context, pure so that it can be tested without React. A failed load keeps the data
 * that was there, and an action that changes nothing returns the same state.
 */
export function fileJsonReducer<T>(
  state: iFileJsonState<T>,
  action: FileJsonAction<T>,
): iFileJsonState<T> {
  switch (action.type) {
    case "load/start":
      return { ...state, file: action.file, status: "loading", error: null };

    case "load/success":
      return { ...state, data: action.data, status: "loaded", error: null };

    // Keep the previous data: a bad file must not wipe a good sheet.
    case "load/failure":
      return { ...state, file: null, status: "error", error: action.error };

    case "data/set":
      return state.data === action.data
        ? state
        : { ...state, data: action.data };

    case "data/update": {
      const data = action.updater(state.data);
      return data === state.data ? state : { ...state, data };
    }

    case "defaults/set": {
      const next = action.data ?? state.data;
      return {
        ...state,
        defaults: next,
        data: action.apply ? next : state.data,
      };
    }

    case "reset":
      return createFileJsonState(state.defaults);
  }
}

/* -------------------------------------------------------------------------- */
/*  Factory                                                                   */
/* -------------------------------------------------------------------------- */

/** The props of the `Provider` that `createFileJsonContext` makes. */
export interface FileJsonProviderProps<T> {
  children: ReactNode;
  /** Defaults applied on page load. Overrides the factory's `initialData`. */
  initialData?: T;
}

/**
 * Makes a context for one JSON value that can be loaded from a file or from text, changed, and put back. It returns the
 * `Provider`, `useFileState` for what is held (and whether a load is under way or went wrong), and `useFileActions`
 * for loading, changing and resetting. The two hooks are separate contexts, so a button that only loads never
 * re-renders when the data changes.
 */
export function createFileJsonContext<T>(options: FileJsonOptions<T>) {
  const { name, parse, maxBytes } = options;

  // Two contexts on purpose: actions are referentially stable, so components
  // that only trigger loads never re-render when data changes.
  const StateContext = createContext<iFileJsonState<T> | undefined>(undefined);
  const ActionsContext = createContext<iFileJsonActions<T> | undefined>(
    undefined,
  );
  StateContext.displayName = `${name}StateContext`;
  ActionsContext.displayName = `${name}ActionsContext`;

  const describe = (error: unknown) =>
    `${name}: ${error instanceof Error ? error.message : String(error)}`;

  function Provider({ children, initialData }: FileJsonProviderProps<T>) {
    const [state, dispatch] = useReducer(
      fileJsonReducer<T>,
      initialData,
      (seed) => createFileJsonState(seed ?? options.initialData),
    );

    // Lets a newer load, loadFromText or reset supersede one still in flight.
    const requestId = useRef(0);

    // `options`, `dispatch` and the ref are all stable, so this never rebuilds.
    const actions = useMemo<iFileJsonActions<T>>(
      () => ({
        // An event-handler function, not a useEffect watching a File in state.
        loadFile: async (file) => {
          const id = ++requestId.current;
          dispatch({ type: "load/start", file });
          try {
            const data = parse(await readJSONFile(file, maxBytes));
            if (id === requestId.current)
              dispatch({ type: "load/success", data });
          } catch (error) {
            if (id === requestId.current) {
              dispatch({ type: "load/failure", error: describe(error) });
            }
          }
        },

        loadFromText: (text) => {
          requestId.current++;
          dispatch({ type: "load/start", file: null });
          try {
            dispatch({ type: "load/success", data: parse(parseJSON(text)) });
          } catch (error) {
            dispatch({ type: "load/failure", error: describe(error) });
          }
        },

        setData: (data) => dispatch({ type: "data/set", data }),
        updateData: (updater) => dispatch({ type: "data/update", updater }),
        setDefaults: (data, apply = false) =>
          dispatch({ type: "defaults/set", data, apply }),
        reset: () => {
          requestId.current++;
          dispatch({ type: "reset" });
        },
      }),
      [],
    );

    return (
      <ActionsContext.Provider value={actions}>
        <StateContext.Provider value={state}>{children}</StateContext.Provider>
      </ActionsContext.Provider>
    );
  }

  function useFileState(): iFileJsonState<T> {
    return useRequiredContext(
      StateContext,
      `use${name}State`,
      `${name}Provider`,
    );
  }

  function useFileActions(): iFileJsonActions<T> {
    return useRequiredContext(
      ActionsContext,
      `use${name}Actions`,
      `${name}Provider`,
    );
  }

  return { Provider, useFileState, useFileActions };
}

/* -------------------------------------------------------------------------- */
/*  List variant: adds add / update / remove, keyed by `id`                   */
/* -------------------------------------------------------------------------- */

/** What `useListActions()` returns. Each one changes the list through `updateData`. */
export interface iFileListActions<Item extends { id: string }> {
  add: (item: Item) => void;
  update: (id: string, patch: Partial<Omit<Item, "id">>) => void;
  remove: (id: string) => void;
}

/**
 * `createFileJsonContext` for a list of records that have an `id`, with `useListActions` added: `add`, `update` and
 * `remove` on the list as it is held. A list that is loaded from a file starts as `initialData`, or empty.
 */
export function createFileListContext<Item extends { id: string }>(
  options: Omit<FileJsonOptions<Item[]>, "initialData"> & {
    initialData?: Item[];
  },
) {
  const base = createFileJsonContext<Item[]>({
    ...options,
    initialData: options.initialData ?? [],
  });

  // No extra context: these are built from the base actions, so they're stable too.
  function useListActions(): iFileListActions<Item> {
    const { updateData } = base.useFileActions();
    return useMemo(
      () => ({
        add: (item) => updateData((prev) => [...prev, item]),
        update: (id, patch) =>
          updateData((prev) => updateById(prev, id, patch)),
        remove: (id) => updateData((prev) => removeById(prev, id)),
      }),
      [updateData],
    );
  }

  return { ...base, useListActions };
}

export default createFileJsonContext;
