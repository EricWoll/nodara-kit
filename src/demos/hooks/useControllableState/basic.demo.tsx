"use client";

import { useState } from "react";
import { useControllableState } from "@/hooks/useControllableState.hooks";

interface StepperProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (next: number) => void;
}

/** One component, written once, that works on its own or driven from outside. */
function Stepper({ value, defaultValue = 0, onValueChange }: StepperProps) {
  const [count, setCount] = useControllableState({ value, defaultValue, onChange: onValueChange });

  return (
    <div className="inline-flex items-center overflow-hidden rounded-md border border-rule bg-white text-sm">
      <button type="button" aria-label="Decrease" onClick={() => setCount(count - 1)} className="cursor-pointer px-3 py-1.5 hover:bg-plate">
        −
      </button>
      <output className="min-w-10 text-center tabular-nums">{count}</output>
      <button type="button" aria-label="Increase" onClick={() => setCount(count + 1)} className="cursor-pointer px-3 py-1.5 hover:bg-plate">
        +
      </button>
    </div>
  );
}

export default function Demo() {
  const [shared, setShared] = useState(3);

  return (
    <div className="flex flex-wrap items-start gap-x-12 gap-y-6">
      <div>
        <p className="mb-2 text-sm text-quiet">Uncontrolled: it keeps its own count.</p>
        <Stepper defaultValue={3} />
      </div>

      <div>
        <p className="mb-2 text-sm text-quiet">Controlled: the parent owns the count, and holds {shared}.</p>
        <div className="flex items-center gap-3">
          <Stepper value={shared} onValueChange={setShared} />
          <button
            type="button"
            onClick={() => setShared(0)}
            className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
          >
            Reset from outside
          </button>
        </div>
      </div>
    </div>
  );
}
