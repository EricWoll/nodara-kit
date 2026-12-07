"use client";

import { useState } from "react";

import { useKeyboard } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

const SIZE = 200;

function Panel() {
  const [at, setAt] = useState({ x: 90, y: 90 });
  const move = (dx: number, dy: number) => () => setAt(({ x, y }) => ({ x: Math.min(SIZE - 20, Math.max(0, x + dx)), y: Math.min(SIZE - 20, Math.max(0, y + dy)) }));

  useKeyboard({
    // A held key is one press unless `repeat` says otherwise: here it is a walk.
    left: { handler: move(-4, 0), repeat: true },
    right: { handler: move(4, 0), repeat: true },
    up: { handler: move(0, -4), repeat: true },
    down: { handler: move(0, 4), repeat: true },
    // Modifiers are part of the binding: Shift is the long step.
    "shift+left": { handler: move(-40, 0), repeat: true },
    "shift+right": { handler: move(40, 0), repeat: true },
    "shift+up": { handler: move(0, -40), repeat: true },
    "shift+down": { handler: move(0, 40), repeat: true },
    // `mod` is Command on a Mac and Control elsewhere.
    "mod+0": () => setAt({ x: 90, y: 90 }),
  });

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="relative rounded-md border border-rule bg-white" style={{ width: SIZE, height: SIZE }} aria-hidden>
        <div className="absolute size-5 rounded bg-signal" style={{ left: at.x, top: at.y }} />
      </div>
      <ul className="space-y-1.5">
        <li><Keys binding="left" /> <Keys binding="right" /> <Keys binding="up" /> <Keys binding="down" /> <span className="text-quiet">walk, holding to keep walking</span></li>
        <li><Keys binding="shift+left" /> <span className="text-quiet">and the others: a long step</span></li>
        <li><Keys binding="mod+0" /> <span className="text-quiet">back to the middle</span></li>
      </ul>
    </div>
  );
}

export default function Demo() {
  return (
    <KeyStage>
      <Panel />
    </KeyStage>
  );
}
