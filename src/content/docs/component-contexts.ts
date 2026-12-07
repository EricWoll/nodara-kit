import type { ComponentDoc } from "../types";
import { accordionContext } from "./accordion";
import { collapsibleContext } from "./collapsible";

/**
 * What each component shares with the parts inside it. Every compound component has a hook that reads and controls
 * the nearest one, so a part you write yourself can join in.
 *
 * These are part of their component, so they are not a group of their own on the site. They are written as pages
 * (`kind: "context"`), and `pages.ts` folds each one into the page of the component it belongs to: the file that
 * starts with `// @docs-page` in the same registry item. The Contexts group is for the contexts that are shared
 * between components: `docs/contexts.ts`.
 */
export const componentContexts: ComponentDoc[] = [
  accordionContext,
  {
    kind: "context",
    slug: "autocomplete",
    name: "Autocomplete",
    icon: "autocomplete",
    tagline: "What the field shows, and the means to drive it.",
    intro: [
      "`useAutocomplete()` reads the nearest Autocomplete from anywhere inside it: what the input shows, whether the list is open, and the actions behind the keyboard: highlight an option, choose it, clear it.",
      "Focus never leaves the input; the highlighted option is `aria-activedescendant`. Parts of your own should keep it that way: after `clear()`, put focus back on `inputRef`.",
    ],
    file: "components/ui/autocomplete/autocomplete.components.tsx",
    importNames: ["useAutocomplete"],
    parts: [{ name: "useAutocomplete", interfaces: [], signature: "useAutocomplete(): AutocompleteContextValue", returns: ["AutocompleteContextValue"] }],
    sections: [
      {
        id: "contexts/autocomplete/part",
        title: "A status line and a way to start over",
        text: "Two parts of your own, inside the Autocomplete: one reads what is going on, the other clears the field and keeps focus in it.",
        code: true,
      },
    ],
    notes: ["It throws a clear error when used outside an `<Autocomplete>`, so a part put in the wrong place fails at once."],
    related: ["component:autocomplete", "context:select"],
  },
  {
    kind: "context",
    slug: "breadcrumb",
    name: "Breadcrumb",
    icon: "breadcrumb",
    tagline: "Defaults for every breadcrumb in the app.",
    intro: [
      "`BreadcrumbProvider` sets the router link, the separator, the translations and the site’s address once, in your layout. Every `<Breadcrumb>` below it picks them up, and a prop on a single breadcrumb still wins.",
      "`useBreadcrumbDefaults()` reads the same values, for a component of your own that should match.",
    ],
    file: "components/ui/breadcrumb/breadcrumb.components.tsx",
    importNames: ["BreadcrumbProvider", "useBreadcrumbDefaults"],
    parts: [
      { name: "BreadcrumbProvider", interfaces: ["BreadcrumbProviderProps", "BreadcrumbDefaults"] },
      { name: "useBreadcrumbDefaults", interfaces: [], signature: "useBreadcrumbDefaults(): BreadcrumbDefaults", returns: ["BreadcrumbDefaults"] },
    ],
    sections: [
      {
        id: "contexts/breadcrumb/provider",
        title: "Set once, read anywhere",
        text: "The provider goes in the layout with your router’s `Link`. A header component reads the site address it set.",
        uses: ["linkComponent", "renderLink", "separator", "baseUrl"],
        code: true,
        react: true,
      },
    ],
    notes: [
      "Without a provider the defaults are empty, and a plain `<a>` is used. Nothing needs it.",
      "This site’s own layout uses it, with Next.js’s `Link`, in `site/shell.tsx`.",
    ],
    related: ["component:breadcrumb"],
  },
  collapsibleContext,
  {
    kind: "context",
    slug: "dialog",
    name: "Dialog",
    icon: "dialog",
    tagline: "Open and close the dialog you are in.",
    intro: [
      "`useDialog()` returns whether the nearest Dialog is open, `open()`, `close()` and `setOpen()`, and the ids that tie the dialog to its title and description. A button that saves and then closes is the usual use.",
    ],
    file: "components/ui/dialog/dialog.components.tsx",
    importNames: ["useDialog"],
    parts: [{ name: "useDialog", interfaces: [], signature: "useDialog(): DialogContextValue", returns: ["DialogContextValue"] }],
    sections: [
      {
        id: "contexts/dialog/part",
        title: "Save, then close",
        text: "`SaveButton` waits for the save and closes the dialog it is in; it needs no `open` state passed to it.",
        code: true,
      },
    ],
    notes: ["It is for `<Dialog>`. A Drawer is built on the same `useModalDialog` hook but has no context of its own: control it with `open` and `onOpenChange`."],
    related: ["component:dialog", "hook:useModalDialog"],
  },
  {
    kind: "context",
    slug: "dropdown",
    name: "Dropdown",
    icon: "dropdown",
    tagline: "Close the menu, or all of them.",
    intro: [
      "`useDropdown()` reads the nearest Dropdown: whether it is open, whether it is a submenu, and the means to close it. `close()` closes this menu and puts focus back on the trigger. `closeAll()` also closes every menu it is nested in, which is what choosing an item does. `dismiss()` closes without touching focus.",
    ],
    file: "components/ui/dropdown/dropdown.components.tsx",
    importNames: ["useDropdown"],
    parts: [{ name: "useDropdown", interfaces: [], signature: "useDropdown(): DropdownContextValue", returns: ["DropdownContextValue"] }],
    sections: [
      {
        id: "contexts/dropdown/part",
        title: "An item that closes the menu when it is ready",
        text: "The item cancels the default close, copies the link, and closes everything when that has finished.",
        code: true,
      },
    ],
    notes: ["Most items don’t need it: `onSelect` closes the menu for you. Use it when closing depends on something asynchronous."],
    related: ["component:dropdown", "context:popover"],
  },
  {
    kind: "context",
    slug: "file-drop",
    name: "FileDrop",
    icon: "filedrop",
    tagline: "The files it holds, what it turned away, and the means to change both.",
    intro: [
      "`useFileDrop()` is for what is inside a `<FileDrop>`: the files it holds, the rejections of the last arrival with their reasons, whether files are being dragged over it (and whether some probably won’t be taken), and `open()`, `remove()`, `clear()` and `clearRejections()`. Your own list, error message or “add more” button reads from here, wherever it sits inside the zone.",
      "It re-renders when the files, the rejections or the drag change, never while the pointer moves. `remove` and `clear` go through `onValueChange` like everything else, so a controlled list can refuse them.",
    ],
    file: "components/ui/fileDrop/fileDrop.components.tsx",
    importNames: ["useFileDrop"],
    parts: [{ name: "useFileDrop", interfaces: [], signature: "useFileDrop(): UseFileDropResult", returns: ["FileDropContextValue", "FileRejection"] }],
    sections: [
      {
        id: "contexts/file-drop/list",
        title: "A list, errors and buttons",
        text: "Everything the zone knows, used from one component inside it.",
        code: true,
      },
    ],
    notes: [
      "`open()` has to be called from a click or a key press, like any file picker. `open({ directory: true })` opens the folder picker, and needs `directories` on the zone.",
      "It works only inside a `<FileDrop>` and throws anywhere else.",
    ],
    related: ["component:file-drop", "hook:useFileDropTarget"],
  },
  {
    kind: "context",
    slug: "navigation-bar",
    name: "Navigation bar",
    icon: "navbar",
    tagline: "The route, and whether the sidebar or drawer is open.",
    intro: [
      "`NavBarProvider` owns the navigation’s state and is given the current route by whatever router you use. It goes above both the header’s toggle and the NavBar. `useNavBar()` reads and drives that state from anywhere under it, and `useNavItem()` is the active-route logic for a link component of your own.",
      "`isHrefActive()` and `parseLocation()` are the matching itself, as plain functions: use them for a link that lives outside the navigation, such as a tab strip.",
    ],
    file: "components/ui/navigationBar/navigationBar.contexts.tsx",
    importNames: ["NavBarProvider", "useNavBar", "useNavItem"],
    parts: [
      { name: "NavBarProvider", interfaces: ["NavBarProviderProps"] },
      { name: "useNavBar", interfaces: [], signature: "useNavBar(): NavBarContextValue", returns: ["NavBarContextValue", "NavLocation"] },
      { name: "useNavItem", interfaces: ["UseNavItemOptions"], signature: "useNavItem(href: string, options?): { isActive, isCollapsed, select }" },
      { name: "isHrefActive", interfaces: [], signature: "isHrefActive(location: NavLocation, href: string, exact?: boolean): boolean" },
      { name: "parseLocation", interfaces: [], signature: "parseLocation(path: string): NavLocation" },
    ],
    sections: [
      {
        id: "contexts/navigation-bar/state",
        title: "Read this site’s own navigation",
        text: "The provider is in this site’s layout, so the readout below is the sidebar you are looking at. The buttons drive it: on a wide screen they expand and collapse the sidebar, on a phone they open and close the drawer.",
      },
      {
        id: "contexts/navigation-bar/provider",
        title: "Mount it, read it, make your own link",
        text: "The provider takes the path from your router. A header reads the state, and a link component of your own uses `useNavItem`.",
        uses: ["path", "defaultExpanded", "expandAt", "rememberWide", "onExpandedChange"],
        code: true,
        react: true,
      },
    ],
    notes: [
      "`path` is required, so nothing guesses the route and it works in any framework. If a `NavItem` has a query string in its `href`, pass `pathname + search`.",
      "The drawer closes by itself when the route changes, and can never stay open once the window grows to the desktop layout.",
      "`rememberWide` (on by default) returns the sidebar to what it was the last time the window was at `expandAt` or wider, so a rail chosen at full width is still a rail after the window has been narrowed and widened again. Turn it off and the sidebar opens at `expandAt` every time.",
      "`NavGroup` and `NavItem` read the route through this context too: a group opens when you navigate into its `base`.",
    ],
    related: ["component:navigation-bar", "hook:useMediaQuery"],
  },
  {
    kind: "context",
    slug: "popover",
    name: "Popover",
    icon: "popover",
    tagline: "Close the popover you are in.",
    intro: [
      "`usePopover()` reads the nearest Popover: whether it is open, whether it opens on hover, the refs of its trigger and content, and the means to open, close and toggle it. `close()` puts focus back on the trigger if it was inside the content, and `dismiss()` closes without touching focus.",
    ],
    file: "components/ui/popover/popover.components.tsx",
    importNames: ["usePopover"],
    parts: [{ name: "usePopover", interfaces: [], signature: "usePopover(): PopoverContextValue", returns: ["PopoverContextValue"] }],
    sections: [
      {
        id: "contexts/popover/part",
        title: "An Apply button, and a hint",
        text: "`Apply` does its work and closes the popover it is in. `Hint` reads how the popover opens.",
        code: true,
      },
    ],
    notes: ["For a close button with no logic, `PopoverClose` is already one."],
    related: ["component:popover", "context:dropdown", "hook:useAnchoredPosition"],
  },
  {
    kind: "context",
    slug: "resizable",
    name: "Resizable",
    icon: "resizable",
    tagline: "Collapse, expand and resize panels from anywhere in the group.",
    intro: [
      "Three hooks for what is inside a `<Resizable>`. `useResizableGroup()` is the controls for the whole group: it is stable and never re-renders you. `useResizablePanel()` is one panel, the one you are inside or, with an `id`, any of them, and re-renders only when it collapses or expands. `useResizableLayout()` is the sizes as of the last finished change, and doesn’t update during a drag.",
      "Outside the group, the same controls are on the `apiRef` prop.",
    ],
    file: "components/ui/resizable/resizable.components.tsx",
    importNames: ["useResizableGroup", "useResizablePanel", "useResizableLayout"],
    parts: [
      { name: "useResizableGroup", interfaces: [], signature: "useResizableGroup(): ResizableGroupApi", returns: ["ResizableGroupApi"] },
      { name: "useResizablePanel", interfaces: [], signature: "useResizablePanel(id?: string): ResizablePanelState", returns: ["ResizablePanelState"] },
      { name: "useResizableLayout", interfaces: [], signature: "useResizableLayout(): ResizableLayout" },
    ],
    sections: [
      {
        id: "contexts/resizable/hooks",
        title: "A toolbar for the group",
        text: "A button that toggles one panel, one that gives it a size in rem, and a reset that shows the committed layout. The layout hook is cheap enough to render, because it only changes when a drag is released.",
        code: true,
      },
    ],
    notes: [
      "A size is a number (percent), or a string such as `\"240px\"` or `\"20rem\"`. The other panels make room, and the result is always valid.",
      "`getSize(id, \"px\")` reads a panel in pixels when you need them: it measures when asked, and doesn’t re-render.",
    ],
    related: ["component:resizable", "context:resizebox", "hook:useDrag"],
  },
  {
    kind: "context",
    slug: "resizebox",
    name: "ResizeBox",
    icon: "resizebox",
    tagline: "The committed size, and the means to change it.",
    intro: [
      "`useResizeBox()` is for what is inside a `<ResizeBox>`: its committed size and whether a gesture is under way, plus `getSize()`, `setSize()` and `reset()`. It re-renders only when those change, which is once per gesture and never per pointer move.",
    ],
    file: "components/ui/resizeBox/resizeBox.components.tsx",
    importNames: ["useResizeBox"],
    parts: [{ name: "useResizeBox", interfaces: [], signature: "useResizeBox(): UseResizeBoxResult", returns: ["UseResizeBoxResult", "ResizeBoxApi"] }],
    sections: [
      {
        id: "contexts/resizebox/part",
        title: "A readout and some buttons",
        text: "`size` is where the box was last left. `getSize()` measures it now, which also works in the middle of a drag.",
        code: true,
      },
    ],
    notes: ["To watch the size as it changes without re-rendering, use `useResizeObserver` on the box’s content."],
    related: ["component:resizebox", "context:resizable", "hook:useResizeObserver"],
  },
  {
    kind: "context",
    slug: "select",
    name: "Select",
    icon: "select",
    tagline: "The options and the selection, for parts of your own.",
    intro: [
      "`useSelect()` reads the nearest Select: its options, the selection as an array in both single and multiple mode, the labels, whether the list is open, and `select()` to choose or toggle an option. Use it for a footer that summarises the choice, or a custom row.",
    ],
    file: "components/ui/select/select.contexts.tsx",
    importNames: ["useSelect"],
    parts: [
      { name: "useSelect", interfaces: [], signature: "useSelect(): SelectContextValue", returns: ["SelectContextValue", "SelectOption"] },
    ],
    sections: [
      {
        id: "contexts/select/part",
        title: "A summary inside the list",
        text: "A part of your own inside `SelectContent` that reads what is chosen.",
        code: true,
      },
    ],
    notes: ["`selectedValues` and `labels` are in the same order, and empty when nothing is selected, so you never branch on single versus multiple to read them."],
    related: ["component:select", "context:autocomplete"],
  },
  {
    kind: "context",
    slug: "sortable",
    name: "Sortable",
    icon: "sortable",
    tagline: "An item’s place in the order, and the list’s state.",
    intro: [
      "`useSortableItem()` is for what is inside an item: its place in the order, whether it is being moved, and `move()` and `moveBy()`. `useSortable()` is for anything inside the list: the order, which item is active and whether something is being moved. Neither re-renders per pointer move, only when the order changes or a move starts or ends.",
      "Buttons that call `moveBy()` go through `onValueChange` like a drag, so a controlled list can refuse them the same way, and people who can’t drag can still reorder.",
    ],
    file: "components/ui/sortable/sortable.components.tsx",
    importNames: ["useSortable", "useSortableItem"],
    parts: [
      { name: "useSortable", interfaces: [], signature: "useSortable(): UseSortableResult", returns: ["UseSortableResult"] },
      { name: "useSortableItem", interfaces: [], signature: "useSortableItem(): UseSortableItemResult", returns: ["UseSortableItemResult"] },
    ],
    sections: [
      {
        id: "contexts/sortable/hooks",
        title: "Move up and move down",
        text: "Buttons for an item that go through the same `onValueChange` a drag does. They are disabled while something is being moved.",
        code: true,
      },
    ],
    notes: ["They work only inside the list element, and the item hook only inside an item. Used anywhere else they throw."],
    related: ["component:sortable", "hook:useDrag"],
  },
  {
    kind: "context",
    slug: "tabs",
    name: "Tabs",
    icon: "tabs",
    tagline: "The selected tab, and a way to change it.",
    intro: [
      "`useTabs()` returns the selected tab’s value and `setValue()`, along with the orientation and activation mode. A pair of back and next buttons, or a progress readout, can sit anywhere inside the Tabs.",
    ],
    file: "components/ui/tabs/tabs.components.tsx",
    importNames: ["useTabs"],
    parts: [{ name: "useTabs", interfaces: [], signature: "useTabs(): TabsContextValue", returns: ["TabsContextValue"] }],
    sections: [
      {
        id: "contexts/tabs/part",
        title: "Back and next",
        text: "A stepper of your own that moves between the tabs it is in.",
        code: true,
      },
    ],
    notes: ["`setValue()` calls `onValueChange` only when the tab is a different one, like picking a tab by hand."],
    related: ["component:tabs", "hook:useControllableState"],
  },
  {
    kind: "context",
    slug: "toast",
    name: "Toast",
    icon: "toast",
    tagline: "The toast you are inside of.",
    intro: [
      "`useToastItem()` is for anything you render with `toast.custom()`: the toast’s own data, and `dismiss()` and `update()` for it. The toast keeps stacking, timing out, pausing and being announced; you draw what is inside it.",
      "`toast()` itself needs no context. The store behind it has no React in it, so it can be called from a handler, a fetch wrapper or a plain module.",
    ],
    file: "components/ui/toast/toast.components.tsx",
    importNames: ["useToastItem"],
    parts: [{ name: "useToastItem", interfaces: [], signature: "useToastItem(): ToastItemContextValue", returns: ["ToastItemContextValue"] }],
    sections: [
      {
        id: "contexts/toast/item",
        title: "A toast that updates itself",
        text: "A custom toast that shows an upload’s progress, finishes it in place with `update()`, and can hide itself with `dismiss()`.",
        code: true,
      },
    ],
    notes: ["It throws outside a toast, since there is no toast to read."],
    related: ["component:toast"],
  },

  {
    kind: "context",
    slug: "keyboard-engine",
    name: "Keyboard engine",
    icon: "keyboard",
    tagline: "The engine under the shortcuts, to load, list, run and rebind them.",
    intro: [
      "Every hook here is a thin layer on one object, and `useKeyboardEngineContext()` hands it to you: the engine of the nearest `KeyboardEngineProvider`, or the shared engine of the window when there is none, which is why the hooks need no setup. Anything they do you can do from it, and from outside React as well (`getKeyboardEngine()`, or `createKeyboardEngine(options)` for one of your own).",
      "`register` adds a shortcut and returns what takes it out (with `update` for what can change without moving it). `load(name, definitions)` and `unload(name)` bring and take away a group, which is how shortcuts follow a screen. `list`, `get`, `find` and `conflicts` read the keymap, `run` runs a command, `override` and `persistKeymap` are the user’s changes, and `subscribe` and `getVersion` tell you when any of it changed.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardProvider.tsx",
    importNames: ["KeyboardEngineProvider", "useKeyboardEngineContext", "createKeyboardEngine", "getKeyboardEngine", "persistKeymap"],
    parts: [
      { name: "useKeyboardEngineContext", interfaces: [], signature: "useKeyboardEngineContext(): KeyboardEngine", returns: ["KeyboardEngine"] },
      { name: "KeyboardEngineProvider", interfaces: ["KeyboardEngineProviderProps", "KeyboardEngineOptions"] },
      { name: "createKeyboardEngine", interfaces: [], signature: "createKeyboardEngine(options?: KeyboardEngineOptions): KeyboardEngine" },
      { name: "getKeyboardEngine", interfaces: [], signature: "getKeyboardEngine(target?: EventTarget | null): KeyboardEngine" },
      { name: "persistKeymap", interfaces: [], signature: "persistKeymap(engine: KeyboardEngine, key: string, storage?: Storage): () => void" },
      { name: "ShortcutDefinition", interfaces: ["ShortcutDefinition"] },
      { name: "CommandInfo", interfaces: ["CommandInfo"] },
      { name: "KeyConflict", interfaces: ["KeyConflict"] },
    ],
    sections: [
      {
        id: "contexts/keyboard-engine/live",
        title: "What the engine knows",
        text: "A readout of the engine itself, as the hooks see it. Turn on the panel scope and its `e` takes the key first; add the `g` pair and read the conflict: `g` is also the start of `g g`, so it waits.",
      },
      {
        id: "contexts/keyboard-engine/api",
        title: "Load, run, list and rebind",
        text: "What the engine does, written out: a group that is loaded and unloaded, context, the user’s keymap kept in storage, a command run from outside the keyboard, and what to ask about conflicts.",
        code: true,
      },
    ],
    notes: [
      "The provider is optional and makes its engine once from its options (or takes `engine`). It never destroys it: an engine with nothing registered listens to nothing, which also makes it safe under StrictMode.",
      "A hook given an `engine` option, or a `target`, uses that one in place of the provider’s. Use a provider of your own for a part of the page that has other habits: another `sequenceTimeout`, a `platform` to show for, an element that is the only place keys are heard.",
      "`dispatch(event)` takes a key event you made or found somewhere the engine doesn’t listen (an iframe), and says whether it was handled. `suspend()` stops it answering and nests: a recorder, an editor that has taken over.",
      "`destroy()` removes the listeners and forgets everything. The engines that are made for you are never destroyed. Make one only when you keep it.",
    ],
    related: ["engine:keyboard", "hook:useKeyboard", "hook:useKeyboardCommands"],
  },
];
