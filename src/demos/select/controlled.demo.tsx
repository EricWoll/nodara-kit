"use client";

import { useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";

const PLANS = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  const [plan, setPlan] = useState("pro");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      <Select options={PLANS} value={plan} onValueChange={setPlan} open={open} onOpenChange={setOpen}>
        <SelectTrigger aria-label="Plan" className={`${BTN} w-40`} />
        <SelectContent />
      </Select>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} onClick={() => setPlan("team")}>
          Set to Team
        </button>
        <button type="button" className={BTN} onClick={() => setOpen(!open)}>
          {open ? "Close" : "Open"} the list
        </button>
      </div>
      <p className="text-sm text-zinc-600">
        value: {plan}. open: {String(open)}.
      </p>
    </div>
  );
}
