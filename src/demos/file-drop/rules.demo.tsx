"use client";

import { FileDrop, formatFileSize, useFileDrop, type FileRejectReason } from "@/components/ui/fileDrop/fileDrop.components";

const MAX_SIZE = 2 * 1024 * 1024;

// The component says why, in a code. What to say about it, and in what language, is yours.
const SAY: Record<string, string> = {
  type: "is not a picture or a PDF",
  "too-large": `is over ${formatFileSize(MAX_SIZE)}`,
  "too-small": "is empty",
  "too-many": "doesn’t fit: three at most",
  duplicate: "is already here",
  directory: "is a folder",
  "no-spaces": "has a space in its name",
};
const say = (reason: FileRejectReason) => SAY[reason] ?? reason;

function Result() {
  const { files, rejections, remove, clearRejections } = useFileDrop();

  return (
    // Whatever shows the result sits in a live region, so that it is announced.
    <div role="status" className="mt-4 space-y-3 text-start text-sm">
      {files.length > 0 && (
        <ul className="divide-y divide-rule rounded-md border border-rule bg-white">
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
      )}

      {rejections.length > 0 && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-red-800">
          <ul className="space-y-1">
            {rejections.map(({ file, reasons }, index) => (
              <li key={index}>
                <strong className="font-medium">{file.name}</strong> {reasons.map(say).join(" and ")}.
              </li>
            ))}
          </ul>
          <button type="button" onClick={clearRejections} className="mt-2 cursor-pointer underline">
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

export default function Demo() {
  return (
    <FileDrop
      multiple
      accept="image/*,.pdf"
      maxFiles={3}
      maxSize={MAX_SIZE}
      minSize={1}
      // Your own rule: return a reason, or nothing. A file can have several reasons.
      validate={(file) => (file.name.includes(" ") ? "no-spaces" : undefined)}
      className="rounded-lg border-2 border-dashed border-rule p-6 text-center transition-colors data-dragging:border-signal data-dragging:bg-signal/5 data-rejecting:border-red-500 data-rejecting:bg-red-50"
    >
      <p className="text-sm text-quiet">Pictures and PDFs, up to {formatFileSize(MAX_SIZE)} each, three in all.</p>

      {/* Only while files are over the zone, and only when the browser can already tell that some won't be taken. */}
      <FileDrop.Indicator when="rejecting" className="mt-2 text-sm font-medium text-red-700">
        Not everything you are holding will be taken.
      </FileDrop.Indicator>

      <FileDrop.Trigger className="mt-3 cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
        Choose files
      </FileDrop.Trigger>

      <Result />
    </FileDrop>
  );
}
