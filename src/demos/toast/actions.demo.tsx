"use client";

import { useState } from "react";
import { toast } from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

const START = ["Quarterly report.pdf", "Team photo.png", "Notes.md"];

export default function Demo() {
  const [files, setFiles] = useState(START);
  const [log, setLog] = useState("Nothing yet.");

  function remove(name: string, index: number) {
    setFiles((list) => list.filter((file) => file !== name));

    toast(`Deleted ${name}`, {
      // Eight seconds to change their mind. Hovering or focusing the toast holds the clock.
      duration: 8000,
      action: {
        label: "Undo",
        // The toast closes after this runs.
        onClick: () =>
          setFiles((list) => {
            const next = [...list];
            next.splice(index, 0, name);
            return next;
          }),
      },
      cancel: { label: "Dismiss" },
      // Why it went away: "timeout", "action", "cancel", "user", "swipe", "escape"…
      onClose: (_toast, reason) => setLog(`${name}: closed by ${reason}`),
    });
  }

  return (
    <div className="w-full max-w-md space-y-3">
      <ul className="divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white text-sm">
        {files.length === 0 && <li className="px-3 py-2 text-zinc-500">No files.</li>}

        {files.map((name, index) => (
          <li key={name} className="flex items-center justify-between gap-3 px-3 py-2">
            <span>{name}</span>
            <button type="button" className={BTN} onClick={() => remove(name, index)}>
              Delete
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        {/* preventDefault in an action keeps the toast open, so a retry can fail again. Here it
            succeeds, and the same id replaces the error with the result. */}
        <button
          type="button"
          className={BTN}
          onClick={() =>
            toast.error("Sync failed", {
              action: {
                label: "Retry",
                onClick: (event) => {
                  event.preventDefault();
                  toast.success("Back online", { id: "sync" });
                },
              },
              id: "sync",
              duration: Infinity,
            })
          }
        >
          Failing sync
        </button>

        <button type="button" className={BTN} onClick={() => setFiles(START)}>
          Reset
        </button>
      </div>

      <p className="text-sm text-zinc-600" aria-live="polite">
        onClose → {log}
      </p>
    </div>
  );
}
