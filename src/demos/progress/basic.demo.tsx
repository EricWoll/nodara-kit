"use client";

import { useState } from "react";
import { Progress } from "@/components/ui/progress/progress.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function Demo() {
  const [value, setValue] = useState(35);

  return (
    <div className="w-full max-w-md space-y-3">
      {/* Out-of-range values are clamped, so 0 and 100 are safe to overshoot. */}
      <Progress value={value} aria-label="Storage used" aria-valuetext={`${value}% of storage used`} className="h-2.5 rounded-full" indicatorClassName="rounded-full" />

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} onClick={() => setValue(value - 15)} disabled={value <= 0}>
          −15
        </button>
        <button type="button" className={BTN} onClick={() => setValue(value + 15)} disabled={value >= 100}>
          +15
        </button>
        <span className="text-sm text-zinc-600">{Math.min(100, Math.max(0, value))}%</span>
      </div>
    </div>
  );
}
