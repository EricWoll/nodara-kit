import type { ComponentDoc } from "../types";

export const accordion: ComponentDoc = {
  slug: "accordion",
  name: "Accordion",
  icon: "accordion",
  tagline: "A stack of sections that fold, one or several open at a time.",
  intro: [
    "An `Accordion` is a group of `Collapsible`s. Each `AccordionItem` is a `Collapsible` whose open state the `Accordion` keeps, an `AccordionTrigger` is a `CollapsibleTrigger` and an `AccordionContent` is a `CollapsibleContent`. So every item slides, renders its content only while it is open, and follows reduced motion and focus the way a `Collapsible` does, and what is on the Collapsible page (`keepMounted`, `hiddenUntilFound`, `duration`, `asChild`, `useCollapsible()`) works here with the same names.",
    "The accordion adds what a group needs and a single section doesn’t: one open at a time or many, the arrow keys between the triggers, and the right roles. It is the group to reach for, rather than keeping which item is open in state of your own.",
    "Put each trigger in an `AccordionHeader`. A screen reader lists and jumps between headings, so a trigger outside one is a button nobody finds, and in development you are told.",
  ],
  file: "components/ui/accordion/accordion.components.tsx",
  importNames: ["Accordion", "AccordionItem", "AccordionHeader", "AccordionTrigger", "AccordionContent"],
  parts: [
    { name: "Accordion", interfaces: ["AccordionProps"] },
    { name: "AccordionItem", interfaces: ["AccordionItemProps"] },
    { name: "AccordionHeader", interfaces: ["AccordionHeaderProps"] },
    { name: "AccordionTrigger", interfaces: ["AccordionTriggerProps", "CollapsibleTriggerProps"] },
    { name: "AccordionContent", interfaces: ["AccordionContentProps", "CollapsibleContentProps"] },
  ],
  sections: [
    {
      id: "accordion/basic",
      title: "One at a time",
      text: "The default. Opening an item closes the one that was open, and both slide. `defaultValue` is the `value` of each item to start open.",
      uses: ["type", "defaultValue"],
    },
    {
      id: "accordion/collapsible",
      title: "Made of Collapsibles",
      text: "Nothing here is the accordion’s own except the group. `useCollapsible()` reads the item you are in, so a label can follow its state and a button inside the content can close it, and `duration` on the content is the Collapsible’s. Closing goes through the accordion, so its rules apply.",
      uses: ["duration"],
    },
    {
      id: "accordion/multiple",
      title: "Several open",
      text: "`type=\"multiple\"` lets any number stay open. Their content has no role in this mode: a stack of open `region`s is a long list of landmarks, which is noise.",
      uses: ["type"],
    },
    {
      id: "accordion/always-open",
      title: "Always one open",
      text: "With `collapsible={false}` the open item can only be replaced. Its trigger says so with `aria-disabled` and keeps focus, as the pattern asks, instead of vanishing from the tab order.",
      uses: ["collapsible"],
    },
    {
      id: "accordion/controlled",
      title: "Controlled",
      text: "`value` is an array of item values in both modes, so “expand all” is a `setValue` of every one. `onValueChange` is not called on mount.",
      uses: ["value", "onValueChange"],
    },
    {
      id: "accordion/disabled",
      title: "Disabled",
      text: "On an item, or on the whole accordion. A disabled item is skipped by the arrow keys.",
      uses: ["disabled"],
    },
    {
      id: "accordion/find-in-page",
      title: "Found by the browser’s search",
      text: "Closed text is invisible to Ctrl+F. `hiddenUntilFound` on the content keeps it hidden in the way the browser can see into, so a match opens its item and, in a single accordion, closes the other.",
      uses: ["hiddenUntilFound"],
    },
    {
      id: "accordion/nested",
      title: "Nested",
      text: "An accordion inside an item has its own list: Tab and the arrow keys stay inside each. Give the inner headers the next level down.",
      uses: ["level"],
    },
    {
      id: "accordion/as-child",
      title: "Your own elements",
      text: "`asChild` makes the root an `<ol>` and each item an `<li>`, so it is a real list with no wrapper `<div>`s.",
      uses: ["asChild", "level"],
    },
  ],
  keyboard: [
    ["Tab", "Move through the triggers, and into the content of an open item."],
    ["Enter, Space", "Open or close the item, from its trigger."],
    ["ArrowDown", "Next trigger, wrapping from the last to the first."],
    ["ArrowUp", "Previous trigger, wrapping from the first to the last."],
    ["Home, End", "First and last trigger."],
  ],
  notes: [
    "`value` is an array in both modes. With `type=\"single\"`, only its first entry counts, and opening an item replaces it. Item values must be unique within an accordion.",
    "Arrow keys step over disabled items, ignore Alt, Ctrl, Cmd and Shift (the browser and the system have uses for those), and are left alone inside the content, so a text field can use them. A trigger that is `aria-disabled` because it is the last open one stays in the sequence.",
    "With `type=\"single\"` the content is a `region` named by its trigger. With `\"multiple\"` it has no role. Pass `role` on `AccordionContent` to choose; an `aria-label` you give a region replaces the trigger as its name.",
    "Closed content is not rendered, so it starts fresh each time, and is not in the HTML a server sends. `keepMounted` keeps it, hidden, and `hiddenUntilFound` keeps it findable.",
    "An item is a `Collapsible` whose `open` and `onOpenChange` are the accordion’s, so they are not props of `AccordionItem`. Opening or closing it from inside (`useCollapsible().setOpen`) goes through `setItemOpen`: in a `single` accordion it closes the others, and with `collapsible={false}` it can’t close the last open one.",
    "Calling `setItemOpen` several times in one go (a loop that opens every section) works: each call builds on the last one, not on the render it was made in. A call that changes nothing isn’t reported.",
    "For a single section, use `Collapsible`. For one-open-at-a-time with no script and no animation, the native `<details name=\"…\">` group does it; this adds control, the slide and the keyboard.",
  ],
  related: ["collapsible", "tabs", "navigation-bar", "context:accordion", "hook:useControllableState"],
};

/** The page for `useAccordion()` and `useAccordionItem()`, listed with the other contexts (`content/docs/contexts.ts`). */
export const accordionContext: ComponentDoc = {
  kind: "context",
  slug: "accordion",
  name: "Accordion",
  icon: "accordion",
  tagline: "Which items are open, and a way to change that.",
  intro: [
    "`useAccordion()` reads the nearest Accordion from anywhere inside it: its `type`, the `value` of every open item and `setItemOpen()`. `useAccordionItem()` reads the item you are in. An “expand all” button, or a label that knows which section it is in, is a few lines.",
  ],
  file: "components/ui/accordion/accordion.components.tsx",
  importNames: ["useAccordion", "useAccordionItem"],
  parts: [
    { name: "useAccordion", interfaces: [], signature: "useAccordion(): AccordionContextValue", returns: ["AccordionContextValue"] },
    { name: "useAccordionItem", interfaces: [], signature: "useAccordionItem(): AccordionItemContextValue", returns: ["AccordionItemContextValue"] },
  ],
  sections: [
    {
      id: "contexts/accordion/part",
      title: "Expand all, and a name",
      text: "Two parts of your own. `ExpandAll` calls `setItemOpen` once per section in a loop; `Name` sits inside an item and reads its `value`.",
      code: true,
    },
  ],
  notes: [
    "`setItemOpen()` calls `onValueChange` only when something changes, and does nothing if `collapsible={false}` forbids it. It does not check `disabled`: that only stops the triggers.",
    "Whether an item is open, or disabled, is the `Collapsible` it is built on: use `useCollapsible()` for those inside an item.",
    "Both hooks throw a clear error outside their parent, so a part put in the wrong place fails at once.",
  ],
  related: ["component:accordion", "context:collapsible", "hook:useControllableState"],
};
