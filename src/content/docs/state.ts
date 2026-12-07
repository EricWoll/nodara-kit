import type { ComponentDoc } from "../types";

/** Small helpers for the state that a reducer or a context holds. */
export const state: ComponentDoc[] = [
  {
    kind: "state",
    slug: "collections",
    name: "collections",
    icon: "collections",
    tagline: "Change or remove one record in a list, and keep the list when nothing changed.",
    intro: [
      "`updateById` and `removeById` return a new array with one record changed or gone. When no record has that id they return the array you gave them, the very same one, so a reducer that returns it tells React that nothing changed and the render is skipped.",
      "They look for an `id` by default. Records that are identified by something else, like `dailyId`, pass that key as the last argument. TypeScript checks that it is a key of the record, and that the id has the type of that key.",
    ],
    file: "lib/state/collections.state.ts",
    importNames: ["updateById", "removeById"],
    parts: [
      {
        name: "updateById",
        interfaces: [],
        signature:
          'updateById(list: T[], id: string, patch: Partial<Omit<T, "id">>): T[]\nupdateById(list: T[], id: T[K], patch: Partial<Omit<T, K>>, key: K): T[]',
      },
      {
        name: "removeById",
        interfaces: [],
        signature: "removeById(list: T[], id: string): T[]\nremoveById(list: T[], id: T[K], key: K): T[]",
      },
    ],
    sections: [
      {
        id: "state/collections/list",
        title: "A list in a reducer",
        text: "Rename, tick and remove a record. The last button asks for an id that isn’t there, and what comes back is the list itself.",
      },
      {
        id: "state/collections/key",
        title: "Records with another key",
        text: "The key goes last. Here the records are identified by `dailyId`.",
      },
    ],
    notes: [
      "The patch is merged into the record, `{ ...record, ...patch }`: it replaces what it names and keeps the rest. A patch that says what the record already says is still a change, because it makes a new record. Compare first if you want those skipped.",
      "Only the first record with that id is changed or removed. Ids are meant to be unique.",
      "`updateById` can’t change the key it looks by: the patch type leaves it out.",
    ],
    related: ["state:defaultable", "tool:primitives"],
  },
  {
    kind: "state",
    slug: "defaultable",
    name: "defaultable",
    icon: "defaultable",
    tagline: "State with a baseline: reset it, replace the baseline, or load a new value in.",
    intro: [
      "A defaultable state is `{ current, defaults }`: what the UI renders from, and what `reset` goes back to. State is immutable, so resetting is pointing `current` at `defaults`. Nothing is cloned, and the branches you didn’t touch keep their identity.",
      "`withDefaults` wraps the reducer of your own domain, which only ever sees its own actions, and adds three: `@defaults/reset`, `@defaults/set` and `@defaults/hydrate`. `useDefaultsActions` gives you those as stable callbacks. `useLatest` and `useRequiredContext` are the two small hooks the same pattern needs: a ref that holds the latest value, and a context read that says what is missing when it is used outside its provider.",
    ],
    file: "lib/state/defaultable.state.ts",
    importNames: ["createDefaultableState", "withDefaults", "useDefaultsActions", "useLatest", "useRequiredContext", "type iDefaultable", "type DefaultsAction"],
    parts: [
      {
        name: "createDefaultableState",
        interfaces: [],
        signature: "createDefaultableState(initial: S): iDefaultable<S>",
        returns: ["iDefaultable"],
      },
      {
        name: "withDefaults",
        interfaces: [],
        signature: "withDefaults(reduce: (state: S, action: A) => S): (state: iDefaultable<S>, action: A | DefaultsAction<S>) => iDefaultable<S>",
      },
      {
        name: "useDefaultsActions",
        interfaces: [],
        signature: "useDefaultsActions(dispatch: Dispatch<DefaultsAction<S>>): { reset(): void; setDefaults(payload?: S, apply?: boolean): void; hydrate(payload: S): void }",
      },
      { name: "useLatest", interfaces: [], signature: "useLatest(value: T): RefObject<T>" },
      {
        name: "useRequiredContext",
        interfaces: [],
        signature: "useRequiredContext(context: Context<T | undefined>, hookName: string, providerName: string): T",
      },
    ],
    sections: [
      {
        id: "state/defaultable/reducer",
        title: "A reducer with a baseline",
        text: "Change the settings, then reset, save the new baseline, or load a preset without moving the baseline. `current !== defaults` is the “has changed” flag.",
      },
      {
        id: "state/defaultable/context",
        title: "A provider with stable actions",
        text: "The pieces together: actions that never change identity, a `getSnapshot()` that doesn’t subscribe anyone, and a hook that says which provider is missing.",
        code: true,
      },
    ],
    notes: [
      "The actions are `{ type: \"@defaults/reset\" }`, `{ type: \"@defaults/set\", payload?, apply? }` and `{ type: \"@defaults/hydrate\", payload }`. A type that starts with `@defaults/` is the wrapper’s, so don’t begin your own with it.",
      "`reset` on a state that is already at its baseline returns the same state object, so it is not a change and `useReducer` bails out. The same goes for a domain action that returns the state it was given.",
      "`set` with no payload takes a snapshot: the baseline becomes whatever `current` is now. With a payload it replaces the baseline, and with `apply: true` as well `current` follows it.",
      "`hydrate` replaces `current` and leaves the baseline alone. It is for a file or a server response that is the user’s work, not the default, so `reset` still goes back to the baseline.",
      "`useLatest` updates the ref in an effect, after the render is committed. During a render it still holds the previous value, so read it in an event handler or an effect.",
    ],
    related: ["state:collections", "hook:useControllableState", "tool:primitives"],
  },
];
