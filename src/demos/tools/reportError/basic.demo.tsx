"use client";

import { useEffect, useState } from "react";
import { callSafely } from "@/lib/tools/reportError.tools";

type Listener = (value: string) => void;

export default function Demo() {
  const [log, setLog] = useState<string[]>([]);
  const [caught, setCaught] = useState<string[]>([]);

  // What `window.onerror` (your error tracker) would see.
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      event.preventDefault(); // keep this demo out of the console
      setCaught((list) => [...list, event.message]);
    };
    window.addEventListener("error", onError);
    return () => window.removeEventListener("error", onError);
  }, []);

  const notify = () => {
    setLog([]);
    setCaught([]);

    const listeners: Listener[] = [
      (value) => setLog((list) => [...list, `first listener got "${value}"`]),
      () => {
        throw new Error("The second listener threw");
      },
      (value) => setLog((list) => [...list, `third listener got "${value}"`]),
    ];

    // A plain loop would stop at the second one. This reports the error and carries on.
    for (const listener of listeners) callSafely(listener, "hello");
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <button
        type="button"
        onClick={notify}
        className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
      >
        Call three listeners, one of which throws
      </button>

      <div className="grid w-full max-w-xl gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="mb-1 text-quiet">What ran</p>
          <ul className="space-y-1 font-mono text-[0.8125rem]">{log.map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
        <div>
          <p className="mb-1 text-quiet">What reached window.onerror</p>
          <ul className="space-y-1 font-mono text-[0.8125rem] text-red-700">{caught.map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
