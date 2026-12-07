"use client";

import { useState } from "react";
import { Dropdown, DropdownContent, DropdownItem, DropdownSeparator, DropdownSubTrigger, DropdownTrigger } from "@/components/ui/dropdown/dropdown.components";

export default function Demo() {
  const [last, setLast] = useState("nothing yet");

  return (
    <div className="flex flex-col items-start gap-3">
      <Dropdown>
        <DropdownTrigger className="cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">File</DropdownTrigger>
        <DropdownContent aria-label="File" matchTriggerWidth={false} className="w-48">
          <DropdownItem onSelect={() => setLast("New")}>New</DropdownItem>

          {/* A submenu is a Dropdown inside the content. Its first child is the SubTrigger. */}
          <Dropdown>
            <DropdownSubTrigger>Share</DropdownSubTrigger>
            <DropdownContent aria-label="Share" matchTriggerWidth={false} className="w-44">
              <DropdownItem onSelect={() => setLast("Email")}>Email</DropdownItem>
              <DropdownItem onSelect={() => setLast("Copy link")}>Copy link</DropdownItem>
              <Dropdown>
                <DropdownSubTrigger>Social</DropdownSubTrigger>
                <DropdownContent aria-label="Social" matchTriggerWidth={false} className="w-40">
                  <DropdownItem onSelect={() => setLast("Mastodon")}>Mastodon</DropdownItem>
                  <DropdownItem onSelect={() => setLast("Bluesky")}>Bluesky</DropdownItem>
                </DropdownContent>
              </Dropdown>
            </DropdownContent>
          </Dropdown>

          <DropdownSeparator />
          <DropdownItem onSelect={() => setLast("Print")}>Print</DropdownItem>
        </DropdownContent>
      </Dropdown>
      <p className="text-sm text-zinc-600">Last choice: {last}. ArrowRight opens a submenu, ArrowLeft goes back.</p>
    </div>
  );
}
