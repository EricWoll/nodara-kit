"use client";

import { useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";
import { BASE_PATH } from "@/site/config";

const SIZES = [
  { value: "375", label: "Phone, 375px" },
  { value: "768", label: "Tablet, 768px" },
  { value: "1024", label: "Laptop, 1024px" },
  { value: "100%", label: "Fit the page" },
];

/**
 * Some components react to the window, not to their parent. An iframe gets a
 * window of its own, so its media queries see the width you choose here.
 */
export function DemoFrame({ id, title, height }: { id: string; title: string; height: number }) {
  const [size, setSize] = useState("100%");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm">
        <span id={`${id}-size`} className="text-quiet">
          Window width
        </span>
        <Select options={SIZES} value={size} onValueChange={setSize}>
          <SelectTrigger
            aria-labelledby={`${id}-size`}
            className="w-44 cursor-pointer rounded-md border border-rule bg-white px-2.5 py-1 text-sm hover:border-zinc-400"
          />
          <SelectContent />
        </Select>
      </div>
      {/* A window wider than the column scrolls sideways instead of shrinking. */}
      <div className="overflow-x-auto rounded border border-rule bg-white">
        <div className="mx-auto" style={{ width: size === "100%" ? "100%" : `${size}px` }}>
          <iframe src={`${BASE_PATH}/embed/${id}`} title={title} loading="lazy" className="block w-full" style={{ height }} />
        </div>
      </div>
    </div>
  );
}
