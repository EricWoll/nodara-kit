"use client";

import { Progress } from "@/components/ui/progress/progress.components";

// `className` is the track and `indicatorClassName` is the fill, so colour,
// height and rounding are ordinary classes. Direction follows the page: in a
// right-to-left layout the fill starts from the right.
export default function Demo() {
  return (
    <div className="w-full max-w-md space-y-5">
      <Progress value={70} aria-label="Thin" className="h-1" />

      <Progress value={70} aria-label="Pill" className="h-3 rounded-full bg-zinc-300" indicatorClassName="rounded-full bg-zinc-900" />

      <Progress
        value={45}
        aria-label="Disk"
        className="h-4 rounded bg-emerald-100"
        indicatorClassName="bg-emerald-500 duration-700"
      />

      {/* Striped: the fill is just an element with a background. */}
      <Progress
        value={60}
        aria-label="Striped"
        className="h-3 rounded-full bg-amber-100"
        indicatorClassName="rounded-full bg-amber-500 bg-[repeating-linear-gradient(45deg,transparent_0_8px,rgb(255_255_255/0.3)_8px_16px)]"
      />

      <div dir="rtl">
        <Progress value={60} aria-label="Right to left" className="h-3 rounded-full" indicatorClassName="rounded-full" />
      </div>
    </div>
  );
}
