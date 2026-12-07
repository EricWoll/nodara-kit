"use client";

import { useRef, useState } from "react";
import {
  DismissalProvider,
  useDismissableLayer,
} from "@/lib/contexts/reactContexts/dismissal.contexts";

const BUTTON =
  "cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-sm hover:border-zinc-400";

function Layers() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const panelTrigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const say = (what: string) => setLog((all) => [...all, what].slice(-4));

  // The panel is a layer while it is open. What opened it is one of its roots: pressing the button is the button's
  // own toggle, not a press "outside" that would close the panel and let the click open it again.
  useDismissableLayer({
    enabled: panelOpen,
    getRoots: () => [panelTrigger.current, panel.current],
    onDismiss: () => {
      setPanelOpen(false);
      say("The panel was dismissed.");
    },
  });

  // The menu is another, opened later, so it is above the panel in the stack.
  useDismissableLayer({
    enabled: menuOpen,
    getRoots: () => [menuTrigger.current, menu.current],
    onDismiss: () => {
      setMenuOpen(false);
      say("The menu was dismissed.");
    },
  });

  return (
    <div className="flex flex-col items-start gap-4">
      <button
        ref={panelTrigger}
        type="button"
        aria-expanded={panelOpen}
        className={BUTTON}
        onClick={() => {
          setPanelOpen(!panelOpen);
          setMenuOpen(false);
        }}
      >
        {panelOpen ? "Close" : "Open"} the panel
      </button>

      {panelOpen && (
        <div
          ref={panel}
          className="flex w-72 flex-col items-start gap-3 rounded-md border border-rule bg-white p-4 text-sm shadow-sm"
        >
          <p>
            Press here: the menu closes, the panel stays. Press anywhere else and both go.
          </p>
          <button
            ref={menuTrigger}
            type="button"
            aria-expanded={menuOpen}
            className={BUTTON}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "Close" : "Open"} the menu
          </button>

          {menuOpen && (
            <div
              ref={menu}
              className="w-full rounded-md border border-rule bg-plate p-3 shadow-sm"
            >
              Press in the menu and nothing closes.
            </div>
          )}
        </div>
      )}

      {/* In the order it happened: a press outside dismisses the menu first, the newest layer, then the panel. */}
      {log.length === 0 ? (
        <p className="text-sm text-quiet">Nothing dismissed yet.</p>
      ) : (
        <ol className="list-decimal ps-5 text-sm text-quiet" aria-live="polite" aria-label="Dismissals, oldest first">
          {log.map((what, i) => (
            <li key={i}>{what}</li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function Demo() {
  return (
    <DismissalProvider>
      <Layers />
    </DismissalProvider>
  );
}
