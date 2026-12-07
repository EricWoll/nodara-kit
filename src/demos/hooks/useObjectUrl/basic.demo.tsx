"use client";

import { useEffect, useState } from "react";

import { useObjectUrl } from "@/hooks/useObjectUrl.hooks";

interface Seen {
  url: string;
  alive: boolean | null;
}

export default function Demo() {
  const [file, setFile] = useState<File | null>(null);

  // A URL for the file. It is given back when the file changes or this component goes.
  const url = useObjectUrl(file);

  const [seen, setSeen] = useState<Seen[]>([]);

  useEffect(() => {
    if (url) setSeen((all) => [{ url, alive: null }, ...all].slice(0, 3));
  }, [url]);

  // A URL that has been given back can't be fetched any more: this is how to tell.
  const check = async () =>
    setSeen(await Promise.all(seen.map(async ({ url: address }) => ({ url: address, alive: await fetch(address).then(() => true, () => false) }))));

  return (
    <div className="flex flex-col items-start gap-3 text-sm">
      <label className="flex items-center gap-2">
        <span className="text-quiet">Choose pictures, one after another:</span>
        <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
      </label>

      {url && <img src={url} alt="" className="h-24 rounded-md border border-rule object-contain" />}

      {seen.length > 0 && (
        <>
          <ul className="space-y-1 font-mono text-xs">
            {seen.map(({ url: address, alive }) => (
              <li key={address}>
                {address.slice(-12)} {alive === null ? "" : alive ? "· alive" : "· given back"}
              </li>
            ))}
          </ul>
          <button type="button" onClick={check} className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 hover:border-zinc-400">
            Which are still alive?
          </button>
        </>
      )}
    </div>
  );
}
