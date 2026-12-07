"use client";

import { useRef, useState } from "react";

import { useKeyboard } from "@/lib/engines/keyboardEngine/reactKeyboardHook";
import { KeyStage, Keys } from "@/site/key-stage";

function Board({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cards, setCards] = useState(["one", "two", "three"]);
  const [picked, setPicked] = useState(0);

  // The same keys on two boards, and each works only while focus is inside its own.
  useKeyboard(
    {
      j: () => setPicked((index) => Math.min(index + 1, cards.length - 1)),
      k: () => setPicked((index) => Math.max(index - 1, 0)),
      x: () => setCards((list) => list.filter((_, index) => index !== picked)),
    },
    { within: ref },
  );

  return (
    <div ref={ref} className="rounded-md border border-rule bg-white p-3 focus-within:border-signal">
      <h4 className="font-semibold">{name}</h4>
      <ul className="mt-2 space-y-1">
        {cards.map((card, index) => (
          <li key={card} className="rounded px-2 py-0.5" style={index === picked ? { background: "color-mix(in oklab, var(--color-signal) 12%, white)" } : undefined}>
            {card}
          </li>
        ))}
      </ul>
      <button type="button" className="mt-2 cursor-pointer rounded border border-rule px-2 py-0.5 text-quiet">
        Focus {name}
      </button>
    </div>
  );
}

function Panel() {
  return (
    <div className="space-y-3">
      <p className="text-quiet">
        Focus a board (use its button), then <Keys binding="j" /> and <Keys binding="k" /> move and <Keys binding="x" /> removes.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Board name="Todo" />
        <Board name="Doing" />
      </div>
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
