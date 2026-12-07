"use client";

import { FileText, Folder } from "lucide-react";

import { Breadcrumb } from "@/components/ui/breadcrumb/breadcrumb.components";
import { toast } from "@/components/ui/toast/toast.components";

export default function Demo() {
  return (
    <Breadcrumb
      items={[
        { label: "Projects", href: "/projects", icon: <Folder /> },
        {
          label: "Website redesign",
          href: "/projects/web",
          icon: <Folder />,
          // A chevron after the level opens a menu of the other pages at the same level.
          // The row whose href matches the level is marked as the current one.
          siblings: [
            { label: "Mobile app", href: "/projects/app", icon: <Folder /> },
            { label: "Website redesign", href: "/projects/web", icon: <Folder /> },
            { label: "Brand guidelines", href: "/projects/brand", icon: <Folder /> },
            { label: "Archived", disabled: true },
          ],
        },
        {
          label: "Homepage.fig",
          icon: <FileText />,
          siblings: [
            { label: "Homepage.fig", current: true, icon: <FileText /> },
            { label: "Pricing.fig", href: "/projects/web/pricing", icon: <FileText /> },
            { label: "Contact.fig", href: "/projects/web/contact", icon: <FileText /> },
          ],
        },
      ]}
      onItemClick={(item, _index, event) => {
        event.preventDefault();
        if (item.href) toast(`Open ${item.href}`);
      }}
    />
  );
}
