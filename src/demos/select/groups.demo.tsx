"use client";

import { Select, SelectContent, SelectGroup, SelectItem, SelectSeparator, SelectTrigger } from "@/components/ui/select/select.components";

// `disabled` lives on the option. It is skipped by the keyboard and ignored by clicks.
const OPTIONS = [
  { value: "lemon", label: "Lemon" },
  { value: "lime", label: "Lime" },
  { value: "carrot", label: "Carrot" },
  { value: "kale", label: "Kale" },
  { value: "durian", label: "Durian", disabled: true },
];

export default function Demo() {
  return (
    <Select options={OPTIONS} defaultValue="lime">
      <SelectTrigger aria-label="Produce" className="w-56 cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50" />
      {/* Write the list yourself to add groups, separators or your own item content. */}
      <SelectContent>
        <SelectGroup label="Fruit">
          <SelectItem value="lemon">🍋 Lemon</SelectItem>
          <SelectItem value="lime">🍈 Lime</SelectItem>
          <SelectItem value="durian" />
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup label="Veg">
          <SelectItem value="carrot" />
          <SelectItem value="kale" />
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
