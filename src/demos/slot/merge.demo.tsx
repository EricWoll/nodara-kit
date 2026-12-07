"use client";

import { useEffect, useRef, useState } from "react";
import { Slot } from "@/components/ui/slot/slot.components";

export default function Demo() {
  const element = useRef<HTMLElement>(null);
  const [calls, setCalls] = useState<string[]>([]);
  const [seen, setSeen] = useState({ className: "", color: "" });

  useEffect(() => {
    const el = element.current;
    if (el) setSeen({ className: el.className, color: el.style.color });
  }, []);

  return (
    <div className="flex flex-col items-start gap-3">
      <Slot
        ref={element}
        className="rounded-md bg-signal px-3 py-1.5 text-sm text-white"
        style={{ color: "white", letterSpacing: "0.02em" }}
        onClick={() => setCalls((all) => [...all, "the slot’s onClick"])}
      >
        <button
          type="button"
          className="bg-ink px-5"
          style={{ color: "#fde047" }}
          onClick={() => setCalls((all) => [...all, "the child’s onClick"])}
        >
          Press me
        </button>
      </Slot>

      <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-quiet">Handlers</dt>
        <dd>
          {calls.length === 0 ? (
            <span className="text-quiet">Press the button.</span>
          ) : (
            <ol className="list-decimal ps-5">
              {calls.slice(-4).map((call, i) => (
                <li key={i}>{call}</li>
              ))}
            </ol>
          )}
        </dd>
        <dt className="text-quiet">class</dt>
        <dd>
          <code className="break-words">{seen.className}</code>
        </dd>
        <dt className="text-quiet">color</dt>
        <dd>
          <code>{seen.color}</code>
        </dd>
      </dl>
    </div>
  );
}
