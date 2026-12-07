import type { ComponentDoc } from "../types";

export const tabs: ComponentDoc = {
  slug: "tabs",
  name: "Tabs",
  icon: "tabs",
  tagline: "Switch between panels of related content.",
  intro: [
    "Only the selected tab is in the tab order, and the arrow keys move between the rest, so a long row of tabs costs a keyboard user one Tab press. Triggers and panels are linked with ids and `aria-controls` for you.",
    "Leave out `value` and `defaultValue` and the first enabled tab is selected. Every Preview and Code switch on this site is a Tabs.",
  ],
  file: "components/ui/tabs/tabs.components.tsx",
  importNames: ["Tabs", "TabsList", "TabsTrigger", "TabsContent"],
  parts: [
    { name: "Tabs", interfaces: ["TabsProps"] },
    { name: "TabsList", interfaces: ["TabsListProps"] },
    { name: "TabsTrigger", interfaces: ["TabsTriggerProps"] },
    { name: "TabsContent", interfaces: ["TabsContentProps"] },
  ],
  sections: [
    {
      id: "tabs/basic",
      title: "Uncontrolled",
      text: "Give `Tabs` a `defaultValue` and it keeps the selection itself. Each `TabsTrigger` pairs with the `TabsContent` that has the same `value`.",
      uses: ["defaultValue", "value"],
    },
    {
      id: "tabs/controlled",
      title: "Controlled",
      text: "Pass `value` and `onValueChange` to own the selection, so any other code can change the tab. `onValueChange` is not called on mount.",
      uses: ["value", "onValueChange"],
    },
    {
      id: "tabs/vertical",
      title: "Vertical",
      text: "`orientation=\"vertical\"` moves the arrow keys to Up and Down and flips the default indicator to the side.",
      uses: ["orientation"],
    },
    {
      id: "tabs/manual",
      title: "Manual activation",
      text: "By default, arrowing onto a tab selects it. When showing a panel is slow or has side effects, `activationMode=\"manual\"` moves focus only, and Enter or Space opens the panel.",
      uses: ["activationMode"],
    },
    {
      id: "tabs/keep-mounted",
      title: "Keep a panel mounted",
      text: "Panels unmount when you leave them. `keepMounted` hides one instead, so what you typed is still there when you come back. `disabled` removes a tab from selection and from the arrow keys.",
      uses: ["keepMounted", "disabled"],
    },
    {
      id: "tabs/styles",
      title: "Styling the active tab",
      text: "The selected tab is `data-state=\"active\"`, so a segmented control, an underline or an outline is a few classes. The defaults use `data-[orientation=horizontal]:` variants, so an override uses the same ones.",
    },
    {
      id: "tabs/settings",
      title: "A settings screen",
      text: "Because the tab is in your state, a button in one panel can move you to the next, and a validation error could send you to the panel that holds it.",
      uses: ["value", "onValueChange"],
    },
  ],
  keyboard: [
    ["Tab", "Move into the tab list on the selected tab, and out of it to the panel."],
    ["ArrowRight, ArrowLeft", "Horizontal tabs: move to the next or previous tab, wrapping. Mirrored in right-to-left pages."],
    ["ArrowDown, ArrowUp", "Vertical tabs: move to the next or previous tab, wrapping."],
    ["Home, End", "Jump to the first or last enabled tab."],
    ["Enter, Space", "With manual activation: select the focused tab."],
  ],
  notes: [
    "Give `TabsList` an `aria-label` when the page has more than one set of tabs.",
    "If each tab is a different URL, use links: `TabsTrigger` takes `asChild`, so a router link can be the trigger and keeps its native behaviour.",
    "Keyboard users reach the list through one tab stop on the selected tab. If that tab is disabled, or `value` matches no tab, the first enabled tab takes the stop instead.",
    "Compound parts are also available as `Tabs.List`, `Tabs.Trigger` and `Tabs.Content` inside client components.",
  ],
  related: ["navigation-bar", "dropdown", "select"],
};
