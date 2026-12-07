"use client";

import { useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";

const TOPPINGS = [
  { value: "cheese", label: "Extra cheese" },
  { value: "olives", label: "Olives" },
  { value: "basil", label: "Basil" },
  { value: "chilli", label: "Chilli" },
  { value: "anchovies", label: "Anchovies" },
];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  const [toppings, setToppings] = useState<string[]>(["cheese", "basil"]);

  return (
    <div className="flex flex-col items-start gap-5">
      {/* multiple: value and onValueChange become arrays, and the list stays open while you pick. */}
      <Select multiple options={TOPPINGS} value={toppings} onValueChange={setToppings}>
        <SelectTrigger placeholder="Add toppings" aria-label="Toppings" className={`${BTN} w-64`} />
        <SelectContent />
      </Select>

      {/* A function as the trigger's child gets the selection, and you draw it. */}
      <Select multiple options={TOPPINGS} defaultValue={["olives", "chilli", "basil"]}>
        <SelectTrigger aria-label="Toppings as chips" className="flex min-h-10 w-64 cursor-pointer flex-wrap items-center gap-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm hover:bg-zinc-50">
          {({ labels }) =>
            labels.length === 0 ? (
              <span className="px-1 text-zinc-500">Add toppings</span>
            ) : (
              labels.map((label) => (
                <span key={label} className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs text-white">
                  {label}
                </span>
              ))
            )
          }
        </SelectTrigger>
        <SelectContent />
      </Select>

      <p className="text-sm text-zinc-600">{toppings.length} toppings on the first one.</p>
    </div>
  );
}
