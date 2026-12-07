"use client";

import { FileDrop, formatFileSize, useFileDrop } from "@/components/ui/fileDrop/fileDrop.components";

// Anything inside a <FileDrop> can read it: the files it holds, what it turned away, and the means to change both.
function FileList() {
  const { files, rejections, isDragging, remove, clear, clearRejections, open } = useFileDrop();

  return (
    <div role="status">
      {isDragging && <p>Let go to add them.</p>}

      <ul>
        {files.map((file) => (
          <li key={`${file.name}-${file.size}-${file.lastModified}`}>
            {file.name} ({formatFileSize(file.size)}) <button onClick={() => remove(file)}>Remove</button>
          </li>
        ))}
      </ul>

      {rejections.map(({ file, reasons }, index) => (
        <p key={index}>
          {file.name}: {reasons.join(", ")}
        </p>
      ))}

      <button onClick={() => open()}>Add more</button>
      <button onClick={clear} disabled={files.length === 0}>
        Remove all
      </button>
      {rejections.length > 0 && <button onClick={clearRejections}>Dismiss</button>}
    </div>
  );
}

export function Attachments() {
  return (
    <FileDrop multiple>
      <FileList />
    </FileDrop>
  );
}
