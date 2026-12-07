"use client";

import { MessageCircle } from "lucide-react";
import {
  ToastAction,
  ToastClose,
  toast,
  useToastItem,
} from "@/components/ui/toast/toast.components";

const BTN = "cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50";

interface Message {
  from: string;
  text: string;
}

// Anything rendered inside a toast can read it, and close it, with useToastItem().
function MessageToast() {
  const { toast: self, dismiss } = useToastItem();
  const message = self.data as Message;

  return (
    <div className="flex items-start gap-3 p-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
        <MessageCircle className="size-4" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-medium">{message.from}</p>
        <p className="truncate text-(color:--toast-muted)">{message.text}</p>

        <div className="mt-2 flex gap-2">
          <ToastAction onClick={() => toast.success(`Replying to ${message.from}`)}>Reply</ToastAction>
          <button type="button" className="cursor-pointer text-xs text-(color:--toast-muted) hover:underline" onClick={() => dismiss()}>
            Mark as read
          </button>
        </div>
      </div>

      <ToastClose />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-2">
      {/* It still stacks, times out, pauses on hover, swipes away and is announced. */}
      <button
        type="button"
        className={BTN}
        onClick={() =>
          toast.custom(() => <MessageToast />, {
            duration: 10000,
            data: { from: "Maya Chen", text: "Are we still on for the 3 pm review?" } satisfies Message,
          })
        }
      >
        New message
      </button>

      {/* The render function gets dismiss() and update() too. */}
      <button
        type="button"
        className={BTN}
        onClick={() =>
          toast.custom(({ dismiss }) => (
            <div className="flex items-center justify-between gap-4 p-3.5">
              <span>Connection lost. Reconnecting…</span>
              <button type="button" className="cursor-pointer text-xs font-medium underline" onClick={() => dismiss()}>
                Stop
              </button>
            </div>
          ), { duration: Infinity, important: true })
        }
      >
        Inline render
      </button>
    </div>
  );
}
