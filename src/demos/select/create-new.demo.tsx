"use client";

import { useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog/dialog.components";
import { Select, SelectContent, SelectGroup, SelectItem, SelectSeparator, SelectTrigger } from "@/components/ui/select/select.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

// A "Create new…" row that is not a value: it opens a dialog instead of selecting.
export default function Demo() {
  const [teams, setTeams] = useState([
    { value: "design", label: "Design" },
    { value: "platform", label: "Platform" },
  ]);
  const [team, setTeam] = useState("design");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  function create() {
    const label = name.trim();
    if (!label) return;
    const value = label.toLowerCase().replace(/\s+/g, "-");
    setTeams((t) => [...t, { value, label }]);
    setTeam(value);
    setName("");
    setCreating(false);
  }

  return (
    <>
      <Select options={teams} value={team} onValueChange={setTeam}>
        <SelectTrigger aria-label="Team" className={`${BTN} w-48`} />
        <SelectContent>
          <SelectGroup>
            {teams.map((t) => (
              <SelectItem key={t.value} value={t.value} />
            ))}
          </SelectGroup>
          <SelectSeparator />
          {/* onSelect runs first. preventDefault() cancels the choice. */}
          <SelectItem
            value="__new"
            onSelect={(_value, event) => {
              event.preventDefault();
              setCreating(true);
            }}
          >
            Create a team…
          </SelectItem>
        </SelectContent>
      </Select>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>New team</DialogTitle>
          </DialogHeader>
          <DialogDescription className="mt-1">It will be selected for you.</DialogDescription>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && create()}
            aria-label="Team name"
            placeholder="Team name"
            className="mt-4 w-full rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm outline-none focus-visible:border-zinc-900"
          />
          <div className="mt-5 flex justify-end gap-2">
            <DialogClose className={BTN}>Cancel</DialogClose>
            <button type="button" onClick={create} className="cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700">
              Create
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
