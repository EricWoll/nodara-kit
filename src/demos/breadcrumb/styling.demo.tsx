"use client";

import { Ellipsis, Slash } from "lucide-react";

import { Breadcrumb } from "@/components/ui/breadcrumb/breadcrumb.components";
import { Dropdown } from "@/components/ui/dropdown/dropdown.components";

const ITEMS = [
  { label: "Library", href: "/" },
  { label: "Fiction", href: "/fiction" },
  { label: "Science fiction" },
];

const stop = (_item: unknown, _index: number, event: { preventDefault(): void }) => event.preventDefault();

export default function Demo() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        {(["chevron", "slash", "dot", "arrow"] as const).map((separator) => (
          <Breadcrumb key={separator} items={ITEMS} separator={separator} onItemClick={stop} className="w-auto" />
        ))}
        {/* Any element works as a separator. */}
        <Breadcrumb items={ITEMS} separator={<Slash className="-rotate-12" />} onItemClick={stop} className="w-auto" />
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        {(["text-xs", "text-sm", "text-base"] as const).map((type) => (
          <Breadcrumb key={type} items={ITEMS} onItemClick={stop} className={`w-auto ${type}`} />
        ))}
      </div>

      {/* classNames reaches every part. Here: pill links and a bolder current page. */}
      <Breadcrumb
        items={ITEMS}
        onItemClick={stop}
        classNames={{
          link: "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
          current: "rounded-[0.35em] bg-zinc-900 text-white",
        }}
      />

      {/* Or compose it by hand from the parts, e.g. to hang your own menu on the "…". */}
      <Breadcrumb>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/" onClick={(event) => event.preventDefault()}>
            Library
          </Breadcrumb.Link>
          <Breadcrumb.Separator />
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Dropdown>
            <Dropdown.Trigger asChild>
              <Breadcrumb.Ellipsis aria-label="Show hidden levels">
                <Ellipsis aria-hidden="true" />
              </Breadcrumb.Ellipsis>
            </Dropdown.Trigger>
            <Dropdown.Content matchTriggerWidth={false}>
              <Dropdown.Item>Fiction</Dropdown.Item>
              <Dropdown.Item>Science fiction</Dropdown.Item>
            </Dropdown.Content>
          </Dropdown>
          <Breadcrumb.Separator />
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Breadcrumb.Page>Dune</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb>
    </div>
  );
}
