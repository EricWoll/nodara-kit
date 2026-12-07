"use client";

import { FileDrop, useFileDrop } from "@/components/ui/fileDrop/fileDrop.components";
import { useObjectUrl } from "@/hooks/useObjectUrl.hooks";

function Thumbnail({ file }: { file: File }) {
  // An object URL keeps the file in memory until it is given back. The hook gives it back when the file goes.
  const src = useObjectUrl(file);
  const { remove } = useFileDrop();

  return (
    <li className="group relative aspect-square overflow-hidden rounded-md border border-rule bg-zinc-100">
      {src && <img src={src} alt={file.name} className="size-full object-cover" />}
      <button
        type="button"
        onClick={() => remove(file)}
        aria-label={`Remove ${file.name}`}
        className="absolute end-1 top-1 grid size-6 cursor-pointer place-items-center rounded-full bg-black/60 text-xs text-white opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
      >
        ✕
      </button>
    </li>
  );
}

function Grid() {
  const { files } = useFileDrop();

  return (
    <ul className="mt-4 grid grid-cols-3 gap-2 empty:hidden sm:grid-cols-4">
      {files.map((file) => (
        <Thumbnail key={`${file.name}-${file.size}-${file.lastModified}`} file={file} />
      ))}
    </ul>
  );
}

export default function Demo() {
  return (
    <FileDrop
      multiple
      accept="image/*"
      // A screenshot on the clipboard counts: click the zone's button and press Ctrl or Cmd + V.
      paste
      className="rounded-lg border-2 border-dashed border-rule p-6 text-center transition-colors data-dragging:border-signal data-dragging:bg-signal/5"
    >
      <p className="text-sm text-quiet">Drop pictures, or paste one after focusing the button.</p>
      <FileDrop.Trigger className="mt-2 cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
        Choose pictures
      </FileDrop.Trigger>
      <Grid />
    </FileDrop>
  );
}
