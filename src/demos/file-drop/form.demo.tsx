"use client";

import { useState, type FormEvent } from "react";

import { FileDrop, formatFileSize, useFileDrop } from "@/components/ui/fileDrop/fileDrop.components";

function Names() {
  const { files } = useFileDrop();
  return <p className="mt-3 text-sm text-quiet">{files.length === 0 ? "No file yet." : files.map((file) => file.name).join(", ")}</p>;
}

export default function Demo() {
  const [sent, setSent] = useState<string[] | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // The files are in the form like any file input's: no state to read, no files to hand over by hand.
    const data = new FormData(event.currentTarget);
    setSent(data.getAll("attachments").map((value) => (value instanceof File ? `${value.name} (${formatFileSize(value.size)})` : String(value))));
  };

  return (
    <form onSubmit={submit} onReset={() => setSent(null)}>
      <FileDrop
        name="attachments"
        multiple
        // The form can't be sent without one. The browser says so, and points at the input.
        required
        className="relative rounded-lg border-2 border-dashed border-rule p-6 text-center transition-colors data-dragging:border-signal data-dragging:bg-signal/5"
      >
        <p className="text-sm text-quiet">Attach files, by dropping them or with the button.</p>
        <FileDrop.Trigger className="mt-2 cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
          Choose files
        </FileDrop.Trigger>
        <Names />
      </FileDrop>

      <div className="mt-3 flex gap-2">
        <button type="submit" className="cursor-pointer rounded-md bg-signal px-3 py-1.5 text-sm text-white">
          Send
        </button>
        {/* A reset empties the form, and so empties the zone. */}
        <button type="reset" className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400">
          Reset
        </button>
      </div>

      {sent && (
        <output className="mt-3 block rounded-md border border-rule bg-white p-3 text-sm">
          <strong className="font-medium">The form sent {sent.length} {sent.length === 1 ? "file" : "files"}:</strong>
          <ul className="mt-1 list-disc ps-5 text-quiet">
            {sent.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </output>
      )}
    </form>
  );
}
