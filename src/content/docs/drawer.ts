import type { ComponentDoc } from "../types";

export const drawer: ComponentDoc = {
  slug: "drawer",
  name: "Drawer",
  icon: "drawer",
  tagline: "A modal panel that slides in from any edge.",
  intro: [
    "A Drawer is the same native modal as Dialog, shaped as a panel on one edge of the window. It shares the hook that drives Dialog, so it has the same focus trap, inert background, scroll lock and focus restoration.",
    "It is a single, controlled component. You hold `open`, and it reports Escape and backdrop clicks through `onOpenChange`.",
  ],
  file: "components/ui/drawer/drawer.components.tsx",
  importNames: ["Drawer"],
  parts: [{ name: "Drawer", interfaces: ["DrawerProps"] }],
  sections: [
    {
      id: "drawer/sides",
      title: "Four edges",
      text: "`side` picks the edge. The panel slides in and the page behind it dims. The drawer needs an accessible `label`, because it has no visible title of its own.",
      uses: ["open", "onOpenChange", "label", "side"],
    },
    {
      id: "drawer/sizes",
      title: "Sizes and speed",
      text: "A drawer has no size of its own: it is whatever width (left, right) or height (top, bottom) you give the panel with `className`. `duration` is how long it stays mounted while it slides out, in milliseconds, and is also set on the drawer as the CSS variable `--duration` for your transition.",
      uses: ["className", "duration"],
    },
    {
      id: "drawer/filters",
      title: "A form you can’t dismiss by accident",
      text: "With `dismissible` off, Escape and the backdrop do nothing, so unsaved choices can’t be lost. The drawer’s own buttons are the only way out. The panel holds what you pass, so you lay it out however the form needs.",
      uses: ["dismissible", "className"],
    },
  ],
  keyboard: [
    ["Escape", "Close the drawer, unless `dismissible` is off."],
    ["Tab, Shift+Tab", "Move through the drawer’s controls. Focus can’t leave it."],
  ],
  notes: [
    "The children are mounted while the drawer is open (and while it slides out), and unmounted when it is closed, as in Dialog: heavy content costs nothing while closed and forms start fresh on each open. Set `keepMounted` to keep them, and their state, in the DOM.",
    "A drawer takes `duration` milliseconds to slide out after `open` turns false, and it slides toward the `side` it has at that moment. Keep `side`, and anything the panel shows, in state of its own and leave it alone until the drawer has gone. Deriving it from `open` (`side={open ? side : \"left\"}`, or clearing it when you close) makes the drawer jump to the other edge as it leaves.",
    "For site navigation that stays reachable on the page, use `NavBar`: it is a disclosure, not a modal.",
    "Drawer ships unstyled: the `<dialog>` covers the window and the panel sits against its edge. Every part has a `data-slot` (`drawer`, `drawer-backdrop`, `drawer-panel`, `drawer-body`), the side is `data-side`, and the open state is `data-state` on `drawer`, so the slide is `[data-slot=\"drawer\"][data-state=\"open\"] [data-slot=\"drawer-panel\"]`.",
  ],
  related: ["dialog", "navbar"],
};
