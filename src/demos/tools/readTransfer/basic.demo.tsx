"use client";

import { useEffect, useRef, useState } from "react";

import { isFileDrag, readTransfer, type FileRejection } from "@/lib/tools/files.tools";

const SHOWN = 8;

export default function Demo() {
  const zone = useRef<HTMLDivElement>(null);
  const [directories, setDirectories] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [rejected, setRejected] = useState<FileRejection[]>([]);

  // Plain listeners on a plain element, as it would be without React: `readTransfer` doesn't care.
  useEffect(() => {
    const element = zone.current;
    if (!element) return;

    const allow = (event: DragEvent) => {
      if (isFileDrag(event.dataTransfer)) event.preventDefault();
    };

    const drop = async (event: DragEvent) => {
      if (!isFileDrag(event.dataTransfer)) return;
      event.preventDefault();

      // Called in the handler, so it can read the transfer before the browser empties it.
      const result = await readTransfer(event.dataTransfer!, { directories });
      setFiles(result.files);
      setRejected(result.rejected);
    };

    element.addEventListener("dragover", allow);
    element.addEventListener("drop", drop);

    return () => {
      element.removeEventListener("dragover", allow);
      element.removeEventListener("drop", drop);
    };
  }, [directories]);

  return (
    <div className="flex flex-col gap-3 text-sm">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={directories} onChange={(event) => setDirectories(event.target.checked)} />
        <code>directories</code> (open folders)
      </label>

      <div ref={zone} className="rounded-lg border-2 border-dashed border-rule p-6 text-center text-quiet">
        Drop files and folders here
      </div>

      {(files.length > 0 || rejected.length > 0) && (
        <div role="status">
          <p className="text-quiet">
            {files.length} {files.length === 1 ? "file" : "files"}
            {rejected.length > 0 && `, ${rejected.length} folder${rejected.length === 1 ? "" : "s"} turned away`}
          </p>
          <ul className="mt-1 space-y-0.5 font-mono text-[0.8125rem]">
            {files.slice(0, SHOWN).map((file, index) => (
              <li key={index} className="truncate">
                {file.webkitRelativePath || file.name}
              </li>
            ))}
            {files.length > SHOWN && <li className="text-quiet">and {files.length - SHOWN} more</li>}
            {rejected.map(({ file, reasons }, index) => (
              <li key={`r${index}`} className="text-red-700">
                {file.name}: {reasons.join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
