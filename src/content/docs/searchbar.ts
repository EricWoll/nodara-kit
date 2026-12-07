import type { ComponentDoc } from "../types";

export const searchbar: ComponentDoc = {
  slug: "search-bar",
  name: "Search bar",
  icon: "searchbar",
  tagline: "A search field that knows when to search.",
  intro: [
    "A search input with a search button and a clear button. It can search when you press Enter, or as you type with a debounce, and pressing Enter to confirm an IME candidate (typing Japanese or Chinese, say) doesn’t count as a search.",
    "Every other prop goes to the `<input>`, so `name`, `placeholder`, `disabled` and `ref` work as you expect. The filter on this site’s props reference is a SearchBar.",
  ],
  file: "components/ui/searchBar/searchBar.components.tsx",
  importNames: ["SearchBar"],
  parts: [{ name: "SearchBar", interfaces: ["SearchBarProps"] }],
  sections: [
    {
      id: "searchbar/submit",
      title: "Search on Enter",
      text: "The default. Enter or a click on the magnifier calls `onSearch` with the text, an empty box included. `onClear` tells you the clear button was pressed, and it does not call `onSearch`.",
      uses: ["onSearch", "onClear", "searchOn"],
    },
    {
      id: "searchbar/live",
      title: "Filter as you type",
      text: '`searchOn="change"` also searches on every edit. `debounce` waits for a pause in typing, and Enter or the magnifier still search at once. An empty query will reach `onSearch`.',
      uses: ["searchOn", "debounce", "onSearch", "onClear"],
    },
    {
      id: "searchbar/prevent-empty",
      title: "When empty is no longer a real search",
      text: "Turn on `preventEmpty` and clearing the box searches for nothing, so reset the list in `onClear`.",
      uses: ["preventEmpty", "searchOn"],
    },
    {
      id: "searchbar/controlled",
      title: "Controlled text",
      text: "Hold `value` and `onValueChange` yourself, and a chip, a keyboard shortcut or a saved search can fill the box.",
      uses: ["value", "onValueChange", "onSearch"],
    },
    {
      id: "searchbar/styles",
      title: "Looks",
      text: "`className` styles the wrapper: height, border and radius. `inputClassName` styles the input.",
      uses: ["className", "inputClassName", "disabled"],
    },
    {
      id: "searchbar/in-form",
      title: "Inside a form",
      text: "Enter doesn’t call `preventDefault`, so in a `<form>` it searches and submits. Give it a `name` and the form sees the text. To stop both, call `event.preventDefault()` in your own `onKeyDown`.",
      uses: ["onSearch"],
    },
  ],
  keyboard: [
    [
      "Enter",
      "Search now. Also submits an enclosing form. Not while an IME composition is open.",
    ],
  ],
  notes: [
    "Always give it an accessible name with `aria-label`, because a placeholder is not a label.",
    'The search and clear buttons are `type="button"`, so they never submit a form on their own.',
    "SearchBar ships unstyled. The wrapper is the field, so put the border, radius and a `focus-within:` ring on it with `className`, and style the rest with `inputClassName` or `data-slot` selectors: `search-bar` (the wrapper, with `data-disabled`), `search-bar-search`, `search-bar-input`, `search-bar-clear` and `search-bar-icon`.",
  ],
  related: ["autocomplete", "select"],
};
