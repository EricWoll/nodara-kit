"use client";

import Link from "next/link";

import { Breadcrumb, BreadcrumbProvider } from "@/components/ui/breadcrumb/breadcrumb.components";

export default function Demo() {
  return (
    // Set it once, near the root of your app. Every breadcrumb below inherits it.
    <BreadcrumbProvider
      linkComponent={Link}
      separator="slash"
      labels={{ navigation: "You are here" }}
    >
      <div className="space-y-5">
        {/* The links are real Next.js <Link>s: they navigate on the client. */}
        <Breadcrumb
          className="text-xs"
          items={[
            { label: "Components", href: "/components/breadcrumb#top" },
            { label: "Breadcrumb", href: "/components/breadcrumb#notes" },
            { label: "Good to know", href: "/components/breadcrumb#api" },
            { label: "API reference" },
          ]}
        />

        {/* A prop on the component wins over the provider. */}
        <Breadcrumb
          separator="arrow"
          items={[
            { label: "Components", href: "/components/breadcrumb#top" },
            { label: "Breadcrumb" },
          ]}
        />
      </div>
    </BreadcrumbProvider>
  );
}
