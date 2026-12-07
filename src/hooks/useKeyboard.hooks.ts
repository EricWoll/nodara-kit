import { useEffect, useEffectEvent } from "react";

type Step = {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
};

export type KeyBindings = Record<string, (event: KeyboardEvent) => void>;

export type UseKeyboardOptions = {
  target?: EventTarget | null;
  enabled?: boolean;
  allowInInputs?: boolean;
  sequenceTimeoutMs?: number;
};

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta"]);

const isMac = () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

function parse(binding: string, mac: boolean): Step[] {
  return binding
    .trim()
    .split(/\s+/)
    .map((chord) => {
      const parts = chord.split("+");
      const key = (parts.pop() ?? "").toLowerCase();
      const mods = new Set(parts.map((part) => part.toLowerCase()));
      const mod = mods.has("mod");
      return {
        key: key === "space" ? " " : key,
        ctrl: mods.has("ctrl") || (mod && !mac),
        meta: mods.has("meta") || (mod && mac),
        alt: mods.has("alt"),
        shift: mods.has("shift"),
      };
    });
}

function matches(event: KeyboardEvent, step: Step | undefined) {
  return (
    step !== undefined &&
    event.key.toLowerCase() === step.key &&
    event.ctrlKey === step.ctrl &&
    event.metaKey === step.meta &&
    event.altKey === step.alt &&
    (event.shiftKey === step.shift || (event.key.length === 1 && !step.shift))
  );
}

export function useKeyboard(
  bindings: KeyBindings,
  {
    target,
    enabled = true,
    allowInInputs = false,
    sequenceTimeoutMs = 500,
  }: UseKeyboardOptions = {},
) {
  const run = useEffectEvent((binding: string, event: KeyboardEvent) =>
    bindings[binding]?.(event),
  );
  const keys = Object.keys(bindings).join("\n");

  useEffect(() => {
    const element = target === undefined ? window : target;
    if (!enabled || !element) return;

    const mac = isMac();
    const parsed = keys
      .split("\n")
      .filter(Boolean)
      .map((binding) => [binding, parse(binding, mac)] as const);
    const progress = new Map<string, number>();
    let timer = 0;

    const onKeyDown = (raw: Event) => {
      const event = raw as KeyboardEvent;
      if (MODIFIER_KEYS.has(event.key)) return;
      if (!allowInInputs && isEditable(event.target)) return;

      let advanced = false;

      for (const [binding, steps] of parsed) {
        let index = progress.get(binding) ?? 0;
        if (!matches(event, steps[index])) index = 0;
        if (!matches(event, steps[index])) {
          progress.delete(binding);
          continue;
        }

        if (index + 1 === steps.length) {
          progress.clear();
          clearTimeout(timer);
          event.preventDefault();
          run(binding, event);
          return;
        }

        progress.set(binding, index + 1);
        advanced = true;
      }

      clearTimeout(timer);
      if (advanced) {
        timer = window.setTimeout(() => progress.clear(), sequenceTimeoutMs);
      }
    };

    element.addEventListener("keydown", onKeyDown);
    return () => {
      element.removeEventListener("keydown", onKeyDown);
      clearTimeout(timer);
    };
  }, [keys, target, enabled, allowInInputs, sequenceTimeoutMs]);
}
