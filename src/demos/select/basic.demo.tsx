"use client";

import { useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";

// Hoisted: a new array on every render would re-render every part of the Select.
const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "grape", label: "Grape" },
];

export default function Demo() {
  const [picked, setPicked] = useState("");

  return (
    <div className="flex flex-col items-start gap-3">
      {/* `options` is the one list. The trigger shows labels from it, and SelectContent renders items from it. */}
      <Select options={FRUITS} onValueChange={setPicked}>
        <SelectTrigger
          placeholder="Pick a fruit"
          className="w-52 cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50"
        />
        <SelectContent />
      </Select>
      <p className="text-sm text-zinc-600">onValueChange: {JSON.stringify(picked)}</p>
    </div>
  );
}
