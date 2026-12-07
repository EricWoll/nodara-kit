"use client";

import { useCallback, useEffect, useState } from "react";
import useTypewriterEffect from "@/components/ui/typewriter/hooks/useTypewriterEffect.hooks";
import { AnimatedCursor } from "@/components/ui/typewriter/components/animatedCursor.components";

const PHRASES = ["Native dialog.", "Popover API.", "No portals.", "No z-index."];

/** Types one phrase, waits a moment, then says it is done. */
function Phrase({ text, onDone }: { text: string; onDone: () => void }) {
  const typewriter = useTypewriterEffect({
    text,
    options: { startDelay: 200, minDelayMs: 40, maxDelayMs: 100, completionPause: 0, isReversing: false, loop: false, isPaused: false },
  });

  useEffect(() => {
    if (!typewriter.isComplete) return;
    const timer = window.setTimeout(onDone, 1400);
    return () => window.clearTimeout(timer);
  }, [typewriter.isComplete, onDone]);

  return (
    <>
      {typewriter.text}
      <AnimatedCursor options={{ isBlinking: typewriter.isComplete, isVisible: true, cursor: "|" }} />
    </>
  );
}

export default function Demo() {
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex((i) => (i + 1) % PHRASES.length), []);

  return (
    <p className="min-h-10 text-3xl font-semibold">
      <span className="sr-only">{PHRASES.join(" ")}</span>
      <span aria-hidden="true">
        {/* The key is what starts the next phrase: a new one is a new typewriter. */}
        <Phrase key={index} text={PHRASES[index]} onDone={next} />
      </span>
    </p>
  );
}
