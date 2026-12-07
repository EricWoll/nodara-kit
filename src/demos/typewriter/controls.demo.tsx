"use client";

import { useState } from "react";
import useTypewriterEffect from "@/components/ui/typewriter/hooks/useTypewriterEffect.hooks";
import { AnimatedCursor } from "@/components/ui/typewriter/components/animatedCursor.components";

const TEXT = "Pause me, reset me, or run me backwards.";
const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  const [paused, setPaused] = useState(false);
  const [loop, setLoop] = useState(false);

  const typewriter = useTypewriterEffect({
    text: TEXT,
    options: { startDelay: 300, minDelayMs: 40, maxDelayMs: 110, completionPause: 1200, isReversing: false, loop, isPaused: paused },
  });

  const status = paused ? "paused" : typewriter.isComplete ? "complete" : typewriter.isReversing ? "deleting" : "typing";

  return (
    <div className="space-y-4">
      <p className="min-h-8 text-xl font-medium" aria-label={TEXT}>
        <span aria-hidden="true">{typewriter.text}</span>
        <AnimatedCursor options={{ isBlinking: paused || typewriter.isComplete, isVisible: true, cursor: "▍" }} />
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? "Resume" : "Pause"}
        </button>
        <button type="button" className={BTN} onClick={() => typewriter.reset(false)}>
          Reset
        </button>
        <button type="button" className={BTN} onClick={() => typewriter.reset(true)}>
          Delete it
        </button>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={loop}
            onChange={(event) => {
              setLoop(event.target.checked);
              // The loop is read when a character is scheduled, and none is once the text is complete.
              typewriter.reset(false);
            }}
          />
          Loop
        </label>
        <span className="text-sm text-zinc-600">
          status: <code className="rounded bg-white px-1">{status}</code>
        </span>
      </div>
    </div>
  );
}
