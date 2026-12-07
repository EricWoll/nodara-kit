import type { ComponentDoc } from "../types";

export const popover: ComponentDoc = {
  slug: "popover",
  name: "Popover",
  icon: "popover",
  tagline: "Floating content that opens on hover or on click.",
  intro: [
    "A popover is non-modal content next to the thing it explains. It opens on hover and on keyboard focus by default, and `clickToOpen` switches it to a click toggle. Either way it renders in the top layer, so it is never clipped and never needs a z-index.",
    "For a list of actions use Dropdown. For something that must block the page, use Dialog.",
  ],
  file: "components/ui/popover/popover.components.tsx",
  importNames: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverClose", "PopoverAnchor"],
  parts: [
    { name: "Popover", interfaces: ["PopoverProps"] },
    { name: "PopoverTrigger", interfaces: ["PopoverTriggerProps"] },
    { name: "PopoverAnchor", interfaces: ["PopoverAnchorProps"] },
    { name: "PopoverContent", interfaces: ["PopoverContentProps"] },
    { name: "PopoverClose", interfaces: ["PopoverCloseProps"] },
  ],
  sections: [
    {
      id: "popover/hover",
      title: "A preview on hover",
      text: "The default. It opens when the pointer rests on the trigger or when the trigger takes keyboard focus. Moving onto the panel keeps it open, so a link inside is reachable. Touch screens tap to toggle instead.",
      uses: ["side", "openDelay", "closeDelay"],
    },
    {
      id: "popover/click",
      title: "A panel you open on purpose",
      text: "`clickToOpen` makes the trigger a toggle and moves focus into the panel when it opens. Use `PopoverClose` for any button that should dismiss it. Escape closes it and returns focus to the trigger.",
      uses: ["clickToOpen", "focusOnOpen", "align"],
    },
    {
      id: "popover/anchor",
      title: "Point at something else",
      text: "When what you are explaining isn’t what opens the popover, render a `PopoverAnchor` around it. The button stays the `PopoverTrigger`, and the panel points at the anchor. Hold `open` yourself if something else needs to know whether it is showing, such as the button’s label here.",
      uses: ["open", "onOpenChange"],
    },
    {
      id: "popover/timing",
      title: "Delays and placement",
      text: "`openDelay` and `closeDelay` set how long the pointer must rest, and how long it can wander, in milliseconds. `side`, `align` and `sideOffset` place the panel, and it flips when there is no room.",
      uses: ["openDelay", "closeDelay", "side", "align", "sideOffset"],
    },
    {
      id: "popover/rich",
      title: "Controls inside a popover",
      text: "A Select opened from inside a popover appears above it, because later in the top layer means on top. Nothing is configured.",
      uses: ["clickToOpen"],
    },
  ],
  keyboard: [
    ["Tab", "Focusing the trigger opens a hover popover. Tabbing out of the panel closes it."],
    ["Enter, Space", "With `clickToOpen`, toggle the popover from the trigger."],
    ["Escape", "Close it and return focus to the trigger."],
  ],
  notes: [
    "Give `PopoverContent` an `aria-label` or `aria-labelledby`.",
    "Hover is not available on touch screens, and a pointer can’t reach a tooltip a keyboard user relies on. Keep what a popover says available elsewhere if it matters.",
    "A hover popover stays open while the pointer is on it or while focus is inside it, so interactive content is safe.",
    "A button that opens or closes the popover has to be a `PopoverTrigger`, wherever it sits inside `Popover`, even with a controlled `open`. Any other element is outside it: pressing one closes the popover, and the click that follows toggles it open again. For a press outside, the trigger, the anchor and the panel count as inside.",
  ],
  related: ["dropdown", "dialog", "select"],
};
