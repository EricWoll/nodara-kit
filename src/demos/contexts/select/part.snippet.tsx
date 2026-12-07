"use client";

import { useState } from "react";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";
import { useSelect } from "@/components/ui/select/select.contexts";

const FRUIT = [
  { value: "apple", label: "Apple" },
  { value: "pear", label: "Pear" },
  { value: "plum", label: "Plum", disabled: true },
];

// A part of your own, for example a footer that summarises the choice.
function Summary() {
  const { multiple, selectedValues, labels, options } = useSelect();

  return (
    <p className="px-2 py-1 text-xs text-zinc-500">
      {selectedValues.length} of {options.length} chosen{multiple && labels.length > 0 ? `: ${labels.join(", ")}` : ""}
    </p>
  );
}

export function FruitPicker() {
  const [value, setValue] = useState<string[]>([]);

  return (
    <Select options={FRUIT} multiple value={value} onValueChange={setValue}>
      <SelectTrigger />
      <SelectContent>
        <Summary />
      </SelectContent>
    </Select>
  );
}
