"use client";

import { useState } from "react";

import { useFileDropTarget } from "@/hooks/useFileDropTarget.hooks";
import { readTransfer } from "@/lib/tools/files.tools";

export default function Demo() {
  const [names, setNames] = useState<string[]>([]);

  // `page` listens on the document, not on an element, so there is no ref to attach.
  const { isOver } = useFileDropTarget({
    page: true,
    onDropFiles: async (transfer) => setNames((await readTransfer(transfer)).files.map((file) => file.name)),
  });

  return (
    <div className="min-h-screen p-6">
      <h3 className="font-medium">Drop anywhere</h3>
      <p className="mt-1 text-sm text-quiet">{names.length === 0 ? "Drag files over this frame." : names.join(", ")}</p>

      {isOver && <div className="fixed inset-0 grid place-items-center border-4 border-dashed border-signal bg-white/85 font-medium">Drop to add</div>}
    </div>
  );
}
