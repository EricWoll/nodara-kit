"use client";

import { FileDrop, useFileDrop } from "@/components/ui/fileDrop/fileDrop.components";

function Count() {
  const { files } = useFileDrop();
  return (
    <p className="text-sm text-quiet" role="status">
      {files.length === 0 ? "Nothing has been dropped." : `${files.length} ${files.length === 1 ? "file" : "files"}: ${files.map((file) => file.name).join(", ")}`}
    </p>
  );
}

export default function Demo() {
  return (
    // `page` listens on the whole page, not on this element: it is only where the overlay goes.
    <FileDrop page multiple className="min-h-screen p-6">
      <h3 className="font-medium">A page with no drop zone on it</h3>
      <p className="mt-1 text-sm text-quiet">Drag files from your computer over this frame, anywhere in it.</p>

      <div className="mt-4">
        <Count />
      </div>

      {/* It is shown while files are over the page, and covers it, so the drop can land anywhere. */}
      <FileDrop.Indicator className="fixed inset-0 grid place-items-center border-4 border-dashed border-signal bg-white/85 text-lg font-medium">
        Drop to add
      </FileDrop.Indicator>
    </FileDrop>
  );
}
