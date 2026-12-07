import type { ComponentDoc } from "../types";

export const dialog: ComponentDoc = {
  slug: "dialog",
  name: "Dialog",
  icon: "dialog",
  tagline: "A modal window on the native dialog element.",
  intro: [
    "The browser supplies what a modal needs: the top layer, a focus trap, an inert page behind it, and focus returning to whatever opened it. The component adds the open state, the enter and exit animation, scroll locking, and dismissal on Escape or an outside click.",
    "Because the dialog is in the top layer, anything you open inside it later (a Select, a Dropdown, another Dialog) stacks above it with nothing configured.",
  ],
  file: "components/ui/dialog/dialog.components.tsx",
  importNames: ["Dialog", "DialogTrigger", "DialogContent", "DialogHeader", "DialogTitle", "DialogDescription", "DialogClose"],
  parts: [
    { name: "Dialog", interfaces: ["DialogProps"] },
    { name: "DialogTrigger", interfaces: ["DialogTriggerProps"] },
    { name: "DialogContent", interfaces: ["DialogContentProps"] },
    { name: "DialogHeader", interfaces: ["DialogHeaderProps"] },
    { name: "DialogTitle", interfaces: ["DialogTitleProps"] },
    { name: "DialogDescription", interfaces: ["DialogDescriptionProps"] },
    { name: "DialogClose", interfaces: ["DialogCloseProps"] },
  ],
  sections: [
    {
      id: "dialog/basic",
      title: "Confirm a destructive action",
      text: "A trigger, a title, a description and two `DialogClose` buttons. The title names the dialog for screen readers and the description is read after it. Escape, a click outside, the × and either button all close it.",
    },
    {
      id: "dialog/sizes",
      title: "Sizes",
      text: "The panel has no width of its own: give `DialogContent` a class, from `max-w-sm` for a small confirmation to `max-w-none h-full` for a full-window panel. Whatever its size, the panel scrolls inside itself instead of letting the page scroll behind it.",
    },
    {
      id: "dialog/form",
      title: "A form, controlled",
      text: "Hold `open` yourself to close the dialog from your own code, here after saving. Children are mounted only while it is open, so the form starts fresh each time. `disabled` blocks opening but never closing.",
      uses: ["open", "onOpenChange", "disabled"],
    },
    {
      id: "dialog/layers",
      title: "Popups inside a dialog",
      text: "A Select, a Dropdown, an Autocomplete and a second Dialog, all opened from inside the first. A library that portals its menus has to teach them to sit above its modal. Here the top layer already does. Invite adds the person you picked, with the role, to the list under the button and closes the dialog, and Discard throws the form away and closes both.",
    },
    {
      id: "dialog/required",
      title: "A choice you can’t skip",
      text: "Turn off `closeOnEscape` and `closeOnOutsideClick` and the only way out is a button. `label` names a dialog that has no title, `duration` is how long it stays mounted while it animates out (also set as the CSS variable `--duration`), and `overlayClassName` restyles the full-screen area behind the panel.",
      uses: ["closeOnEscape", "closeOnOutsideClick", "label", "duration", "overlayClassName"],
    },
  ],
  keyboard: [
    ["Escape", "Close the dialog, unless `closeOnEscape` is off."],
    ["Tab, Shift+Tab", "Move through the dialog’s controls. Focus can’t leave it."],
  ],
  notes: [
    "Always render a `DialogTitle`, or pass `label` to `DialogContent`. A dialog with neither has no name.",
    "The dialog’s `aria-describedby` points at `DialogDescription` only while one is rendered, so there is never a reference to nothing.",
    "Dialog ships unstyled. `className` on `DialogContent` styles the panel and `overlayClassName` the full-screen `<dialog>` behind it. Every part has a `data-slot` (`dialog-overlay`, `dialog-content`, `dialog-header`, `dialog-title`, `dialog-description`, `dialog-close`, `dialog-trigger`), and the open state is `data-state` on the overlay, so the panel is styled with `[data-slot=\"dialog-overlay\"][data-state=\"open\"] [data-slot=\"dialog-content\"]`.",
    "In a server component, import `DialogTrigger` and the other parts by name. The `Dialog.Trigger` dot form works inside client components.",
  ],
  related: ["drawer", "popover", "dropdown"],
};
