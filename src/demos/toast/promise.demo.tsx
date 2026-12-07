"use client";

import { useState } from "react";
import { toast } from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

// Stands in for a request.
function upload(name: string, fail: boolean) {
  return new Promise<{ name: string; kb: number }>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("The file is larger than 10 MB.")) : resolve({ name, kb: 482 })), 1800),
  );
}

export default function Demo() {
  const [fail, setFail] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);

    try {
      // The promise comes back to you, so you can still await the result.
      const file = await toast.promise(upload("report.pdf", fail), {
        loading: "Uploading report.pdf…",
        success: (file) => ({ title: `Uploaded ${file.name}`, description: `${file.kb} KB` }),
        error: (error) => ({
          title: "Upload failed",
          description: error instanceof Error ? error.message : undefined,
          action: { label: "Retry", onClick: () => void save() },
        }),
      });

      console.log("uploaded", file);
    } catch {
      // The toast already told the user. Handle your own state here.
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={BTN} disabled={busy} onClick={save}>
        {busy ? "Uploading…" : "Upload"}
      </button>

      <label className="flex items-center gap-2 text-sm text-zinc-600">
        <input type="checkbox" checked={fail} onChange={(event) => setFail(event.target.checked)} />
        Make it fail
      </label>
    </div>
  );
}
