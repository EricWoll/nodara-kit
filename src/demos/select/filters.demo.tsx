"use client";

import { useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";

const STATUS = [
  { value: "all", label: "Any status" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];
const LABELS = [
  { value: "bug", label: "Bug" },
  { value: "docs", label: "Docs" },
  { value: "perf", label: "Performance" },
];

const ISSUES = [
  { id: 101, title: "Focus is lost after Escape", status: "closed", labels: ["bug"] },
  { id: 102, title: "Explain the top layer", status: "open", labels: ["docs"] },
  { id: 103, title: "List is slow at 10,000 rows", status: "open", labels: ["perf", "bug"] },
  { id: 104, title: "Document asChild", status: "open", labels: ["docs"] },
  { id: 105, title: "Submenu overlaps its parent", status: "closed", labels: ["bug"] },
];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

// Use case: a filter bar. One single and one multiple Select drive the list under them.
export default function Demo() {
  const [status, setStatus] = useState("all");
  const [labels, setLabels] = useState<string[]>([]);

  const shown = ISSUES.filter(
    (i) =>
      (status === "all" || i.status === status) &&
      (labels.length === 0 || labels.some((l) => i.labels.includes(l))),
  );

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-wrap gap-2">
        <Select options={STATUS} value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Status" className={`${BTN} w-36`} />
          <SelectContent />
        </Select>
        <Select multiple options={LABELS} value={labels} onValueChange={setLabels}>
          <SelectTrigger placeholder="Any label" aria-label="Labels" className={`${BTN} w-48`} />
          <SelectContent />
        </Select>
      </div>

      <ul className="mt-4 divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white text-sm">
        {shown.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-3 px-3 py-2">
            <span>
              <span className="text-zinc-500">#{i.id}</span> {i.title}
            </span>
            <span className="text-xs text-zinc-500">{i.labels.join(", ")}</span>
          </li>
        ))}
        {shown.length === 0 && <li className="px-3 py-2 text-zinc-500">No issues match.</li>}
      </ul>
    </div>
  );
}
