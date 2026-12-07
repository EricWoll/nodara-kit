import type { ComponentDoc } from "../types";

export const keyboard: ComponentDoc = {
  kind: "engine",
  slug: "keyboard",
  name: "Keyboard",
  icon: "keyboard",
  tagline: "Shortcuts that come and go with what the user can actually do.",
  intro: [
    "A keyboard engine you don’t set up. `useKeyboard({ \"mod+k\": open, \"g i\": goInbox })` is the whole API for the common case: no provider, one listener on the window for the entire app, and shortcuts that exist for as long as the component that wrote them does. Modifiers, sequences (`g i`, `ctrl+k ctrl+c`), Command on a Mac and Control elsewhere, typing in a field, held keys, IME and AltGr are handled, and so are keyboards where Option types `˚` and layouts that aren’t Latin.",
    "What is bound follows what the user can do right now. A shortcut belongs to a component that is mounted, to a scope (a modal takes the keyboard), to a context that says what is true (`when: \"hasSelection && !readOnly\"`), or to a group a screen loads and unloads as one. The keymap lists itself, so a command palette or a help screen shows the keys as they are now, including the ones the user changed.",
    "It is fast by construction. Shortcuts are a tree of key steps, so a key press costs a few lookups however many are bound. Measured in a browser with 10,000 shortcuts, a key that nothing is bound to costs under a microsecond, where a loop over every binding takes a few hundred; a sequence costs about a microsecond a key. The engine listens at all only while something is registered, and a key that nothing starts with is turned away before anything is allocated.",
  ],
  file: "lib/engines/keyboardEngine/keyboardEngine.ts",
  importNames: ["Kbd", "Shortcut", "KeyboardScope", "KeyboardEngineProvider", "useKeyboard"],
  parts: [
    { name: "Kbd", interfaces: ["KbdProps"] },
    { name: "Shortcut", interfaces: ["ShortcutProps", "UseKeyboardOptions", "ShortcutDefinition"] },
    { name: "KeyboardScope", interfaces: ["KeyboardScopeProps", "UseKeyboardScopeOptions"] },
    { name: "KeyboardEngineProvider", interfaces: ["KeyboardEngineProviderProps", "KeyboardEngineOptions"] },
    { name: "ShortcutInvocation", interfaces: ["ShortcutInvocation"] },
  ],
  sections: [
    {
      id: "engines/keyboard/basic",
      title: "A map of keys to functions",
      text: "`useKeyboard` takes the keys on the left and what they do on the right, and a title if you want one (it is what a menu or a help list says). `useKeyboardCommands` reads the same keymap back, so the list on the left is not written a second time. A field keeps its own letters: a shortcut that a field could be using for typing stays out of it, while chords with Control or Command, and Escape, still work. The demos on this page listen to their own box, so click in it first.",
      uses: ["title", "allowInInputs"],
    },
    {
      id: "engines/keyboard/sequences",
      title: "Sequences, and what comes next",
      text: "A binding of several chords, separated by spaces, is a sequence. `useKeyboardPending` is `null` until one has begun and then says what was pressed and what could follow, with the title of what each would do: the hint that an editor shows. A shortcut that is also the start of another (`mod+k` and `mod+k mod+c`) waits a moment to be sure, and runs if nothing follows. A sequence that goes wrong starts again from the key that broke it.",
      uses: ["timeout", "sequenceTimeout"],
    },
    {
      id: "engines/keyboard/available",
      title: "Only what the user can do right now",
      text: "`when` is a condition on a context that your components set, written as text or as a function. It is read only when a key that could run the shortcut is pressed, never before, and a shortcut that fails it isn’t there: its key goes to the browser. `useKeyboardCommands` says which are `available`, so a palette or a toolbar can dim the rest. A `<Shortcut>` that isn’t rendered isn’t registered at all: the second way to have a key only for the people who have the feature. Select a file, lock it, tick the box.",
      uses: ["when", "enabled"],
    },
    {
      id: "engines/keyboard/routes",
      title: "Shortcuts that follow the screen",
      text: "`engine.load(name, definitions)` adds a group and returns what takes it out, so a screen, a route or a plug-in can bring its keys when it appears and leave with them. Each shortcut records the `source` that loaded it, and the keymap, the palette and any list of keys are the same with what is on the screen. The same key can mean something else on every screen, because only the screens that are shown have it.",
      uses: ["source", "group"],
    },
    {
      id: "engines/keyboard/scopes",
      title: "A modal takes the keyboard",
      text: "A scope is on while something has turned it on, and shortcuts that name it work only then; the one turned on last is asked first. An `exclusive` scope shuts out all the scopes beneath it and the global shortcuts too, which is how a modal keeps the page from reacting behind it. A shortcut with `always` is the exception: a help key, a way out.",
      uses: ["scope", "always"],
    },
    {
      id: "engines/keyboard/palette",
      title: "A command palette from the commands",
      text: "`useKeyboardCommands({ available: true })` is what the palette lists, and `engine.run(id)` runs one as if its keys had been pressed: the same handler, with `invocation.trigger` saying it came from the API. Nothing is registered twice for the palette, and a command that isn’t available isn’t offered.",
      uses: ["id", "title"],
    },
    {
      id: "engines/keyboard/rebind",
      title: "Let people change the keys",
      text: "`useShortcutRecorder` is the “press the shortcut you want” field: while it records it takes every key, says what has been pressed and who has it already, and tells you when the person is done. `engine.override(id, binding)` gives the command other keys, whoever registered it, and `persistKeymap` keeps the changes as data and puts them back on the next visit. Everything that shows keys (`Kbd command=…`, the lists) follows without being told.",
    },
    {
      id: "engines/keyboard/hold",
      title: "Hold a key to show the others",
      text: "`useKeyHeld(\"alt\")` is whether a key is down, and re-renders for that key and no other. The engine tracks held keys only while something asks, and forgets them all when the window loses focus, so a key released elsewhere is never stuck. “Hold Alt for the shortcuts” and “Shift makes it add” are one line each.",
    },
  ],
  keyboard: [
    ["Escape", "While a shortcut is being recorded: give up."],
    ["Backspace, Delete", "While recording, on their own: clear the keys."],
    ["Tab", "While recording: it is a key like the rest, not a way out of the field. Leave with Escape."],
  ],
  notes: [
    "A binding is modifiers and a key joined by `+`: `mod+shift+k`, `alt+left`, `f5`. `mod` is Command on a Mac and Control elsewhere. `ctrl`, `alt` (`option`), `shift` and `meta` (`cmd`) are the others, and the keys are `event.key` names with friendly aliases (`esc`, `space`, `up`, `plus`, `comma`, `del`, `pgup`). Chords are separated by spaces. `[KeyW]` is the physical key, whatever it types. A binding that can’t be read throws `KeyBindingError` when it is registered, and says what is wrong with it.",
    "Where the key typed something else, it is found by what it is: Option+K on a Mac types `˚`, and is `alt+k`. On a keyboard that isn’t Latin (a Russian layout, where Control+Q is `й`), the keys of a shortcut with a modifier are found by their place, using the layout the browser reports where it reports one. Plain letters and digits are always what they type.",
    "Among the shortcuts that could run for a key the order is: the scope that was turned on last, then `priority`, then the newest. A handler that returns `false` says “not mine”: the next one has its turn, and the browser keeps the key. `preventDefault` is applied after the handler ran, unless it said that. A handler that throws, or a promise that rejects, is reported (`reportError`) and the rest still run.",
    "A key that something else already handled (`event.defaultPrevented`: a menu that took Escape) is left alone, a key that composes text for an input method is not a shortcut, nor is AltGr (Control and Alt together on a European keyboard), and holding a key is one press unless the shortcut has `repeat`. `capture` puts the engine ahead of the page’s own handlers.",
    "The window is the default place to listen. `target` listens to an element instead (the demos here), and an iframe is another document with its own engine: `getKeyboardEngine(frame.contentDocument)` or `useKeyboard(…, { target })`. One engine per target is shared by everything that asks.",
    "While typing is checked, the engine looks at where the key was pressed: text inputs, textareas, selects, `contenteditable` and elements with the role `textbox`, `searchbox` or `combobox`. A checkbox or a button isn’t typing. A field inside an open shadow tree is found; one inside a closed shadow tree can’t be seen from outside, by anyone.",
    "No page can take the browser’s own shortcuts for opening, closing and switching tabs and windows (Ctrl+T, Ctrl+W, Ctrl+N): they never reach the page. Pick others for yours.",
    "Nothing runs on the server. The shared engine is a quiet one there, and `Kbd` prints the non-Mac keys on the server and corrects them on the client, without a hydration mismatch.",
    "The keymap announces its changes once for a burst of them (one microtask), and `getVersion()` changes straight away, which is what the lists read. Registering a shortcut costs a few map operations, and unregistering gives its branch back, so keymaps that change with every screen don’t leave anything behind.",
  ],
  related: ["hook:useKeyboard", "hook:useKeyboardCommands", "hook:useKeyboardPending", "hook:useShortcutRecorder", "hook:useKeyboardScope", "hook:useKeyboardContext", "hook:useKeyHeld", "tool:formatBinding", "tool:eventToBinding", "tool:compileWhen", "context:keyboard-engine"],
};
