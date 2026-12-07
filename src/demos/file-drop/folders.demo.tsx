"use client";

import { FileDrop, formatFileSize, useFileDrop } from "@/components/ui/fileDrop/fileDrop.components";

const SHOWN = 6;

function Tree() {
  const { files, rejections, clear } = useFileDrop();

  if (files.length === 0 && rejections.length === 0) return <p className="mt-4 text-sm text-quiet">Nothing yet.</p>;

  const total = files.reduce((sum, file) => sum + file.size, 0);

  return (
    <div role="status" className="mt-4 text-start text-sm">
      <p className="text-quiet">
        {files.length} {files.length === 1 ? "file" : "files"}, {formatFileSize(total)}
        {rejections.length > 0 && `, ${rejections.length} turned away`}
      </p>
      <ul className="mt-2 space-y-0.5 font-mono text-[0.8125rem]">
        {files.slice(0, SHOWN).map((file) => (
          // Files that came out of a folder know where they were in it.
          <li key={`${file.webkitRelativePath || file.name}-${file.lastModified}`} className="truncate">
            {file.webkitRelativePath || file.name}
          </li>
        ))}
        {files.length > SHOWN && <li className="text-quiet">and {files.length - SHOWN} more</li>}
      </ul>
      <button type="button" onClick={clear} className="mt-2 cursor-pointer text-quiet underline hover:text-ink">
        Clear
      </button>
    </div>
  );
}

export default function Demo() {
  return (
    <FileDrop
      multiple
      // Dropped folders are opened. Without this a folder is turned away (`directory`), because it can't be read as a file.
      directories
      className="rounded-lg border-2 border-dashed border-rule p-6 text-center transition-colors data-dragging:border-signal data-dragging:bg-signal/5"
    >
      <p className="text-sm text-quiet">Drop files and folders.</p>

      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <FileDrop.Trigger className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">Choose files</FileDrop.Trigger>
        {/* The folder picker, for those who aren't dragging. It needs `directories` on the zone. */}
        <FileDrop.Trigger directory className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
          Choose a folder
        </FileDrop.Trigger>
      </div>

      <Tree />
    </FileDrop>
  );
}
