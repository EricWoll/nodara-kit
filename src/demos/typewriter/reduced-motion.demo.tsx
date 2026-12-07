"use client";

import { useState } from "react";
import Typewriter from "@/components/ui/typewriter/components/typewriter.components";
import { useMediaQuery } from "@/hooks/useMediaQuery.hooks";

const TEXT = "Some people would rather not watch it type.";

function Headline({ pretend }: { pretend: boolean }) {
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  // Not typing it is the whole accommodation: the text, there from the start.
  if (prefersReducedMotion || pretend) return <p className="text-xl font-medium">{TEXT}</p>;

  return <Typewriter text={TEXT} className="text-xl font-medium" options={{ startDelay: 300, minDelayMs: 40, maxDelayMs: 110 }} />;
}

export default function Demo() {
  const [pretend, setPretend] = useState(false);
  const prefers = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    <div className="space-y-4">
      {/* A new key so that switching back types it again. */}
      <div className="min-h-8">
        <Headline key={String(pretend)} pretend={pretend} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={pretend} onChange={(event) => setPretend(event.target.checked)} />
        Pretend I prefer reduced motion
      </label>
      <p className="text-sm text-zinc-600">
        Your system: reduced motion is <code className="rounded bg-white px-1">{prefers ? "on" : "off"}</code>.
      </p>
    </div>
  );
}
