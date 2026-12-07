import type { ComponentDoc } from "../types";

/** The hooks in `hooks/`. Each one does one job, has no dependencies, and is safe on the server. */
export const hooks: ComponentDoc[] = [
  {
    kind: "hook",
    slug: "useControllableState",
    name: "useControllableState",
    icon: "controllable",
    tagline: "Controlled or uncontrolled, written once.",
    intro: [
      "Pass `value` and the parent owns the state: the hook only reports changes. Leave it out and the hook keeps the state itself, starting from `defaultValue`. Every component here with a `value`, `open` or `checked` is built on it, and it is how you give yours the same contract.",
      "The setter it returns never changes identity, even when `onChange` is an inline function, so it is safe to put in a context value or a dependency list.",
    ],
    file: "hooks/useControllableState.hooks.ts",
    importNames: ["useControllableState"],
    parts: [
      {
        name: "useControllableState",
        interfaces: ["UseControllableStateOptions"],
        signature: "useControllableState<T>(options): [value: T, set: (next: T) => void]",
      },
    ],
    sections: [
      {
        id: "hooks/useControllableState/basic",
        title: "One component, both ways",
        text: "The stepper is written once. The first one is left alone and counts for itself; the second is handed `value` and `onValueChange`, so the button outside it can change its count too.",
        uses: ["value", "defaultValue", "onChange"],
      },
    ],
    notes: [
      "`undefined` means uncontrolled, so `value={undefined}` and no `value` are the same. Use `null` for “controlled, and empty”.",
      "`onChange` is called with the next value when it differs from the current one, controlled or not. Setting the same value again says nothing.",
      "When controlled, calling the setter changes nothing by itself. The component shows `value` until the parent gives it a new one, which is how a parent refuses a change.",
      "Uncontrolled, two calls before the next render, such as `on` then `off`, both report, in order, and the state ends on the last one.",
    ],
    related: ["hook:useMediaQuery", "component:tabs", "component:select"],
  },
  {
    kind: "hook",
    slug: "useAnchoredPosition",
    name: "useAnchoredPosition",
    icon: "anchor",
    tagline: "Place a floating element beside another, and keep it there.",
    intro: [
      "It sets `position: fixed` coordinates on the floating element, so it has to be `fixed` or in the top layer: a shown `popover`, or a `<dialog>`. It flips to the other side when its own side is too small, slides along the edge to stay on screen, and follows the anchor through scrolling, resizing and layout changes, one update per frame.",
      "The room that is left is published as CSS variables, so your own `max-height` can use it. Popover, Dropdown, Select and Autocomplete are positioned by it.",
    ],
    file: "hooks/useAnchoredPosition.hooks.ts",
    importNames: ["useAnchoredPosition"],
    parts: [
      {
        name: "useAnchoredPosition",
        interfaces: ["UseAnchoredPositionOptions"],
        signature: "useAnchoredPosition(anchorRef, floatingRef, options): void",
      },
    ],
    sections: [
      {
        id: "hooks/useAnchoredPosition/basic",
        title: "Side and alignment",
        text: "Pick a side and an alignment. When the preferred side has no room the popup flips to the opposite one, and `data-side` tells your CSS which it chose. Scroll the page, or resize the window: it follows without an effect of yours.",
        uses: ["side", "align", "enabled", "sideOffset"],
      },
      {
        id: "hooks/useAnchoredPosition/variables",
        title: "Using the room that is left",
        text: "`--available-height`, `--available-width` and `--anchor-width` are set on the floating element. Use them for a list that scrolls when the screen is short, or a menu as wide as its button.",
        uses: ["collisionPadding", "alignContent"],
        code: true,
      },
    ],
    notes: [
      "The floating element needs `m-0 inset-auto` (the browser gives a popover `inset: 0` and `margin: auto`, which would centre it).",
      "Pass your open state as `enabled`. While it is false nothing is observed and nothing is measured.",
      "`edgeRef` is for a popup whose anchor sits inside another box, such as a submenu opening from an item of its parent: it is placed against that box’s edge instead of the item’s.",
    ],
    related: ["hook:usePopoverVisibility", "hook:useOutsidePress", "component:popover", "component:dropdown"],
  },
  {
    kind: "hook",
    slug: "usePopoverVisibility",
    name: "usePopoverVisibility",
    icon: "eye",
    tagline: "Show an element in the browser’s top layer from a boolean.",
    intro: [
      "Put `popover=\"manual\"` on an element and give the hook your open state. It is shown with `showPopover()` before the browser paints, above every z-index and every stacking context, above anything top-layered earlier, and below anything shown later. There is no portal, so context and styles reach it like any other child.",
      "`popover=\"manual\"` is deliberate: the hook owns opening and closing, and the browser’s own light dismiss would only fight it. Use `useOutsidePress` for that.",
    ],
    file: "hooks/usePopoverVisibility.hooks.ts",
    importNames: ["usePopoverVisibility"],
    parts: [
      {
        name: "usePopoverVisibility",
        interfaces: [],
        signature: "usePopoverVisibility(ref, open, onHidden?): void",
      },
    ],
    sections: [
      {
        id: "hooks/usePopoverVisibility/basic",
        title: "Above a box that clips",
        text: "The panel is taller than the box it is written in, and the box is `overflow: hidden`. It still shows in full, because it is not drawn inside the box. `onHidden` runs once it has really gone, which is the moment to give focus back to the button.",
      },
    ],
    notes: [
      "It only mirrors state. It does not position the element (that is `useAnchoredPosition`) or close it on an outside press (`useOutsidePress`).",
      "Without the Popover API (Chrome 114, Safari 17, Firefox 125) there is nothing to show it with. These components need it throughout; see the Guide.",
    ],
    related: ["hook:useAnchoredPosition", "hook:useOutsidePress", "hook:useModalDialog"],
  },
  {
    kind: "hook",
    slug: "useOutsidePress",
    name: "useOutsidePress",
    icon: "outside",
    tagline: "Light dismiss: know when a press lands outside.",
    intro: [
      "Give it the elements that count as inside and a callback. A pointer press anywhere else calls it. The check uses `event.composedPath()` in the capture phase, so a handler that calls `stopPropagation()` can’t hide a press from it, and an element removed from the page by the very press still counts as hit.",
      "Because none of these components portal, a nested popup is a DOM descendant of the popup that opened it, and a press inside it counts as inside.",
    ],
    file: "hooks/useOutsidePress.hooks.ts",
    importNames: ["useOutsidePress"],
    parts: [
      {
        name: "useOutsidePress",
        interfaces: [],
        signature: "useOutsidePress(enabled, getRoots, onOutsidePress): void",
      },
    ],
    sections: [
      {
        id: "hooks/useOutsidePress/basic",
        title: "Close on an outside press",
        text: "The trigger is one of the roots, so pressing it is the button’s own toggle and not an outside press that closes the panel just before the click reopens it.",
      },
    ],
    notes: [
      "`getRoots` and `onOutsidePress` are read on every press, so inline functions are fine and never re-subscribe the listener.",
      "While `enabled` is false there is no listener at all. Pass your open state.",
    ],
    related: ["hook:usePopoverVisibility", "hook:useAnchoredPosition"],
  },
  {
    kind: "hook",
    slug: "useModalDialog",
    name: "useModalDialog",
    icon: "modal",
    tagline: "A native modal dialog, driven by a boolean.",
    intro: [
      "The browser’s `<dialog>` gives the top layer, the focus trap, the inert background and focus restoration. The hook adds what it lacks: `open` as the source of truth, an exit animation that finishes before the dialog closes, page scroll locking, and dismissal by Escape or a click outside the panel.",
      "Dialog and Drawer are built on it. Use it directly for a modal that is neither.",
    ],
    file: "hooks/useModalDialog.hooks.ts",
    importNames: ["useModalDialog"],
    parts: [
      {
        name: "useModalDialog",
        interfaces: ["UseModalDialogOptions"],
        signature: "useModalDialog(options): { ref, props, present }",
        returns: [],
      },
    ],
    sections: [
      {
        id: "hooks/useModalDialog/basic",
        title: "Your own dialog",
        text: "Spread `props` onto a `<dialog>` and attach `ref`. Make the dialog a see-through shell as big as the window, with the panel inside it: a click that lands on the shell is a click outside the panel. Style the fade from `data-state`, and render the content only while `present` is true, so it isn’t unmounted in the middle of the exit animation.",
        uses: ["open", "onOpenChange", "duration", "closeOnEscape", "closeOnOutsideClick"],
      },
    ],
    notes: [
      "`duration` has to match your CSS transition. With a reduced-motion preference the dialog closes at once.",
      "It locks page scroll while open, counted: with two dialogs open the page unlocks when the last one closes (`lockBodyScroll`).",
      "Escape is intercepted and turned into `onOpenChange(false)`, so `open` stays the one thing that decides.",
    ],
    related: ["component:dialog", "component:drawer", "tool:lockBodyScroll"],
  },
  {
    kind: "hook",
    slug: "useMediaQuery",
    name: "useMediaQuery",
    icon: "monitor",
    tagline: "A CSS media query as a boolean.",
    intro: [
      "Built on `useSyncExternalStore`, so it is tear-free and hydration-safe: the server and the hydration pass use `serverFallback`, and React re-renders with the real answer afterwards, with no mismatch warning. It re-renders only when the answer flips, not on every resize event.",
      "Where there is no `window.matchMedia` (jsdom, some web views) nothing matches.",
    ],
    file: "hooks/useMediaQuery.hooks.ts",
    importNames: ["useMediaQuery"],
    parts: [
      {
        name: "useMediaQuery",
        interfaces: [],
        signature: "useMediaQuery(query: string, serverFallback = false): boolean",
      },
    ],
    sections: [
      {
        id: "hooks/useMediaQuery/basic",
        title: "Live answers",
        text: "Each row is one call. Change the window width, turn on dark mode or reduced motion in your system settings, and the rows change. The demo runs in a frame, so the width you choose is the width the queries see.",
        frame: { height: 340 },
      },
    ],
    notes: [
      "Use CSS for anything that is only about looks. Reach for the hook when what renders, or what runs, depends on the answer.",
      "A MediaQueryList is created once per query and reused, so reading the value on a render is a property read, not a new `matchMedia()` call.",
    ],
    related: ["hook:useWindowSize", "hook:useBreakpoint", "tool:matchMediaSafe"],
  },
  {
    kind: "hook",
    slug: "useWindowSize",
    name: "useWindowSize",
    icon: "maximize",
    tagline: "The window’s size, and only the part you read.",
    intro: [
      "Pass a `selector` and the component re-renders only when the selected value changes: `(size) => size.width` ignores height changes, and `(size) => size.width < 480` re-renders only when the window crosses 480px, however much the width moves.",
      "It reports 0 × 0 on the server and while hydrating, then the real size.",
    ],
    file: "hooks/useWindowSize.hooks.ts",
    importNames: ["useWindowSize"],
    parts: [
      {
        name: "useWindowSize",
        interfaces: [],
        signature: "useWindowSize<T>(selector?: (size: WindowSize) => T): T",
        returns: ["WindowSize"],
      },
    ],
    sections: [
      {
        id: "hooks/useWindowSize/basic",
        title: "All of it, one number, or one answer",
        text: "Three components read the same window. The first re-renders on any change, the second only when the width does, and the third only when the answer to its question does.",
        frame: { height: 200 },
      },
    ],
    notes: [
      "The selector must return a primitive, or something that is the same object every time. A fresh object or array on every call makes React re-render for ever.",
      "For one element rather than the window, use `useElementSize`.",
    ],
    related: ["hook:useBreakpoint", "hook:useElementSize", "hook:useMediaQuery"],
  },
  {
    kind: "hook",
    slug: "useBreakpoint",
    name: "useBreakpoint",
    icon: "ruler",
    tagline: "Tailwind’s breakpoint name for the window.",
    intro: [
      "One of `xs`, `sm`, `md`, `lg`, `xl` or `2xl`. It re-renders when the name changes, not at every width in between. `resolveBreakpoint(width)` is the same lookup for a width you already have.",
      "The widths are Tailwind’s defaults: 640, 768, 1024, 1280 and 1536px. If your theme changes them, change the table in `hooks/useWindowSize.hooks.ts` to match.",
    ],
    file: "hooks/useWindowSize.hooks.ts",
    importNames: ["useBreakpoint", "resolveBreakpoint"],
    parts: [
      { name: "useBreakpoint", interfaces: [], signature: 'useBreakpoint(): "xs" | "sm" | "md" | "lg" | "xl" | "2xl"' },
      { name: "resolveBreakpoint", interfaces: [], signature: "resolveBreakpoint(width: number): Breakpoint" },
    ],
    sections: [
      {
        id: "hooks/useBreakpoint/basic",
        title: "The name changes at the edges",
        text: "Pick a window width: the highlighted name is the one the hook reports.",
        frame: { height: 170 },
      },
    ],
    notes: ["Prefer Tailwind’s `md:` and `lg:` classes when CSS can do the job. The hook is for what can’t be a class: which component renders, or which data loads."],
    related: ["hook:useWindowSize", "hook:useMediaQuery"],
  },
  {
    kind: "hook",
    slug: "useElementSize",
    name: "useElementSize",
    icon: "rectangle",
    tagline: "An element’s size, as state.",
    intro: [
      "Put `ref` on an element and read `width` and `height`. It is measured before the first paint and kept current afterwards. `axis` chooses which dimension re-renders: `\"width\"` ignores a height that changes as the content grows.",
      "It is the container query you do in JavaScript, for when a layout should follow its box and not the window.",
    ],
    file: "hooks/useResizeObserver.hooks.ts",
    importNames: ["useElementSize"],
    parts: [
      {
        name: "useElementSize",
        interfaces: ["UseElementSizeOptions", "UseResizeObserverOptions"],
        signature: "useElementSize(options?): { ref, width, height }",
        returns: ["UseElementSizeResult", "ElementSize"],
      },
    ],
    sections: [
      {
        id: "hooks/useElementSize/basic",
        title: "A layout that follows its box",
        text: "Drag the corner of the box. Under 320px it swaps to the compact layout. Resizing the window would do nothing, because it is the element that is measured.",
        uses: ["axis", "round", "initial", "box"],
      },
    ],
    notes: [
      "Sizes are whole pixels by default (`round`), so sub-pixel layout noise doesn’t re-render.",
      "To measure without re-rendering, or to combine with another ref, use `useResizeObserver` and `mergeRefs`.",
    ],
    related: ["hook:useResizeObserver", "hook:useWindowSize", "tool:mergeRefs"],
  },
  {
    kind: "hook",
    slug: "useResizeObserver",
    name: "useResizeObserver",
    icon: "radar",
    tagline: "React to an element’s size without re-rendering.",
    intro: [
      "It calls your function when the element’s size changes, and once when it is first measured, and renders nothing. Use it for work that isn’t state: drawing to a canvas, telling a chart to redraw, writing a CSS variable.",
      "Every hook shares one `ResizeObserver` per box type. `onResize` can be a new function on every render: the latest one is always the one called, so there is nothing to memoise.",
    ],
    file: "hooks/useResizeObserver.hooks.ts",
    importNames: ["useResizeObserver"],
    parts: [
      {
        name: "useResizeObserver",
        interfaces: ["UseResizeObserverOptions"],
        signature: "useResizeObserver<T extends Element>(onResize: (size: ElementSize) => void, options?): RefCallback<T>",
        returns: ["ElementSize"],
      },
    ],
    sections: [
      {
        id: "hooks/useResizeObserver/basic",
        title: "Straight to the DOM",
        text: "Drag the corner. The readout changes, and the component does not render: the size goes from the observer to the element.",
        uses: ["box", "enabled"],
      },
    ],
    notes: [
      "It returns a ref callback with a cleanup, like every ref here. To use it with another ref, combine them with `mergeRefs` and keep the result memoised.",
      "Sizes are exact and can be fractional. A vertical writing mode isn’t handled: width is the inline size.",
    ],
    related: ["hook:useElementSize", "tool:mergeRefs"],
  },
  {
    kind: "hook",
    slug: "useDrag",
    name: "useDrag",
    icon: "grab",
    tagline: "Make any element draggable with a mouse, a finger or a pen.",
    intro: [
      "The React side of `startDrag`, which does the hard part: pointer capture, an `onEnd` that is called exactly once however the drag finishes, the page’s cursor and text selection locked, Escape to cancel, and a clean end when the element unmounts. The hook never re-renders, so the moves go straight to the DOM; put them in state if something else needs them.",
      "Containers don’t affect each other. Every drag has its own bounds, so a drag limited to one frame is unaware of the frame next to it. Resizable and ResizeBox are built on this hook.",
      "A dragged element can’t make its container scroll. Unless you say otherwise `bounds` is `\"scroll\"`: the scrollable area of what clips the element, or of the page, which a moved element would otherwise make bigger even when all it has is a `translate`. `bounds: false` turns it off.",
    ],
    file: "hooks/useDrag.hooks.ts",
    importNames: ["useDrag"],
    parts: [
      {
        name: "useDrag",
        interfaces: ["UseDragOptions", "DragOptions"],
        signature: "useDrag(options?): { props: { onPointerDown }, isDragging(), cancel() }",
        returns: ["UseDragResult"],
      },
    ],
    sections: [
      {
        id: "hooks/useDrag/basic",
        title: "Drag a box",
        text: "`onMove` receives how far the pointer has gone since the press. `onEnd` says whether the drag was cancelled, which is when you put the element back: Escape, a cancelled touch and an unmount all end it that way.",
        uses: ["cursor", "onMove", "onEnd"],
      },
      {
        id: "hooks/useDrag/bounds",
        title: "Bounds, a grip, an axis and a grid",
        text: "`bounds` is where the dragged thing may go: an element, a ref, a function, a rectangle, `\"parent\"`, `\"viewport\"` or `\"scroll\"` (the default: its container’s scrollable area), or `false` for anywhere. `target` is what moves when what you press is only its grip. `axis` limits the direction and `snap` lands on a grid, never past the edge.",
        uses: ["bounds", "target", "axis", "snap", "threshold"],
      },
    ],
    notes: [
      "Put `touch-none` on the element, or a touch will scroll the page instead of dragging.",
      "`threshold` is how far the pointer must move before it is a drag, so a click on the element stays a click. It is 0 by default.",
      "`capture` chooses which element holds the pointer for the drag. Leave it alone unless the element moves in the DOM while dragging.",
    ],
    related: ["tool:startDrag", "tool:lockDragCursor", "component:resizable", "component:sortable"],
  },
  {
    kind: "hook",
    slug: "useFileDropTarget",
    name: "useFileDropTarget",
    icon: "upload",
    tagline: "A place that files can be dropped on, with none of the usual traps.",
    intro: [
      "The drag half of `FileDrop`, for when you want only the target. Its state is right however the pointer travels over the children: a drag leaving one child fires `dragleave` after the one entering the next has fired `dragenter`, which is why a counter, or `relatedTarget`, flickers or sticks in one browser or another. This keeps the set of elements the drag is inside, drops those that have left the page, and ends the drag when the set is empty, on a drop, and on a drop that something swallowed.",
      "Only drags that carry files take part: text, links and the page’s own elements go to the browser, so a field inside the target still takes a dropped word. It re-renders when files arrive and when they leave, never while they move. A `ref` that is a new function on every render (yours, merged with this one) can’t end a drag in progress.",
    ],
    file: "hooks/useFileDropTarget.hooks.ts",
    importNames: ["useFileDropTarget"],
    parts: [
      {
        name: "useFileDropTarget",
        interfaces: ["UseFileDropTargetOptions"],
        signature: "useFileDropTarget(options?): { ref, isOver, info }",
        returns: ["UseFileDropTargetResult", "FileDragInfo"],
      },
    ],
    sections: [
      {
        id: "hooks/useFileDropTarget/basic",
        title: "A target",
        text: "`ref` goes on the element. While files are over it, `info` says how many there are and their types (an empty one is a type the browser doesn’t know). `onDropFiles` gets the `DataTransfer`, which the browser empties as soon as the handler returns: `readTransfer` reads it first, and then you can wait.",
        uses: ["onDropFiles"],
      },
      {
        id: "hooks/useFileDropTarget/page",
        title: "The whole page",
        text: "`page` listens on the document and has no use for the ref. It is how to build a “drop anywhere” overlay by hand, and it keeps a miss from making the browser open the file. The example runs in a frame, so the page is the frame.",
        uses: ["page"],
        frame: { height: 220 },
      },
    ],
    notes: [
      "A drop that something more specific already took (it called `preventDefault()`) never reaches `onDropFiles`. That is how a zone inside a `page` target gets its own drops, and why neither takes one twice.",
      "`onPasteFiles` turns paste on, on the same element, or the page. A paste of text into a field is left to the field, even when the clipboard has a picture of the text along with it.",
      "`enabled: false` attaches nothing, so the browser behaves as if the hook weren’t there. Turning it off during a drag ends the drag.",
    ],
    related: ["component:file-drop", "tool:readTransfer", "hook:useDrag"],
  },
  {
    kind: "hook",
    slug: "useObjectUrl",
    name: "useObjectUrl",
    icon: "images",
    tagline: "A URL to show a file, given back when it is no longer needed.",
    intro: [
      "`URL.createObjectURL` keeps its file in memory until the URL is revoked, so a preview made while rendering, or in an effect that forgets to clean up, holds every file it was ever shown. This makes the URL in an effect and revokes it when the file changes or the component goes.",
      "It is `null` on the server, on the first render and when there is no file, and it is never a URL that has been revoked: when the file changes, the old one is gone in the same render the file is, so an `<img>` never shows through the last file’s URL.",
    ],
    file: "hooks/useObjectUrl.hooks.ts",
    importNames: ["useObjectUrl"],
    parts: [{ name: "useObjectUrl", interfaces: [], signature: "useObjectUrl(blob: Blob | null | undefined): string | null" }],
    sections: [
      {
        id: "hooks/useObjectUrl/basic",
        title: "Choose, and choose again",
        text: "Every picture gets its own URL, and the one before it is given back. A URL that has been given back can’t be fetched, which is how the button tells them apart.",
      },
    ],
    notes: [
      "It works for any `Blob`: a video or an audio file (`<video src>`), a PDF for an `<iframe>`, or a file offered for download (`<a href download>`).",
      "One hook per file. For a list, make the preview a component of its own that takes the file, as the FileDrop picture example does.",
    ],
    related: ["component:file-drop", "hook:useFileDropTarget"],
  },

  {
    kind: "hook",
    slug: "useKeyboard",
    name: "useKeyboard",
    icon: "command",
    tagline: "Keys to functions, for as long as the component is there.",
    intro: [
      "The way into the keyboard engine. Give it a map of bindings to handlers and they are live while the component is mounted: one listener on the window for the whole app, however many components do this, and none at all while nobody does. `useShortcut` is the same for a single binding, and `useShortcuts` takes full definitions for an engine you hold.",
      "What you write is kept current without moving anything: a new handler, `when` or `title` from a render goes straight into the registration, so a handler never sees an old closure and a re-render doesn’t take a shortcut out and put it back. What changes the keymap is an `id`, a binding, a `scope` or an `on`. Under StrictMode it registers once.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useKeyboard", "useShortcut", "useShortcuts"],
    parts: [
      {
        name: "useKeyboard",
        interfaces: ["UseKeyboardOptions", "ShortcutDefinition"],
        signature: "useKeyboard(bindings: KeyBindingMap, options?: UseKeyboardOptions): void",
      },
      { name: "useShortcut", interfaces: [], signature: "useShortcut(binding: string | readonly string[], handler: ShortcutHandler, options?: UseKeyboardOptions & { id?: string }): void" },
      { name: "useShortcuts", interfaces: [], signature: "useShortcuts(engine: KeyboardEngine | null | undefined, definitions: readonly ShortcutDefinition[], options?: { enabled?: boolean }): void" },
      { name: "ShortcutInvocation", interfaces: ["ShortcutInvocation"] },
    ],
    sections: [
      {
        id: "hooks/useKeyboard/basic",
        title: "Keys, modifiers and held keys",
        text: "A binding is its modifiers and key (`shift+left`), and `mod` is Command on a Mac and Control elsewhere. A held key is one press, unless the shortcut says `repeat`: here the arrows walk for as long as they are held, and Shift makes it a long step.",
        uses: ["repeat"],
      },
      {
        id: "hooks/useKeyboard/within",
        title: "Only where focus is",
        text: "`within` limits a shortcut to the key presses that come from inside an element, given as the element, a ref or a function. The same keys can then mean one thing on each board, with no handler asking where focus is.",
        uses: ["within"],
      },
      {
        id: "hooks/useKeyboard/options",
        title: "The rest of the options",
        text: "What goes for every shortcut in a call goes in the options: where to listen (`target`), when it applies (`when`, `scope`, `within`), `enabled`, and what the engine does with the key. A handler that returns `false` isn’t taking the key.",
        uses: ["when", "enabled", "target", "priority", "preventDefault", "stopPropagation"],
        code: true,
      },
    ],
    notes: [
      "`enabled: false` registers nothing and listens to nothing: the keys are the browser’s again. Use it for a feature that is off, rather than a handler that checks a flag.",
      "`target: null` listens to nothing, which is what a ref that isn’t set yet should do. An element, a document (an iframe’s) or any `EventTarget` listens there instead of the window, and each target has one engine, shared by everything that asks for it.",
      "Two shortcuts with the same binding aren’t an error: the latest scope, then `priority`, then the newest has the first turn, and a handler that returns `false` passes the key on. `engine.conflicts()` reports bindings that two commands share, or that one starts the other with.",
      "The `id` defaults to the binding. Give an id to a shortcut that something else will name: a palette, a rebinding screen, a test.",
      "It is not a hotkey library you reach for per button: put `useKeyboard` where the thing lives, and the keys are there when it is and gone when it isn’t.",
    ],
    related: ["engine:keyboard", "hook:useKeyboardScope", "hook:useKeyboardContext", "context:keyboard-engine", "tool:formatBinding"],
  },
  {
    kind: "hook",
    slug: "useKeyboardScope",
    name: "useKeyboardScope",
    icon: "layers",
    tagline: "A part of the app that takes the keyboard while it is there.",
    intro: [
      "Turns a scope on for as long as the component is mounted (and `active`). Shortcuts registered with `scope: name` work only then, and the scope that was turned on last is asked first, so a panel can answer a key before the page does. With `exclusive` nothing beneath it is asked at all, the global shortcuts included, which is what a modal needs so that the page doesn’t react behind it.",
      "Scopes stack and let go in any order: closing the one in the middle gives the keys back to the one that was under it. `KeyboardScope` is the same as a component.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useKeyboardScope"],
    parts: [{ name: "useKeyboardScope", interfaces: ["UseKeyboardScopeOptions"], signature: "useKeyboardScope(name: string, options?: UseKeyboardScopeOptions): void" }],
    sections: [
      {
        id: "hooks/useKeyboardScope/stack",
        title: "Scopes on top of each other",
        text: "The global `e` is answered by the editor scope while it is on, and neither is heard while the exclusive insert scope is. `always` is the way for one shortcut to work through it.",
        uses: ["exclusive", "active"],
      },
    ],
    notes: [
      "A command whose scope is blocked is still listed, as not `available`, and still found by `engine.find`. It just isn’t run from the keyboard.",
      "`engine.run(id)` asks what a key asks, apart from where focus is: a command in a scope that is shut out, or whose `when` is false, isn’t run from a palette either.",
      "A shortcut of a scope that nobody turned on is never live. Registering it first and turning the scope on later is fine, in either order.",
    ],
    related: ["engine:keyboard", "hook:useKeyboard", "hook:useKeyboardContext"],
  },
  {
    kind: "hook",
    slug: "useKeyboardContext",
    name: "useKeyboardContext",
    icon: "braces",
    tagline: "Say what is true, and let shortcuts say when they apply.",
    intro: [
      "Sets values that a shortcut’s `when` reads, for as long as the component is mounted: `{ hasSelection: selected.length > 0, readOnly }`. The values are plain (string, number, boolean, null). When one changes, what is available changes with it, and `useKeyboardCommands` follows, so a palette never shows what can’t run.",
      "Several components can set the same key. The one that set it last wins until it goes, and then the one beneath it is back, so a panel can say `mode: \"edit\"` over the page’s `mode: \"view\"` and let go of it by unmounting. A value that doesn’t change isn’t news.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useKeyboardContext"],
    parts: [{ name: "useKeyboardContext", interfaces: [], signature: "useKeyboardContext(values: Readonly<Record<string, ContextValue>>, options?: { engine?: KeyboardEngine }): void" }],
    sections: [
      {
        id: "hooks/useKeyboardContext/when",
        title: "Conditions as text",
        text: "Each shortcut says when it applies, as text: names, `!`, `&&`, `||`, parentheses, and `==` or `!=` against a string, a number, `true`, `false` or `null`. A key that nobody set is false. A `when` that is a function can read anything, and the palette reads it when the keymap changes.",
        uses: ["when"],
      },
    ],
    notes: [
      "A condition is read only when a key that could run the shortcut is pressed. Not on a render, and not for the other 9,999 shortcuts.",
      "`when` text is read once and remembered. A mistake in it throws `WhenSyntaxError` when the shortcut is registered, with where it went wrong, not the first time someone presses the key.",
      "Use a context for what many shortcuts depend on (signed in, read-only, a selection) and a function for what one does.",
    ],
    related: ["engine:keyboard", "tool:compileWhen", "hook:useKeyboard", "hook:useKeyboardCommands"],
  },
  {
    kind: "hook",
    slug: "useKeyboardCommands",
    name: "useKeyboardCommands",
    icon: "listChecks",
    tagline: "The keymap as a list, for a palette or a help screen.",
    intro: [
      "Everything that is registered, one entry for each command, with its title, group and the keys it has now (`bindings`, and `display` as a person reads them: `⌘K`, `Ctrl+K`). It follows the keymap: a shortcut that mounts or unmounts, a scope or a context that changes, a key the user rebinds. `available` says whether it could run now, so a palette can show only those.",
      "`useCommand(id)` is one of them, for the menu item that wants to show its own keys.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useKeyboardCommands", "useCommand"],
    parts: [
      { name: "useKeyboardCommands", interfaces: ["ListOptions"], signature: "useKeyboardCommands(options?: ListOptions & { engine?: KeyboardEngine }): CommandInfo[]", returns: ["CommandInfo"] },
      { name: "useCommand", interfaces: [], signature: "useCommand(id: string, options?: { engine?: KeyboardEngine }): CommandInfo | undefined" },
    ],
    sections: [
      {
        id: "hooks/useKeyboardCommands/help",
        title: "A help list that is never out of date",
        text: "Grouped by `group`, dimmed when a command can’t run, and hidden if you ask for `available` only. Lock the document and the commands that need it unlocked go. The Save button reads its own keys with `useCommand`.",
        uses: ["available", "group"],
      },
    ],
    notes: [
      "The list is made when the keymap changes, not on every render. Availability that comes from a `when` function is read then, so for a list that follows your state, set the state as context.",
      "Several registrations with one `id` are one command, and the newest that applies wins. A user’s override applies to all of them.",
      "`engine.list()` is the same without React, and `engine.run(id)` runs one.",
    ],
    related: ["engine:keyboard", "hook:useKeyboardContext", "hook:useShortcutRecorder", "context:keyboard-engine"],
  },
  {
    kind: "hook",
    slug: "useKeyboardPending",
    name: "useKeyboardPending",
    icon: "workflow",
    tagline: "A sequence has begun: what was pressed, and what can come next.",
    intro: [
      "`null` until a sequence has begun, then the chords pressed so far and the options for the next one, each with the title of the shortcut it would run (or `more`, when there are keys after it). It is what a “which key?” hint shows after `g` or after Space.",
      "It re-renders when a sequence begins, goes on or ends, and for no other key. While none is pending the engine has nothing to tell it.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useKeyboardPending"],
    parts: [{ name: "useKeyboardPending", interfaces: [], signature: "useKeyboardPending(options?: { engine?: KeyboardEngine }): PendingState | null", returns: ["PendingState", "PendingOption"] }],
    sections: [
      {
        id: "hooks/useKeyboardPending/hint",
        title: "A which-key bar",
        text: "Every key that goes on is shown with what it would do. This one waits two and a half seconds between keys, which an engine’s `sequenceTimeout` (or a shortcut’s `timeout`) is for.",
        uses: ["timeout"],
      },
    ],
    notes: [
      "The wait ends at the longest `timeout` of what is below the keys pressed so far, so a sequence with a slow binding doesn’t make the others slow.",
      "A key that no option has ends the sequence, and starts a new one if it can: `g g i` is `g i`.",
    ],
    related: ["engine:keyboard", "hook:useKeyboard"],
  },
  {
    kind: "hook",
    slug: "useShortcutRecorder",
    name: "useShortcutRecorder",
    icon: "record",
    tagline: "The “press the shortcut you want” field.",
    intro: [
      "While it records it takes every key: Tab doesn’t leave the field, the browser’s own shortcuts don’t run, and the engine’s own don’t fire (the engine is paused). It says what has been pressed so far, who has those keys already, and calls `onRecord` when the person is done. Escape gives up and Backspace on its own clears.",
      "What it records is a binding the engine reads back: the platform’s main modifier is written as `mod` (so a keymap made on a Mac works on Windows), Option+K on a Mac is `alt+k`, and `?` is `?` and not `shift+?`. With `sequence` it waits for more chords and records them all.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useShortcutRecorder"],
    parts: [{ name: "useShortcutRecorder", interfaces: ["UseShortcutRecorderOptions"], signature: "useShortcutRecorder(options?: UseShortcutRecorderOptions): UseShortcutRecorderResult", returns: ["UseShortcutRecorderResult"] }],
    sections: [
      {
        id: "hooks/useShortcutRecorder/field",
        title: "A field",
        text: "`start` and `stop` are yours to wire to a button, a focus or a click. Try `mod+k`, which the page takes: the recorder says so while you press it.",
        uses: ["sequence", "portable", "ignoreId"],
      },
    ],
    notes: [
      "`onRecord(null)` means cleared. To give a command no keys, `engine.override(id, false)`; `override(id, null)` would put the default back.",
      "Recording ends if the component unmounts, and the engine is resumed. Two recorders at once pause the engine until both are done.",
      "Nothing is stored: where the binding goes is up to you. `engine.override` and `persistKeymap` are the usual place.",
    ],
    related: ["engine:keyboard", "hook:useKeyboardCommands", "tool:eventToBinding", "tool:formatBinding"],
  },
  {
    kind: "hook",
    slug: "useKeyHeld",
    name: "useKeyHeld",
    icon: "shift",
    tagline: "Whether a key is down, for what changes while it is.",
    intro: [
      "`useKeyHeld(\"alt\")` is true while Alt is down. It takes a modifier (`shift`, `alt`, `ctrl`, `meta`, `mod`), a letter, or a physical key (`KeyK`). The component re-renders when that key goes down or up, and for no other.",
      "The engine tracks held keys only while something asks, and forgets them all when the window loses focus, so a key released in another window is never stuck down. A Mac doesn’t send the key-up of a letter held with Command, and that is allowed for.",
    ],
    file: "lib/engines/keyboardEngine/reactKeyboardHook.ts",
    importNames: ["useKeyHeld"],
    parts: [{ name: "useKeyHeld", interfaces: [], signature: "useKeyHeld(key: string, options?: { engine?: KeyboardEngine }): boolean" }],
    sections: [
      {
        id: "hooks/useKeyHeld/modifiers",
        title: "What is down",
        text: "Hold any mix of keys. `mod` is Command on a Mac and Control elsewhere. Click away and everything is let go.",
      },
    ],
    notes: [
      "It is `false` on the server and on the first render, and then right.",
      "A shortcut on a modifier on its own (`shift`, with `on: \"keyup\"`) is the other way to react to a key being let go.",
    ],
    related: ["engine:keyboard", "hook:useKeyboard"],
  },
];
