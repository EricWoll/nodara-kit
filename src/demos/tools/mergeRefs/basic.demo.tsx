"use client";

import { useMemo, useRef, useState } from "react";
import { mergeRefs } from "@/lib/tools/react/mergeRefs.tools.react";

export default function Demo() {
  const objectRef = useRef<HTMLDivElement>(null);
  const [callbackNode, setCallbackNode] = useState<HTMLDivElement | null>(null);
  const [report, setReport] = useState("");

  // One ref attribute, two receivers. Memoised, or React would detach and
  // re-attach the element on every render.
  const merged = useMemo(() => mergeRefs(objectRef, setCallbackNode), []);

  return (
    <div className="flex flex-col items-start gap-4">
      <div ref={merged} className="rounded-md border border-rule bg-white px-4 py-3 text-sm">
        One element, two refs.
      </div>

      <button
        type="button"
        onClick={() =>
          setReport(
            `object ref: ${objectRef.current?.tagName ?? "null"} · callback ref: ${callbackNode?.tagName ?? "null"} · same element: ${String(objectRef.current === callbackNode)}`,
          )
        }
        className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
      >
        Read both
      </button>
      <p className="font-mono text-[0.8125rem] text-quiet">{report || "—"}</p>
    </div>
  );
}
