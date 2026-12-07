"use client";

import { useEffect, useState } from "react";

import { FileDrop, formatFileSize } from "@/components/ui/fileDrop/fileDrop.components";

interface Upload {
  id: number;
  name: string;
  size: number;
  progress: number;
}

// The same array every render: `value` is controlled, and it is always empty, so FileDrop holds nothing
// and every arrival is only that: what is new. The uploads are the page's own list.
const NONE: File[] = [];

let next = 0;

export default function Demo() {
  const [uploads, setUploads] = useState<Upload[]>([]);

  // A pretend upload: every 100ms each unfinished one gets a little further.
  const running = uploads.some((upload) => upload.progress < 100);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setUploads((all) => all.map((upload) => (upload.progress < 100 ? { ...upload, progress: Math.min(100, upload.progress + 8 + Math.random() * 12) } : upload)));
    }, 100);

    return () => clearInterval(timer);
  }, [running]);

  return (
    <FileDrop
      multiple
      value={NONE}
      maxSize={50 * 1024 * 1024}
      // Once per arrival, with only the files that were taken: the place to start uploading.
      onFiles={({ accepted }) =>
        setUploads((all) => [...accepted.map((file) => ({ id: next++, name: file.name, size: file.size, progress: 0 })), ...all])
      }
      className="rounded-lg border-2 border-dashed border-rule p-6 text-center transition-colors data-dragging:border-signal data-dragging:bg-signal/5"
    >
      <p className="text-sm text-quiet">Drop files to start uploading them.</p>
      <FileDrop.Trigger className="mt-2 cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
        Choose files
      </FileDrop.Trigger>

      {uploads.length > 0 && (
        <ul className="mt-4 space-y-2 text-start text-sm">
          {uploads.map((upload) => (
            <li key={upload.id}>
              <div className="flex justify-between gap-3">
                <span className="min-w-0 truncate">{upload.name}</span>
                <span className="tabular-nums text-quiet">{upload.progress >= 100 ? "Done" : `${Math.round(upload.progress)}%`}</span>
              </div>
              <progress value={upload.progress} max={100} aria-label={`Uploading ${upload.name}, ${formatFileSize(upload.size)}`} className="mt-1 h-1.5 w-full" />
            </li>
          ))}
        </ul>
      )}
    </FileDrop>
  );
}
