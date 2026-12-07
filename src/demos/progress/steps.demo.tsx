"use client";

import { useState } from "react";
import { Progress } from "@/components/ui/progress/progress.components";

const STEPS = ["Account", "Profile", "Team", "Billing", "Invite", "Review"];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

// Use case: a wizard. `max` is the step count, and `aria-valuetext` says what
// a person should hear instead of "3".
export default function Demo() {
  const [step, setStep] = useState(2);

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{STEPS[step - 1]}</span>
        <span className="text-zinc-600">
          Step {step} of {STEPS.length}
        </span>
      </div>
      <Progress
        value={step}
        max={STEPS.length}
        aria-label="Setup"
        aria-valuetext={`Step ${step} of ${STEPS.length}: ${STEPS[step - 1]}`}
        className="group h-2 rounded-full"
        indicatorClassName="rounded-full group-data-[state=complete]:bg-emerald-500"
      />
      <div className="flex gap-2">
        <button type="button" className={BTN} onClick={() => setStep(step - 1)} disabled={step === 1}>
          Back
        </button>
        <button type="button" className={BTN} onClick={() => setStep(step + 1)} disabled={step === STEPS.length}>
          Next
        </button>
      </div>
    </div>
  );
}
