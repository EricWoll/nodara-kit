"use client";

import { useEffect, useRef, useState } from "react";
import { Slot } from "@/components/ui/slot/slot.components";

export default function Demo() {
  const element = useRef<HTMLElement>(null);
  const [tag, setTag] = useState("");
  const [clicks, setClicks] = useState(0);

  // What ended up in the page, read from the DOM.
  useEffect(() => setTag(element.current?.tagName.toLowerCase() ?? ""), []);

  return (
    <div className="flex flex-col items-start gap-3">
      {/* Slot draws no element of its own: the <a> gets the classes, the handler and the ref. */}
      <Slot
        ref={element}
        className="rounded-md bg-signal px-3 py-1.5 text-sm text-white hover:opacity-90"
        onClick={(event) => {
          event.preventDefault();
          setClicks((n) => n + 1);
        }}
      >
        <a href="/components/slot">A link with a button’s look</a>
      </Slot>

      <p className="text-sm text-quiet">
        The element in the page is a <code>&lt;{tag}&gt;</code>, and it has been pressed {clicks}{" "}
        {clicks === 1 ? "time" : "times"}.
      </p>
    </div>
  );
}
