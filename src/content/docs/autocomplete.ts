import type { ComponentDoc } from "../types";

export const autocomplete: ComponentDoc = {
  slug: "autocomplete",
  name: "Autocomplete",
  icon: "autocomplete",
  tagline: "A text input with a list of suggestions that you filter.",
  intro: [
    "Focus stays in the input while you arrow through the options, so typing never stops. The list is a native popover in the browser’s top layer: no portal, no z-index, and it works inside a Dialog.",
    "The component does not filter. You filter, in your own code or with a request, and tell the list when nothing matched with `isEmpty`.",
  ],
  file: "components/ui/autocomplete/autocomplete.components.tsx",
  importNames: [
    "Autocomplete",
    "AutocompleteInput",
    "AutocompleteClear",
    "AutocompleteContent",
    "AutocompleteItem",
  ],
  parts: [
    { name: "Autocomplete", interfaces: ["AutocompleteProps"] },
    { name: "AutocompleteInput", interfaces: ["AutocompleteInputProps"] },
    { name: "AutocompleteClear", interfaces: ["AutocompleteClearProps"] },
    { name: "AutocompleteContent", interfaces: ["AutocompleteContentProps"] },
    { name: "AutocompleteItem", interfaces: ["AutocompleteItemProps"] },
    { name: "AutocompleteSync", interfaces: ["AutocompleteSyncProps"] },
  ],
  sections: [
    {
      id: "autocomplete/basic",
      title: "Filter as you type",
      text: "Filter in `onQueryChange`, and pass `isEmpty` when nothing matches. Type “zz” to see the empty state. `keepInputOnSelect` leaves the chosen name in the box, like a form field.",
      uses: ["onQueryChange", "isEmpty", "keepInputOnSelect", "onValueChange"],
    },
    {
      id: "autocomplete/form",
      title: "In a form",
      text: "Start with a value using `defaultValue` and its `valueLabel`. The input shows a label, so a hidden input built with `useAutocomplete()` carries the value into a native form. Enter picks the highlighted option; with none highlighted it submits the form.",
      uses: ["defaultValue", "valueLabel", "label"],
    },
    {
      id: "autocomplete/search-box",
      title: "A box that adds things",
      text: "Without `keepInputOnSelect` the box empties after each pick, ready for the next. Add to your list in the item’s `onSelect`, which runs on every pick, even of the same option twice.",
      uses: ["onSelect"],
    },
    {
      id: "autocomplete/controlled",
      title: "Controlled",
      text: 'You own the value and its label. Buttons outside can set or reset them, and editing the text reports `("", "")` so your state clears too.',
      uses: ["value", "valueLabel", "onValueChange"],
    },
    {
      id: "autocomplete/groups",
      title: "Groups and disabled options",
      text: "Group and separator parts are shared with Dropdown. A disabled option can’t be highlighted or chosen, and arrow keys skip it. The chosen option and the highlighted one have their own data attributes to style. `emptyState` takes any content.",
      uses: ["disabled", "emptyState"],
    },
    {
      id: "autocomplete/async",
      title: "Search on the server",
      text: "Debounced requests, a loading line, the previous results kept on screen while the next ones load, and a stale request aborted by the next keystroke. Short queries are slowed down on purpose to prove the order stays right.",
      uses: ["isEmpty", "onQueryChange", "emptyState"],
    },
    {
      id: "autocomplete/links",
      title: "Options that are links",
      text: "`asChild` makes the option the element you give it, here your router’s `Link` (the Code tab has React Router’s and Next.js’s; the preview runs Next.js’s). Arrow to one and press Enter to go there. Middle-click and “open in new tab” work too.",
      uses: ["asChild"],
      react: true,
    },
    {
      id: "autocomplete/sync",
      title: "Inputs that share one choice",
      text: "`AutocompleteSync` makes every Autocomplete inside it show the same choice. Pick in one and its siblings follow; edit one and they all empty. Groups are independent of each other, and an Autocomplete outside every group stays alone. What you type and which options you list stay per input.",
      uses: ["defaultValue", "valueLabel", "onValueChange"],
    },
    {
      id: "autocomplete/pairing",
      title: "Inputs that fill each other in",
      text: "Control each Autocomplete from a parent that keeps one value per field, and fill in the others when one is picked. Unlike `AutocompleteSync`, every input keeps its own value and label: choosing Cheddar can fill in IPA and Apple slices. Setting `value` from outside doesn't call `onValueChange`, so the fill-ins don't loop. Editing or clearing one input empties only that one; change the `key` of the inputs you fill in so they drop any half-typed text.",
      uses: ["value", "valueLabel", "onValueChange"],
    },
    {
      id: "autocomplete/open-control",
      title: "Controlling the list",
      text: "Drive the open state yourself with `open` and `onOpenChange`. Here `openOnFocus` is off, and the list hangs above the input from its right edge, wider than the input. It flips below if there is no room.",
      uses: [
        "open",
        "onOpenChange",
        "openOnFocus",
        "side",
        "align",
        "sideOffset",
      ],
    },
    {
      id: "autocomplete/in-dialog",
      title: "Inside a dialog",
      text: "A portaled list would be inert behind a modal dialog. This one is in the top layer too, so it stacks above it with nothing configured.",
    },
  ],
  keyboard: [
    [
      "ArrowDown, ArrowUp",
      "Open the list, then move through the options. Wraps around.",
    ],
    [
      "Enter",
      "Choose the highlighted option. With none highlighted it is left alone, so forms still submit.",
    ],
    [
      "Escape",
      "Close the list and nothing else, so a surrounding dialog stays open.",
    ],
    ["Tab", "Close the list and move on."],
    ["Typing", "Opens the list and clears the previous choice."],
  ],
  notes: [
    "Wrap the input and its clear button in `Autocomplete`: the list is as wide as that root and is positioned against it.",
    "Inside an `AutocompleteSync`, set `value`, `defaultValue`, `valueLabel` and `onValueChange` on the sync. They are ignored (with a development warning) on the Autocomplete.",
    "Give `AutocompleteContent` an `aria-label`.",
    "Autocomplete ships unstyled, apart from placing the list (as wide as the root, never taller than the space available; set `--content-max-height` on it to cap it lower). Style it with `className` or `data-slot` selectors: `autocomplete` (the root), `autocomplete-input`, `autocomplete-clear`, `autocomplete-content`, `autocomplete-empty` and `autocomplete-item`. The highlighted option has `data-active`, the chosen one `data-selected=\"true\"`.",
  ],
  related: ["dropdown", "select", "searchbar"],
};
