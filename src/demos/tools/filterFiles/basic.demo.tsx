"use client";

import { useState } from "react";

import { filterFiles, formatFileSize, type FileFilterResult } from "@/lib/tools/files.tools";

export default function Demo() {
  const [accept, setAccept] = useState("image/*,.pdf");
  const [maxKb, setMaxKb] = useState(500);
  const [multiple, setMultiple] = useState(true);
  const [maxFiles, setMaxFiles] = useState(3);
  const [files, setFiles] = useState<File[]>([]);

  // A pure function: files in, files out, with the reasons. No state, no DOM.
  const result: FileFilterResult = filterFiles(files, [], { accept, multiple, maxFiles, maxSize: maxKb * 1024, minSize: 1 });

  const field = "rounded-md border border-rule bg-white px-2 py-1";

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <label className="flex flex-col gap-1">
          <span className="text-quiet">accept</span>
          <input value={accept} onChange={(event) => setAccept(event.target.value)} className={`${field} w-44 font-mono`} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-quiet">maxSize (KB)</span>
          <input type="number" min={1} value={maxKb} onChange={(event) => setMaxKb(Number(event.target.value) || 1)} className={`${field} w-24`} />
        </label>
        <label className="flex items-center gap-2 pb-1">
          <input type="checkbox" checked={multiple} onChange={(event) => setMultiple(event.target.checked)} />
          multiple
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-quiet">maxFiles</span>
          <input type="number" min={1} value={maxFiles} disabled={!multiple} onChange={(event) => setMaxFiles(Number(event.target.value) || 1)} className={`${field} w-20 disabled:opacity-50`} />
        </label>
      </div>

      <label className="flex items-center gap-2">
        <span className="text-quiet">Some files:</span>
        <input type="file" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
      </label>

      {files.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="font-medium">accepted ({result.accepted.length})</h4>
            <ul className="mt-1 space-y-0.5">
              {result.accepted.map((file, index) => (
                <li key={index} className="flex justify-between gap-3">
                  <span className="truncate">{file.name}</span>
                  <span className="tabular-nums text-quiet">{formatFileSize(file.size)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium">rejected ({result.rejected.length})</h4>
            <ul className="mt-1 space-y-0.5">
              {result.rejected.map(({ file, reasons }, index) => (
                <li key={index} className="flex justify-between gap-3">
                  <span className="truncate">{file.name}</span>
                  <span className="font-mono text-xs text-red-700">{reasons.join(" + ")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
