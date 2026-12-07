import type { ComponentDoc } from "../types";

export const slot: ComponentDoc = {
  slug: "slot",
  name: "Slot",
  icon: "slot",
  tagline: "Renders the one element you give it, with the component’s props merged in.",
  intro: [
    "`Slot` is what `asChild` is made of. It takes a single child and renders that element in place of one of its own, with everything the parent would have put on a wrapper: its props, event handlers, classes, styles and ref. A `DropdownItem` with `asChild` is a `Slot` around your `<Link>`, so it is the link, with the item’s behaviour.",
    "Use it in a component of your own that should be able to render as something else: a button that is sometimes an `<a>`, or a badge that is your router’s link. The last demo is the whole pattern.",
  ],
  file: "components/ui/slot/slot.components.tsx",
  importNames: ["Slot"],
  parts: [{ name: "Slot", interfaces: ["SlotProps"] }],
  sections: [
    {
      id: "slot/basic",
      title: "Props land on your element",
      text: "A `Slot` with a `className`, an `onClick` and a `ref`, around an `<a>`. Nothing extra is drawn: the page has the link, with the classes and the handler on it, and the ref points at it.",
    },
    {
      id: "slot/merge",
      title: "How props merge",
      text: "Both the button and the slot have a handler, a class list and a color. The child’s handler runs first and then the slot’s. For classes and styles the child’s win where they disagree: the background and the padding are the child’s, and the rest is the slot’s.",
    },
    {
      id: "slot/as-child",
      title: "Add asChild to a component",
      text: "A badge that is a `<span>` unless it is told otherwise. With `asChild` the same props go to a `Slot`, so the badge can be a link or a button and keep its look.",
    },
  ],
  notes: [
    "It needs exactly one React element as its child. Text, several elements or nothing throw.",
    "When both have the same handler, both run: the child’s own first, then the slot’s. A prop that the slot leaves `undefined` is skipped, so it never erases the child’s.",
    "`className` is merged with `cn` and `style` is merged key by key, and the child’s wins in both. Any other prop on the slot wins over the same prop on the child.",
    "The slot’s `ref` and the child’s own are both set, with `mergeRefs`.",
    "The child has to pass what it gets on to the element it renders. A component of yours that drops `className` or `ref` drops them here too.",
  ],
  related: ["component:dropdown", "tool:mergeRefs", "tool:cn"],
};
