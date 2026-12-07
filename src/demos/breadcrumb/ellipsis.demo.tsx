"use client";

import { Breadcrumb } from "@/components/ui/breadcrumb/breadcrumb.components";

const ITEMS = [
  { label: "Acme", href: "/" },
  { label: "Engineering", href: "/eng" },
  { label: "Platform", href: "/eng/platform" },
  { label: "Infrastructure", href: "/eng/platform/infra" },
  { label: "Runbooks", href: "/eng/platform/infra/runbooks" },
  { label: "Database failover" },
];

const stop = (_item: unknown, _index: number, event: { preventDefault(): void }) => event.preventDefault();

export default function Demo() {
  return (
    <div className="space-y-6 text-sm">
      <div>
        <p className="mb-2 text-zinc-500">
          <code>ellipsis=&quot;menu&quot;</code>, <code>maxItems=4</code>: always four levels, the rest in a menu
        </p>
        <Breadcrumb items={ITEMS} maxItems={4} collapse="never" onItemClick={stop} />
      </div>

      <div>
        <p className="mb-2 text-zinc-500">
          <code>ellipsis=&quot;expand&quot;</code>: the … reveals the whole trail in place (focus moves to the first revealed level)
        </p>
        <div className="w-80 max-w-full rounded-md border border-dashed border-zinc-300 bg-white p-3">
          <Breadcrumb items={ITEMS} ellipsis="expand" onItemClick={stop} />
        </div>
      </div>

      <div>
        <p className="mb-2 text-zinc-500">
          <code>itemsBefore=0</code> <code>itemsAfter=2</code>: the root may collapse, the parent stays
        </p>
        <div className="w-72 max-w-full rounded-md border border-dashed border-zinc-300 bg-white p-3">
          <Breadcrumb items={ITEMS} itemsBefore={0} itemsAfter={2} onItemClick={stop} />
        </div>
      </div>
    </div>
  );
}
