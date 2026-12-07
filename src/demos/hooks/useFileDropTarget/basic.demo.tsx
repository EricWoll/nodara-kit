"use client";

import { useState } from "react";

import { useFileDropTarget } from "@/hooks/useFileDropTarget.hooks";
import { formatFileSize, readTransfer } from "@/lib/tools/files.tools";

export default function Demo() {
  const [dropped, setDropped] = useState<File[]>([]);

  const { ref, isOver, info } = useFileDropTarget({
    // Read the transfer in this handler: the browser empties it as soon as the handler returns. `readTransfer` does
    // that before it waits for anything, so it is safe to call it and await the result.
    onDropFiles: async (transfer) => {
      const { files } = await readTransfer(transfer);
      setDropped(files);
    },
  });

  return (
    <div
      ref={ref}
      data-over={isOver ? "" : undefined}
      className="rounded-lg border-2 border-dashed border-rule p-6 text-center text-sm transition-colors data-over:border-signal data-over:bg-signal/5"
    >
      {isOver && info ? (
        // While files are over, the browser says how many and of what type, never their names or sizes.
        <p>
          {info.count} {info.count === 1 ? "file" : "files"}: <span className="font-mono">{info.types.map((type) => type || "unknown type").join(", ")}</span>
        </p>
      ) : (
        <p className="text-quiet">Drag files over, and let go.</p>
      )}

      {dropped.length > 0 && (
        <ul className="mt-3 space-y-0.5 text-start">
          {dropped.map((file) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`} className="flex justify-between gap-3">
              <span className="truncate">{file.name}</span>
              <span className="tabular-nums text-quiet">{formatFileSize(file.size)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
