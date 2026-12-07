"use client";

import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger, useDropdown } from "@/components/ui/dropdown/dropdown.components";

// An item that decides for itself when the menu should go away.
function CopyLink({ url }: { url: string }) {
  // `close` closes this menu. `closeAll` also closes every menu it is nested in.
  const { closeAll } = useDropdown();

  return (
    <DropdownItem
      onSelect={(event) => {
        // Keep the menu open until the copy has finished.
        event.preventDefault();
        void navigator.clipboard.writeText(url).finally(closeAll);
      }}
    >
      Copy link
    </DropdownItem>
  );
}

export function ShareMenu({ url }: { url: string }) {
  return (
    <Dropdown>
      <DropdownTrigger>Share</DropdownTrigger>
      <DropdownContent aria-label="Share">
        <CopyLink url={url} />
      </DropdownContent>
    </Dropdown>
  );
}
