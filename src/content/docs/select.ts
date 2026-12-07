import type { ComponentDoc } from "../types";

export const select: ComponentDoc = {
  slug: "select",
  name: "Select",
  icon: "select",
  tagline: "Choose one option, or several, from a list.",
  intro: [
    "A Select is a Dropdown with `role=\"listbox\"` and a value. You give it one `options` array. The trigger reads its labels from that array, even while the list is closed, and `SelectContent` renders its items from it.",
    "It opens in the top layer, so it works inside a Dialog, a Drawer or a Popover without any setup.",
  ],
  file: "components/ui/select/select.components.tsx",
  importNames: ["Select", "SelectTrigger", "SelectContent"],
  parts: [
    { name: "Select", interfaces: ["SelectBaseProps", "SingleSelectProps", "MultipleSelectProps"] },
    { name: "SelectTrigger", interfaces: ["SelectTriggerProps", "DropdownTriggerProps"] },
    { name: "SelectContent", interfaces: ["DropdownContentProps"] },
    { name: "SelectItem", interfaces: ["SelectItemProps", "DropdownItemProps"] },
    { name: "SelectGroup", interfaces: ["DropdownGroupProps"] },
    { name: "SelectLabel", interfaces: ["DropdownLabelProps"] },
    { name: "SelectSeparator", interfaces: ["DropdownSeparatorProps"] },
  ],
  sections: [
    {
      id: "select/basic",
      title: "A list of options",
      text: "Pass `options` and render a trigger and a content. With nothing chosen the trigger shows `placeholder`. This is uncontrolled: the Select remembers the choice and tells you through `onValueChange`.",
      uses: ["options", "placeholder", "onValueChange"],
    },
    {
      id: "select/controlled",
      title: "Controlled",
      text: "Hold `value`, and `open` too if you want to drive the list from outside. An empty string means nothing is chosen.",
      uses: ["value", "open", "onOpenChange"],
    },
    {
      id: "select/multiple",
      title: "Several at once",
      text: "`multiple` turns `value` and `onValueChange` into arrays, and the list stays open while you pick. The default trigger joins the labels. Give the trigger a function and it receives the selection, so you can draw chips.",
      uses: ["multiple", "defaultValue", "children"],
    },
    {
      id: "select/groups",
      title: "Groups, separators and disabled options",
      text: "Write the list yourself when you want structure. An item with no children shows its label from `options`, and `disabled` on an option is skipped by the keyboard.",
      uses: ["label", "disabled"],
    },
    {
      id: "select/create-new",
      title: "A row that isn’t a value",
      text: "`onSelect` on an item runs before the choice is applied. Call `event.preventDefault()` and nothing is selected, which makes a “Create…” row that opens a dialog instead.",
      uses: ["onSelect"],
    },
    {
      id: "select/filters",
      title: "A filter bar",
      text: "One single and one multiple Select drive the list under them. Because both are controlled, the filter is just a function of two pieces of state.",
      uses: ["value", "multiple"],
    },
  ],
  keyboard: [
    ["ArrowDown, ArrowUp", "On the trigger: open the list. In the list: move, wrapping at the ends."],
    ["Home, End", "Jump to the first or last option."],
    ["A letter", "Jump to the next option that starts with what you have typed."],
    ["Enter, Space", "Choose the focused option. A `multiple` Select toggles it and stays open."],
    ["Escape", "Close the list and return focus to the trigger."],
  ],
  notes: [
    "Hoist `options` out of the component, or `useMemo` it. A new array on every render re-renders every part of the Select.",
    "Option values must be unique. A duplicate logs a warning in development.",
    "`value` is a string, or a `string[]` with `multiple`. The props table lists the single-choice types first.",
    "Style the chosen item with `data-[selected=true]:` and the focused or hovered one with `data-active:`.",
    "Select ships unstyled, apart from the placement of its list. Its parts are Dropdown parts, so they carry both names in `data-slot`: `select-trigger` (with `data-placeholder` while nothing is chosen, and in the default content `select-value`, `select-chevron` and `select-chevron-icon`), `select-content`, `select-item`, `select-group`, `select-label` and `select-separator`.",
  ],
  related: ["dropdown", "autocomplete", "popover"],
};
