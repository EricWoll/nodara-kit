"use client";

import { useState } from "react";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown/dropdown.components";

export default function Demo() {
  const [last, setLast] = useState("nothing yet");

  return (
    <div className="flex flex-col items-start gap-3">
      <Dropdown>
        <DropdownTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
          Account
        </DropdownTrigger>
        <DropdownContent aria-label="Account" matchTriggerWidth={false} className="w-56">
          <DropdownLabel>ada@example.com</DropdownLabel>
          <DropdownItem onSelect={() => setLast("Profile")}>Profile</DropdownItem>
          <DropdownItem onSelect={() => setLast("Billing")}>Billing</DropdownItem>
          {/* Can't be reached with the arrow keys or clicked. */}
          <DropdownItem disabled>Team (upgrade to use)</DropdownItem>
          <DropdownItem
            onSelect={(event) => {
              // Keeps the menu open.
              event.preventDefault();
              setLast("Copy link");
            }}
          >
            Copy link (stays open)
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem onSelect={() => setLast("Sign out")}>Sign out</DropdownItem>
        </DropdownContent>
      </Dropdown>
      <p className="text-sm text-zinc-600">Last choice: {last}. Try typing “si” while it’s open.</p>
    </div>
  );
}
