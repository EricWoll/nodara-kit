"use client";

import { useEffect, useState } from "react";
import { lockBodyScroll } from "@/lib/tools/scrollLock.tools";

export default function Demo() {
  const [seconds, setSeconds] = useState(0);
  const locked = seconds > 0;

  // The effect's cleanup is the release, so the lock can't outlive the component.
  useEffect(() => (locked ? lockBodyScroll() : undefined), [locked]);

  useEffect(() => {
    if (!locked) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [locked, seconds]);

  return (
    <div className="flex flex-col items-start gap-3">
      <button
        type="button"
        disabled={locked}
        onClick={() => setSeconds(3)}
        className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Lock the page&apos;s scrolling for 3 seconds
      </button>
      <p className="text-sm text-quiet" aria-live="polite">
        {locked ? `Locked. Try the wheel: ${seconds}…` : "Not locked."} The scrollbar goes, and nothing shifts sideways.
      </p>
    </div>
  );
}
