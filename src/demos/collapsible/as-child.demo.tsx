"use client";

import type { ComponentProps } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/collapsible.components";

// Your own button. `asChild` hands it the state, the handlers and the ref.
function Button({ className = "", ...props }: ComponentProps<"button">) {
  return <button type="button" className={`cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50 ${className}`} {...props} />;
}

const FILES = ["README.md", "package.json", "tsconfig.json"];

export default function Demo() {
  return (
    // The root is the <section>, the content is the <ul>: no wrapper <div>s in between.
    <Collapsible asChild>
      <section className="w-full max-w-md space-y-2 rounded-md border border-zinc-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Project files</h3>
          <CollapsibleTrigger asChild>
            <Button>Toggle</Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent asChild>
          <ul className="list-disc pl-5 text-zinc-600">
            {FILES.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </CollapsibleContent>
      </section>
    </Collapsible>
  );
}
