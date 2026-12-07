"use client";

import { House } from "lucide-react";

import { Breadcrumb } from "@/components/ui/breadcrumb/breadcrumb.components";
import { toast } from "@/components/ui/toast/toast.components";

export default function Demo() {
  return (
    <Breadcrumb
      items={[
        // An icon-only level: the label is still read aloud and shown as a tooltip.
        { label: "Home", href: "/", icon: <House />, hideLabel: true },
        { label: "Projects", href: "/projects" },
        { label: "Website redesign", href: "/projects/web" },
        // The last item is the current page: text, not a link, aria-current="page".
        { label: "Homepage" },
      ]}
      // Called for every level that is chosen. Cancelling the event cancels the
      // navigation, which is how you would hand it to your own router.
      onItemClick={(item, _index, event) => {
        event.preventDefault();
        toast(`Go to ${item.href}`);
      }}
    />
  );
}
