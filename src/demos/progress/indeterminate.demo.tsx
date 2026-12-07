"use client";

import { useEffect, useRef, useState } from "react";
import { Progress } from "@/components/ui/progress/progress.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

// No `value` means "I don't know yet". The bar pulses and a screen reader hears
// "busy" rather than a number. Give it a value when you do know. The track has
// `data-state` too, so `group` on it lets the fill change colour when complete.
export default function Demo() {
  const [phase, setPhase] = useState<"idle" | "waiting" | "running" | "done">("idle");
  const [value, setValue] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  function start() {
    setPhase("waiting");
    setValue(0);
    timers.current.push(
      window.setTimeout(() => {
        setPhase("running");
        let n = 0;
        const tick = () => {
          n += 8 + Math.random() * 14;
          if (n >= 100) {
            setValue(100);
            setPhase("done");
            return;
          }
          setValue(n);
          timers.current.push(window.setTimeout(tick, 250));
        };
        tick();
      }, 1600),
    );
  }

  return (
    <div className="w-full max-w-md space-y-3">
      <Progress
        aria-label="Import"
        value={phase === "waiting" ? null : value}
        className="group h-2.5 rounded-full"
        indicatorClassName="rounded-full group-data-[state=complete]:bg-emerald-500"
      />
      <div className="flex items-center gap-3">
        <button type="button" className={BTN} onClick={start} disabled={phase === "waiting" || phase === "running"}>
          Start import
        </button>
        <p role="status" className="text-sm text-zinc-600">
          {phase === "idle" && "Not started."}
          {phase === "waiting" && "Waiting for the server…"}
          {phase === "running" && `Importing, ${Math.round(value)}%`}
          {phase === "done" && "Done."}
        </p>
      </div>
    </div>
  );
}
