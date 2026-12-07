"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete/autocomplete.components";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog/dialog.components";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown/dropdown.components";
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select/select.components";

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];
const PEOPLE = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Katherine Johnson", "Margaret Hamilton"];

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";
const PRIMARY =
  "cursor-pointer rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-zinc-900";

interface Invitation {
  name: string;
  role: string;
}

const roleLabel = (role: string) => ROLES.find((r) => r.value === role)?.label ?? role;

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [invited, setInvited] = useState<Invitation[]>([]);

  // The form. It lives out here so that Invite and Discard can read it and reset it, while the dialog's own children are
  // only mounted when it is open.
  const [person, setPerson] = useState("");
  const [role, setRole] = useState("editor");
  const [query, setQuery] = useState("");

  // Someone who is already invited is not offered again.
  const people = PEOPLE.filter((p) => !invited.some((i) => i.name === p)).filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()));

  const setDialogOpen = (next: boolean) => {
    setOpen(next);
    if (!next) {
      // Closed by Invite, Discard, Escape or a press outside: the next time it opens, it is blank.
      setPerson("");
      setRole("editor");
      setQuery("");
    }
  };

  const invite = () => {
    if (!person) return;
    setInvited((all) => [...all, { name: person, role }]);
    setDialogOpen(false);
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <Dialog open={open} onOpenChange={setDialogOpen}>
        <DialogTrigger className={BTN}>Invite someone</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite someone</DialogTitle>
          </DialogHeader>
          <DialogDescription className="mt-1">
            Every popup below opens above this dialog, and another dialog opens above that. Nothing is portaled and nothing has a z-index.
          </DialogDescription>

          <div className="mt-4 flex flex-wrap items-start gap-3">
            <Autocomplete
              className="w-56"
              keepInputOnSelect
              value={person}
              valueLabel={person}
              // Picking calls this with the name. Editing the text calls it with "", so Invite switches off again.
              onValueChange={(value) => setPerson(value)}
              isEmpty={people.length === 0}
              onQueryChange={setQuery}
            >
              <AutocompleteInput aria-label="Person" placeholder="Search people" className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm outline-none focus-visible:border-zinc-900" />
              <AutocompleteContent aria-label="People">
                {people.map((p) => (
                  <AutocompleteItem key={p} value={p}>
                    {p}
                  </AutocompleteItem>
                ))}
              </AutocompleteContent>
            </Autocomplete>

            <Select options={ROLES} value={role} onValueChange={setRole}>
              <SelectTrigger aria-label="Role" className={`${BTN} w-36`} />
              <SelectContent />
            </Select>

            <Dropdown>
              <DropdownTrigger className={BTN}>More</DropdownTrigger>
              <DropdownContent aria-label="More options" matchTriggerWidth={false}>
                <DropdownItem>Copy invite link</DropdownItem>
                <DropdownItem>Send as email</DropdownItem>
              </DropdownContent>
            </Dropdown>
          </div>

          <div className="mt-24 flex items-center justify-between gap-2">
            {/* A dialog inside a dialog. Discard throws the form away and closes both. */}
            <Dialog>
              <DialogTrigger className={BTN}>Discard invitation…</DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Discard invitation?</DialogTitle>
                </DialogHeader>
                <div className="mt-6 flex justify-end gap-2">
                  <DialogClose className={BTN}>Keep</DialogClose>
                  <DialogClose
                    className="cursor-pointer rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
                    onClick={() => setDialogOpen(false)}
                  >
                    Discard
                  </DialogClose>
                </div>
              </DialogContent>
            </Dialog>

            <button type="button" className={PRIMARY} disabled={!person} onClick={invite}>
              Invite
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* What Invite did, out here on the page. */}
      <div className="w-full max-w-xs text-sm">
        <p aria-live="polite" className="text-zinc-600">
          {invited.length === 0 ? "No one invited yet." : `${invited.length} invited:`}
        </p>
        {invited.length > 0 && (
          <ul aria-label="Invited people" className="mt-1 divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white">
            {invited.map((i) => (
              <li key={i.name} className="flex items-center justify-between gap-3 px-3 py-1.5">
                <span>
                  {i.name} <span className="text-zinc-500">· {roleLabel(i.role)}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Withdraw invitation for ${i.name}`}
                  className="cursor-pointer px-1 text-zinc-500 hover:text-zinc-900"
                  onClick={() => setInvited((all) => all.filter((x) => x.name !== i.name))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
