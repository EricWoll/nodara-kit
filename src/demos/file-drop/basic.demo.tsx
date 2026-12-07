"use client";

import { FileDrop, formatFileSize, useFileDrop } from "@/components/ui/fileDrop/fileDrop.components";

// Everything inside the zone can read what it holds.
function Held() {
  const { files, remove, clear } = useFileDrop();

  if (files.length === 0) return <p className="mt-4 text-sm text-quiet">Nothing yet.</p>;

  return (
    <div className="mt-4 text-start">
      <ul className="divide-y divide-rule rounded-md border border-rule bg-white text-sm">
        {files.map((file) => (
          <li key={`${file.name}-${file.size}-${file.lastModified}`} className="flex items-center gap-3 px-3 py-2">
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <span className="tabular-nums text-quiet">{formatFileSize(file.size)}</span>
            <button type="button" onClick={() => remove(file)} aria-label={`Remove ${file.name}`} className="cursor-pointer text-quiet hover:text-ink">
              ✕
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={clear} className="mt-2 cursor-pointer text-sm text-quiet underline hover:text-ink">
        Remove all
      </button>
    </div>
  );
}

export default function Demo() {
  return (
    // The zone is a div with no styling. It sets `data-dragging` while files are over it: style that like anything else.
    <FileDrop
      multiple
      className="rounded-lg border-2 border-dashed border-rule p-6 text-center transition-colors data-dragging:border-signal data-dragging:bg-signal/5"
    >
      <p className="text-sm text-quiet">Drop files here, or</p>

      {/* How anyone who can't drag gets in: a button, which a keyboard reaches. */}
      <FileDrop.Trigger className="mt-2 cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
        Choose files
      </FileDrop.Trigger>

      <Held />
    </FileDrop>
  );
}
