"use client";

import { useRef } from "react";
import { toast } from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  const running = useRef(false);

  function exportData() {
    if (running.current) return;
    running.current = true;

    // The id lets later calls change this toast instead of adding new ones.
    const id = toast.loading("Exporting 0%", { id: "export", description: "orders-2026.csv" });
    let percent = 0;

    const timer = setInterval(() => {
      percent = Math.min(100, percent + 10 + Math.round(Math.random() * 15));

      if (percent < 100) {
        // update() merges: only the title changes.
        toast.update(id, { title: `Exporting ${percent}%` });
        return;
      }

      clearInterval(timer);
      running.current = false;

      // Calling toast() with a live id replaces it in place: same spot, fresh timer,
      // and nothing left over from the loading state.
      toast.success("Export ready", {
        id,
        action: { label: "Download", onClick: () => toast("Downloading…") },
      });
    }, 450);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={BTN} onClick={exportData}>
        Export
      </button>

      {/* dedupe: the same message again counts up, and its timer restarts. */}
      <button type="button" className={BTN} onClick={() => toast("Saved", { dedupe: true, description: "Press me again." })}>
        Save (dedupe)
      </button>
    </div>
  );
}
