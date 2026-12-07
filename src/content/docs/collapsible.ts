import type { ComponentDoc } from "../types";

export const collapsible: ComponentDoc = {
  slug: "collapsible",
  name: "Collapsible",
  icon: "collapsible",
  tagline: "One section that folds away.",
  intro: [
    "A trigger and the content it shows and hides. The trigger is a real `<button>` with `aria-expanded` and `aria-controls`, so Enter, Space and screen readers work with nothing added, and the two can sit anywhere inside the `Collapsible`, in your own layout.",
    "Closed content is not rendered, so a section full of heavy markup costs nothing until it is opened. Opening and closing slide: the height, padding and border move together, and it turns round from where it is if you click halfway. With reduced motion turned on, there is none.",
    "A group of them, where opening one closes the others, is the `Accordion`: it is made of these, with the group’s state, the arrow keys between triggers and the headings and roles added. Use it rather than keeping which one is open in state of your own.",
  ],
  file: "components/ui/collapsible/collapsible.components.tsx",
  importNames: ["Collapsible", "CollapsibleTrigger", "CollapsibleContent"],
  parts: [
    { name: "Collapsible", interfaces: ["CollapsibleProps"] },
    { name: "CollapsibleTrigger", interfaces: ["CollapsibleTriggerProps"] },
    { name: "CollapsibleContent", interfaces: ["CollapsibleContentProps"] },
  ],
  sections: [
    {
      id: "collapsible/basic",
      title: "Uncontrolled",
      text: "It keeps its own state. `data-state` is on every part, so a `group` class on the root lets an icon turn without any state of your own.",
      uses: ["defaultOpen"],
    },
    {
      id: "collapsible/controlled",
      title: "Controlled",
      text: "Pass `open` and `onOpenChange` to own the state, so any other code can open or close it. `onOpenChange` is not called on mount.",
      uses: ["open", "onOpenChange"],
    },
    {
      id: "collapsible/keep-mounted",
      title: "Keep what was typed",
      text: "Closed content is not rendered, so it starts fresh when opened. `keepMounted` hides it instead of removing it, and a half-written reply is still there when you come back. The price is that it renders, and runs its effects, whether or not anyone opens it.",
      uses: ["keepMounted"],
    },
    {
      id: "collapsible/find-in-page",
      title: "Found by the browser’s search",
      text: "Text in a closed section is invisible to Ctrl+F, which is why people dislike them. `hiddenUntilFound` keeps it hidden in the way the browser can see into: a match, or a link to something inside, opens the section and scrolls to it.",
      uses: ["hiddenUntilFound"],
    },
    {
      id: "collapsible/animation",
      title: "Timing",
      text: "`duration` is in milliseconds, and `0` turns it off. Padding and a border on the content move with the height. The slide only clips while it moves, so a focus ring is never cut off once it has finished.",
      uses: ["duration"],
    },
    {
      id: "collapsible/as-child",
      title: "Your own elements",
      text: "`asChild` renders your element instead of the default one, so the root can be a `<section>`, the content a `<ul>`, and the trigger your own `Button`, with no wrapper `<div>`s between them.",
      uses: ["asChild"],
    },
    {
      id: "collapsible/disabled",
      title: "Disabled",
      text: "The trigger stops working and says so (`data-disabled`). Content that is open stays open, and code can still open or close it with `setOpen`.",
      uses: ["disabled"],
    },
  ],
  keyboard: [
    ["Tab", "Move to the trigger, and on into the content when it is open."],
    ["Enter, Space", "Toggle the content, from the trigger."],
  ],
  notes: [
    "Put the trigger inside a heading (`<h3><CollapsibleTrigger>…`) when the section is a titled part of the page, so a screen reader can jump to it.",
    "The content has no role, because a section on every row of a long list is noise. If it is something people should be able to jump to, say so: `<CollapsibleContent role=\"region\" aria-label=\"Shipping\">`.",
    "If focus is inside the content when it closes, it goes back to the trigger, not to the top of the page.",
    "Closed content is also not in the HTML a server sends. If it must be there for a crawler or without script, use `keepMounted` or `hiddenUntilFound`.",
    "`hiddenUntilFound` works in Chrome, Edge and Firefox 148 and later. In a browser without it, the content is simply hidden until opened, and nothing else changes.",
    "Put padding on the content, or inside it, not margins: padding slides with the height and margins do not.",
    "Your own CSS can animate it too. Set `duration={0}` and style `data-[state=open]:` and `data-[state=closed]:`. Closing waits for a CSS animation or transition on the content to end, so you don’t need `keepMounted` for that.",
    "For a section with no animation and nothing to control, the native `<details>` and `<summary>` do the same job with no script. They need the trigger to be the first thing inside, which is what this component lets you avoid.",
    "Compound parts are also available as `Collapsible.Trigger` and `Collapsible.Content` inside client components.",
  ],
  related: ["accordion", "tabs", "popover", "navigation-bar", "context:collapsible", "hook:useControllableState"],
};

/** The page for `useCollapsible()`, listed with the other contexts (`content/docs/contexts.ts`). */
export const collapsibleContext: ComponentDoc = {
  kind: "context",
  slug: "collapsible",
  name: "Collapsible",
  icon: "collapsible",
  tagline: "Whether it is open, and the means to change that.",
  intro: [
    "`useCollapsible()` reads the nearest Collapsible from anywhere inside it: whether it is open, whether it is disabled, and `setOpen()` and `toggle()`. A trigger that says what it will do next, or a button at the end of a long section that folds it away, is a few lines.",
  ],
  file: "components/ui/collapsible/collapsible.components.tsx",
  importNames: ["useCollapsible"],
  parts: [{ name: "useCollapsible", interfaces: [], signature: "useCollapsible(): CollapsibleContextValue", returns: ["CollapsibleContextValue"] }],
  sections: [
    {
      id: "contexts/collapsible/part",
      title: "A label that changes, and a way to fold it away",
      text: "Two parts of your own, inside the Collapsible. Closing from inside the content hands focus back to the trigger.",
      code: true,
    },
  ],
  notes: [
    "`setOpen()` and `toggle()` call `onOpenChange` only when the state is a different one, and they work even when the Collapsible is `disabled`: that only stops the trigger.",
    "It throws a clear error when used outside a `<Collapsible>`, so a part put in the wrong place fails at once.",
  ],
  related: ["component:collapsible", "hook:useControllableState"],
};
