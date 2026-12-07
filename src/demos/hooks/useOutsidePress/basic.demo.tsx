"use client";

import { useRef, useState } from "react";
import { useOutsidePress } from "@/hooks/useOutsidePress.hooks";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [presses, setPresses] = useState(0);

  // Only listens while it is open. The trigger is a root too: pressing it is
  // the button's own toggle, not an "outside" press that would close and reopen.
  useOutsidePress(open, () => [trigger.current, panel.current], () => {
    setOpen(false);
    setPresses((n) => n + 1);
  });

  return (
    <div className="flex flex-col items-start gap-4">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400"
      >
        {open ? "Close" : "Open"} the panel
      </button>

      {open && (
        <div ref={panel} className="w-64 rounded-md border border-rule bg-white p-4 text-sm shadow-sm">
          Press anywhere outside this panel. Presses in here, such as on this <button type="button" className="underline">button</button>, don&apos;t count.
        </div>
      )}

      <p className="text-sm text-quiet">Closed by an outside press {presses} {presses === 1 ? "time" : "times"}.</p>
    </div>
  );
}
