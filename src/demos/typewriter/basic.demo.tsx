"use client";

import { useState } from "react";
import Typewriter from "@/components/ui/typewriter/components/typewriter.components";
import { AnimatedCursor } from "@/components/ui/typewriter/components/animatedCursor.components";

const TEXT = "Built on what the browser already does.";
const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  // A new key mounts the paragraph again, and it types from the start.
  const [run, setRun] = useState(0);

  return (
    <div className="space-y-4">
      <div className="text-2xl font-medium">
        {/* A screen reader gets the sentence whole; the typed copy is for the eyes. */}
        <span className="sr-only">{TEXT}</span>
        <Typewriter
          key={run}
          text={TEXT}
          aria-hidden="true"
          className="inline"
          options={{ startDelay: 300, minDelayMs: 40, maxDelayMs: 120 }}
        />
        <AnimatedCursor />
      </div>
      <button type="button" className={BTN} onClick={() => setRun((n) => n + 1)}>
        Replay
      </button>
    </div>
  );
}
