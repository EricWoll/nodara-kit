"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  useDialog,
} from "@/components/ui/dialog/dialog.components";

// A button of your own that closes the dialog it sits in when it is done.
function SaveButton({ save }: { save: () => Promise<void> }) {
  const { close } = useDialog();
  const [saving, setSaving] = useState(false);

  return (
    <button
      type="button"
      disabled={saving}
      onClick={async () => {
        setSaving(true);
        await save();
        setSaving(false);
        close();
      }}
    >
      {saving ? "Saving…" : "Save and close"}
    </button>
  );
}

// And a readout anywhere inside: `isOpen`, the ids that wire up aria-labelledby, `setOpen`.
function OpenState() {
  const { isOpen } = useDialog();
  return <span>{isOpen ? "open" : "closed"}</span>;
}

export function EditProfile({ save }: { save: () => Promise<void> }) {
  return (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <SaveButton save={save} />
        <OpenState />
      </DialogContent>
    </Dialog>
  );
}
