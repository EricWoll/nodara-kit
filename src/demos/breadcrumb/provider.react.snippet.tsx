"use client";

import { Link } from "react-router";

import { Breadcrumb, BreadcrumbProvider } from "@/components/ui/breadcrumb/breadcrumb.components";

export default function Demo() {
  return (
    // Set it once, near the root of your app. Every breadcrumb below inherits it.
    <BreadcrumbProvider
      renderLink={({ href, ...props }) => <Link to={href} {...props} />}
      separator="slash"
      labels={{ navigation: "You are here" }}
    >
      <div className="space-y-5">
        {/* The links are real React Router <Link>s: they navigate on the client. */}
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
