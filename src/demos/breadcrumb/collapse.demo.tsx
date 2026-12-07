"use client";

import { useState } from "react";
import { House } from "lucide-react";

import { Breadcrumb } from "@/components/ui/breadcrumb/breadcrumb.components";

const ITEMS = [
  { label: "Home", href: "/", icon: <House />, hideLabel: true },
  { label: "Shop", href: "/shop" },
  { label: "Electronics", href: "/shop/electronics" },
  { label: "Laptops", href: "/shop/electronics/laptops" },
  { label: "Gaming laptops", href: "/shop/electronics/laptops/gaming" },
  { label: "ASUS ROG Strix SCAR 18" },
];

export default function Demo() {
  const [width, setWidth] = useState(100);

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-3 text-sm">
        Container width
        <input
          type="range"
          min={12}
          max={100}
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
          className="w-48 cursor-pointer"
        />
        <span className="tabular-nums text-zinc-500">{width}%</span>
      </label>

      {/* Nothing here depends on the window: the breadcrumb fits the box it is in. */}
      <div style={{ width: `${width}%` }} className="rounded-md border border-dashed border-zinc-300 bg-white p-3">
        <Breadcrumb items={ITEMS} onItemClick={(_item, _index, event) => event.preventDefault()} />
      </div>
    </div>
  );
}
