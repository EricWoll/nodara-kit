"use client";

import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover/popover.components";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";

const STATUSES = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "In progress" },
  { value: "done", label: "Done" },
];

export default function Demo() {
  return (
    <Popover clickToOpen>
      <PopoverTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">Task settings</PopoverTrigger>
      <PopoverContent aria-label="Task settings" align="start" className="w-72 p-4">
        <p className="text-sm font-medium">Status</p>
        {/* A Select opened from a Popover stacks above it: later in the top layer. */}
        <Select options={STATUSES} defaultValue="doing">
          <SelectTrigger aria-label="Status" className="mt-2 w-full cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm" />
          <SelectContent />
        </Select>
        <div className="mt-4 flex justify-end">
          <PopoverClose className="cursor-pointer rounded-md border border-zinc-300 px-2.5 py-1 text-sm hover:bg-zinc-50">Done</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
