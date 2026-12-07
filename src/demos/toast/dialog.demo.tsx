"use client";

import { Dialog } from "@/components/ui/dialog/dialog.components";
import { toast } from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

export default function Demo() {
  return (
    <Dialog>
      <Dialog.Trigger className={BTN}>Open a dialog</Dialog.Trigger>

      <Dialog.Content className="max-w-sm">
        <Dialog.Header>
          <Dialog.Title>Invite a teammate</Dialog.Title>
          <Dialog.Description>
            A modal dialog makes the rest of the page inert, so a toast would normally be unreachable. This one stays above it, and its
            button works.
          </Dialog.Description>
        </Dialog.Header>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className={BTN}
            onClick={() =>
              toast.success("Invitation sent", {
                description: "They have 7 days to accept.",
                duration: 12000,
                action: { label: "Undo", onClick: () => toast("Invitation withdrawn") },
              })
            }
          >
            Send invitation
          </button>
          <Dialog.Close className={BTN}>Close</Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
