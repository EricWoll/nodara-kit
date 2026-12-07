import type { ComponentDoc } from "../types";

/**
 * The contexts that are shared between components: the files of `lib/contexts`, which are the `contexts` registry. Each
 * one starts with `// @docs-page`.
 *
 * What a single component shares with the parts inside it (`useDialog`, `useTabs`) is part of that component, and is
 * on its page: those are in `component-contexts.ts`.
 */
export const contexts: ComponentDoc[] = [
  {
    kind: "context",
    slug: "dismissal",
    name: "Dismissal",
    icon: "layers",
    tagline: "One listener for every open layer, and a stack that decides which to close.",
    intro: [
      "`DismissalProvider` listens for presses once, on the document, and keeps a stack of the layers that are open beneath it: popups, menus, drawers, anything that closes when you press outside it. A layer joins the stack with `useDismissableLayer` while it is open, and leaves when it closes.",
      "The stack is what makes nesting come out right. A press inside a layer dismisses every layer opened above it and leaves it, and those beneath it, open. A press outside all of them dismisses them all, the newest first. So a press in a menu that is open on a panel closes the menu and not the panel, and no layer has to know about another.",
      "None of the components here use it yet: Popover, Dropdown and Autocomplete each close on an outside press with `useOutsidePress`. It is for layers you build yourself, when they have to close in order.",
    ],
    file: "lib/contexts/reactContexts/dismissal.contexts.tsx",
    importNames: ["DismissalProvider", "useDismissableLayer"],
    parts: [
      { name: "DismissalProvider", interfaces: ["DismissalProviderProps"] },
      {
        name: "useDismissableLayer",
        interfaces: ["DismissableLayerOptions"],
        signature: "useDismissableLayer(options: DismissableLayerOptions): void",
      },
    ],
    sections: [
      {
        id: "contexts/dismissal/layers",
        title: "Layers that close in order",
        text: "A panel, and a menu on it, each a layer of your own. Press in the menu and nothing closes. Press in the panel and the menu closes. Press anywhere else and both do, the menu first.",
        uses: ["enabled", "getRoots", "onDismiss"],
      },
    ],
    notes: [
      "Only the primary button counts, and the listener is in the capture phase, so a layer that stops propagation can’t hide a press from the stack.",
      "`getRoots` is read on every press, so it can return refs: `() => [trigger.current, panel.current]`. Put what opened the layer among the roots. Pressing it is its own toggle, not an outside press that closes the layer and lets the click open it again.",
      "Without a provider above it, `useDismissableLayer` does nothing, and nothing closes the layer. Put a `DismissalProvider` in your layout, or close the layer yourself with `useOutsidePress`.",
      "A dismissal can unmount a layer while the press is still being handled. The provider takes the list of callbacks before it calls any of them, so that changes nothing.",
    ],
    related: ["hook:useOutsidePress"],
  },
  {
    kind: "context",
    slug: "basic-json",
    name: "Basic JSON",
    icon: "braces",
    tagline: "A JSON value you can load from a file or from text, change, and put back.",
    intro: [
      "`createFileJsonContext({ name, initialData, parse })` makes a provider and two hooks for one JSON value. `useFileState()` is the data, the file it came from, and whether a load is under way or was refused. `useFileActions()` loads a file or text, changes the data, replaces the defaults and resets.",
      "`parse` is the one place that decides what a file may hold. It gets what the JSON parsed to, and returns the value, or throws to refuse it: the message becomes `error`, and the data that was there is kept, so a bad file can’t wipe a good one.",
      "`createFileListContext` is the same for a list of records that have an `id`, with `useListActions()` for `add`, `update` and `remove`. The state and the actions are separate contexts, so a button that only loads never re-renders when the data changes. `fileJsonReducer` and `createFileJsonState` are the same machinery as plain functions, for a store of your own.",
    ],
    file: "lib/contexts/jsonContexts/basicJson.contexts.tsx",
    importNames: ["createFileJsonContext", "createFileListContext", "fileJsonReducer", "createFileJsonState"],
    parts: [
      {
        name: "createFileJsonContext",
        interfaces: ["FileJsonOptions"],
        signature:
          "createFileJsonContext<T>(options: FileJsonOptions<T>): { Provider, useFileState, useFileActions }",
      },
      { name: "Provider", interfaces: ["FileJsonProviderProps"] },
      { name: "useFileState", interfaces: [], signature: "useFileState(): iFileJsonState<T>", returns: ["iFileJsonState"] },
      { name: "useFileActions", interfaces: [], signature: "useFileActions(): iFileJsonActions<T>", returns: ["iFileJsonActions"] },
      {
        name: "createFileListContext",
        interfaces: ["FileJsonOptions"],
        signature:
          "createFileListContext<Item extends { id: string }>(options: Omit<FileJsonOptions<Item[]>, \"initialData\"> & { initialData?: Item[] }): { Provider, useFileState, useFileActions, useListActions }",
      },
      { name: "useListActions", interfaces: [], signature: "useListActions(): iFileListActions<Item>", returns: ["iFileListActions"] },
      {
        name: "fileJsonReducer",
        interfaces: [],
        signature: "fileJsonReducer(state: iFileJsonState<T>, action: FileJsonAction<T>): iFileJsonState<T>",
      },
      { name: "createFileJsonState", interfaces: [], signature: "createFileJsonState(initialData: T): iFileJsonState<T>" },
    ],
    sections: [
      {
        id: "contexts/basic-json/list",
        title: "A list that loads from text",
        text: "A to-do list made with `createFileListContext`. Add, tick and remove items, load the text on the right, and break it to see a refused load leave the list as it was. Reset goes back to the first list.",
        uses: ["name", "initialData", "parse"],
      },
      {
        id: "contexts/basic-json/file",
        title: "Settings from a file",
        text: "One value instead of a list, loaded from a real file with `loadFile`. `parse` checks the shape with the guards, and `maxBytes` turns away anything larger than the limit.",
        uses: ["maxBytes"],
        code: true,
      },
    ],
    notes: [
      "A newer `loadFile`, `loadFromText` or `reset` replaces one that is still in flight, so a slow file can’t overwrite what was chosen after it.",
      "`maxBytes` defaults to 10 MB. A file over it is refused before it is read.",
      "`setDefaults(next, apply)` changes what `reset()` goes back to. With no `next` it takes the data as it is now, and `apply` also applies it at once.",
      "`useFileState` and `useFileActions` throw an error that names the provider when they are used outside it.",
    ],
    related: ["tool:guard", "state:defaultable", "state:collections"],
  },
];
