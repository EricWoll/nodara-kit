import type { ComponentDoc } from "../types";

export const progress: ComponentDoc = {
  slug: "progress",
  name: "Progress",
  icon: "progress",
  tagline: "A bar for how much is done, or that something is.",
  intro: [
    "Give it a `value` and it is determinate. Leave `value` out and it pulses and tells a screen reader it is busy, which is the honest thing to show until the real number arrives.",
    "The fill moves with a CSS transform instead of animating its width, so updating it many times a second doesn’t cause layout. The line under this site’s header is a Progress.",
  ],
  file: "components/ui/progress/progress.components.tsx",
  importNames: ["Progress"],
  parts: [{ name: "Progress", interfaces: ["ProgressProps"] }],
  sections: [
    {
      id: "progress/basic",
      title: "A value from 0 to 100",
      text: "Out-of-range values are clamped. `aria-valuetext` is what a screen reader says when “35” isn’t the most useful thing to hear.",
      uses: ["value", "max"],
    },
    {
      id: "progress/indeterminate",
      title: "Waiting, then knowing",
      text: "No `value` means unknown. When the server says how far along it is, pass a number and the same bar becomes determinate. The track carries `data-state` (`indeterminate`, `loading`, `complete`), so a `group` class lets the fill react to it.",
      uses: ["value", "indicatorClassName"],
    },
    {
      id: "progress/steps",
      title: "Steps in a wizard",
      text: "`max` is the number of steps, and `aria-valuetext` names the step in words. The bar turns green on the last step through the `complete` state.",
      uses: ["max", "value", "indicatorClassName"],
    },
    {
      id: "progress/styling",
      title: "Height, colour and direction",
      text: "`className` styles the track and `indicatorClassName` the fill. In a right-to-left layout the fill starts from the right, with nothing to configure.",
      uses: ["className", "indicatorClassName"],
    },
    {
      id: "progress/upload",
      title: "Several uploads",
      text: "One bar per file, each named by its own label with `aria-labelledby`. They update every 80 ms here without a layout pass.",
      uses: ["value", "indicatorClassName"],
    },
  ],
  notes: [
    "Always name it with `aria-label` or `aria-labelledby`. Without one, development builds log a warning.",
    "It is `role=\"progressbar\"`, which is for measuring something that takes time. For a value you choose, such as a volume, use a range input.",
    "Out-of-range and `NaN` values draw as empty or full instead of breaking the bar.",
  ],
  related: ["dialog", "tabs"],
};
