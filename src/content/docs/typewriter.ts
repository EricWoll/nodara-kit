import type { ComponentDoc } from "../types";

export const typewriter: ComponentDoc = {
  slug: "typewriter",
  name: "Typewriter",
  icon: "typewriter",
  tagline: "Text that types itself, a character at a time, with a cursor.",
  intro: [
    "`Typewriter` types a string into a paragraph at a random pace between two delays, so it reads as typing and not as a ticker. It can run backwards to delete, and loop: type, wait, delete, type again.",
    "All of it is in `useTypewriterEffect`, which returns the text so far and a `reset()`. Use the hook when you need to know what it is doing (stop the cursor blinking while it types, move on when it is done), and the component when the paragraph is all you need. `AnimatedCursor` is a part of its own: a `|` you put after the text, with a `data-blinking` flag to animate.",
  ],
  file: "components/ui/typewriter/components/typewriter.components.tsx",
  importLine: [
    'import Typewriter from "@/components/ui/typewriter/components/typewriter.components";',
    'import { AnimatedCursor } from "@/components/ui/typewriter/components/animatedCursor.components";',
    'import useTypewriterEffect from "@/components/ui/typewriter/hooks/useTypewriterEffect.hooks";',
  ].join("\n"),
  importNames: ["Typewriter", "AnimatedCursor", "useTypewriterEffect"],
  parts: [
    { name: "Typewriter", interfaces: ["TypewriterProps"] },
    { name: "AnimatedCursor", interfaces: ["AnimatedCursorProps"] },
    {
      name: "useTypewriterEffect",
      interfaces: ["UseTypeWriterProps", "UseTypewriterOptions"],
      signature:
        "useTypewriterEffect({ text, options }: UseTypeWriterProps): { text: string; isComplete: boolean; isReversing: boolean; isPaused: boolean | undefined; reset: (toReverse?: boolean) => void }",
    },
  ],
  sections: [
    {
      id: "typewriter/basic",
      title: "A line that types itself",
      text: "The paragraph is `inline`, so the cursor sits right after the last character. Screen readers get the whole sentence at once from a visually hidden copy, and the typed one is `aria-hidden`.",
      uses: ["text", "options"],
    },
    {
      id: "typewriter/controls",
      title: "Pause, reset, delete, loop",
      text: "The hook, with its state on show. The cursor blinks only when nothing is typing. `reset(true)` starts from the full text and deletes it.",
      uses: ["isPaused", "loop", "completionPause", "isReversing"],
    },
    {
      id: "typewriter/cursor",
      title: "A cursor of your own",
      text: "`AnimatedCursor` on its own. All three of its options go together, and none at all is a `|` that blinks.",
      uses: ["options"],
    },
    {
      id: "typewriter/phrases",
      title: "Several lines, one after another",
      text: "A child that types one phrase, and a parent that gives it the next one with a new `key` when it is done. A finished text is not typed again by changing `text`, so a new `key` is how a new one starts.",
      uses: ["text"],
    },
    {
      id: "typewriter/reduced-motion",
      title: "Respecting reduced motion",
      text: "It doesn’t look at `prefers-reduced-motion` on its own. Read it with `useMediaQuery` and show the text as it is.",
    },
  ],
  notes: [
    "`options` is used as you give it. The defaults (250 ms before the first character, 75 to 300 ms between characters, a 3 s pause, no loop) apply only when the hook gets no `options` at all. `Typewriter` always passes one, so give it every delay you care about: a delay you leave out is `undefined`, and with no pace between characters the text appears almost at once.",
    "It types on from where it is. Change `text` while it is typing and it carries on with the new text from the same length. Change it after it has finished and nothing happens until `reset()` or a new `key`.",
    "Timings and `loop` are read as each character is scheduled, so a change shows from the next character. After the text is complete they are read again only by `reset()`.",
    "It starts empty, so the server renders an empty paragraph and the text arrives after hydration. Text that has to be there without JavaScript, or that a screen reader should have whole, belongs in the page as well: put it in an element that is visually hidden and mark the typed paragraph `aria-hidden`.",
    "The paragraph has `data-running`, `data-complete`, `data-reversing` and `data-is-paused`, each `true` or `false`, so CSS can style it by what it is doing. The cursor has `data-blinking` and `data-visible`, and is `aria-hidden`.",
    "Typewriter ships unstyled: the paragraph is a plain `<p>`, and the cursor is a plain `<span>` holding one character. Blinking is CSS you write: `options.isBlinking` only says whether the cursor should, as `data-blinking=\"true\"`. The docs site does it with a `cursor-blink` keyframe animation on `[data-slot=\"animated-cursor\"][data-blinking=\"true\"]` and gives the cursor the width of a character (`1ch`) so the text does not shift when it hides; both are in `src/site/skin/typewriter.css`, to copy. The slots are `typewriter` and `animated-cursor`.",
    "`isReversing` is read once, when the hook mounts, and as the default of `reset()`. A loop flips it by itself after that.",
  ],
  related: ["hook:useMediaQuery", "tool:primitives"],
};
