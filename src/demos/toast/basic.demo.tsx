"use client";

import { toast } from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={BTN} onClick={() => toast("Draft saved")}>
        Plain
      </button>

      <button
        type="button"
        className={BTN}
        onClick={() => toast.success("Profile updated", { description: "Your changes are live." })}
      >
        Success
      </button>

      {/* Errors stay longer than other toasts, and interrupt screen readers. */}
      <button
        type="button"
        className={BTN}
        onClick={() => toast.error("Couldn’t reach the server", { description: "Check your connection and try again." })}
      >
        Error
      </button>

      <button type="button" className={BTN} onClick={() => toast.warning("Storage is almost full")}>
        Warning
      </button>

      <button type="button" className={BTN} onClick={() => toast.info("A new version is available")}>
        Info
      </button>

      {/* Stays until you close it. Loading toasts never time out. */}
      <button type="button" className={BTN} onClick={() => toast.loading("Syncing…")}>
        Loading
      </button>

      <button type="button" className={BTN} onClick={() => toast.dismiss()}>
        Dismiss all
      </button>
    </div>
  );
}
