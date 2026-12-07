"use client";

import { useEffect, useRef, useState } from "react";
import { Progress } from "@/components/ui/progress/progress.components";

const FILES = ["report.pdf", "photos.zip", "notes.txt"];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

// Use case: several uploads, each with its own bar. Updating a bar many times
// a second is cheap: the fill moves with a transform, not by animating width.
export default function Demo() {
  const [progress, setProgress] = useState<number[]>(FILES.map(() => 0));
  const [running, setRunning] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  function start() {
    setProgress(FILES.map(() => 0));
    setRunning(true);
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      setProgress((current) => {
        const next = current.map((n, i) => Math.min(100, n + 1 + Math.random() * (4 - i)));
        if (next.every((n) => n >= 100)) {
          window.clearInterval(timer.current);
          setRunning(false);
        }
        return next;
      });
    }, 80);
  }

  return (
    <div className="w-full max-w-md space-y-4">
      <ul className="space-y-3">
        {FILES.map((name, i) => (
          <li key={name}>
            <div className="mb-1 flex justify-between text-sm">
              <span id={`upload-${i}`}>{name}</span>
              <span className="tabular-nums text-zinc-600">{Math.round(progress[i])}%</span>
            </div>
            <Progress
              value={progress[i]}
              aria-labelledby={`upload-${i}`}
              className="group h-2 rounded-full"
              indicatorClassName="rounded-full transition-none group-data-[state=complete]:bg-emerald-500"
            />
          </li>
        ))}
      </ul>
      <button type="button" className={BTN} onClick={start} disabled={running}>
        {running ? "Uploading…" : "Upload again"}
      </button>
    </div>
  );
}
